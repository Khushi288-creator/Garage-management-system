/**
 * Authentication & Role-Based Access Control Test Suite
 *
 * Uses the system-installed MongoDB binary via mongodb-memory-server
 * (configured in package.json → config.mongodbMemoryServer.systemBinary).
 * Production garageDB on Atlas is never touched.
 *
 * Covers:
 *  - Registration (all 4 roles, validation, duplicates)
 *  - Login (success, wrong password, inactive user)
 *  - JWT protection (missing, malformed, expired, wrong secret, missing prefix)
 *  - GET /auth/me
 *  - Profile update, password update
 *  - GET /auth/users — admin/manager only
 *  - Logout (stateless JWT design documented)
 *  - Role-based access on every resource:
 *      Customers, Vehicles, Services, Dashboard, Settings
 */

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test_jwt_secret_auth';
process.env.JWT_EXPIRE = '1d';

const app = require('../src/app');
const User = require('../src/models/User');

let mongo;

// ─── Helpers ─────────────────────────────────────────────────────────────────

const reg = (data) => request(app).post('/api/auth/register').send(data);
const log = (data) => request(app).post('/api/auth/login').send(data);

const USERS = {
  admin:        { username: 'admin_t',   email: 'admin@test.com',   password: 'Pass@1234', role: 'admin' },
  manager:      { username: 'manager_t', email: 'manager@test.com', password: 'Pass@1234', role: 'manager' },
  mechanic:     { username: 'mechanic_t',email: 'mechanic@test.com',password: 'Pass@1234', role: 'mechanic' },
  receptionist: { username: 'recept_t',  email: 'recept@test.com',  password: 'Pass@1234', role: 'receptionist' },
};

async function registerAll() {
  const tokens = {};
  for (const [role, data] of Object.entries(USERS)) {
    const res = await reg(data);
    if (res.status !== 201) throw new Error(`Register ${role} failed: ${JSON.stringify(res.body)}`);
    tokens[role] = res.body.token;
  }
  return tokens;
}

async function seedCustomerVehicle(token) {
  const cRes = await request(app)
    .post('/api/customers')
    .set('Authorization', `Bearer ${token}`)
    .send({ firstName: 'Test', lastName: 'User', phone: '5550001111', email: 'tuser@test.com' });
  expect(cRes.status).toBe(201);

  const vRes = await request(app)
    .post('/api/vehicles')
    .set('Authorization', `Bearer ${token}`)
    .send({ licensePlate: 'TEST-001', make: 'Honda', model: 'Civic', year: 2020, customer: cRes.body._id });
  expect(vRes.status).toBe(201);

  return { customerId: cRes.body._id, vehicleId: vRes.body._id };
}

