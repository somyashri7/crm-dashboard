import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { logout } = useAuth();
  const location = useLocation();

  const links = [
    { path: '/', label: '📊 Dashboard' },
    { path: '/clients', label: '👥 Clients' },
    { path: '/projects', label: '📁 Projects' },
    { path: '/tasks', label: '✅ Tasks' },
  ];

  return (
    <div className="w-64 min-h-screen bg-slate-900 text-white flex flex-col">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold text-blue-400">CRM Dashboard</h1>
        <p className="text-xs text-slate-400 mt-1">Gravitasss Solutions</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              location.pathname === link.path
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={logout}
          className="w-full px-4 py-2 text-sm text-red-400 hover:bg-slate-800 rounded-lg transition-all"
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;