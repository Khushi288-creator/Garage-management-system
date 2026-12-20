const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Vehicle = require('../models/Vehicle');
const ServiceRequest = require('../models/ServiceRequest');
const User = require('../models/User');
const Settings = require('../models/Settings');

const monthsAgo = (count) => {
  const date = new Date();
  date.setMonth(date.getMonth() - count);
  date.setDate(12);
  return date;
};

const seedDatabase = async () => {
  await Promise.all([
    Customer.deleteMany({}),
    Vehicle.deleteMany({}),
    ServiceRequest.deleteMany({}),
    User.deleteMany({}),
    Settings.deleteMany({}),
  ]);

  const [admin, manager, mechanic, receptionist] = await User.create([
    { username: 'admin', email: 'admin@garage.com', password: 'Admin@123', role: 'admin' },
    { username: 'manager', email: 'manager@garage.com', password: 'Manager@123', role: 'manager' },
    { username: 'mechanic', email: 'mechanic@garage.com', password: 'Mechanic@123', role: 'mechanic' },
    { username: 'reception', email: 'reception@garage.com', password: 'Reception@123', role: 'receptionist' },
  ]);

  await Settings.create({
    garageName: 'Apex Garage',
    phone: '5550100000',
    email: 'hello@apexgarage.com',
    address: '120 Workshop Lane, Springfield, IL 62701',
    currency: 'USD',
    taxRate: 8,
    updatedBy: admin._id,
  });

  const customers = await Customer.create([
    {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '5550101001',
      address: { street: '123 Main St', city: 'Springfield', state: 'IL', zipCode: '62701' },
      notes: 'Prefers morning drop-off',
    },
    {
      firstName: 'Amina',
      lastName: 'Rahman',
      email: 'amina@example.com',
      phone: '5550101002',
      address: { street: '48 Oak Avenue', city: 'Springfield', state: 'IL', zipCode: '62704' },
    },
    {
      firstName: 'Luis',
      lastName: 'Garcia',
      email: 'luis@example.com',
      phone: '5550101003',
      address: { street: '9 River Road', city: 'Decatur', state: 'IL', zipCode: '62521' },
    },
    {
      firstName: 'Priya',
      lastName: 'Shah',
      email: 'priya@example.com',
      phone: '5550101004',
      address: { street: '220 Cedar St', city: 'Champaign', state: 'IL', zipCode: '61820' },
    },
  ]);

  const vehicles = await Vehicle.create([
    {
      licensePlate: 'ABC-1201',
      make: 'Toyota',
      model: 'Camry',
      year: 2019,
      color: 'Silver',
      vin: '4T1BF1FK5KU123001',
      mileage: 64210,
      customer: customers[0]._id,
    },
    {
      licensePlate: 'HND-4482',
      make: 'Honda',
      model: 'Civic',
      year: 2021,
      color: 'Blue',
      vin: '2HGFE2F59MH123002',
      mileage: 28110,
      customer: customers[1]._id,
    },
    {
      licensePlate: 'BMW-9090',
      make: 'BMW',
      model: '320i',
      year: 2018,
      color: 'Black',
      vin: 'WBA8E9G55JNU23003',
      mileage: 81040,
      customer: customers[2]._id,
    },
    {
      licensePlate: 'FRD-3320',
      make: 'Ford',
      model: 'F-150',
      year: 2020,
      color: 'White',
      vin: '1FTEW1EP4LFA23004',
      mileage: 45500,
      customer: customers[3]._id,
    },
  ]);

  await Promise.all(
    vehicles.map((vehicle) =>
      Customer.findByIdAndUpdate(vehicle.customer, { $addToSet: { vehicles: vehicle._id } })
    )
  );

  const jobs = await ServiceRequest.create([
    {
      requestNumber: 'SR-1001',
      vehicle: vehicles[0]._id,
      customer: customers[0]._id,
      description: 'Oil change and brake inspection',
      status: 'completed',
      priority: 'low',
      estimatedCost: 180,
      actualCost: 210,
      completedDate: monthsAgo(5),
      assignedMechanic: mechanic._id,
      createdBy: receptionist._id,
      services: [{ name: 'Oil service', description: 'Synthetic oil and filter', cost: 89, duration: 1 }],
      partsUsed: [{ name: 'Oil filter', quantity: 1, unitPrice: 18, total: 18 }, { name: 'Brake pads', quantity: 1, unitPrice: 103, total: 103 }],
    },
    {
      requestNumber: 'SR-1002',
      vehicle: vehicles[1]._id,
      customer: customers[1]._id,
      description: 'AC recharge and cabin filter',
      status: 'completed',
      priority: 'medium',
      estimatedCost: 240,
      actualCost: 265,
      completedDate: monthsAgo(3),
      assignedMechanic: mechanic._id,
      createdBy: manager._id,
      services: [{ name: 'AC service', cost: 160, duration: 1.5 }],
      partsUsed: [{ name: 'Cabin filter', quantity: 1, unitPrice: 35, total: 35 }],
    },
    {
      requestNumber: 'SR-1003',
      vehicle: vehicles[2]._id,
      customer: customers[2]._id,
      description: 'Check engine light and coolant leak',
      status: 'in_progress',
      priority: 'high',
      estimatedCost: 640,
      estimatedCompletion: new Date(Date.now() + 2 * 86400000),
      assignedMechanic: mechanic._id,
      createdBy: admin._id,
      services: [{ name: 'Diagnostics', cost: 120, duration: 1 }],
      partsUsed: [],
      notes: 'Waiting on pressure test results',
    },
    {
      requestNumber: 'SR-1004',
      vehicle: vehicles[3]._id,
      customer: customers[3]._id,
      description: 'Front alignment after curb impact',
      status: 'pending',
      priority: 'urgent',
      estimatedCost: 320,
      createdBy: receptionist._id,
      services: [{ name: 'Wheel alignment', cost: 149, duration: 1 }],
    },
    {
      requestNumber: 'SR-1005',
      vehicle: vehicles[0]._id,
      customer: customers[0]._id,
      description: 'Battery replacement',
      status: 'completed',
      priority: 'medium',
      actualCost: 189,
      completedDate: monthsAgo(0),
      assignedMechanic: mechanic._id,
      createdBy: receptionist._id,
      services: [{ name: 'Battery install', cost: 45, duration: 0.5 }],
      partsUsed: [{ name: 'AGM battery', quantity: 1, unitPrice: 144, total: 144 }],
    },
  ]);

  await Promise.all(
    jobs.map((job) => Vehicle.findByIdAndUpdate(job.vehicle, { $addToSet: { serviceHistory: job._id } }))
  );

  console.log('Database seeded successfully');
  console.log('Login with admin@garage.com / Admin@123');
};

const seedIfEmpty = async () => {
  const count = await User.countDocuments();
  if (count === 0) {
    await seedDatabase();
  }
};

if (require.main === module) {
  const { connectDB, disconnectDB } = require('../config/database');
  connectDB()
    .then(() => seedDatabase())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, seedIfEmpty };
