import React, { useEffect, useState } from 'react';
import { 
  FileText, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp, 
  ArrowUpRight, 
  MoreHorizontal,
  Plus,
  Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    active: 0,
    expiring: 0,
    pending: 0,
    signed: 0,
  });
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
          api.get('/contracts/stats'),
          api.get('/contracts/activity')
        ]);
        setStats(statsRes.data);
        setActivity(activityRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const cards = [
    { label: 'Active Contracts', value: stats.active, icon: FileText, color: 'text-brand-500', bg: 'bg-brand-50', trend: '+2.4%', path: '/contracts' },
    { label: 'Expiring Soon', value: stats.expiring, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', trend: '-1.2%', path: '/contracts' },
    { label: 'Pending Approval', value: stats.pending, icon: AlertCircle, color: 'text-rose-500', bg: 'bg-rose-50', trend: '+4.1%', path: '/approvals' },
    { label: 'Signed/Closed', value: stats.signed, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50', trend: '+12.5%', path: '/contracts' },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  if (loading) {
    return (
      <div className="p-10 flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-10 space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 mt-2 font-medium">Welcome back, here's what's happening with your contracts today.</p>
        </div>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl flex items-center space-x-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all card-shadow">
            <Calendar size={18} />
            <span>Last 30 Days</span>
          </button>
          <button 
            onClick={() => navigate('/contracts/new')}
            className="px-4 py-2 bg-brand-600 text-white rounded-xl shadow-lg shadow-brand-600/20 flex items-center space-x-2 text-sm font-semibold hover:bg-brand-700 transition-all active:scale-95"
          >
            <Plus size={18} />
            <span>Create New</span>
          </button>
        </div>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {cards.map((card) => (
          <motion.div 
            variants={item}
            key={card.label} 
            onClick={() => navigate(card.path)}
            className="p-6 bg-white rounded-2xl border border-slate-100 flex flex-col justify-between card-shadow relative overflow-hidden group cursor-pointer"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${card.bg} group-hover:scale-110 transition-transform duration-300`}>
                <card.icon className={card.color} size={24} />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${card.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {card.trend}
              </span>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{card.label}</p>
              <div className="flex items-baseline space-x-2">
                <p className="text-3xl font-extrabold text-slate-900">{card.value}</p>
                <TrendingUp size={16} className="text-emerald-500" />
              </div>
            </div>
            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowUpRight size={16} className="text-slate-300" />
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 card-shadow"
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-bold text-slate-900">Recent Contract Activity</h2>
            <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400">
              <MoreHorizontal size={20} />
            </button>
          </div>
          <div className="space-y-6">
            {activity.length > 0 ? activity.map((act, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors group">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 font-bold group-hover:bg-white group-hover:shadow-sm">
                    {act.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{act.name}</h3>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{act.owner}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">{act.status}</p>
                  <p className="text-xs text-slate-400 mt-1 font-medium">
                    {new Date(act.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )) : (
              <p className="text-center text-slate-500 py-10 font-medium">No recent activity found.</p>
            )}
          </div>
          <button 
            onClick={() => navigate('/contracts')}
            className="w-full mt-8 py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-500 font-bold text-sm hover:border-brand-500 hover:text-brand-600 hover:bg-brand-50/30 transition-all uppercase tracking-widest"
          >
            View All Activity
          </button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-8 rounded-3xl border border-slate-100 card-shadow overflow-hidden relative"
        >
          <div className="relative z-10">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Approval Pipeline</h2>
            <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
              {[
                { step: 'Manager Review', status: 'Completed', color: 'bg-emerald-500' },
                { step: 'Legal Department', status: 'In Progress', color: 'bg-brand-500 shadow-lg shadow-brand-500/20' },
                { step: 'Final Admin Sign-off', status: 'Pending', color: 'bg-slate-200' },
              ].map((step, idx) => (
                <div key={idx} className="flex items-start space-x-8 pl-1">
                  <div className={`relative z-10 w-6 h-6 rounded-full ${step.color} ring-4 ring-white mb-2`} />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm leading-none">{step.step}</h3>
                    <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wide">{step.status}</p>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={() => navigate('/approvals')}
              className="w-full mt-10 bg-slate-900 text-white py-4 rounded-2xl font-bold text-sm shadow-xl shadow-slate-900/10 hover:bg-slate-800 transition-all"
            >
              Go to Approval Center
            </button>
          </div>
          <div className="absolute bottom-0 right-0 w-32 h-32 bg-brand-500/5 rounded-full -mr-16 -mb-16 blur-3xl" />
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
