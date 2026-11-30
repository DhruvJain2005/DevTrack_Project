const PlacementApplication = require('../models/PlacementApplication');

const getApplications = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let query = { user: req.user._id };
    if (status) query.status = status;
    if (search) query.companyName = { $regex: search, $options: 'i' };
    const applications = await PlacementApplication.find(query).sort({ applicationDate: -1 });
    res.json({ success: true, count: applications.length, data: applications });
  } catch (error) { next(error); }
};

const createApplication = async (req, res, next) => {
  try {
    const application = await PlacementApplication.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: application });
  } catch (error) { next(error); }
};

const updateApplication = async (req, res, next) => {
  try {
    const application = await PlacementApplication.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: application });
  } catch (error) { next(error); }
};

const deleteApplication = async (req, res, next) => {
  try {
    const application = await PlacementApplication.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, message: 'Application deleted' });
  } catch (error) { next(error); }
};

module.exports = { getApplications, createApplication, updateApplication, deleteApplication };
