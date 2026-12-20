const Customer = require('../models/Customer');
const Vehicle = require('../models/Vehicle');
const { escapeRegex, parsePaging } = require('../utils/helpers');

const getCustomers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const { page, limit, skip } = parsePaging(req.query);
    const query = {};

    if (search) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { firstName: { $regex: term, $options: 'i' } },
        { lastName: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
        { phone: { $regex: term, $options: 'i' } },
      ];
    }

    const [customers, total] = await Promise.all([
      Customer.find(query).populate('vehicles').sort({ createdAt: -1 }).limit(limit).skip(skip),
      Customer.countDocuments(query),
    ]);

    res.json({
      customers,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      currentPage: page,
    });
  } catch (error) {
    next(error);
  }
};

const getCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).populate({
      path: 'vehicles',
      populate: {
        path: 'serviceHistory',
        options: { sort: { createdAt: -1 }, limit: 5 },
      },
    });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  } catch (error) {
    next(error);
  }
};

const createCustomer = async (req, res, next) => {
  try {
    const { vehicles, ...data } = req.body;
    if (!data.email) delete data.email;
    const customer = await Customer.create(data);
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
};

const updateCustomer = async (req, res, next) => {
  try {
    const { vehicles, ...data } = req.body;
    if (data.email === '') data.email = undefined;
    const customer = await Customer.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    }).populate('vehicles');
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  } catch (error) {
    next(error);
  }
};

const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    const vehicleCount = await Vehicle.countDocuments({ customer: customer._id });
    if (vehicleCount > 0) {
      return res.status(400).json({ message: 'Remove this customer’s vehicles before deleting the customer' });
    }
    await customer.deleteOne();
    res.json({ message: 'Customer removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
