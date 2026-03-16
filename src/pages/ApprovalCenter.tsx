import React, { useEffect, useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  User, 
  FileText,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const ApprovalCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [approvals, setApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApprovals();
  }, [activeTab]);

  const fetchApprovals = async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = activeTab === 'pending' ? '/approvals/pending' : '/approvals/completed';
      const { data } = await api.get(endpoint);
      setApprovals(data);
    } catch (err: any) {
      console.error('Error fetching approvals:', err);
      setError('Failed to load approvals. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.put(`/approvals/${id}`, { status });
      // Remove from list or refresh
      setApprovals(prev => prev.filter(a => a.id !== id));
      // Optional: Success toast or message
    } catch (err: any) {
      console.error('Error updating approval:', err);
      alert('Failed to update approval status.');
    }
  };

  return (
    <div className="p-10 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Approval Center</h1>
          <p className="text-slate-500 mt-2 font-medium">Review and manage contract approval workflows.</p>
        </div>
        <div className="flex bg-white rounded-2xl p-1 border border-slate-100 card-shadow">
          <button 
            onClick={() => setActiveTab('pending')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'pending' ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Pending
          </button>
          <button 
            onClick={() => setActiveTab('completed')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'completed' ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Completed
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 flex items-center space-x-3">
          <AlertCircle size={20} />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {approvals.length > 0 ? approvals.map((approval, idx) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.1 }}
                key={approval.id} 
                className="bg-white p-8 rounded-3xl border border-slate-100 card-shadow flex flex-col md:flex-row items-center justify-between gap-8 group"
              >
                <div className="flex items-center space-x-6 flex-1">
                  <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center text-brand-500 group-hover:scale-110 transition-transform">
                    <FileText size={32} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-xl font-bold text-slate-900">{approval.title}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest ${approval.priority === 'High' ? 'bg-rose-50 text-rose-500' : 'bg-amber-50 text-amber-500'}`}>
                        {approval.priority}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm font-medium text-slate-400">
                      <div className="flex items-center space-x-1">
                        <User size={14} />
                        <span>{approval.requester}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock size={14} />
                        <span>{new Date(approval.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-12 shrink-0">
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current Step</p>
                    <div className="flex items-center space-x-2 text-brand-600 font-bold text-sm">
                      <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                      <span>{approval.step}</span>
                    </div>
                  </div>

                  {activeTab === 'pending' ? (
                    <div className="flex items-center space-x-3">
                      <button 
                        onClick={() => handleAction(approval.id, 'REJECTED')}
                        className="p-3 bg-white border border-slate-200 rounded-2xl text-rose-500 hover:bg-rose-50 hover:border-rose-100 transition-all active:scale-95" 
                        title="Reject"
                      >
                        <XCircle size={20} />
                      </button>
                      <button 
                        onClick={() => handleAction(approval.id, 'APPROVED')}
                        className="flex items-center space-x-2 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold text-sm hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                      >
                        <CheckCircle2 size={18} />
                        <span>Approve</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                       <span className={`px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-widest ${approval.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                         {approval.status}
                       </span>
                    </div>
                  )}
                </div>
              </motion.div>
            )) : (
              <div className="py-20 text-center bg-slate-50 border border-dashed border-slate-200 rounded-3xl">
                <p className="text-slate-500 font-medium whitespace-pre-wrap">No {activeTab} approvals found.</p>
              </div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default ApprovalCenter;
