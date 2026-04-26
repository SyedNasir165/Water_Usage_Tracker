import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, UserPlus, Trash2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const HouseholdManager = ({ onSelectMember, onMemberAdded }) => {
  const [members, setMembers] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const res = await axios.get('/api/household');
      setMembers(res.data);
    } catch (err) {
      console.error('Error fetching members:', err);
    } finally {
      setLoading(false);
    }
  };

  const addMember = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    setAdding(true);
    setError('');
    try {
      const res = await axios.post('/api/household', { name: trimmedName });
      // Immediately update the local state without waiting for a re-fetch
      setMembers(prev => [...prev, res.data]);
      setName('');
      // Also trigger a full refresh in the background
      fetchMembers();
      if (onMemberAdded) onMemberAdded();
    } catch (err) {
      console.error('Error adding member:', err.response?.data || err.message);
      const msg = err.response?.data?.message || 'Failed to add member. Please check you are logged in.';
      setError(msg);
    } finally {
      setAdding(false);
    }
  };

  const deleteMember = async (id) => {
    if (!window.confirm('Delete this member and all their usage data?')) return;
    // Optimistic removal
    setMembers(prev => prev.filter(m => m.id !== id));
    try {
      await axios.delete(`/api/household/${id}`);
      if (onMemberAdded) onMemberAdded();
    } catch (err) {
      console.error('Error deleting member:', err);
      // Rollback on failure
      fetchMembers();
    }
  };

  return (
    <div className="glass p-6 rounded-3xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-500 text-white rounded-lg">
          <Users size={20} />
        </div>
        <h3 className="text-lg font-bold dark:text-white">Household Members</h3>
      </div>

      <form onSubmit={addMember} className="flex gap-2 mb-4">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter member name..."
          disabled={adding}
          className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none dark:text-white disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={adding || !name.trim()}
          className="p-2 bg-cyan-500 text-white rounded-xl hover:bg-cyan-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center w-10 h-10"
        >
          {adding ? <Loader2 size={20} className="animate-spin" /> : <UserPlus size={20} />}
        </button>
      </form>

      {error && (
        <p className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg mb-3">
          ⚠️ {error}
        </p>
      )}

      <div className="space-y-3">
        {loading ? (
          <p className="text-center text-xs text-slate-400 py-4 flex items-center justify-center gap-2">
            <Loader2 size={14} className="animate-spin" /> Loading members...
          </p>
        ) : (
          <AnimatePresence>
            {members.map((member) => (
              <motion.div
                key={member.id}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 10, opacity: 0 }}
                className="flex items-center justify-between p-1 bg-slate-50/50 dark:bg-slate-800/20 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all group"
              >
                <div
                  onClick={() => onSelectMember && onSelectMember(member)}
                  className="flex items-center gap-3 flex-1 p-2 cursor-pointer rounded-lg hover:bg-cyan-500/10 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-xs font-bold ring-2 ring-indigo-500/5 group-hover:bg-cyan-500 group-hover:text-white transition-all">
                    {member.name[0].toUpperCase()}
                  </div>
                  <span className="font-medium text-sm dark:text-white group-hover:text-cyan-500 transition-colors">
                    {member.name}
                  </span>
                </div>
                <button
                  onClick={() => deleteMember(member.id)}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        {!loading && members.length === 0 && (
          <p className="text-center text-xs text-slate-400 py-4">
            No members yet. Add one above!
          </p>
        )}
      </div>
    </div>
  );
};

export default HouseholdManager;
