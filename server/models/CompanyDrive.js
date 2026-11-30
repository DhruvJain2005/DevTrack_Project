const mongoose = require('mongoose');

const companyDriveSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: [true, 'Company name is required'], trim: true },
  jobRole: { type: String, required: [true, 'Job role is required'], trim: true },
  driveDate: { type: Date, required: [true, 'Drive date is required'] },
  description: { type: String, default: '' },
  eligibilityCriteria: { type: String, default: '' },
  package: { type: String, default: '' },
  noticeLink: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Scheduled', 'Rescheduled', 'Cancelled', 'Completed'],
    default: 'Scheduled',
  },
  notes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('CompanyDrive', companyDriveSchema);
