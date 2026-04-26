import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { Droplets, Calendar, BarChart3, AlertCircle, Info, Flame, Wallet, ArrowLeft, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import ComparisonWidget from '../components/ComparisonWidget';
import Badges from '../components/Badges';
import BillEstimator from '../components/BillEstimator';
import HouseholdManager from '../components/HouseholdManager';

const COLORS = ['#06b6d4', '#10b981', '#6366f1', '#f59e0b', '#ef4444'];

const StatCard = ({ title, value, unit, icon, gradient, pulse }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass p-6 rounded-3xl relative overflow-hidden group"
  >
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{title}</p>
        <div className={`p-2 rounded-xl text-white ${gradient} ${pulse ? 'animate-pulse' : ''}`}>
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <h3 className="text-3xl font-black text-slate-800 dark:text-white">
          {value}
        </h3>
        <span className="text-sm font-bold text-slate-400">{unit}</span>
      </div>
    </div>
    
    {/* Decorative circle */}
    <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-slate-100 dark:bg-white/5 rounded-full transition-transform group-hover:scale-125" />
  </motion.div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState(null);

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

  if (loading) return <div className="flex justify-center items-center h-screen text-cyan-500 font-bold">Initializing Dashboard...</div>;

  const userLimit = stats?.userSettings?.daily_limit || 150;
  const memberLimit = 50; // UN recommended limit for individuals
  
  const currentLimit = selectedMember ? memberLimit : userLimit;
  const isHighUsage = stats?.today > currentLimit;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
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
            <h2 className="text-4xl font-black tracking-tight dark:text-white">
              {selectedMember ? `${selectedMember.name}'s Dashboard` : `Household Overview`}
            </h2>
          </div>
          <p className="text-slate-500 mt-1">
            {selectedMember ? `Showing isolated usage metrics for ${selectedMember.name}.` : "Aggregated consumption data for all household users."}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2">
            <Flame className="text-orange-500" size={20} />
            <span className="font-bold">{stats?.streak} Day Streak</span>
          </div>
          <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2 text-sm text-slate-500">
            {stats?.userSettings?.currency}{stats?.estimatedBill} Est.
          </div>
        </div>
      </div>

      {!selectedMember && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats?.memberUsage?.map((m, idx) => (
            <motion.div 
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => setSelectedMember(m)}
              className="glass p-5 rounded-[2rem] border-2 border-transparent hover:border-cyan-500/30 cursor-pointer transition-all group"
            >
              <div className="flex items-center gap-4 mb-3">
                <div className="w-10 h-10 rounded-full bg-cyan-500 text-white flex items-center justify-center font-bold">
                  {m.name[0]}
                </div>
                <div>
                  <h4 className="font-bold group-hover:text-cyan-500 transition-colors">{m.name}</h4>
                  <p className="text-xs text-slate-400">Total Consumption</p>
                </div>
              </div>
              <div className="text-2xl font-black text-slate-800 dark:text-white">{m.total || 0} <span className="text-sm font-normal text-slate-500">Liters</span></div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Today's Usage" 
          value={stats?.today?.toFixed(1) || 0} 
          unit="Liters" 
          icon={<Droplets />} 
          gradient="cyan-gradient" 
          pulse={isHighUsage}
        />
        <StatCard 
          title="Daily Avg" 
          value={(stats?.month / 30).toFixed(1) || 0} 
          unit="L/Day" 
          icon={<BarChart3 />} 
          gradient="bg-indigo-500" 
        />
        <BillEstimator 
           amount={stats?.estimatedBill} 
           rate={stats?.userSettings?.tariff_rate}
           currency={stats?.userSettings?.currency}
        />
        <StatCard 
          title="Monthly Total" 
          value={stats?.month?.toFixed(1) || 0} 
          unit="Liters" 
          icon={<Calendar />} 
          gradient="bg-amber-500" 
        />
      </div>

      {isHighUsage && (
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-red-500/10 border border-red-500/20 p-4 rounded-3xl flex items-center gap-4 text-red-500"
        >
          <AlertCircle className="shrink-0" />
          <div className="text-sm">
            <span className="font-bold">Threshold Alert:</span> {selectedMember ? `${selectedMember.name} has` : 'The household has'} exceeded the limit. Consumption is {((stats.today / currentLimit) * 100 - 100).toFixed(0)}% above normal.
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {!selectedMember && stats?.memberUsage?.length > 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass p-8 rounded-[2rem]"
            >
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <BarChart3 className="text-cyan-500" />
                Member Contribution (Liters)
              </h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.memberUsage}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                      {stats?.memberUsage?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#06b6d4', '#6366f1', '#f59e0b', '#ec4899'][index % 4]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          <div className="glass p-8 rounded-[2rem]">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <BarChart3 className="text-cyan-500" />
              {selectedMember ? `${selectedMember.name}'s Last 7 Days` : 'Weekly Household Trend'}
            </h3>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats?.dailyUsage?.slice().reverse()}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', background: '#0f172a', color: '#fff' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#06b6d4" 
                    strokeWidth={4} 
                    dot={{ fill: '#06b6d4', r: 4 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ComparisonWidget data={stats?.benchmarks} />
            <div className="glass p-6 rounded-3xl">
              <h3 className="text-lg font-bold mb-6">Efficiency Rank</h3>
              <div className="flex flex-col items-center justify-center p-4">
                 <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100 dark:text-slate-800" />
                      <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={377} strokeDashoffset={377 - (377 * 84 / 100)} className="text-cyan-500" strokeLinecap="round" />
                    </svg>
                    <span className="absolute text-3xl font-black tracking-tighter">84</span>
                 </div>
                 <p className="mt-4 text-sm font-bold text-slate-500 dark:text-slate-400">Sustainability Score</p>
                 <p className="text-xs text-slate-400 mt-1">Top 15% of efficient savers</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <Badges streak={stats?.streak} badges={stats?.badges} />
          <HouseholdManager 
            onSelectMember={(member) => setSelectedMember(member)} 
            onMemberAdded={fetchStats}
          />
          
          <div className="bg-indigo-600 rounded-[2rem] p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Info size={20} /> AI Insight
              </h3>
              <p className="text-indigo-100 text-sm leading-relaxed">
                Your usage is <span className="font-bold">15% higher</span> than your weekend average. Most of this comes from "Gardening". Consider drip irrigation.
              </p>
            </div>
            <Droplets className="absolute -bottom-10 -right-10 text-white opacity-5" size={200} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
