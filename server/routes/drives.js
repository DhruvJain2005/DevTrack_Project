const express = require('express');
const router = express.Router();
const { getDrives, createDrive, updateDrive, deleteDrive } = require('../controllers/driveController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getDrives).post(createDrive);
router.route('/:id').put(updateDrive).delete(deleteDrive);

module.exports = router;
