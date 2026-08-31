import React, { useState } from 'react';
import { ChevronUp, ChevronDown, Edit2, Trash2, MapPin, Building, ChevronLeft, ChevronRight, CheckSquare, Square } from 'lucide-react';
import { BankBranchItem, SortField, SortOrder } from '../types';

interface DataTableProps {
  data: BankBranchItem[];
  sortField: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
  onEditItem: (item: BankBranchItem) => void;
  onDeleteItem: (id: string) => void;
  onBatchUpdateCity: (ids: string[], newCity: string) => void;
}

export const DataTable: React.FC<DataTableProps> = ({
  data,
  sortField,
  sortOrder,
  onSort,
  onEditItem,
  onDeleteItem,
  onBatchUpdateCity,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchCityTarget, setBatchCityTarget] = useState('臺北市');
  const [showBatchModal, setShowBatchModal] = useState(false);

  // Pagination calculation
  const totalPages = Math.ceil(data.length / pageSize) || 1;
  const validPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (validPage - 1) * pageSize;
  const currentItems = data.slice(startIndex, startIndex + pageSize);

  const toggleSelectAll = () => {
    if (selectedIds.size === currentItems.length && currentItems.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(currentItems.map((item) => item.id)));
    }
  };

  const toggleSelectRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const handleApplyBatchCity = () => {
    if (selectedIds.size === 0) return;
    onBatchUpdateCity(Array.from(selectedIds), batchCityTarget);
    setSelectedIds(new Set());
    setShowBatchModal(false);
  };

  const getCategoryColor = (cat: string) => {
    if (cat.includes('本國銀行')) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (cat.includes('外商')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (cat.includes('信用合作社')) return 'bg-purple-50 text-purple-700 border-purple-200';
    if (cat.includes('農會')) return 'bg-amber-50 text-amber-700 border-amber-200';
    if (cat.includes('漁會')) return 'bg-cyan-50 text-cyan-700 border-cyan-200';
    if (cat.includes('郵局')) return 'bg-green-50 text-green-700 border-green-200';
    if (cat.includes('純網銀')) return 'bg-violet-50 text-violet-700 border-violet-200';
    return 'bg-slate-50 text-slate-700 border-slate-200';
  };

  const getCityBadgeColor = (city: string) => {
    if (city === '臺北市') return 'bg-blue-100 text-blue-800 font-semibold';
    if (city === '新北市') return 'bg-teal-100 text-teal-800 font-semibold';
    if (city === '桃園市') return 'bg-amber-100 text-amber-800 font-semibold';
    if (city === '臺中市') return 'bg-orange-100 text-orange-800 font-semibold';
    if (city === '臺南市') return 'bg-rose-100 text-rose-800 font-semibold';
    if (city === '高雄市') return 'bg-indigo-100 text-indigo-800 font-semibold';
    if (city.includes('市')) return 'bg-sky-100 text-sky-800 font-medium';
    return 'bg-emerald-100 text-emerald-800 font-medium';
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <span className="text-slate-300 ml-1">↕</span>;
    }
    return sortOrder === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 ml-1 text-blue-600 inline" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 ml-1 text-blue-600 inline" />
    );
  };

  return (
    <div id="data-table-section" className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden my-4">
      {/* Batch toolbar if selected */}
      {selectedIds.size > 0 && (
        <div className="bg-blue-50 border-b border-blue-200 px-4 py-2.5 flex items-center justify-between flex-wrap gap-2 text-sm text-blue-900">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-blue-600" />
            <span>已選取 <strong>{selectedIds.size}</strong> 筆項目</span>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={batchCityTarget}
              onChange={(e) => setBatchCityTarget(e.target.value)}
              className="py-1 px-2.5 text-xs bg-white border border-blue-300 rounded-md text-slate-800"
            >
              {['臺北市', '新北市', '桃園市', '臺中市', '臺南市', '高雄市', '基隆市', '新竹市', '嘉義市', '新竹縣', '苗栗縣', '彰化縣', '南投縣', '雲林縣', '嘉義縣', '屏東縣', '宜蘭縣', '花蓮縣', '臺東縣', '澎湖縣', '金門縣', '連江縣'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button
              onClick={handleApplyBatchCity}
              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition cursor-pointer"
            >
              批次設定為此縣市
            </button>
            <button
              onClick={() => setSelectedIds(new Set())}
              className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-xs font-medium transition cursor-pointer"
            >
              取消選取
            </button>
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto min-h-[400px]">
        <table id="bank-branch-table" className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold select-none">
              <th className="py-3 px-3 w-10 text-center">
                <button
                  onClick={toggleSelectAll}
                  className="text-slate-400 hover:text-slate-600 focus:outline-none"
                  title="全選/取消本頁"
                >
                  {selectedIds.size === currentItems.length && currentItems.length > 0 ? (
                    <CheckSquare className="w-4 h-4 text-blue-600" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </th>
              <th
                onClick={() => onSort('bankCode')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition whitespace-nowrap"
              >
                總機構代碼 {renderSortIcon('bankCode')}
              </th>
              <th
                onClick={() => onSort('bankName')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition"
              >
                金融機構名稱 {renderSortIcon('bankName')}
              </th>
              <th
                onClick={() => onSort('branchCode')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition whitespace-nowrap"
              >
                分支代碼 {renderSortIcon('branchCode')}
              </th>
              <th
                onClick={() => onSort('branchName')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition"
              >
                分支機構名稱 {renderSortIcon('branchName')}
              </th>
              <th className="py-3 px-3 hidden md:table-cell">簡稱</th>
              <th
                onClick={() => onSort('city')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition whitespace-nowrap text-blue-700 font-bold"
              >
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  <span>所屬縣市</span>
                  {renderSortIcon('city')}
                </div>
              </th>
              <th
                onClick={() => onSort('district')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition hidden sm:table-cell whitespace-nowrap"
              >
                鄉鎮市區 {renderSortIcon('district')}
              </th>
              <th
                onClick={() => onSort('category')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition hidden lg:table-cell whitespace-nowrap"
              >
                類別 {renderSortIcon('category')}
              </th>
              <th className="py-3 px-3 text-right pr-4 whitespace-nowrap">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Building className="w-8 h-8 text-slate-300" />
                    <p className="text-base font-medium text-slate-600">查無符合條件的金融機構分支</p>
                    <p className="text-xs text-slate-400">請嘗試更改搜尋關鍵字或調整縣市篩選條件</p>
                  </div>
                </td>
              </tr>
            ) : (
              currentItems.map((item) => {
                const isSelected = selectedIds.has(item.id);
                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-blue-50/50 transition group ${
                      isSelected ? 'bg-blue-50/80' : ''
                    } ${item.isHeadOffice ? 'font-medium bg-slate-50/40' : ''}`}
                  >
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => toggleSelectRow(item.id)}
                        className="text-slate-400 hover:text-slate-600 focus:outline-none"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-blue-600" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>

                    {/* Bank Code (3-digit) */}
                    <td className="py-2.5 px-3 whitespace-nowrap font-mono font-bold text-blue-700">
                      {item.bankCode}
                    </td>

                    {/* Bank Name */}
                    <td className="py-2.5 px-3 text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <span>{item.bankName}</span>
                        {item.isHeadOffice && (
                          <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-normal">
                            總行
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Branch Code (7-digit) */}
                    <td className="py-2.5 px-3 whitespace-nowrap font-mono text-slate-700 font-medium">
                      {item.branchCode}
                    </td>

                    {/* Branch Name */}
                    <td className="py-2.5 px-3 text-slate-800">
                      {item.branchName}
                    </td>

                    {/* Branch Short Name */}
                    <td className="py-2.5 px-3 text-slate-600 hidden md:table-cell text-xs">
                      {item.branchShortName || '-'}
                    </td>

                    {/* County / City (Highlighted) */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-1 rounded-md text-xs ${getCityBadgeColor(item.city)}`}>
                        {item.city}
                      </span>
                    </td>

                    {/* District */}
                    <td className="py-2.5 px-3 text-slate-600 hidden sm:table-cell whitespace-nowrap">
                      {item.district || '-'}
                    </td>

                    {/* Category */}
                    <td className="py-2.5 px-3 hidden lg:table-cell whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] border ${getCategoryColor(item.category)}`}>
                        {item.category}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-2.5 px-3 text-right pr-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onEditItem(item)}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition cursor-pointer"
                          title="編輯縣市或資料"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer"
                          title="刪除此項目"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="border-t border-slate-200 px-4 py-3 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span>每頁顯示：</span>
          <select
            id="page-size-select"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="py-1 px-2 bg-white border border-slate-300 rounded text-xs text-slate-700"
          >
            <option value={15}>15 筆</option>
            <option value={25}>25 筆</option>
            <option value={50}>50 筆</option>
            <option value={100}>100 筆</option>
          </select>
          <span className="text-slate-400">|</span>
          <span>
            第 {startIndex + 1} - {Math.min(startIndex + pageSize, data.length)} 筆，共 {data.length} 筆
          </span>
        </div>

        {/* Page Navigators */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={validPage <= 1}
            className="p-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none text-slate-600"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-3 py-1 font-medium text-slate-700">
            第 {validPage} / {totalPages} 頁
          </span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={validPage >= totalPages}
            className="p-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none text-slate-600"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
