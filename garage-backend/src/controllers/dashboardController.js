const Customer = require('../models/Customer');
const Vehicle = require('../models/Vehicle');
const ServiceRequest = require('../models/ServiceRequest');

const monthKey = (date) => {
  const value = new Date(date);
  return `${value.getFullYear()}-${value.getMonth()}`;
};

const getDashboard = async (req, res, next) => {
  try {
    const [totalCustomers, totalVehicles, openServiceRequests, completed, recentServices, recentCustomers] =
      await Promise.all([
        Customer.countDocuments(),
        Vehicle.countDocuments(),
        ServiceRequest.countDocuments({ status: { $nin: ['completed', 'cancelled'] } }),
        ServiceRequest.find({ status: 'completed' }).select('actualCost services partsUsed completedDate updatedAt'),
        ServiceRequest.find()
          .sort({ updatedAt: -1 })
          .limit(6)
          .populate('customer', 'firstName lastName')
          .populate('vehicle', 'licensePlate'),
        Customer.find().sort({ createdAt: -1 }).limit(4).select('firstName lastName createdAt'),
      ]);

    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        month: date.toLocaleString('en-US', { month: 'short' }),
        revenue: 0,
        services: 0,
      });
    }
    const lookup = new Map(months.map((item) => [item.key, item]));

    let monthlyRevenue = 0;
    const currentKey = `${now.getFullYear()}-${now.getMonth()}`;
    completed.forEach((job) => {
      const amount =
        job.actualCost ??
        (job.services || []).reduce((sum, item) => sum + (item.cost || 0), 0) +
          (job.partsUsed || []).reduce((sum, item) => sum + (item.total || 0), 0);
      const when = job.completedDate || job.updatedAt;
      const bucket = lookup.get(monthKey(when));
      if (bucket) {
        bucket.revenue += amount;
        bucket.services += 1;
      }
      if (monthKey(when) === currentKey) monthlyRevenue += amount;
    });

    const activity = [
      ...recentServices.map((job) => ({
        id: job._id,
        type: 'service',
        title: job.requestNumber,
        message: `${job.description} · ${job.vehicle?.licensePlate || 'vehicle'} · ${job.customer?.firstName || ''} ${job.customer?.lastName || ''}`.trim(),
        status: job.status,
        createdAt: job.updatedAt,
      })),
      ...recentCustomers.map((customer) => ({
        id: customer._id,
        type: 'customer',
        title: 'New customer',
        message: `${customer.firstName} ${customer.lastName} joined`,
        createdAt: customer.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8);

    const statusBreakdown = await ServiceRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      totalCustomers,
      totalVehicles,
      openServiceRequests,
      monthlyRevenue,
      revenueByMonth: months.map(({ month, revenue, services }) => ({
        month,
        revenue: Math.round(revenue * 100) / 100,
        services,
      })),
      statusBreakdown: statusBreakdown.map((item) => ({ status: item._id, count: item.count })),
      recentActivity: activity,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
