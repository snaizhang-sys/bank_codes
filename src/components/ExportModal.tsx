import React, { useState } from 'react';
import { X, Download, FileSpreadsheet, CheckCircle2, Layers, MapPin, Building2, FileText } from 'lucide-react';
import { BankBranchItem } from '../types';
import { exportToExcel, exportToCSV } from '../utils/excelExport';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  allData: BankBranchItem[];
  filteredData: BankBranchItem[];
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  allData,
  filteredData,
}) => {
  const [exportSource, setExportSource] = useState<'all' | 'filtered'>('all');
  const [sheetMode, setSheetMode] = useState<'all' | 'byCity' | 'byBank'>('all');
  const [fileFormat, setFileFormat] = useState<'xlsx' | 'csv'>('xlsx');
  const [customFilename, setCustomFilename] = useState('台灣金融機構及分支機構縣市對照表');
  const [isExporting, setIsExporting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const activeData = exportSource === 'all' ? allData : filteredData;

  const handleExport = () => {
    setIsExporting(true);
    try {
      const extension = fileFormat === 'xlsx' ? '.xlsx' : '.csv';
      const cleanName = customFilename.trim().replace(/[\\/:*?"<>|]/g, '_') || '台灣金融機構縣市對照表';
      const finalFileName = `${cleanName}${extension}`;

      if (fileFormat === 'xlsx') {
        exportToExcel(activeData, finalFileName, sheetMode);
      } else {
        exportToCSV(activeData, finalFileName);
      }

      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error('Export error:', err);
      alert('匯出時發生錯誤，請重試！');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">匯出 Excel / CSV 表格</h3>
              <p className="text-xs text-emerald-100">依照您自訂的格式與分頁規則下載對照表</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-100 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-sm text-slate-700">
          {/* Export Scope */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              1. 匯出資料範圍
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setExportSource('all')}
                className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                  exportSource === 'all'
                    ? 'border-emerald-500 bg-emerald-50/50 text-emerald-900 ring-1 ring-emerald-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs sm:text-sm">完整資料庫</span>
                  {exportSource === 'all' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <span className="text-xs text-slate-500">共 {allData.length} 筆全台機構</span>
              </button>

              <button
                type="button"
                onClick={() => setExportSource('filtered')}
                className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                  exportSource === 'filtered'
                    ? 'border-emerald-500 bg-emerald-50/50 text-emerald-900 ring-1 ring-emerald-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs sm:text-sm">目前篩選結果</span>
                  {exportSource === 'filtered' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <span className="text-xs text-slate-500">共 {filteredData.length} 筆符合條件</span>
              </button>
            </div>
          </div>

          {/* Export File Format */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              2. 檔案格式
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFileFormat('xlsx')}
                className={`py-2 px-3 rounded-lg border text-center font-medium text-xs sm:text-sm transition flex items-center justify-center gap-2 ${
                  fileFormat === 'xlsx'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Excel 活頁簿 (.xlsx)</span>
              </button>

              <button
                type="button"
                onClick={() => setFileFormat('csv')}
                className={`py-2 px-3 rounded-lg border text-center font-medium text-xs sm:text-sm transition flex items-center justify-center gap-2 ${
                  fileFormat === 'csv'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                <FileText className="w-4 h-4 text-teal-600" />
                <span>CSV 逗點格式 (.csv)</span>
              </button>
            </div>
          </div>

          {/* Excel Sheet Structure (Only if XLSX) */}
          {fileFormat === 'xlsx' && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                3. 工作表 (Sheets) 分頁方式
              </label>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="radio"
                    name="sheetMode"
                    value="all"
                    checked={sheetMode === 'all'}
                    onChange={() => setSheetMode('all')}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <div className="font-medium text-xs sm:text-sm text-slate-800 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-blue-600" />
                      單一總表 + 各縣市統計摘要工作表（推薦）
                    </div>
                    <div className="text-[11px] text-slate-500">
                      所有機構集中在同一張工作表，方便篩選與 VLOOKUP，另附縣市摘要頁。
                    </div>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="radio"
                    name="sheetMode"
                    value="byCity"
                    checked={sheetMode === 'byCity'}
                    onChange={() => setSheetMode('byCity')}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <div className="font-medium text-xs sm:text-sm text-slate-800 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-500" />
                      依 22 縣市獨立工作表 (Sheets)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      自動將臺北市、新北市、臺中市等各縣市分開成獨立的分頁。
                    </div>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="radio"
                    name="sheetMode"
                    value="byBank"
                    checked={sheetMode === 'byBank'}
                    onChange={() => setSheetMode('byBank')}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <div className="font-medium text-xs sm:text-sm text-slate-800 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                      依各大金融機構名稱獨立工作表
                    </div>
                    <div className="text-[11px] text-slate-500">
                      依臺灣銀行、土地銀行、合作金庫等銀行分頁。
                    </div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Filename Input */}
          <div>
            <label htmlFor="custom-filename-input" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              4. 儲存檔案名稱
            </label>
            <div className="flex rounded-lg shadow-xs">
              <input
                id="custom-filename-input"
                type="text"
                value={customFilename}
                onChange={(e) => setCustomFilename(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-l-lg text-sm text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <span className="inline-flex items-center px-3 rounded-r-lg border border-l-0 border-slate-300 bg-slate-100 text-slate-500 text-xs font-mono">
                .{fileFormat}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-5 py-4 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            id="btn-confirm-export"
            onClick={handleExport}
            disabled={isExporting || isSuccess}
            className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-lg shadow-md shadow-emerald-700/20 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>匯出成功！已下載</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>{isExporting ? '生成中...' : `立即匯出 (${activeData.length} 筆)`}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