// ─── Lifecycle ────────────────────────────────────────────────────────────────

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = await mongoose.connection.db.collections();
    await Promise.all(collections.map((col) => col.deleteMany({})));
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// 1. REGISTRATION
// ═══════════════════════════════════════════════════════════════════════════════
describe('1. Registration', () => {
  test('registers all 4 roles, returns token and correct role', async () => {
    for (const [role, data] of Object.entries(USERS)) {
      const res = await reg(data);
      expect(res.status).toBe(201);
      expect(res.body.token).toBeTruthy();
      expect(res.body.role).toBe(role);
      expect(res.body.password).toBeUndefined();
    }
  });

  test('defaults to mechanic role when none supplied', async () => {
    const res = await reg({ username: 'norole', email: 'norole@test.com', password: 'Pass@1234' });
    expect(res.status).toBe(201);
    expect(res.body.role).toBe('mechanic');
  });

  test('rejects duplicate email', async () => {
    await reg(USERS.admin);
    const res = await reg({ ...USERS.admin, username: 'different_name' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already exists/i);
  });

  test('rejects duplicate username', async () => {
    await reg(USERS.admin);
    const res = await reg({ ...USERS.admin, email: 'other@test.com' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already exists/i);
  });

  test('rejects username shorter than 3 characters', async () => {
    const res = await reg({ username: 'ab', email: 'ab@test.com', password: 'Pass@1234' });
    expect(res.status).toBe(400);
  });

  test('rejects invalid email format', async () => {
    const res = await reg({ username: 'validuser', email: 'not-an-email', password: 'Pass@1234' });
    expect(res.status).toBe(400);
  });

  test('rejects password shorter than 6 characters', async () => {
    const res = await reg({ username: 'validuser', email: 'v@test.com', password: '123' });
    expect(res.status).toBe(400);
  });

  test('rejects an invalid role value', async () => {
    const res = await reg({ username: 'validuser', email: 'v@test.com', password: 'Pass@1234', role: 'owner' });
    expect(res.status).toBe(400);
  });

  test('never returns password in response body', async () => {
    const res = await reg(USERS.admin);
    expect(res.status).toBe(201);
    expect(res.body.password).toBeUndefined();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. LOGIN
// ═══════════════════════════════════════════════════════════════════════════════
describe('2. Login', () => {
  beforeEach(() => reg(USERS.admin));

  test('logs in with correct credentials, returns token and role', async () => {
    const res = await log({ email: USERS.admin.email, password: USERS.admin.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.role).toBe('admin');
    expect(res.body.password).toBeUndefined();
  });

  test('rejects wrong password with 401', async () => {
    const res = await log({ email: USERS.admin.email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/invalid credentials/i);
  });

  test('rejects unknown email with 401', async () => {
    const res = await log({ email: 'nobody@test.com', password: 'Pass@1234' });
    expect(res.status).toBe(401);
  });

  test('rejects inactive user with 401', async () => {
    await User.findOneAndUpdate({ email: USERS.admin.email }, { isActive: false });
    const res = await log({ email: USERS.admin.email, password: USERS.admin.password });
    expect(res.status).toBe(401);
  });

  test('rejects missing email with 400', async () => {
    const res = await log({ password: 'Pass@1234' });
    expect(res.status).toBe(400);
  });

  test('rejects missing password with 400', async () => {
    const res = await log({ email: USERS.admin.email });
    expect(res.status).toBe(400);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. JWT PROTECTION
// ═══════════════════════════════════════════════════════════════════════════════
describe('3. JWT protection', () => {
  test('blocks request with no token — 401', async () => {
    const res = await request(app).get('/api/customers');
    expect(res.status).toBe(401);
  });

  test('blocks malformed token — 401', async () => {
    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', 'Bearer not.a.valid.token');
    expect(res.status).toBe(401);
  });

  test('blocks expired token — 401', async () => {
    const expiredToken = jwt.sign(
      { id: new mongoose.Types.ObjectId() },
      'test_jwt_secret_auth',
      { expiresIn: '1ms' }
    );
    await new Promise((r) => setTimeout(r, 50));
    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(res.status).toBe(401);
  });

  test('blocks token signed with wrong secret — 401', async () => {
    const badToken = jwt.sign(
      { id: new mongoose.Types.ObjectId() },
      'totally_wrong_secret',
      { expiresIn: '1d' }
    );
    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', `Bearer ${badToken}`);
    expect(res.status).toBe(401);
  });

  test('blocks token without "Bearer " prefix — 401', async () => {
    const adminRes = await reg(USERS.admin);
    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', adminRes.body.token);
    expect(res.status).toBe(401);
  });

  test('allows valid token — 200', async () => {
    const adminRes = await reg(USERS.admin);
    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', `Bearer ${adminRes.body.token}`);
    expect(res.status).toBe(200);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. GET /auth/me
// ═══════════════════════════════════════════════════════════════════════════════
describe('4. GET /auth/me', () => {
  test('returns current user profile without password', async () => {
    const adminRes = await reg(USERS.admin);
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminRes.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(USERS.admin.email);
    expect(res.body.role).toBe('admin');
    expect(res.body.password).toBeUndefined();
  });

  test('requires authentication — 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. PROFILE & PASSWORD UPDATE
// ═══════════════════════════════════════════════════════════════════════════════
describe('5. Profile & password update', () => {
  let token;
  beforeEach(async () => {
    const res = await reg(USERS.mechanic);
    token = res.body.token;
  });

  test('updates username and returns fresh token', async () => {
    const res = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ username: 'mechanic_new', email: 'mnew@test.com' });
    expect(res.status).toBe(200);
    expect(res.body.username).toBe('mechanic_new');
    expect(res.body.token).toBeTruthy();
  });

  test('rejects profile update with duplicate email', async () => {
    await reg(USERS.admin);
    const res = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: USERS.admin.email });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already in use/i);
  });

  test('updates password — old password rejected, new password accepted', async () => {
    const updateRes = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: USERS.mechanic.password, newPassword: 'NewPass@999' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.message).toMatch(/password updated/i);

    const loginOld = await log({ email: USERS.mechanic.email, password: USERS.mechanic.password });
    expect(loginOld.status).toBe(401);

    const loginNew = await log({ email: USERS.mechanic.email, password: 'NewPass@999' });
    expect(loginNew.status).toBe(200);
  });

  test('rejects password update with wrong current password', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'WrongOld!', newPassword: 'NewPass@999' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/current password is incorrect/i);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6. LOGOUT
// ═══════════════════════════════════════════════════════════════════════════════
describe('6. Logout', () => {
  test('logout is a client-side token discard (stateless JWT — by design)', async () => {
    // The API issues stateless JWTs. The server has no token blacklist.
    // Logout means the client discards the token. This test documents that behaviour.
    const adminRes = await reg(USERS.admin);
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminRes.body.token}`);
    expect(res.status).toBe(200);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7. GET /auth/users — admin and manager only
// ═══════════════════════════════════════════════════════════════════════════════
describe('7. GET /auth/users — admin/manager only', () => {
  let tokens;
  beforeEach(async () => { tokens = await registerAll(); });

  test('admin can list users — 200', async () => {
    const res = await request(app).get('/api/auth/users').set('Authorization', `Bearer ${tokens.admin}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('manager can list users — 200', async () => {
    const res = await request(app).get('/api/auth/users').set('Authorization', `Bearer ${tokens.manager}`);
    expect(res.status).toBe(200);
  });

  test('mechanic cannot list users — 403', async () => {
    const res = await request(app).get('/api/auth/users').set('Authorization', `Bearer ${tokens.mechanic}`);
    expect(res.status).toBe(403);
  });

  test('receptionist cannot list users — 403', async () => {
    const res = await request(app).get('/api/auth/users').set('Authorization', `Bearer ${tokens.receptionist}`);
    expect(res.status).toBe(403);
  });

  test('role filter query param works', async () => {
    const res = await request(app)
      .get('/api/auth/users')
      .query({ role: 'mechanic' })
      .set('Authorization', `Bearer ${tokens.admin}`);
    expect(res.status).toBe(200);
    res.body.forEach((u) => expect(u.role).toBe('mechanic'));
  });

  test('never returns password field', async () => {
    const res = await request(app).get('/api/auth/users').set('Authorization', `Bearer ${tokens.admin}`);
    expect(res.status).toBe(200);
    res.body.forEach((u) => expect(u.password).toBeUndefined());
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 8. CUSTOMERS — RBAC
// ═══════════════════════════════════════════════════════════════════════════════
describe('8. Customers — RBAC', () => {
  let tokens;
  let customerId;

  beforeEach(async () => {
    tokens = await registerAll();
    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${tokens.admin}`)
      .send({ firstName: 'Jane', lastName: 'Smith', phone: '5550002222' });
    customerId = res.body._id;
  });

  test.each(['admin', 'manager', 'mechanic', 'receptionist'])('%s can list customers', async (role) => {
    const res = await request(app).get('/api/customers').set('Authorization', `Bearer ${tokens[role]}`);
    expect(res.status).toBe(200);
  });

  test.each(['admin', 'manager', 'mechanic', 'receptionist'])('%s can view a customer', async (role) => {
    const res = await request(app).get(`/api/customers/${customerId}`).set('Authorization', `Bearer ${tokens[role]}`);
    expect(res.status).toBe(200);
  });

  test.each(['admin', 'manager', 'receptionist'])('%s can create a customer', async (role) => {
    const phones = { admin: '5550003001', manager: '5550003002', receptionist: '5550003003' };
    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${tokens[role]}`)
      .send({ firstName: 'New', lastName: 'Customer', phone: phones[role] });
    expect(res.status).toBe(201);
  });

  test('mechanic cannot create a customer — 403', async () => {
    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${tokens.mechanic}`)
      .send({ firstName: 'X', lastName: 'Y', phone: '5550003333' });
    expect(res.status).toBe(403);
  });

  test.each(['admin', 'manager', 'receptionist'])('%s can update a customer', async (role) => {
    const res = await request(app)
      .put(`/api/customers/${customerId}`)
      .set('Authorization', `Bearer ${tokens[role]}`)
      .send({ firstName: 'Updated', lastName: 'Smith', phone: '5550002222' });
    expect(res.status).toBe(200);
  });

  test('mechanic cannot update a customer — 403', async () => {
    const res = await request(app)
      .put(`/api/customers/${customerId}`)
      .set('Authorization', `Bearer ${tokens.mechanic}`)
      .send({ firstName: 'Hacked', lastName: 'Smith', phone: '5550002222' });
    expect(res.status).toBe(403);
  });

  test('admin can delete a customer — 200', async () => {
    const res = await request(app).delete(`/api/customers/${customerId}`).set('Authorization', `Bearer ${tokens.admin}`);
    expect(res.status).toBe(200);
  });

  test('manager can delete a customer — 200', async () => {
    const res = await request(app).delete(`/api/customers/${customerId}`).set('Authorization', `Bearer ${tokens.manager}`);
    expect(res.status).toBe(200);
  });

  test('receptionist cannot delete a customer — 403', async () => {
    const res = await request(app).delete(`/api/customers/${customerId}`).set('Authorization', `Bearer ${tokens.receptionist}`);
    expect(res.status).toBe(403);
  });

  test('mechanic cannot delete a customer — 403', async () => {
    const res = await request(app).delete(`/api/customers/${customerId}`).set('Authorization', `Bearer ${tokens.mechanic}`);
    expect(res.status).toBe(403);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 9. VEHICLES — RBAC
// ═══════════════════════════════════════════════════════════════════════════════
describe('9. Vehicles — RBAC', () => {
  let tokens;
  let customerId;
  let vehicleId;

  beforeEach(async () => {
    tokens = await registerAll();
    const seeded = await seedCustomerVehicle(tokens.admin);
    customerId = seeded.customerId;
    vehicleId = seeded.vehicleId;
  });

  test.each(['admin', 'manager', 'mechanic', 'receptionist'])('%s can list vehicles', async (role) => {
    const res = await request(app).get('/api/vehicles').set('Authorization', `Bearer ${tokens[role]}`);
    expect(res.status).toBe(200);
  });

  test.each(['admin', 'manager', 'mechanic', 'receptionist'])('%s can view a vehicle', async (role) => {
    const res = await request(app).get(`/api/vehicles/${vehicleId}`).set('Authorization', `Bearer ${tokens[role]}`);
    expect(res.status).toBe(200);
  });

  test.each(['admin', 'manager', 'receptionist'])('%s can create a vehicle', async (role) => {
    const plates = { admin: 'ADM-001', manager: 'MGR-001', receptionist: 'RCP-001' };
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${tokens[role]}`)
      .send({ licensePlate: plates[role], make: 'Toyota', model: 'Corolla', year: 2021, customer: customerId });
    expect(res.status).toBe(201);
  });

  test('mechanic cannot create a vehicle — 403', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${tokens.mechanic}`)
      .send({ licensePlate: 'MECH-01', make: 'Honda', model: 'Fit', year: 2019, customer: customerId });
    expect(res.status).toBe(403);
  });

  test.each(['admin', 'manager', 'receptionist'])('%s can update a vehicle', async (role) => {
    const res = await request(app)
      .put(`/api/vehicles/${vehicleId}`)
      .set('Authorization', `Bearer ${tokens[role]}`)
      .send({ licensePlate: 'TEST-001', make: 'Honda', model: 'Civic', year: 2020, customer: customerId });
    expect(res.status).toBe(200);
  });

  test('mechanic cannot update a vehicle — 403', async () => {
    const res = await request(app)
      .put(`/api/vehicles/${vehicleId}`)
      .set('Authorization', `Bearer ${tokens.mechanic}`)
      .send({ licensePlate: 'TEST-001', make: 'Honda', model: 'Civic', year: 2020, customer: customerId });
    expect(res.status).toBe(403);
  });

  test('admin can delete a vehicle — 200', async () => {
    const res = await request(app).delete(`/api/vehicles/${vehicleId}`).set('Authorization', `Bearer ${tokens.admin}`);
    expect(res.status).toBe(200);
  });

  test('manager can delete a vehicle — 200', async () => {
    const res = await request(app).delete(`/api/vehicles/${vehicleId}`).set('Authorization', `Bearer ${tokens.manager}`);
    expect(res.status).toBe(200);
  });

  test('receptionist cannot delete a vehicle — 403', async () => {
    const res = await request(app).delete(`/api/vehicles/${vehicleId}`).set('Authorization', `Bearer ${tokens.receptionist}`);
    expect(res.status).toBe(403);
  });

  test('mechanic cannot delete a vehicle — 403', async () => {
    const res = await request(app).delete(`/api/vehicles/${vehicleId}`).set('Authorization', `Bearer ${tokens.mechanic}`);
    expect(res.status).toBe(403);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 10. SERVICE REQUESTS — RBAC
// ═══════════════════════════════════════════════════════════════════════════════
describe('10. Service Requests — RBAC', () => {
  let tokens;
  let vehicleId;
  let customerId;
  let serviceId;

  beforeEach(async () => {
    tokens = await registerAll();
    const seeded = await seedCustomerVehicle(tokens.admin);
    customerId = seeded.customerId;
    vehicleId = seeded.vehicleId;

    const sRes = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${tokens.admin}`)
      .send({ vehicle: vehicleId, customer: customerId, description: 'Brake noise check', priority: 'medium' });
    expect(sRes.status).toBe(201);
    serviceId = sRes.body._id;
  });

  test.each(['admin', 'manager', 'mechanic', 'receptionist'])('%s can list service requests', async (role) => {
    const res = await request(app).get('/api/services').set('Authorization', `Bearer ${tokens[role]}`);
    expect(res.status).toBe(200);
  });

  test.each(['admin', 'manager', 'mechanic', 'receptionist'])('%s can view a service request', async (role) => {
    const res = await request(app).get(`/api/services/${serviceId}`).set('Authorization', `Bearer ${tokens[role]}`);
    expect(res.status).toBe(200);
  });

  test.each(['admin', 'manager', 'receptionist'])('%s can create a service request', async (role) => {
    const res = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${tokens[role]}`)
      .send({ vehicle: vehicleId, customer: customerId, description: `${role} request`, priority: 'low' });
    expect(res.status).toBe(201);
  });

  test('mechanic cannot create a service request — 403', async () => {
    const res = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${tokens.mechanic}`)
      .send({ vehicle: vehicleId, customer: customerId, description: 'Mechanic self-assign', priority: 'low' });
    expect(res.status).toBe(403);
  });

  test.each(['admin', 'manager', 'mechanic', 'receptionist'])('%s can update service request status', async (role) => {
    const res = await request(app)
      .patch(`/api/services/${serviceId}/status`)
      .set('Authorization', `Bearer ${tokens[role]}`)
      .send({ status: 'in_progress' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('in_progress');
  });

  test.each(['admin', 'manager', 'receptionist'])('%s can fully update a service request', async (role) => {
    const res = await request(app)
      .put(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${tokens[role]}`)
      .send({ vehicle: vehicleId, customer: customerId, description: 'Updated', priority: 'high' });
    expect(res.status).toBe(200);
  });

  test('mechanic cannot fully update a service request — 403', async () => {
    const res = await request(app)
      .put(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${tokens.mechanic}`)
      .send({ vehicle: vehicleId, customer: customerId, description: 'Mechanic edit', priority: 'high' });
    expect(res.status).toBe(403);
  });

  test('admin can delete a service request — 200', async () => {
    const res = await request(app).delete(`/api/services/${serviceId}`).set('Authorization', `Bearer ${tokens.admin}`);
    expect(res.status).toBe(200);
  });

  test('manager can delete a service request — 200', async () => {
    const res = await request(app).delete(`/api/services/${serviceId}`).set('Authorization', `Bearer ${tokens.manager}`);
    expect(res.status).toBe(200);
  });

  test('mechanic cannot delete a service request — 403', async () => {
    const res = await request(app).delete(`/api/services/${serviceId}`).set('Authorization', `Bearer ${tokens.mechanic}`);
    expect(res.status).toBe(403);
  });

  test('receptionist cannot delete a service request — 403', async () => {
    const res = await request(app).delete(`/api/services/${serviceId}`).set('Authorization', `Bearer ${tokens.receptionist}`);
    expect(res.status).toBe(403);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 11. DASHBOARD — all roles
// ═══════════════════════════════════════════════════════════════════════════════
describe('11. Dashboard — all authenticated roles', () => {
  let tokens;
  beforeEach(async () => { tokens = await registerAll(); });

  test.each(['admin', 'manager', 'mechanic', 'receptionist'])('%s can access dashboard', async (role) => {
    const res = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${tokens[role]}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('totalCustomers');
    expect(res.body).toHaveProperty('totalVehicles');
    expect(res.body).toHaveProperty('openServiceRequests');
    expect(res.body).toHaveProperty('monthlyRevenue');
    expect(res.body).toHaveProperty('revenueByMonth');
  });

  test('unauthenticated request blocked — 401', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(401);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 12. SETTINGS — RBAC
// ═══════════════════════════════════════════════════════════════════════════════
describe('12. Settings — RBAC', () => {
  let tokens;
  beforeEach(async () => { tokens = await registerAll(); });

  test.each(['admin', 'manager', 'mechanic', 'receptionist'])('%s can read settings', async (role) => {
    const res = await request(app).get('/api/settings').set('Authorization', `Bearer ${tokens[role]}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('garageName');
  });

  test.each(['admin', 'manager'])('%s can update settings', async (role) => {
    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${tokens[role]}`)
      .send({ garageName: `${role} Garage`, currency: 'USD', taxRate: 10 });
    expect(res.status).toBe(200);
    expect(res.body.garageName).toBe(`${role} Garage`);
  });

  test('mechanic cannot update settings — 403', async () => {
    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${tokens.mechanic}`)
      .send({ garageName: 'Hacked Garage' });
    expect(res.status).toBe(403);
  });

  test('receptionist cannot update settings — 403', async () => {
    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${tokens.receptionist}`)
      .send({ garageName: 'Hacked Garage' });
    expect(res.status).toBe(403);
  });
});
