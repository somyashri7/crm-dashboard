import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import API from '../utils/api';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const StatCard = ({ title, value, color, icon }) => (
  <div className={`bg-white rounded-xl shadow-sm p-6 border-l-4 ${color}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await API.get('/dashboard/stats');
        setStats(data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const chartData = {
    labels: ['Total Clients', 'Active Projects', 'Completed', 'Total Tasks', 'Pending', 'Done'],
    datasets: [{
      label: 'CRM Overview',
      data: stats ? [
        stats.stats.totalClients,
        stats.stats.activeProjects,
        stats.stats.completedProjects,
        stats.stats.totalTasks,
        stats.stats.pendingTasks,
        stats.stats.doneTasks
      ] : [],
      backgroundColor: [
        '#3b82f6', '#10b981', '#6366f1',
        '#f59e0b', '#ef4444', '#14b8a6'
      ],
      borderRadius: 8,
    }]
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar title="Dashboard Overview" />
        <div className="p-6 space-y-6">
          {loading ? (
            <div className="text-center text-slate-500 py-20">Loading dashboard...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total Clients" value={stats?.stats.totalClients} color="border-blue-500" icon="👥" />
                <StatCard title="Active Projects" value={stats?.stats.activeProjects} color="border-green-500" icon="📁" />
                <StatCard title="Completed Projects" value={stats?.stats.completedProjects} color="border-purple-500" icon="✅" />
                <StatCard title="Total Tasks" value={stats?.stats.totalTasks} color="border-yellow-500" icon="📋" />
                <StatCard title="Pending Tasks" value={stats?.stats.pendingTasks} color="border-red-500" icon="⏳" />
                <StatCard title="Done Tasks" value={stats?.stats.doneTasks} color="border-teal-500" icon="🎯" />
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">CRM Overview Chart</h3>
                <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Clients</h3>
                  {stats?.recentClients.length === 0 ? (
                    <p className="text-slate-400 text-sm">No clients yet</p>
                  ) : (
                    <div className="space-y-3">
                      {stats?.recentClients.map((client) => (
                        <div key={client._id} className="flex items-center justify-between py-2 border-b border-slate-100">
                          <div>
                            <p className="text-sm font-medium text-slate-800">{client.name}</p>
                            <p className="text-xs text-slate-500">{client.company}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            client.status === 'active' ? 'bg-green-100 text-green-700' :
                            client.status === 'lead' ? 'bg-blue-100 text-blue-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>{client.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Projects</h3>
                  {stats?.recentProjects.length === 0 ? (
                    <p className="text-slate-400 text-sm">No projects yet</p>
                  ) : (
                    <div className="space-y-3">
                      {stats?.recentProjects.map((project) => (
                        <div key={project._id} className="flex items-center justify-between py-2 border-b border-slate-100">
                          <div>
                            <p className="text-sm font-medium text-slate-800">{project.title}</p>
                            <p className="text-xs text-slate-500">{project.client?.name}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            project.status === 'active' ? 'bg-green-100 text-green-700' :
                            project.status === 'completed' ? 'bg-purple-100 text-purple-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>{project.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;