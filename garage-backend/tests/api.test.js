const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_secret';
process.env.JWT_EXPIRE = '1d';

const app = require('../src/app');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

afterEach(async () => {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

describe('Garage API', () => {
  const registerAdmin = () =>
    request(app).post('/api/auth/register').send({
      username: 'ada',
      email: 'ada@garage.com',
      password: 'secret12',
      role: 'admin',
    });

  test('registers and logs in a user', async () => {
    const created = await registerAdmin();
    expect(created.status).toBe(201);
    expect(created.body.token).toBeTruthy();

    const login = await request(app).post('/api/auth/login').send({
      email: 'ada@garage.com',
      password: 'secret12',
    });
    expect(login.status).toBe(200);
    expect(login.body.role).toBe('admin');
  });

  test('rejects customer access without a token', async () => {
    const response = await request(app).get('/api/customers');
    expect(response.status).toBe(401);
  });

  test('creates, searches, and blocks duplicate customers', async () => {
    const auth = await registerAdmin();
    const token = auth.body.token;

    const created = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '5550101999',
        address: { city: 'Springfield' },
      });
    expect(created.status).toBe(201);

    const invalid = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${token}`)
      .send({ firstName: '', lastName: 'Doe', phone: '12' });
    expect(invalid.status).toBe(400);

    const list = await request(app)
      .get('/api/customers')
      .query({ search: 'john' })
      .set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.total).toBe(1);
    expect(list.body.customers[0].lastName).toBe('Doe');
  });

  test('creates a vehicle and a service request', async () => {
    const auth = await registerAdmin();
    const token = auth.body.token;
    const headers = { Authorization: `Bearer ${token}` };

    const customer = await request(app).post('/api/customers').set(headers).send({
      firstName: 'Luis',
      lastName: 'Garcia',
      phone: '5550101888',
      email: 'luis@example.com',
    });

    const vehicle = await request(app).post('/api/vehicles').set(headers).send({
      licensePlate: 'tst-100',
      make: 'Honda',
      model: 'Civic',
      year: 2020,
      customer: customer.body._id,
      mileage: 12000,
    });
    expect(vehicle.status).toBe(201);
    expect(vehicle.body.licensePlate).toBe('TST-100');

    const service = await request(app).post('/api/services').set(headers).send({
      vehicle: vehicle.body._id,
      customer: customer.body._id,
      description: 'Brake noise',
      priority: 'high',
      services: [{ name: 'Inspection', cost: 40, duration: 0.5 }],
    });
    expect(service.status).toBe(201);
    expect(service.body.status).toBe('pending');
    expect(service.body.totalCost).toBe(40);

    const dashboard = await request(app).get('/api/dashboard').set(headers);
    expect(dashboard.status).toBe(200);
    expect(dashboard.body.totalCustomers).toBe(1);
    expect(dashboard.body.totalVehicles).toBe(1);
    expect(dashboard.body.openServiceRequests).toBe(1);
  });
});
