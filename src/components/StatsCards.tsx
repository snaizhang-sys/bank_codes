import React from 'react';
import { Building2, MapPin, Landmark, Trees, Layers } from 'lucide-react';
import { BankBranchItem } from '../types';

interface StatsCardsProps {
  data: BankBranchItem[];
}

export const StatsCards: React.FC<StatsCardsProps> = ({ data }) => {
  const totalCount = data.length;

  const citySet = new Set(data.map(d => d.city).filter(Boolean));
  const cityCount = citySet.size;

  const bankCount = data.filter(d => d.category.includes('銀行') || d.category === '純網銀').length;
  const creditUnionCount = data.filter(d => d.category.includes('信用合作社')).length;
  const farmerFisherCount = data.filter(d => d.category.includes('農會') || d.category.includes('漁會')).length;
  const otherCount = totalCount - bankCount - creditUnionCount - farmerFisherCount;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 my-4">
      {/* Total Card */}
      <div id="stat-total-card" className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 shadow-sm flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-slate-500 font-medium">總機構與分支</div>
          <div className="text-lg sm:text-xl font-bold text-slate-800">{totalCount.toLocaleString()} <span className="text-xs font-normal text-slate-500">筆</span></div>
        </div>
      </div>

      {/* Counties & Cities Card */}
      <div id="stat-cities-card" className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 shadow-sm flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <MapPin className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-slate-500 font-medium">涵蓋縣市</div>
          <div className="text-lg sm:text-xl font-bold text-slate-800">{cityCount} <span className="text-xs font-normal text-slate-500">縣市 (全台)</span></div>
        </div>
      </div>

      {/* Commercial Banks Card */}
      <div id="stat-banks-card" className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 shadow-sm flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
          <Landmark className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-slate-500 font-medium">本國與外商銀行</div>
          <div className="text-lg sm:text-xl font-bold text-slate-800">{bankCount.toLocaleString()} <span className="text-xs font-normal text-slate-500">處</span></div>
        </div>
      </div>

      {/* Credit Unions Card */}
      <div id="stat-credit-card" className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 shadow-sm flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-slate-500 font-medium">信用合作社</div>
          <div className="text-lg sm:text-xl font-bold text-slate-800">{creditUnionCount.toLocaleString()} <span className="text-xs font-normal text-slate-500">處</span></div>
        </div>
      </div>

      {/* Farmers & Fishermen Card */}
      <div id="stat-farmers-card" className="col-span-2 sm:col-span-1 bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 shadow-sm flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <Trees className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-slate-500 font-medium">農漁會信用部/其他</div>
          <div className="text-lg sm:text-xl font-bold text-slate-800">{(farmerFisherCount + otherCount).toLocaleString()} <span className="text-xs font-normal text-slate-500">處</span></div>
        </div>
      </div>
    </div>
  );
};
