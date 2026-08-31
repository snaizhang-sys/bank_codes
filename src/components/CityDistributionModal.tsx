import React from 'react';
import { X, BarChart3, MapPin } from 'lucide-react';
import { BankBranchItem } from '../types';

interface CityDistributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: BankBranchItem[];
  onSelectCity: (city: string) => void;
}

export const CityDistributionModal: React.FC<CityDistributionModalProps> = ({
  isOpen,
  onClose,
  data,
  onSelectCity,
}) => {
  if (!isOpen) return null;

  // Calculate statistics per city
  const cityStatsMap: Record<string, { total: number; banks: number; others: number }> = {};

  for (const item of data) {
    const city = item.city || '未分類';
    if (!cityStatsMap[city]) {
      cityStatsMap[city] = { total: 0, banks: 0, others: 0 };
    }
    cityStatsMap[city].total += 1;
    if (item.category.includes('銀行') || item.category === '純網銀') {
      cityStatsMap[city].banks += 1;
    } else {
      cityStatsMap[city].others += 1;
    }
  }

  const sortedStats = Object.entries(cityStatsMap).sort((a, b) => b[1].total - a[1].total);
  const maxTotal = Math.max(...sortedStats.map(s => s[1].total), 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 rounded-lg">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">全台各縣市金融機構分佈統計</h3>
              <p className="text-xs text-slate-400">點擊任一縣市可快速套用篩選並在主畫面檢視</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4 text-sm text-slate-700">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sortedStats.map(([city, stats]) => {
              const percent = Math.round((stats.total / maxTotal) * 100);
              return (
                <div
                  key={city}
                  onClick={() => {
                    onSelectCity(city);
                    onClose();
                  }}
                  className="p-3 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl transition cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-800 group-hover:text-blue-700 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-red-500" />
                      {city}
                    </span>
                    <span className="text-xs font-semibold text-blue-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {stats.total} 處機構
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mb-1.5">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>銀行：{stats.banks} 處</span>
                    <span>農漁會/合作社：{stats.others} 處</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
};
