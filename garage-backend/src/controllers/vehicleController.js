const Vehicle = require('../models/Vehicle');
const Customer = require('../models/Customer');
const ServiceRequest = require('../models/ServiceRequest');
const { escapeRegex, parsePaging } = require('../utils/helpers');

const buildQuery = (queryParams) => {
  const query = {};
  if (queryParams.make) query.make = queryParams.make;
  if (queryParams.customer) query.customer = queryParams.customer;
  if (queryParams.year) query.year = Number(queryParams.year);
  if (queryParams.search) {
    const term = escapeRegex(queryParams.search.trim());
    query.$or = [
      { licensePlate: { $regex: term, $options: 'i' } },
      { model: { $regex: term, $options: 'i' } },
      { vin: { $regex: term, $options: 'i' } },
      { color: { $regex: term, $options: 'i' } },
    ];
  }
  return query;
};

const getVehicles = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePaging(req.query);
    const query = buildQuery(req.query);
    const [vehicles, total] = await Promise.all([
      Vehicle.find(query).populate('customer', 'firstName lastName phone email').sort({ createdAt: -1 }).limit(limit).skip(skip),
      Vehicle.countDocuments(query),
    ]);
    res.json({
      vehicles,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      currentPage: page,
    });
  } catch (error) {
    next(error);
  }
};

const getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('customer', 'firstName lastName phone email address')
      .populate({
        path: 'serviceHistory',
        options: { sort: { createdAt: -1 } },
      });
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    res.json(vehicle);
  } catch (error) {
    next(error);
  }
};

const linkCustomer = async (customerId, vehicleId, previousId) => {
  if (previousId && String(previousId) !== String(customerId)) {
    await Customer.findByIdAndUpdate(previousId, { $pull: { vehicles: vehicleId } });
  }
  await Customer.findByIdAndUpdate(customerId, { $addToSet: { vehicles: vehicleId } });
};

const createVehicle = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.body.customer);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const { serviceHistory, image, ...payload } = req.body;
    if (!payload.vin) delete payload.vin;
    if (payload.licensePlate) payload.licensePlate = payload.licensePlate.toUpperCase();

    const vehicle = await Vehicle.create(payload);
    await linkCustomer(customer._id, vehicle._id);
    const populated = await vehicle.populate('customer', 'firstName lastName phone email');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

const updateVehicle = async (req, res, next) => {
  try {
    const existing = await Vehicle.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Vehicle not found' });

    if (req.body.customer) {
      const customer = await Customer.findById(req.body.customer);
      if (!customer) return res.status(404).json({ message: 'Customer not found' });
    }

    const { serviceHistory, image, ...payload } = req.body;
    if (payload.vin === '') payload.vin = undefined;
    if (payload.licensePlate) payload.licensePlate = payload.licensePlate.toUpperCase();

    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).populate('customer', 'firstName lastName phone email');

    if (req.body.customer) {
      await linkCustomer(req.body.customer, vehicle._id, existing.customer);
    }
    res.json(vehicle);
  } catch (error) {
    next(error);
  }
};

const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    const openJobs = await ServiceRequest.countDocuments({
      vehicle: vehicle._id,
      status: { $nin: ['completed', 'cancelled'] },
    });
    if (openJobs > 0) {
      return res.status(400).json({ message: 'This vehicle still has open service requests' });
    }
    await Customer.findByIdAndUpdate(vehicle.customer, { $pull: { vehicles: vehicle._id } });
    await vehicle.deleteOne();
    res.json({ message: 'Vehicle removed' });
  } catch (error) {
    next(error);
  }
};

const uploadVehicleImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Image file is required' });
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { image: `/uploads/${req.file.filename}` },
      { new: true }
    ).populate('customer', 'firstName lastName phone email');
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    res.json(vehicle);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVehicles,
  getVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  uploadVehicleImage,
};
