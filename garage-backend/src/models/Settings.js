const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    garageName: { type: String, default: 'Apex Garage' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    currency: { type: String, enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'], default: 'USD' },
    taxRate: { type: Number, default: 0, min: 0, max: 100 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
