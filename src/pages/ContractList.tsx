import { useEffect, useState, useCallback, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit2, 
  Trash2, 
  Shield,
  X,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const STATUS_OPTIONS = ['DRAFT', 'REVIEW', 'APPROVED', 'SIGNED', 'ARCHIVED'] as const;

const ContractList = () => {
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Debounce search input (400ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch contracts when search or filter changes
  const fetchContracts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (statusFilter) params.append('status', statusFilter);
      const queryStr = params.toString();
      const { data } = await api.get(`/contracts${queryStr ? `?${queryStr}` : ''}`);
      setContracts(data);
    } catch (error) {
      console.error('Error fetching contracts:', error);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  // Close filter dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setShowFilterDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'bg-slate-100 text-slate-600';
      case 'REVIEW': return 'bg-amber-50 text-amber-600';
      case 'APPROVED': return 'bg-brand-50 text-brand-600';
      case 'SIGNED': return 'bg-emerald-50 text-emerald-600';
      case 'ARCHIVED': return 'bg-rose-50 text-rose-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this contract?')) return;
    try {
      await api.delete(`/contracts/${id}`);
      setContracts(contracts.filter(c => c.id !== id));
    } catch (error) {
      console.error('Error deleting contract:', error);
      alert('Failed to delete contract');
    }
  };

  return (
    <div className="p-10 space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Contract Vault</h1>
          <p className="text-slate-500 mt-2 font-medium">Browse, search, and manage your organization's legal documents.</p>
        </div>
        <button
          onClick={() => navigate('/contracts/new')}
          className="px-6 py-3 bg-brand-600 text-white rounded-2xl shadow-lg shadow-brand-600/20 flex items-center space-x-2 text-sm font-bold hover:bg-brand-700 transition-all active:scale-95"
        >
          <Plus size={20} />
          <span>Draft New</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex space-x-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-brand-500 transition-colors" size={20} />
          <input
            type="text"
            placeholder="Search by title, owner or keywords..."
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

        {/* Status Filter Dropdown */}
        <div className="relative" ref={filterRef}>
          <button
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            className={`px-6 py-4 bg-white border rounded-2xl flex items-center space-x-3 text-sm font-bold transition-all card-shadow ${
              statusFilter
                ? 'border-brand-300 text-brand-600 bg-brand-50/50'
                : 'border-slate-100 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Filter size={20} />
            <span>{statusFilter || 'All Status'}</span>
            <ChevronDown size={16} className={`transition-transform ${showFilterDropdown ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showFilterDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-xl shadow-slate-200/50 z-50 overflow-hidden"
              >
                <button
                  onClick={() => { setStatusFilter(''); setShowFilterDropdown(false); }}
                  className={`w-full px-4 py-3 text-left text-sm font-semibold transition-colors ${
                    !statusFilter ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  All Status
                </button>
                {STATUS_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => { setStatusFilter(s); setShowFilterDropdown(false); }}
                    className={`w-full px-4 py-3 text-left text-sm font-semibold transition-colors flex items-center justify-between ${
                      statusFilter === s ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{s}</span>
                    <span className={`w-2 h-2 rounded-full ${getStatusColor(s).split(' ')[0]}`}></span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Active Filters Display */}
      {(statusFilter || searchTerm) && (
        <div className="flex items-center space-x-2 text-sm">
          <span className="text-slate-400 font-medium">Active filters:</span>
          {searchTerm && (
            <span className="px-3 py-1 bg-brand-50 text-brand-600 rounded-full font-semibold flex items-center space-x-1">
              <span>Search: "{searchTerm}"</span>
              <button onClick={() => setSearchTerm('')}><X size={12} /></button>
            </span>
          )}
          {statusFilter && (
            <span className="px-3 py-1 bg-brand-50 text-brand-600 rounded-full font-semibold flex items-center space-x-1">
              <span>Status: {statusFilter}</span>
              <button onClick={() => setStatusFilter('')}><X size={12} /></button>
            </span>
          )}
          <button
            onClick={() => { setSearchTerm(''); setStatusFilter(''); }}
            className="text-slate-400 hover:text-slate-600 font-semibold underline underline-offset-2"
          >
            Clear all
          </button>
        </div>
      )}

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden"
      >
        {loading ? (
          <div className="p-20 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50">
                  <th className="px-8 py-6 text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">Contract Details</th>
                  <th className="px-8 py-6 text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">Current Status</th>
                  <th className="px-8 py-6 text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">Owner</th>
                  <th className="px-8 py-6 text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">Valid Until</th>
                  <th className="px-8 py-6 text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {contracts.length > 0 ? contracts.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-all group">
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:shadow-sm">
                          <Shield size={18} />
                        </div>
                        <span className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">{c.title}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${getStatusColor(c.status)}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-2">
                         <div className="w-6 h-6 rounded-full bg-slate-200 text-[10px] font-bold flex items-center justify-center">
                           {c.owner?.name?.charAt(0) || 'U'}
                         </div>
                         <span className="text-sm font-semibold text-slate-600">{c.owner?.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-bold text-slate-500 tabular-nums">
                        {c.expiryDate ? new Date(c.expiryDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => navigate(`/contracts/view/${c.id}`)}
                          className="p-2 hover:bg-white rounded-lg text-slate-300 hover:text-brand-500 hover:shadow-sm transition-all"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={() => navigate(`/contracts/edit/${c.id}`)}
                          className="p-2 hover:bg-white rounded-lg text-slate-300 hover:text-brand-500 hover:shadow-sm transition-all"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(c.id)}
                          className="p-2 hover:bg-white rounded-lg text-slate-300 hover:text-rose-500 hover:shadow-sm transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center text-slate-500 font-medium">
                      {debouncedSearch || statusFilter
                        ? 'No contracts match your search or filter criteria.'
                        : 'No contracts found. Start by creating a new one.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ContractList;
