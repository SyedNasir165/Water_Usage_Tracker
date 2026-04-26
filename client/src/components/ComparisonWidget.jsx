import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Info } from 'lucide-react';

const ComparisonWidget = ({ data }) => {
  const chartData = [
    { name: 'You', value: data?.current?.toFixed(1) || 0, color: '#06b6d4' },
    { name: 'UN Rec.', value: data?.un || 50, color: '#10b981' },
    { name: 'Nat. Avg', value: data?.national || 135, color: '#6366f1' },
  ];

  return (
    <div className="glass p-6 rounded-3xl h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold">Usage Comparison</h3>
        <div className="group relative">
          <Info size={16} className="text-slate-400 cursor-help" />
          <div className="absolute right-0 bottom-full mb-2 w-48 p-2 bg-slate-800 text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-xl">
            UN recommends 50L/day for basic needs.
          </div>
        </div>
      </div>

      <div className="h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              contentStyle={{ borderRadius: '12px', border: 'none', background: '#1e293b', color: '#fff' }}
            />
            <Bar dataKey="value" radius={[10, 10, 10, 10]} barSize={40}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <p className="text-sm text-slate-500">
          {data?.current > data?.un 
            ? `You are using ${(data.current - data.un).toFixed(1)}L more than the UN recommendation.` 
            : "Great job! You are below the UN recommended usage."}
        </p>
      </div>
    </div>
  );
};

export default ComparisonWidget;
