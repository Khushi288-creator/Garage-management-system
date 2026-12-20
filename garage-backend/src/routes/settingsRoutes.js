const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { settingsValidation } = require('../utils/validators');

const router = express.Router();

/**
 * @swagger
 * /settings:
 *   get:
 *     summary: Garage settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Settings document
 *   put:
 *     summary: Update garage settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Updated settings
 */
router.get('/', protect, getSettings);
router.put('/', protect, authorize('admin', 'manager'), settingsValidation, validate, updateSettings);

module.exports = router;
