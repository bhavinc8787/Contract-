import { useEffect, useState, useCallback } from 'react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Copy, 
  ExternalLink,
  X
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

const ClauseLibrary = () => {
  const [clauses, setClauses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newClause, setNewClause] = useState({ title: '', content: '', category: 'Legal' });
  const [submitting, setSubmitting] = useState(false);

  // Debounce search input (400ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchClauses = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (category !== 'All') params.category = category;
      if (debouncedSearch) params.search = debouncedSearch;
      const { data } = await api.get('/clauses', { params });
      setClauses(data);
    } catch (error) {
      console.error('Error fetching clauses:', error);
    } finally {
      setLoading(false);
    }
  }, [category, debouncedSearch]);

  useEffect(() => {
    fetchClauses();
  }, [fetchClauses]);

  const handleAddClause = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/clauses', newClause);
      setIsModalOpen(false);
      setNewClause({ title: '', content: '', category: 'Legal' });
      fetchClauses();
    } catch (error) {
      console.error('Error creating clause:', error);
      alert('Failed to create clause');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-10 space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Clause Library</h1>
          <p className="text-slate-500 mt-2 font-medium">Standardized legal segments for rapid contract assembly.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-brand-600 text-white rounded-2xl shadow-lg shadow-brand-600/20 flex items-center space-x-2 text-sm font-bold hover:bg-brand-700 transition-all active:scale-95"
        >
          <Plus size={20} />
          <span>Add New Clause</span>
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-[2rem] border border-slate-100 shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="p-8 border-b border-slate-50">
              <h2 className="text-2xl font-bold text-slate-900">Add New Clause</h2>
              <p className="text-slate-500 text-sm font-medium mt-1">Create a reusable legal segment for your contracts.</p>
            </div>
            <form onSubmit={handleAddClause} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Title</label>
                <input
                  required
                  value={newClause.title}
                  onChange={(e) => setNewClause({ ...newClause, title: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-4 focus:ring-brand-500/5 font-medium"
                  placeholder="e.g. Force Majeure"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Category</label>
                <select
                  value={newClause.category}
                  onChange={(e) => setNewClause({ ...newClause, category: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-4 focus:ring-brand-500/5 font-medium appearance-none"
                >
                  <option value="Legal">Legal</option>
                  <option value="Payment">Payment</option>
                  <option value="Compliance">Compliance</option>
                  <option value="Confidentiality">Confidentiality</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Content</label>
                <textarea
                  required
                  rows={4}
                  value={newClause.content}
                  onChange={(e) => setNewClause({ ...newClause, content: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-4 focus:ring-brand-500/5 font-medium resize-none"
                  placeholder="The text of the clause..."
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-brand-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-brand-600/20 hover:bg-brand-700 transition-all disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Create Clause'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex space-x-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={20} />
          <input
            type="text"
            placeholder="Search clauses by title, content or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-10 py-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-brand-500/5 card-shadow font-medium"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div className="flex bg-white rounded-2xl p-1 border border-slate-100 card-shadow">
          {['All', 'Legal', 'Payment', 'Compliance'].map((cat) => (
            <button 
              key={cat} 
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${category === cat ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Active search indicator */}
      {searchTerm && (
        <div className="flex items-center space-x-2 text-sm">
          <span className="text-slate-400 font-medium">Searching:</span>
          <span className="px-3 py-1 bg-brand-50 text-brand-600 rounded-full font-semibold flex items-center space-x-1">
            <span>"{searchTerm}"</span>
            <button onClick={() => setSearchTerm('')}><X size={12} /></button>
          </span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {clauses.length > 0 ? clauses.map((clause, idx) => (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              key={clause.id} 
              className="bg-white p-8 rounded-3xl border border-slate-100 card-shadow flex flex-col h-full group relative overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="px-3 py-1 bg-brand-50 text-brand-600 text-[10px] font-bold rounded-lg uppercase tracking-widest">
                  {clause.category}
                </span>
                <button className="text-slate-300 hover:text-slate-600 transition-colors">
                  <MoreVertical size={20} />
                </button>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">{clause.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed flex-1 line-clamp-4 font-medium mb-8">
                {clause.content}
              </p>
              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <button 
                  onClick={() => { navigator.clipboard.writeText(clause.content); }}
                  className="flex items-center space-x-2 text-brand-600 font-bold text-xs uppercase tracking-widest hover:text-brand-700"
                >
                  <Copy size={14} />
                  <span>Copy</span>
                </button>
                <button className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-brand-500 hover:bg-white hover:shadow-sm transition-all active:scale-95">
                  <ExternalLink size={16} />
                </button>
              </div>
              
              <div className="absolute top-0 left-0 w-1 h-0 bg-brand-500 group-hover:h-full transition-all duration-300" />
            </motion.div>
          )) : (
            <div className="col-span-full py-20 bg-white border border-slate-100 rounded-3xl card-shadow text-center">
              <p className="text-slate-500 font-medium">
                {debouncedSearch
                  ? `No clauses match "${debouncedSearch}"${category !== 'All' ? ` in ${category}` : ''}.`
                  : 'No clauses found in this category.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ClauseLibrary;
