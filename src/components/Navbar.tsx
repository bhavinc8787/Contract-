import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Library, 
  CheckCircle, 
  Bell, 
  LogOut, 
  Settings,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';

import NotificationPanel from './notifications/NotificationPanel';
import { useEffect, useState } from 'react';
import api from '../services/api';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await api.get('/auth/me');
        setUser(data);
      } catch (error) {
        console.error('Error fetching user:', error);
      }
    };
    fetchUser();
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: FileText, label: 'Contracts', path: '/contracts' },
    { icon: Library, label: 'Clause Library', path: '/clauses' },
    { icon: CheckCircle, label: 'Approvals', path: '/approvals' },
  ];

  const bottomItems = [
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <nav className="h-screen w-72 sidebar-gradient text-slate-300 flex flex-col fixed left-0 top-0 border-r border-slate-800 z-50">
      <div className="p-8 pb-12">
        <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => navigate('/dashboard')}>
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:scale-110 transition-transform">
            <ShieldCheck className="text-white" size={24} />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">Contract<span className="text-brand-400">Sphere</span></span>
        </div>
      </div>
      
      <div className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
        <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4">Main Menu</p>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center justify-between group p-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-brand-500/10 text-white' 
                  : 'hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg transition-colors ${isActive ? 'bg-brand-500 text-white' : 'bg-slate-800 group-hover:bg-slate-700'}`}>
                  <item.icon size={18} />
                </div>
                <span className="font-medium text-sm">{item.label}</span>
              </div>
              {isActive && (
                <motion.div layoutId="active-pill" className="w-1 h-5 bg-brand-500 rounded-full" />
              )}
            </button>
          );
        })}

        <button
          onClick={() => setIsNotifOpen(true)}
          className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-slate-800/50 hover:text-white transition-all group"
        >
          <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-slate-700 transition-colors relative">
            <Bell size={18} />
            <div className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border border-slate-800" />
          </div>
          <span className="font-medium text-sm">Notifications</span>
        </button>

        <div className="pt-8">
          <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4">Support & Tools</p>
          {bottomItems.map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-slate-800/50 hover:text-white transition-all text-sm group"
            >
              <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-slate-700 transition-colors">
                <item.icon size={18} />
              </div>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 mt-auto">
        <div className="p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50 mb-4">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-500 to-brand-300 flex items-center justify-center text-white font-bold ring-2 ring-slate-800">
              {user ? user.name.charAt(0) : 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-sm font-semibold truncate">{user ? user.name : 'Loading...'}</p>
              <p className="text-slate-500 text-[10px] truncate uppercase font-bold tracking-wider">{user ? user.role : '...'}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center space-x-2 p-2 bg-slate-800 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-all text-xs font-semibold"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
      <NotificationPanel isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
    </nav>
  );
};

export default Navbar;
