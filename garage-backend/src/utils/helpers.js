const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePaging = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
};

const normalizeParts = (parts = []) =>
  parts
    .filter((part) => part && part.name)
    .map((part) => {
      const quantity = Number(part.quantity) || 0;
      const unitPrice = Number(part.unitPrice) || 0;
      return {
        name: part.name,
        quantity,
        unitPrice,
        total: Number(part.total) || quantity * unitPrice,
      };
    });

const normalizeServices = (services = []) =>
  services
    .filter((service) => service && service.name)
    .map((service) => ({
      name: service.name,
      description: service.description || '',
      cost: Number(service.cost) || 0,
      duration: Number(service.duration) || 0,
    }));

const lineTotal = (services = [], parts = []) => {
  const servicesTotal = services.reduce((sum, service) => sum + (Number(service.cost) || 0), 0);
  const partsTotal = parts.reduce((sum, part) => sum + (Number(part.total) || 0), 0);
  return servicesTotal + partsTotal;
};

const emitNotification = (req, payload) => {
  const io = req.app.get('io');
  if (io) {
    io.emit('notification', { ...payload, createdAt: new Date().toISOString() });
  }
};

module.exports = {
  escapeRegex,
  parsePaging,
  normalizeParts,
  normalizeServices,
  lineTotal,
  emitNotification,
};
