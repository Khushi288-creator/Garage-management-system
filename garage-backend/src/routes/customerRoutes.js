const express = require('express');
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { customerValidation, idParam } = require('../utils/validators');

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Customers
 *   description: Customer records
 * /customers:
 *   get:
 *     summary: List customers
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Customer page
 *   post:
 *     summary: Create a customer
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Created
 */
router
  .route('/')
  .get(authorize('admin', 'manager', 'receptionist', 'mechanic'), getCustomers)
  .post(authorize('admin', 'manager', 'receptionist'), customerValidation, validate, createCustomer);

/**
 * @swagger
 * /customers/{id}:
 *   get:
 *     summary: Get a customer
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Customer
 */
router
  .route('/:id')
  .get(authorize('admin', 'manager', 'receptionist', 'mechanic'), idParam, validate, getCustomer)
  .put(authorize('admin', 'manager', 'receptionist'), idParam, customerValidation, validate, updateCustomer)
  .delete(authorize('admin', 'manager'), idParam, validate, deleteCustomer);

module.exports = router;
