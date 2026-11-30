import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getDisplayFirstName } from '../utils/validateName';
import { CheckSquare, BookOpen, Code2, Briefcase, Building2, TrendingUp, Clock, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const motivations = [
  "Every expert was once a beginner. Keep going! 💪",
  "Success is the sum of small efforts repeated day in and day out. 🚀",
  "The secret of getting ahead is getting started. ⚡",
  "Your future is created by what you do today, not tomorrow. 🌟",
  "Code is like humor. When you have to explain it, it's bad. Keep it simple! 😄",
];

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="card flex items-center gap-4">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const motivation = motivations[new Date().getDay() % motivations.length];

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then(res => setData(res.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const markTaskDone = async (taskId) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: 'Completed' });
      toast.success('Task marked as completed!');
      // Refresh
      const res = await api.get('/analytics/dashboard');
      setData(res.data.data);
    } catch {
      toast.error('Failed to update task');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  const taskCompletion = data?.tasks?.total > 0
    ? Math.round((data.tasks.completed / data.tasks.total) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold flex items-center gap-1.5 min-w-0">
          <span className="shrink-0">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'},
          </span>
          <span className="truncate max-w-[16rem] sm:max-w-md" title={user?.name}>
            {getDisplayFirstName(user?.name)}
          </span>
          <span className="shrink-0">! 👋</span>
        </h1>
        <p className="text-indigo-100 mt-1 text-sm">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        <p className="text-indigo-200 mt-3 text-sm italic">"{motivation}"</p>
      </div>

      {/* Stats Row 1 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={CheckSquare} label="Total Tasks" value={data?.tasks?.total || 0} color="bg-indigo-500" />
        <StatCard icon={CheckCircle2} label="Completed" value={data?.tasks?.completed || 0} color="bg-green-500" />
        <StatCard icon={Clock} label="Pending" value={data?.tasks?.pending || 0} color="bg-amber-500" />
        <StatCard icon={AlertCircle} label="Overdue" value={data?.tasks?.overdue || 0} color="bg-red-500" />
      </div>

      {/* Stats Row 2 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={BookOpen} label="Learning Goals" value={data?.learning?.total || 0} color="bg-violet-500" sub={`${data?.learning?.completed || 0} completed`} />
        <StatCard icon={Code2} label="DSA Solved" value={data?.dsa?.total || 0} color="bg-blue-500" sub={`E:${data?.dsa?.easy||0} M:${data?.dsa?.medium||0} H:${data?.dsa?.hard||0}`} />
        <StatCard icon={Briefcase} label="Applications" value={data?.applications?.total || 0} color="bg-orange-500" sub={`${data?.applications?.active||0} active`} />
        <StatCard icon={Building2} label="Company Drives" value={data?.drives?.scheduled || 0} color="bg-teal-500" sub="upcoming" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task Progress */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-600" /> Task Progress
          </h3>
          <div className="text-center mb-3">
            <span className="text-3xl font-bold text-indigo-600">{taskCompletion}%</span>
            <p className="text-sm text-gray-500">completion rate</p>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3">
            <div
              className="bg-indigo-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${taskCompletion}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>{data?.tasks?.completed || 0} done</span>
            <span>{data?.tasks?.total || 0} total</span>
          </div>
        </div>

        {/* Today's Tasks */}
        <div className="card lg:col-span-2">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" /> Today's Tasks
          </h3>
          {data?.tasks?.today?.length === 0 ? (
            <div className="text-center py-6 text-gray-400">
              <CheckSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No tasks due today</p>
            </div>
          ) : (
            <div className="space-y-2">
              {data.tasks.today.map(task => (
                <div key={task._id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <button
                    onClick={() => markTaskDone(task._id)}
                    className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                      task.status === 'Completed' ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-indigo-500'
                    }`}
                  >
                    {task.status === 'Completed' && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${task.status === 'Completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-gray-400">{task.category}</p>
                  </div>
                  <span className={`badge text-xs ${
                    task.priority === 'High' ? 'bg-red-100 text-red-700' :
                    task.priority === 'Medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-green-100 text-green-700'
                  }`}>{task.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Drives */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-indigo-600" /> Upcoming Company Drives
          </h3>
          {data?.drives?.upcoming?.length === 0 ? (
            <div className="text-center py-6 text-gray-400">
              <Building2 className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No upcoming drives</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.drives.upcoming.map(drive => (
                <div key={drive._id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100">
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                    {drive.companyName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{drive.companyName}</p>
                    <p className="text-xs text-gray-500">{drive.jobRole}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-gray-700">{new Date(drive.driveDate).toLocaleDateString('en-IN')}</p>
                    <span className={`badge text-xs ${
                      drive.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                    }`}>{drive.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* DSA Progress */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-indigo-600" /> DSA Progress
          </h3>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Easy', value: data?.dsa?.easy || 0, color: 'text-green-600 bg-green-50' },
              { label: 'Medium', value: data?.dsa?.medium || 0, color: 'text-amber-600 bg-amber-50' },
              { label: 'Hard', value: data?.dsa?.hard || 0, color: 'text-red-600 bg-red-50' },
            ].map(d => (
              <div key={d.label} className={`rounded-xl p-3 text-center ${d.color}`}>
                <p className="text-xl font-bold">{d.value}</p>
                <p className="text-xs font-medium">{d.label}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500 text-center">
            Total: <span className="font-bold text-indigo-600">{data?.dsa?.total || 0}</span> problems solved
          </p>

          {/* Topic breakdown */}
          {data?.dsa?.topics?.length > 0 && (
            <div className="mt-4 space-y-2">
              {data.dsa.topics.slice(0, 4).map(t => (
                <div key={t._id} className="flex items-center gap-2">
                  <span className="text-xs text-gray-600 w-28 truncate">{t._id}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                    <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${Math.min(100, (t.count / (data.dsa.total || 1)) * 100)}%` }} />
                  </div>
                  <span className="text-xs text-gray-500">{t.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
