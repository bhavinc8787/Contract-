import React from 'react';
import { 
  GitBranch, 
  ArrowRight, 
  History, 
  ChevronLeft,
  Calendar,
  User
} from 'lucide-react';
import { motion } from 'framer-motion';

const VersionComparison: React.FC = () => {
  const versions = [
    { version: 'v1.2', date: 'Oct 14, 2023', user: 'Sarah Chen', change: 'Updated payment terms' },
    { version: 'v1.1', date: 'Oct 12, 2023', user: 'Alex Rivera', change: 'Initial review fixes' },
    { version: 'v1.0', date: 'Oct 10, 2023', user: 'System', change: 'Contract created' },
  ];

  return (
    <div className="p-10 space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <button className="p-2 bg-white rounded-xl border border-slate-200 text-slate-400 hover:text-brand-500 hover:border-brand-100 transition-all">
              <ChevronLeft size={20} />
            </button>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Version Timeline</h1>
          </div>
          <p className="text-slate-500 ml-12 font-medium">Compare revisions and track the evolution of your document.</p>
        </div>
        <div className="flex space-x-3">
          <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl flex items-center space-x-2 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all card-shadow">
            <GitBranch size={18} />
            <span>Compare Selected</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-4">
           {versions.map((v, idx) => (
             <motion.div 
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               transition={{ delay: idx * 0.1 }}
               key={v.version} 
               className={`p-6 rounded-3xl border cursor-pointer transition-all ${idx === 0 ? 'bg-brand-600 border-brand-500 shadow-xl shadow-brand-600/20' : 'bg-white border-slate-100 hover:border-brand-200 group'}`}
             >
               <div className="flex items-center justify-between mb-3">
                 <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-lg ${idx === 0 ? 'bg-white/20 text-white' : 'bg-brand-50 text-brand-500'}`}>
                   {v.version}
                 </span>
                 <History size={16} className={idx === 0 ? 'text-white/50' : 'text-slate-300 group-hover:text-brand-400'} />
               </div>
               <p className={`font-bold mb-1 ${idx === 0 ? 'text-white' : 'text-slate-900'}`}>{v.change}</p>
               <div className={`flex items-center space-x-3 text-[10px] font-bold uppercase tracking-widest ${idx === 0 ? 'text-white/60' : 'text-slate-400'}`}>
                 <span className="flex items-center space-x-1"><User size={10} /><span>{v.user}</span></span>
                 <span className="flex items-center space-x-1"><Calendar size={10} /><span>{v.date}</span></span>
               </div>
             </motion.div>
           ))}
        </div>

        <div className="lg:col-span-3 bg-white rounded-[2.5rem] border border-slate-100 card-shadow flex flex-col">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
             <div className="flex items-center space-x-3">
               <div className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-bold text-slate-500 uppercase">v1.1</div>
               <ArrowRight size={16} className="text-slate-300" />
               <div className="px-3 py-1 bg-brand-500 rounded-lg text-[10px] font-bold text-white uppercase shadow-sm">v1.2</div>
             </div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">3 Insertions, 1 Deletion</p>
          </div>
          <div className="p-12 space-y-8 font-serif leading-relaxed text-lg text-slate-700">
             <p>This <span className="bg-rose-50 text-rose-500 line-through px-1">Initial</span> <span className="bg-emerald-50 text-emerald-600 px-1 border-b-2 border-emerald-200 font-bold italic">Master</span> Service Agreement (the "Agreement") is dated as of Oct 10, 2023.</p>
             <p>4.2 Payment Terms: The Customer shall pay all undisputed Fees <span className="bg-emerald-50 text-emerald-600 px-1 border-b-2 border-emerald-200 font-bold italic">within thirty (30) days</span> upon receipt of a valid tax invoice.</p>
             <div className="p-10 bg-slate-50/50 border-2 border-dashed border-slate-100 rounded-[2rem] text-center italic text-slate-400">
               Remaining content unchanged...
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VersionComparison;
