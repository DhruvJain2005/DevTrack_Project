const express = require('express');
const router = express.Router();
const { getDashboardAnalytics, getProgressAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard', getDashboardAnalytics);
router.get('/progress', getProgressAnalytics);

module.exports = router;
