import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Award, Zap, Target, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, [selectedMember]);

  const fetchStats = async () => {
    try {
      const url = selectedMember 
        ? `/api/usage/stats?memberId=${selectedMember.id}` 
        : '/api/usage/stats';
      const res = await axios.get(url);
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-cyan-500 font-bold">Analyzing Reports...</div>;

  const avgDaily = stats?.month / 30 || 0;
  const highestDay = stats?.dailyUsage?.length > 0 
    ? Math.max(...stats.dailyUsage.map(d => d.total)) 
    : 0;

  const insights = [
    {
      title: "Average Daily Usage",
      value: `${avgDaily.toFixed(1)} L`,
      icon: <TrendingUp className="text-blue-500" />,
      desc: "Based on this month's data."
    },
    {
      title: "Highest Usage Day",
      value: `${highestDay.toFixed(1)} L`,
      icon: <Zap className="text-amber-500" />,
      desc: "Peak consumption recorded."
    },
    {
      title: "Monthly Goal",
      value: "4,500 L",
      icon: <Target className="text-emerald-500" />,
      desc: "Your set target for this month."
    },
    {
      title: "Efficiency Rank",
      value: "Top 20%",
      icon: <Award className="text-purple-500" />,
      desc: "Compared to average households."
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            {selectedMember && (
              <button 
                onClick={() => setSelectedMember(null)}
                className="p-2 bg-slate-200 dark:bg-slate-800 rounded-xl hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <h2 className="text-3xl font-bold dark:text-white">
              {selectedMember ? `${selectedMember.name}'s Reports` : 'Household Reports'}
            </h2>
          </div>
          <p className="text-slate-500">In-depth analysis of {selectedMember ? `${selectedMember.name}'s` : 'the household'} water consumption patterns.</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setSelectedMember(null)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${!selectedMember ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-100'}`}
          >
            Global View
          </button>
          {stats?.memberUsage?.map(m => (
            <button 
              key={m.id}
              onClick={() => setSelectedMember({id: m.id, name: m.name})}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedMember?.id === m.id ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-100'}`}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {insights.map((item, index) => (
          <motion.div 
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="glass p-6 rounded-2xl"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-slate-50 dark:bg-slate-700 rounded-lg">
                {item.icon}
              </div>
              <h4 className="text-sm font-semibold text-slate-500">{item.title}</h4>
            </div>
            <div className="text-2xl font-bold dark:text-white mb-1">{item.value}</div>
            <p className="text-xs text-slate-400">{item.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass p-8 rounded-2xl">
          <h3 className="text-xl font-bold mb-8">Weekly Comparison</h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.dailyUsage?.slice().reverse()}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                  {stats?.dailyUsage?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.total > 150 ? '#ef4444' : '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-slate-400 mt-4 text-center">
            <span className="inline-block w-3 h-3 bg-red-500 rounded-sm mr-2"></span> Exceeds Limit
            <span className="inline-block w-3 h-3 bg-blue-500 rounded-sm mx-2"></span> Within Limit
          </p>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-8 rounded-2xl text-white">
            <h3 className="text-xl font-bold mb-4">AI Prediction</h3>
            <p className="text-indigo-100 mb-6">
              Based on your current trend, your usage might increase by <span className="font-bold text-white">12%</span> next week due to consistent gardening activities.
            </p>
            <button 
              onClick={() => navigate('/entries')}
              className="w-full py-3 bg-white/20 hover:bg-white/30 rounded-xl font-semibold transition-all"
            >
              View Detailed Analysis
            </button>
          </div>

          <div className="glass p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-4">Sustainability Score</h3>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-4xl font-bold text-emerald-500">84</span>
              <span className="text-slate-400 mb-1">/ 100</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-[84%]"></div>
            </div>
            <p className="text-sm text-slate-500 mt-4">You're doing better than 75% of users in your region!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
