const ServiceRequest = require('../models/ServiceRequest');
const Vehicle = require('../models/Vehicle');
const Customer = require('../models/Customer');
const {
  escapeRegex,
  parsePaging,
  normalizeParts,
  normalizeServices,
  lineTotal,
  emitNotification,
} = require('../utils/helpers');

const populateService = (query) =>
  query
    .populate('vehicle', 'licensePlate make model year color image')
    .populate('customer', 'firstName lastName phone email')
    .populate('assignedMechanic', 'username email role')
    .populate('createdBy', 'username role');

const preparePayload = (body, user) => {
  const services = normalizeServices(body.services);
  const partsUsed = normalizeParts(body.partsUsed);
  const payload = {
    ...body,
    services,
    partsUsed,
  };
  if (!payload.assignedMechanic) delete payload.assignedMechanic;
  if (!payload.estimatedCompletion) delete payload.estimatedCompletion;
  if (payload.estimatedCost === '' || payload.estimatedCost === undefined) delete payload.estimatedCost;
  if (payload.actualCost === '' || payload.actualCost === undefined) delete payload.actualCost;
  if (payload.status === 'completed' && !payload.completedDate) {
    payload.completedDate = new Date();
  }
  if (payload.status === 'completed' && (payload.actualCost === undefined || payload.actualCost === null)) {
    payload.actualCost = lineTotal(services, partsUsed);
  }
  if (user && !payload.createdBy) payload.createdBy = user._id;
  delete payload.requestNumber;
  return payload;
};

const getServices = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePaging(req.query);
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.priority) query.priority = req.query.priority;
    if (req.query.customer) query.customer = req.query.customer;
    if (req.query.vehicle) query.vehicle = req.query.vehicle;
    if (req.query.search) {
      const term = escapeRegex(req.query.search.trim());
      query.$or = [
        { requestNumber: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { notes: { $regex: term, $options: 'i' } },
      ];
    }

    const [services, total] = await Promise.all([
      populateService(ServiceRequest.find(query).sort({ createdAt: -1 }).limit(limit).skip(skip)),
      ServiceRequest.countDocuments(query),
    ]);

    res.json({
      services,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      currentPage: page,
    });
  } catch (error) {
    next(error);
  }
};

const getService = async (req, res, next) => {
  try {
    const service = await populateService(ServiceRequest.findById(req.params.id));
    if (!service) return res.status(404).json({ message: 'Service request not found' });
    res.json(service);
  } catch (error) {
    next(error);
  }
};

const createService = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.body.vehicle);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    const customerId = req.body.customer || vehicle.customer;
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    if (String(vehicle.customer) !== String(customer._id)) {
      return res.status(400).json({ message: 'Selected vehicle does not belong to this customer' });
    }

    const payload = preparePayload({ ...req.body, customer: customer._id, vehicle: vehicle._id }, req.user);
    const service = await ServiceRequest.create(payload);
    await Vehicle.findByIdAndUpdate(vehicle._id, { $addToSet: { serviceHistory: service._id } });
    const populated = await populateService(ServiceRequest.findById(service._id));

    emitNotification(req, {
      title: 'New service request',
      message: `${populated.requestNumber} opened for ${vehicle.licensePlate}`,
      type: 'service',
      id: populated._id,
    });

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const existing = await ServiceRequest.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Service request not found' });

    const vehicleId = req.body.vehicle || existing.vehicle;
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    const customerId = req.body.customer || vehicle.customer;
    if (String(vehicle.customer) !== String(customerId)) {
      return res.status(400).json({ message: 'Selected vehicle does not belong to this customer' });
    }

    const payload = preparePayload({ ...req.body, customer: customerId, vehicle: vehicleId }, null);
    delete payload.createdBy;
    delete payload.requestNumber;

    const service = await ServiceRequest.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (String(existing.vehicle) !== String(vehicleId)) {
      await Vehicle.findByIdAndUpdate(existing.vehicle, { $pull: { serviceHistory: service._id } });
      await Vehicle.findByIdAndUpdate(vehicleId, { $addToSet: { serviceHistory: service._id } });
    }

    const populated = await populateService(ServiceRequest.findById(service._id));
    if (existing.status !== populated.status) {
      emitNotification(req, {
        title: 'Service status updated',
        message: `${populated.requestNumber} is now ${String(populated.status).replace(/_/g, ' ')}`,
        type: 'status',
        id: populated._id,
      });
    }
    res.json(populated);
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'diagnosing', 'waiting_parts', 'in_progress', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const update = { status };
    if (status === 'completed') update.completedDate = new Date();
    const existing = await ServiceRequest.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Service request not found' });
    if (status === 'completed' && (existing.actualCost === undefined || existing.actualCost === null)) {
      update.actualCost = lineTotal(existing.services, existing.partsUsed);
    }
    await ServiceRequest.findByIdAndUpdate(req.params.id, update, { runValidators: true });
    const populated = await populateService(ServiceRequest.findById(req.params.id));
    emitNotification(req, {
      title: 'Service status updated',
      message: `${populated.requestNumber} is now ${status.replace(/_/g, ' ')}`,
      type: 'status',
      id: populated._id,
    });
    res.json(populated);
  } catch (error) {
    next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const service = await ServiceRequest.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service request not found' });
    await Vehicle.findByIdAndUpdate(service.vehicle, { $pull: { serviceHistory: service._id } });
    await service.deleteOne();
    res.json({ message: 'Service request removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getServices,
  getService,
  createService,
  updateService,
  updateStatus,
  deleteService,
};
