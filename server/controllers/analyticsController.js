const Task = require('../models/Task');
const LearningGoal = require('../models/LearningGoal');
const DSAProblem = require('../models/DSAProblem');
const PlacementApplication = require('../models/PlacementApplication');
const CompanyDrive = require('../models/CompanyDrive');

const getDashboardAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Tasks
    const totalTasks = await Task.countDocuments({ user: userId });
    const completedTasks = await Task.countDocuments({ user: userId, status: 'Completed' });
    const pendingTasks = await Task.countDocuments({ user: userId, status: { $ne: 'Completed' } });
    const overdueTasks = await Task.countDocuments({ user: userId, status: { $ne: 'Completed' }, dueDate: { $lt: now } });
    const todayStart = new Date(); todayStart.setHours(0,0,0,0);
    const todayEnd = new Date(); todayEnd.setHours(23,59,59,999);
    const todayTasks = await Task.find({ user: userId, dueDate: { $gte: todayStart, $lte: todayEnd } }).sort({ priority: -1 });

    // Learning
    const totalGoals = await LearningGoal.countDocuments({ user: userId });
    const completedGoals = await LearningGoal.countDocuments({ user: userId, status: 'Completed' });
    const learningGoals = await LearningGoal.find({ user: userId });
    const avgProgress = learningGoals.length > 0 ? Math.round(learningGoals.reduce((a, g) => a + g.progress, 0) / learningGoals.length) : 0;

    // DSA
    const totalDSA = await DSAProblem.countDocuments({ user: userId });
    const easyDSA = await DSAProblem.countDocuments({ user: userId, difficulty: 'Easy' });
    const mediumDSA = await DSAProblem.countDocuments({ user: userId, difficulty: 'Medium' });
    const hardDSA = await DSAProblem.countDocuments({ user: userId, difficulty: 'Hard' });

    // DSA topic breakdown
    const dsaTopics = await DSAProblem.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$topic', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Applications
    const totalApps = await PlacementApplication.countDocuments({ user: userId });
    const activeApps = await PlacementApplication.countDocuments({ user: userId, status: { $nin: ['Selected', 'Rejected'] } });
    const interviews = await PlacementApplication.countDocuments({ user: userId, status: { $in: ['Technical Interview', 'HR Interview'] } });
    const selected = await PlacementApplication.countDocuments({ user: userId, status: 'Selected' });
    const rejected = await PlacementApplication.countDocuments({ user: userId, status: 'Rejected' });

    // Drives
    const totalDrives = await CompanyDrive.countDocuments({ user: userId });
    const scheduledDrives = await CompanyDrive.countDocuments({ user: userId, status: 'Scheduled' });
    const rescheduledDrives = await CompanyDrive.countDocuments({ user: userId, status: 'Rescheduled' });
    const cancelledDrives = await CompanyDrive.countDocuments({ user: userId, status: 'Cancelled' });
    const completedDrives = await CompanyDrive.countDocuments({ user: userId, status: 'Completed' });
    const upcomingDrives = await CompanyDrive.find({
      user: userId, status: { $in: ['Scheduled', 'Rescheduled'] }, driveDate: { $gte: now }
    }).sort({ driveDate: 1 }).limit(5);

    // Recent activities
    const recentTasks = await Task.find({ user: userId, status: 'Completed' }).sort({ updatedAt: -1 }).limit(5);
    const recentDSA = await DSAProblem.find({ user: userId }).sort({ createdAt: -1 }).limit(5);

    res.json({
      success: true,
      data: {
        tasks: { total: totalTasks, completed: completedTasks, pending: pendingTasks, overdue: overdueTasks, today: todayTasks },
        learning: { total: totalGoals, completed: completedGoals, avgProgress },
        dsa: { total: totalDSA, easy: easyDSA, medium: mediumDSA, hard: hardDSA, topics: dsaTopics },
        applications: { total: totalApps, active: activeApps, interviews, selected, rejected },
        drives: { total: totalDrives, scheduled: scheduledDrives, rescheduled: rescheduledDrives, cancelled: cancelledDrives, completed: completedDrives, upcoming: upcomingDrives },
        recent: { tasks: recentTasks, dsa: recentDSA },
      },
    });
  } catch (error) { next(error); }
};

const getProgressAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const tasks = await Task.find({ user: userId });
    const goals = await LearningGoal.find({ user: userId });
    const dsa = await DSAProblem.find({ user: userId });
    const apps = await PlacementApplication.find({ user: userId });
    const drives = await CompanyDrive.find({ user: userId });

    // Task category breakdown
    const taskCategories = tasks.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + 1;
      return acc;
    }, {});

    // App status breakdown
    const appStatuses = apps.reduce((acc, a) => {
      acc[a.status] = (acc[a.status] || 0) + 1;
      return acc;
    }, {});

    // Drive status breakdown
    const driveStatuses = drives.reduce((acc, d) => {
      acc[d.status] = (acc[d.status] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        taskCategories,
        appStatuses,
        driveStatuses,
        learningGoals: goals.map(g => ({ name: g.skillName, progress: g.progress, status: g.status })),
        dsaByDifficulty: { Easy: dsa.filter(d => d.difficulty === 'Easy').length, Medium: dsa.filter(d => d.difficulty === 'Medium').length, Hard: dsa.filter(d => d.difficulty === 'Hard').length },
      },
    });
  } catch (error) { next(error); }
};

module.exports = { getDashboardAnalytics, getProgressAnalytics };
