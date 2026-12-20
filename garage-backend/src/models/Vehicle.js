const mongoose = require('mongoose');

const currentYear = new Date().getFullYear();

const vehicleSchema = new mongoose.Schema(
  {
    licensePlate: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    make: {
      type: String,
      required: true,
      enum: ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'BMW', 'Mercedes', 'Other'],
    },
    model: { type: String, required: true, trim: true },
    year: { type: Number, min: 1990, max: currentYear + 1 },
    color: String,
    vin: { type: String, unique: true, sparse: true, uppercase: true, trim: true },
    mileage: Number,
    image: String,
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    serviceHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
