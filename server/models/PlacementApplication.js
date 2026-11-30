const mongoose = require('mongoose');

const placementApplicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: [true, 'Company name is required'], trim: true },
  jobRole: { type: String, required: [true, 'Job role is required'], trim: true },
  jobType: {
    type: String,
    enum: ['Full-Time', 'Internship', 'Part-Time', 'Contract'],
    default: 'Full-Time',
  },
  applicationDate: { type: Date, default: Date.now },
  applicationDeadline: { type: Date },
  package: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Interested', 'Applied', 'Online Assessment', 'Technical Interview', 'HR Interview', 'Selected', 'Rejected', 'On Hold'],
    default: 'Interested',
  },
  notes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('PlacementApplication', placementApplicationSchema);
