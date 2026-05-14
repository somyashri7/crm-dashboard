import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import API from '../utils/api';
import { toast } from 'react-toastify';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', project: '', status: 'todo', priority: 'medium', dueDate: '' });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [tRes, pRes] = await Promise.all([API.get('/tasks'), API.get('/projects')]);
      setTasks(tRes.data);
      setProjects(pRes.data);
    } catch (err) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/tasks', form);
      toast.success('Task created!');
      setForm({ title: '', description: '', project: '', status: 'todo', priority: 'medium', dueDate: '' });
      setShowForm(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to create task');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await API.put(`/tasks/${id}`, { status });
      toast.success('Task updated!');
      fetchData();
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await API.delete(`/tasks/${id}`);
      toast.success('Task deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const columns = [
    { key: 'todo', label: '📋 To Do', color: 'border-slate-400' },
    { key: 'in-progress', label: '⚡ In Progress', color: 'border-yellow-400' },
    { key: 'done', label: '✅ Done', color: 'border-green-400' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar title="Tasks" />
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <p className="text-slate-500">{tasks.length} total tasks</p>
            <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">+ Add Task</button>
          </div>

          {showForm && (
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">New Task</h3>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Task Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select Project</option>
                  {projects.map(p => <option key={p._id} value={p._id}>{p.title}</option>)}
                </select>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
                <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="text" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 md:col-span-2" />
                <div className="md:col-span-2 flex gap-3">
                  <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">Save Task</button>
                  <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 font-medium">Cancel</button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="text-center text-slate-500 py-20">Loading tasks...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {columns.map(col => (
                <div key={col.key} className={`bg-white rounded-xl shadow-sm border-t-4 ${col.color}`}>
                  <div className="p-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-800">{col.label}</h3>
                    <p className="text-xs text-slate-400">{tasks.filter(t => t.status === col.key).length} tasks</p>
                  </div>
                  <div className="p-4 space-y-3">
                    {tasks.filter(t => t.status === col.key).map(task => (
                      <div key={task._id} className="bg-slate-50 rounded-lg p-3">
                        <p className="text-sm font-medium text-slate-800 mb-1">{task.title}</p>
                        <p className="text-xs text-slate-500 mb-2">{task.description}</p>
                        <div className="flex items-center justify-between">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            task.priority === 'high' ? 'bg-red-100 text-red-600' :
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-green-100 text-green-600'
                          }`}>{task.priority}</span>
                          <div className="flex gap-2">
                            {task.status !== 'done' && (
                              <button onClick={() => handleStatusUpdate(task._id, task.status === 'todo' ? 'in-progress' : 'done')} className="text-xs text-blue-600 hover:underline">
                                {task.status === 'todo' ? 'Start' : 'Complete'}
                              </button>
                            )}
                            <button onClick={() => handleDelete(task._id)} className="text-xs text-red-500 hover:underline">Delete</button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {tasks.filter(t => t.status === col.key).length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-4">No tasks here</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Tasks;