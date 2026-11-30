const mongoose = require('mongoose');

const dsaProblemSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problemName: { type: String, required: [true, 'Problem name is required'], trim: true },
  platform: {
    type: String,
    enum: ['LeetCode', 'GeeksforGeeks', 'CodeStudio', 'HackerRank', 'Other'],
    default: 'LeetCode',
  },
  problemLink: { type: String, default: '' },
  topic: {
    type: String,
    enum: ['Arrays', 'Strings', 'Two Pointers', 'Binary Search', 'Sorting', 'Hashing', 'Linked Lists', 'Stack', 'Queue', 'Recursion', 'Trees', 'Graphs', 'Dynamic Programming', 'Greedy', 'Backtracking', 'Other'],
    default: 'Arrays',
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  solvedDate: { type: Date, default: Date.now },
  notes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('DSAProblem', dsaProblemSchema);
