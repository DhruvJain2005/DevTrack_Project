const mongoose = require('mongoose');

const learningGoalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillName: { type: String, required: [true, 'Skill name is required'], trim: true },
  description: { type: String, default: '' },
  category: {
    type: String,
    enum: ['Programming Languages', 'Data Structures and Algorithms', 'Web Development', 'Backend Development', 'Database Management', 'Cloud Computing', 'DevOps', 'Aptitude', 'Other'],
    default: 'Other',
  },
  startDate: { type: Date, default: Date.now },
  targetDate: { type: Date },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed'],
    default: 'Not Started',
  },
  topics: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('LearningGoal', learningGoalSchema);
