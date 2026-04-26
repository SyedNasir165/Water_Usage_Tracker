import React from 'react';
import { IndianRupee, TrendingDown, ArrowUpRight } from 'lucide-react';

const BillEstimator = ({ amount, rate, currency }) => {
  return (
    <div className="glass p-6 rounded-3xl group transition-all hover:scale-[1.02] cursor-pointer overflow-hidden relative">
      <div className="flex items-center justify-between mb-4 relative z-10">
        <p className="text-sm font-medium text-slate-500">Estimated Monthly Bill</p>
        <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg">
          <TrendingDown size={18} />
        </div>
      </div>
      
      <div className="flex items-baseline gap-1 mb-2 relative z-10">
        <span className="text-xs font-bold text-slate-400">{currency}</span>
        <h3 className="text-3xl font-black text-slate-800 dark:text-white">
          {amount}
        </h3>
      </div>
      
      <p className="text-xs text-slate-400 relative z-10 flex items-center gap-1">
        Based on {rate} {currency}/1000L tariff <ArrowUpRight size={12} />
      </p>

      {/* Decorative Gradient Background */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 transition-all group-hover:scale-150" />
    </div>
  );
};

export default BillEstimator;
