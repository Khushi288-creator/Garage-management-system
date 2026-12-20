const express = require('express');
const {
  getVehicles,
  getVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  uploadVehicleImage,
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { vehicleValidation, idParam } = require('../utils/validators');

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Vehicles
 *   description: Vehicles in the shop
 * /vehicles:
 *   get:
 *     summary: List vehicles
 *     tags: [Vehicles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: make
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Vehicle page
 *   post:
 *     summary: Create a vehicle
 *     tags: [Vehicles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Created
 */
router
  .route('/')
  .get(getVehicles)
  .post(authorize('admin', 'manager', 'receptionist'), vehicleValidation, validate, createVehicle);

router.post(
  '/:id/image',
  authorize('admin', 'manager', 'receptionist'),
  idParam,
  validate,
  upload.single('image'),
  uploadVehicleImage
);

router
  .route('/:id')
  .get(idParam, validate, getVehicle)
  .put(authorize('admin', 'manager', 'receptionist'), idParam, vehicleValidation, validate, updateVehicle)
  .delete(authorize('admin', 'manager'), idParam, validate, deleteVehicle);

module.exports = router;
