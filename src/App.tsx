import React, { useState, useMemo, useEffect } from 'react';
import { BankBranchItem, SortField, SortOrder } from './types';
import { INITIAL_BANK_DATA } from './data/bankData';
import { Header } from './components/Header';
import { StatsCards } from './components/StatsCards';
import { FilterBar } from './components/FilterBar';
import { DataTable } from './components/DataTable';
import { ExportModal } from './components/ExportModal';
import { ImportModal } from './components/ImportModal';
import { EditItemModal } from './components/EditItemModal';
import { CityDistributionModal } from './components/CityDistributionModal';
import { Download, Sparkles, Database } from 'lucide-react';
import { exportToExcel } from './utils/excelExport';

const STORAGE_KEY = 'taiwan_bank_branches_v5';

export default function App() {
  const [data, setData] = useState<BankBranchItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 4000) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load local storage:', e);
    }
    return INITIAL_BANK_DATA;
  });

  // Automatically fetch full 4,987 dataset if local cache is partial or not yet initialized
  useEffect(() => {
    if (data.length < 4000) {
      fetch('/taiwan_banks_4987.json')
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch full bank database');
          return res.json();
        })
        .then((fullData: BankBranchItem[]) => {
          if (Array.isArray(fullData) && fullData.length >= 4000) {
            setData(fullData);
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(fullData));
            } catch (err) {
              console.warn('LocalStorage quota limit reached:', err);
            }
          }
        })
        .catch((err) => {
          console.error('Error loading full bank dataset:', err);
        });
    }
  }, [data.length]);

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('全台縣市');
  const [selectedCategory, setSelectedCategory] = useState('全部類別');

  // Sort State
  const [sortField, setSortField] = useState<SortField>('bankCode');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Modals
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [isChartsOpen, setIsChartsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BankBranchItem | null>(null);

  // Persistence
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to local storage:', e);
    }
  }, [data]);

  // Filtering & Sorting
  const filteredAndSortedData = useMemo(() => {
    return data
      .filter((item) => {
        // Search filter (Code, Name, Short Name, City, District)
        if (searchTerm.trim()) {
          const term = searchTerm.toLowerCase().trim();
          const matchCode = item.bankCode.toLowerCase().includes(term) || item.branchCode.toLowerCase().includes(term);
          const matchName = item.bankName.toLowerCase().includes(term) || item.branchName.toLowerCase().includes(term);
          const matchShort = (item.branchShortName || '').toLowerCase().includes(term);
          const matchLoc = (item.city || '').toLowerCase().includes(term) || (item.district || '').toLowerCase().includes(term);
          const matchCat = (item.category || '').toLowerCase().includes(term);
          if (!matchCode && !matchName && !matchShort && !matchLoc && !matchCat) {
            return false;
          }
        }

        // City filter
        if (selectedCity !== '全台縣市') {
          if (item.city !== selectedCity) {
            return false;
          }
        }

        // Category filter
        if (selectedCategory !== '全部類別') {
          if (selectedCategory === '農會/漁會') {
            if (!item.category.includes('農會') && !item.category.includes('漁會')) return false;
          } else if (selectedCategory === '外商/本國銀行') {
            if (!item.category.includes('銀行')) return false;
          } else if (!item.category.includes(selectedCategory)) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        let valA = a[sortField] || '';
        let valB = b[sortField] || '';

        if (sortField === 'bankCode' || sortField === 'branchCode') {
          const numA = parseInt(valA, 10) || 0;
          const numB = parseInt(valB, 10) || 0;
          return sortOrder === 'asc' ? numA - numB : numB - numA;
        }

        const cmp = String(valA).localeCompare(String(valB), 'zh-Hant');
        return sortOrder === 'asc' ? cmp : -cmp;
      });
  }, [data, searchTerm, selectedCity, selectedCategory, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCity('全台縣市');
    setSelectedCategory('全部類別');
  };

  const handleSaveItem = (item: BankBranchItem) => {
    setData((prev) => {
      const existsIndex = prev.findIndex((p) => p.id === item.id);
      if (existsIndex >= 0) {
        const next = [...prev];
        next[existsIndex] = item;
        return next;
      }
      return [item, ...prev];
    });
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('確定要刪除這筆金融機構代碼紀錄嗎？')) {
      setData((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleBatchUpdateCity = (ids: string[], newCity: string) => {
    setData((prev) =>
      prev.map((item) => {
        if (ids.includes(item.id)) {
          return { ...item, city: newCity };
        }
        return item;
      })
    );
  };

  const handleImportItems = (newItems: BankBranchItem[], mode: 'append' | 'replace') => {
    if (mode === 'replace') {
      setData(newItems);
    } else {
      // Deduplicate by branchCode
      const existingCodes = new Set(data.map((d) => d.branchCode));
      const filteredNew = newItems.filter((item) => !existingCodes.has(item.branchCode));
      setData((prev) => [...prev, ...filteredNew]);
    }
  };

  const handleQuickExportAll = () => {
    exportToExcel(data, '台灣金融機構及分支機構縣市對照表.xlsx', 'all');
  };

  const handleResetToDefaults = () => {
    if (confirm('確定要重置回預設的 4,987 筆完整全台金融機構資料庫嗎？')) {
      localStorage.removeItem(STORAGE_KEY);
      fetch('/taiwan_banks_4987.json')
        .then(res => res.json())
        .then(fullData => {
          setData(fullData);
        })
        .catch(() => {
          setData(INITIAL_BANK_DATA);
        });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      {/* Top Header */}
      <Header
        totalCount={data.length}
        filteredCount={filteredAndSortedData.length}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenImport={() => setIsImportOpen(true)}
        onOpenAdd={() => {
          setEditingItem(null);
          setIsAddEditOpen(true);
        }}
        onOpenCharts={() => setIsChartsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Quick Action Banner */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-2xl p-5 text-white shadow-lg mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-400/20 text-emerald-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-400/30 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> 已整合全台 22 縣市
              </span>
              <span className="text-xs text-slate-300">資料已校對完成</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              台灣金融機構代碼與各縣市完整對照表
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
              已為您將清單中的各總機構與分支機構（含本國銀行、合作社、農漁會、郵局等）依據地理位置補齊對應縣市與鄉鎮市區，可直接一鍵下載 Excel 活頁簿檔。
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={handleQuickExportAll}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-semibold rounded-xl shadow-lg shadow-emerald-950/20 transition active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>一鍵下載 Excel 檔</span>
            </button>
          </div>
        </div>

        {/* Stats Metrics Cards */}
        <StatsCards data={data} />

        {/* Search & Filter Bar */}
        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedCity={selectedCity}
          onCityChange={setSelectedCity}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onResetFilters={handleResetFilters}
          filteredCount={filteredAndSortedData.length}
          totalCount={data.length}
        />

        {/* Main Data Table */}
        <DataTable
          data={filteredAndSortedData}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          onEditItem={(item) => {
            setEditingItem(item);
            setIsAddEditOpen(true);
          }}
          onDeleteItem={handleDeleteItem}
          onBatchUpdateCity={handleBatchUpdateCity}
        />

        {/* Bottom Utility Info & Reset */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 pb-8">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-500" />
            <span>本地即時儲存支援：您可以任意新增、編輯或更動各機構的縣市資料。</span>
          </div>
          <button
            onClick={handleResetToDefaults}
            className="text-slate-500 hover:text-red-600 underline transition cursor-pointer"
          >
            恢復系統初始對照庫
          </button>
        </div>
      </main>

      {/* Modals */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        allData={data}
        filteredData={filteredAndSortedData}
      />

      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportItems={handleImportItems}
      />

      <EditItemModal
        isOpen={isAddEditOpen}
        onClose={() => {
          setIsAddEditOpen(false);
          setEditingItem(null);
        }}
        item={editingItem}
        onSave={handleSaveItem}
      />

      <CityDistributionModal
        isOpen={isChartsOpen}
        onClose={() => setIsChartsOpen(false)}
        data={data}
        onSelectCity={(city) => setSelectedCity(city)}
      />
    </div>
  );
}
