import React from 'react';
import { Award, Zap, Flame, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

const BadgeItem = ({ icon: Icon, title, desc, unlocked }) => (
  <div className={`p-4 rounded-2xl flex items-center gap-4 border transition-all ${
    unlocked 
      ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' 
      : 'bg-slate-100/50 dark:bg-slate-800/50 border-transparent grayscale opacity-50'
  }`}>
    <div className={`p-3 rounded-xl ${unlocked ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'bg-slate-200 dark:bg-slate-700'}`}>
      <Icon size={24} />
    </div>
    <div>
      <h4 className="font-bold text-sm">{title}</h4>
      <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
    </div>
  </div>
);

const Badges = ({ streak, badges }) => {
  const possibleBadges = [
    { id: '7_day', icon: Flame, title: '7-Day Saver', desc: 'Maintain streak for 7 days' },
    { id: 'under_100', icon: Zap, title: 'Efficiency Pro', desc: 'Stay under 100L for 3 days' },
    { id: 'first_log', icon: Trophy, title: 'Early Bird', desc: 'Complete your first water log' },
  ];

  return (
    <div className="glass p-6 rounded-3xl h-full">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-orange-500 text-white rounded-lg shadow-lg shadow-orange-500/20">
          <Award size={20} />
        </div>
        <h3 className="text-lg font-bold">Streaks & Achievements</h3>
      </div>

      <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-2xl text-white mb-6 flex items-center justify-between">
        <div>
          <p className="text-orange-100 text-sm font-medium uppercase tracking-wider">Current Streak</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-black">{streak || 0}</span>
            <span className="text-lg font-bold">Days</span>
          </div>
        </div>
        <Flame size={48} className="text-orange-200 opacity-50 animate-pulse" />
      </div>

      <div className="space-y-4">
        {possibleBadges.map((badge) => (
          <BadgeItem 
            key={badge.id}
            {...badge}
            unlocked={streak >= (badge.id === '7_day' ? 7 : (streak > 0 ? 1 : 0))}
          />
        ))}
      </div>
    </div>
  );
};

export default Badges;
