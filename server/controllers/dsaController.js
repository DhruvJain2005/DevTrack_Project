const DSAProblem = require('../models/DSAProblem');

const getDSAProblems = async (req, res, next) => {
  try {
    const { difficulty, topic, platform, search } = req.query;
    let query = { user: req.user._id };
    if (difficulty) query.difficulty = difficulty;
    if (topic) query.topic = topic;
    if (platform) query.platform = platform;
    if (search) query.problemName = { $regex: search, $options: 'i' };
    const problems = await DSAProblem.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: problems.length, data: problems });
  } catch (error) { next(error); }
};

const createDSAProblem = async (req, res, next) => {
  try {
    const problem = await DSAProblem.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: problem });
  } catch (error) { next(error); }
};

const updateDSAProblem = async (req, res, next) => {
  try {
    const problem = await DSAProblem.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!problem) return res.status(404).json({ success: false, message: 'DSA problem not found' });
    res.json({ success: true, data: problem });
  } catch (error) { next(error); }
};

const deleteDSAProblem = async (req, res, next) => {
  try {
    const problem = await DSAProblem.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!problem) return res.status(404).json({ success: false, message: 'DSA problem not found' });
    res.json({ success: true, message: 'DSA problem deleted' });
  } catch (error) { next(error); }
};

module.exports = { getDSAProblems, createDSAProblem, updateDSAProblem, deleteDSAProblem };
