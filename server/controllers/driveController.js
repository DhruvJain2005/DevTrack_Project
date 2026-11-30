const CompanyDrive = require('../models/CompanyDrive');

const getDrives = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = { user: req.user._id };
    if (status) query.status = status;
    const drives = await CompanyDrive.find(query).sort({ driveDate: 1 });
    res.json({ success: true, count: drives.length, data: drives });
  } catch (error) { next(error); }
};

const createDrive = async (req, res, next) => {
  try {
    const drive = await CompanyDrive.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: drive });
  } catch (error) { next(error); }
};

const updateDrive = async (req, res, next) => {
  try {
    const drive = await CompanyDrive.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });
    res.json({ success: true, data: drive });
  } catch (error) { next(error); }
};

const deleteDrive = async (req, res, next) => {
  try {
    const drive = await CompanyDrive.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });
    res.json({ success: true, message: 'Drive deleted' });
  } catch (error) { next(error); }
};

module.exports = { getDrives, createDrive, updateDrive, deleteDrive };
