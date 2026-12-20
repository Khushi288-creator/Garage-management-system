const { body, param } = require('express-validator');

const roles = ['admin', 'manager', 'mechanic', 'receptionist'];
const makes = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'BMW', 'Mercedes', 'Other'];
const statuses = ['pending', 'diagnosing', 'waiting_parts', 'in_progress', 'completed', 'cancelled'];
const priorities = ['low', 'medium', 'high', 'urgent'];

const registerValidation = [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(roles).withMessage('Invalid role'),
];

const loginValidation = [
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const profileValidation = [
  body('username').optional().trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
  body('email').optional().isEmail().withMessage('A valid email is required').normalizeEmail(),
];

const passwordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
];

const customerValidation = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Invalid email format').normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9+\-()\s]{7,20}$/)
    .withMessage('Enter a valid phone number'),
  body('address.street').optional({ checkFalsy: true }).isString(),
  body('address.city').optional({ checkFalsy: true }).isString(),
  body('address.state').optional({ checkFalsy: true }).isString(),
  body('address.zipCode').optional({ checkFalsy: true }).isString(),
  body('notes').optional({ checkFalsy: true }).isString(),
];

const vehicleValidation = [
  body('licensePlate').trim().notEmpty().withMessage('License plate is required'),
  body('make').isIn(makes).withMessage('Select a valid vehicle make'),
  body('model').trim().notEmpty().withMessage('Model is required'),
  body('year')
    .optional({ checkFalsy: true })
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage(`Year must be between 1990 and ${new Date().getFullYear() + 1}`),
  body('color').optional({ checkFalsy: true }).isString(),
  body('vin').optional({ checkFalsy: true }).isString().isLength({ min: 6 }).withMessage('VIN looks too short'),
  body('mileage').optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage('Mileage must be a positive number'),
  body('customer').notEmpty().withMessage('Customer is required').isMongoId().withMessage('Invalid customer'),
];

const serviceValidation = [
  body('vehicle').notEmpty().withMessage('Vehicle is required').isMongoId().withMessage('Invalid vehicle'),
  body('customer').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid customer'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('status').optional().isIn(statuses).withMessage('Invalid status'),
  body('priority').optional().isIn(priorities).withMessage('Invalid priority'),
  body('estimatedCost').optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage('Estimated cost must be positive'),
  body('actualCost').optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage('Actual cost must be positive'),
  body('estimatedCompletion').optional({ checkFalsy: true }).isISO8601().withMessage('Invalid completion date'),
  body('assignedMechanic').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid mechanic'),
  body('services').optional().isArray(),
  body('partsUsed').optional().isArray(),
  body('notes').optional({ checkFalsy: true }).isString(),
];

const settingsValidation = [
  body('garageName').optional().trim().notEmpty().withMessage('Garage name is required'),
  body('phone').optional({ checkFalsy: true }).isString(),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Invalid garage email'),
  body('address').optional({ checkFalsy: true }).isString(),
  body('currency').optional().isIn(['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD']).withMessage('Unsupported currency'),
  body('taxRate').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax rate must be between 0 and 100'),
];

const idParam = [param('id').isMongoId().withMessage('Invalid id')];

module.exports = {
  roles,
  makes,
  statuses,
  priorities,
  registerValidation,
  loginValidation,
  profileValidation,
  passwordValidation,
  customerValidation,
  vehicleValidation,
  serviceValidation,
  settingsValidation,
  idParam,
};
