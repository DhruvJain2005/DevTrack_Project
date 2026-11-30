const LearningGoal = require('../models/LearningGoal');

const getLearningGoals = async (req, res, next) => {
  try {
    const goals = await LearningGoal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: goals.length, data: goals });
  } catch (error) { next(error); }
};

const createLearningGoal = async (req, res, next) => {
  try {
    const goal = await LearningGoal.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: goal });
  } catch (error) { next(error); }
};

const updateLearningGoal = async (req, res, next) => {
  try {
    const goal = await LearningGoal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!goal) return res.status(404).json({ success: false, message: 'Learning goal not found' });
    res.json({ success: true, data: goal });
  } catch (error) { next(error); }
};

const deleteLearningGoal = async (req, res, next) => {
  try {
    const goal = await LearningGoal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Learning goal not found' });
    res.json({ success: true, message: 'Learning goal deleted' });
  } catch (error) { next(error); }
};

module.exports = { getLearningGoals, createLearningGoal, updateLearningGoal, deleteLearningGoal };
