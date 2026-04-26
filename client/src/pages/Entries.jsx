import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Edit2, X, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = ['Drinking', 'Washing', 'Cooking', 'Gardening', 'Others'];

const Entries = () => {
  const [entries, setEntries] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filterMember, setFilterMember] = useState('all');
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Drinking',
    member_id: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usageRes, membersRes] = await Promise.all([
        axios.get('/api/usage'),
        axios.get('/api/household')
      ]);
      setEntries(usageRes.data);
      setMembers(membersRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredEntries = filterMember === 'all' 
    ? entries 
    : entries.filter(e => e.member_id?.toString() === filterMember);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`/api/usage/${editingId}`, formData);
      } else {
        await axios.post('/api/usage', formData);
      }
      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ amount: '', category: 'Drinking', member_id: '', date: new Date().toISOString().split('T')[0] });
      fetchData();
    } catch (err) {
      alert('Error saving entry');
    }
  };

  const handleEdit = (entry) => {
    setEditingId(entry.id);
    setFormData({
      amount: entry.amount,
      category: entry.category,
      member_id: entry.member_id || '',
      date: entry.date
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        await axios.delete(`/api/usage/${id}`);
        fetchData();
      } catch (err) {
        alert('Error deleting entry');
      }
    }
  };

  const exportToCSV = () => {
    const headers = ['Date,User Name,Amount(L),Category\n'];
    const rows = entries.map(e => `${e.date},${e.display_name_verified || 'Unknown'},${e.amount},${e.category}\n`);
    const blob = new Blob([...headers, ...rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `water-usage-${new Date().toLocaleDateString()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold dark:text-white">Usage Entries</h2>
          <p className="text-slate-500">Manage your daily water consumption records.</p>
        </div>
        <div className="flex gap-3">
          <select 
            value={filterMember}
            onChange={(e) => setFilterMember(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="all">Household Total</option>
            {members.map(m => <option key={m.id} value={m.id.toString()}>{m.name}</option>)}
          </select>
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all font-medium text-slate-700 dark:text-slate-300"
          >
            <Download size={18} />
            Export CSV
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl shadow-lg shadow-cyan-500/20 transition-all font-medium"
          >
            <Plus size={18} />
            Add Entry
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b dark:border-slate-700">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-slate-500">Date</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-500">User Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-500">Category</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-500">Amount (L)</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-700">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 dark:text-white font-medium">{entry.date}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-cyan-500 text-white shadow-sm shadow-cyan-500/20">
                        {((entry.display_name_verified) || 'U')[0].toUpperCase()}
                      </div>
                      <span className="text-sm font-bold dark:text-white">
                        {entry.display_name_verified || 'User Not Found'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-cyan-50 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 rounded-full text-xs font-semibold">
                      {entry.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 dark:text-white font-bold">{entry.amount} L</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleEdit(entry)} className="p-2 text-slate-400 hover:text-cyan-500 transition-colors">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(entry.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {entries.length === 0 && !loading && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                    No entries found. Start by adding your first usage record!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-md"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold dark:text-white">{editingId ? 'Edit Entry' : 'Add Water Usage'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-500 mb-1">Amount (Liters)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none dark:text-white"
                    placeholder="E.g. 1.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-500 mb-1">User Name</label>
                  <select
                    required
                    value={formData.member_id}
                    onChange={(e) => setFormData({ ...formData, member_id: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none dark:text-white"
                  >
                    <option value="">Select User Name...</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  {members.length === 0 && (
                    <p className="text-xs text-amber-600 mt-2 font-medium">
                      ⚠️ No household members found. Please add a member in the Dashboard first.
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-500 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none dark:text-white"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-500 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none dark:text-white"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20 transition-all mt-4"
                >
                  {editingId ? 'Update Record' : 'Save Record'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Entries;
