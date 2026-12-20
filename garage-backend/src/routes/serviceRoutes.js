const express = require('express');
const {
  getServices,
  getService,
  createService,
  updateService,
  updateStatus,
  deleteService,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { serviceValidation, idParam } = require('../utils/validators');
const { body } = require('express-validator');

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: ServiceRequests
 *   description: Repair jobs
 * /services:
 *   get:
 *     summary: List service requests
 *     tags: [ServiceRequests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: priority
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Service page
 *   post:
 *     summary: Open a service request
 *     tags: [ServiceRequests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Created
 */
router
  .route('/')
  .get(getServices)
  .post(authorize('admin', 'manager', 'receptionist'), serviceValidation, validate, createService);

router.patch(
  '/:id/status',
  authorize('admin', 'manager', 'mechanic', 'receptionist'),
  idParam,
  body('status').notEmpty().withMessage('Status is required'),
  validate,
  updateStatus
);

router
  .route('/:id')
  .get(idParam, validate, getService)
  .put(authorize('admin', 'manager', 'receptionist'), idParam, serviceValidation, validate, updateService)
  .delete(authorize('admin', 'manager'), idParam, validate, deleteService);

module.exports = router;
