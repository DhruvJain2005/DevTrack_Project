const express = require('express');
const router = express.Router();
const { getLearningGoals, createLearningGoal, updateLearningGoal, deleteLearningGoal } = require('../controllers/learningController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getLearningGoals).post(createLearningGoal);
router.route('/:id').put(updateLearningGoal).delete(deleteLearningGoal);

module.exports = router;
