import { 
  Bell, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  MessageSquare,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationPanel = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const notifications = [
    { id: '1', title: 'Contract Approved', message: 'Your "Service Level Agreement" has been approved by Legal.', type: 'success', time: '2 mins ago' },
    { id: '2', title: 'New Comment', message: 'Sarah Chen commented on Clause 4.2 of "Marketing Partnership".', type: 'info', time: '1 hour ago' },
    { id: '3', title: 'Expiry Warning', message: '"Office Lease 2024" is expiring in 15 days.', type: 'warning', time: '5 hours ago' },
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="text-emerald-500" size={18} />;
      case 'warning': return <AlertCircle className="text-rose-500" size={18} />;
      case 'info': return <MessageSquare className="text-brand-500" size={18} />;
      default: return <Bell className="text-slate-400" size={18} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[60]"
          />
          <motion.div 
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-[70] flex flex-col"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bell className="text-slate-900" size={20} />
                <h2 className="text-lg font-bold text-slate-900">Notifications</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {notifications.map((n) => (
                <div key={n.id} className="p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group cursor-pointer">
                  <div className="flex items-start space-x-4">
                    <div className="mt-1">{getIcon(n.type)}</div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-900">{n.title}</p>
                      <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed">{n.message}</p>
                      <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest flex items-center space-x-1">
                        <Clock size={10} />
                        <span>{n.time}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-slate-100">
              <button className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-all">
                Mark all as read
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationPanel;
