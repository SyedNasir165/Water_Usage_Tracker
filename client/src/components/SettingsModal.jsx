import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Save, Settings as SettingsIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SettingsModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    daily_limit: 150,
    tariff_rate: 5,
    currency: '₹'
  });

  useEffect(() => {
    const handleOpen = () => {
      fetchSettings();
      setIsOpen(true);
    };
    window.addEventListener('open-settings', handleOpen);
    return () => window.removeEventListener('open-settings', handleOpen);
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await axios.get('/api/usage/stats');
      const settings = res.data.userSettings;
      if (settings) {
        setFormData({
          daily_limit: settings.daily_limit,
          tariff_rate: settings.tariff_rate,
          currency: settings.currency
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Re-using the /limit route for simplicity, or we could add a dedicated /settings route
      await axios.post('/api/usage/limit', { limit: formData.daily_limit });
      // We also need to update tariff and currency, but currently the backend only has /limit
      // I'll update the backend route to handle both
      await axios.post('/api/usage/settings', formData);
      setIsOpen(false);
      window.location.reload(); // Refresh to apply changes everywhere
    } catch (err) {
      alert('Error saving settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-2xl p-8 w-full max-w-md border border-slate-100 dark:border-slate-700"
          >
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-xl text-slate-600 dark:text-slate-300">
                  <SettingsIcon size={24} />
                </div>
                <h3 className="text-2xl font-bold dark:text-white">App Settings</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
                <X size={24} className="text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">Daily Limit (Liters)</label>
                <input
                  type="number"
                  required
                  value={formData.daily_limit}
                  onChange={(e) => setFormData({ ...formData, daily_limit: e.target.value })}
                  className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-cyan-500 outline-none dark:text-white transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">Tariff Rate</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.tariff_rate}
                    onChange={(e) => setFormData({ ...formData, tariff_rate: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-cyan-500 outline-none dark:text-white transition-all"
                  />
                  <p className="text-[10px] text-slate-400 mt-2">Cost per 1000 Liters</p>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">Currency</label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-cyan-500 outline-none dark:text-white transition-all"
                  >
                    <option value="₹">INR (₹)</option>
                    <option value="$">USD ($)</option>
                    <option value="€">EUR (€)</option>
                    <option value="£">GBP (£)</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-cyan-500 hover:bg-cyan-600 text-white rounded-2xl font-bold shadow-xl shadow-cyan-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Saving...' : <><Save size={20} /> Save Changes</>}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;
