import React from 'react';
import { Download, Plus, FileText, BarChart3, Database } from 'lucide-react';

interface HeaderProps {
  totalCount: number;
  filteredCount: number;
  onOpenExport: () => void;
  onOpenImport: () => void;
  onOpenAdd: () => void;
  onOpenCharts: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalCount,
  filteredCount,
  onOpenExport,
  onOpenImport,
  onOpenAdd,
  onOpenCharts,
}) => {
  return (
    <header id="app-header" className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Title & Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                台灣金融機構代碼與縣市查詢匯出系統
              </h1>
              <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-0.5 rounded-full font-medium border border-blue-500/30">
                已對照全台縣市
              </span>
            </div>
            <p className="text-xs text-slate-400">
              包含全台本國銀行、信用合作社、農漁會信用部、外商銀行及郵局完整分支機構代碼
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center flex-wrap gap-2">
          <button
            id="btn-charts"
            onClick={onOpenCharts}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg border border-slate-700 transition"
            title="查看各縣市與機構分佈統計"
          >
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <span>縣市統計</span>
          </button>

          <button
            id="btn-import-text"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg border border-slate-700 transition"
            title="貼上原始文本或代碼自動解析並對照縣市"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>匯入/解析</span>
          </button>

          <button
            id="btn-add-item"
            onClick={onOpenAdd}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg border border-slate-700 transition"
            title="手動新增一筆金融機構或分行"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>手動新增</span>
          </button>

          <button
            id="btn-export-excel"
            onClick={onOpenExport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-lg shadow-lg shadow-emerald-700/20 transition active:scale-95 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>匯出 Excel (.xlsx)</span>
          </button>
        </div>
      </div>
    </header>
  );
};
