const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema(
  {
    requestNumber: {
      type: String,
      unique: true,
      default() {
        return `SR-${Date.now()}`;
      },
    },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'diagnosing', 'waiting_parts', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    estimatedCost: Number,
    actualCost: Number,
    estimatedCompletion: Date,
    completedDate: Date,
    assignedMechanic: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    services: [
      {
        name: String,
        description: String,
        cost: Number,
        duration: Number,
      },
    ],
    partsUsed: [
      {
        name: String,
        quantity: Number,
        unitPrice: Number,
        total: Number,
      },
    ],
    notes: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

serviceRequestSchema.virtual('totalCost').get(function totalCost() {
  const servicesTotal = (this.services || []).reduce((sum, service) => sum + (service.cost || 0), 0);
  const partsTotal = (this.partsUsed || []).reduce((sum, part) => sum + (part.total || 0), 0);
  return servicesTotal + partsTotal;
});

serviceRequestSchema.set('toJSON', { virtuals: true });
serviceRequestSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
