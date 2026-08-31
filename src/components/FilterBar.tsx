import React from 'react';
import { Search, X, RotateCcw, Filter } from 'lucide-react';
import { TAIWAN_CITIES, INSTITUTION_CATEGORIES } from '../data/bankData';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedCity: string;
  onCityChange: (city: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  onResetFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchTerm,
  onSearchChange,
  selectedCity,
  onCityChange,
  selectedCategory,
  onCategoryChange,
  onResetFilters,
  filteredCount,
  totalCount,
}) => {
  const quickRegions = [
    { label: '全部縣市', value: '全台縣市' },
    { label: '臺北市', value: '臺北市' },
    { label: '新北市', value: '新北市' },
    { label: '桃園市', value: '桃園市' },
    { label: '臺中市', value: '臺中市' },
    { label: '臺南市', value: '臺南市' },
    { label: '高雄市', value: '高雄市' },
    { label: '新竹縣市', value: '新竹市' },
    { label: '東部/離島', value: '花蓮縣' },
  ];

  const hasActiveFilters = searchTerm !== '' || selectedCity !== '全台縣市' || selectedCategory !== '全部類別';

  return (
    <div id="filter-bar-container" className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3.5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search Input */}
        <div className="md:col-span-6 relative">
          <label htmlFor="search-input" className="sr-only">搜尋銀行代號、分行名稱或關鍵字</label>
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            id="search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="搜尋代碼（例：004、0040037）、銀行名稱、分行名稱、鄉鎮市區..."
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* City Filter */}
        <div className="md:col-span-3">
          <select
            id="city-select-filter"
            value={selectedCity}
            onChange={(e) => onCityChange(e.target.value)}
            className="w-full py-2.5 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
          >
            {TAIWAN_CITIES.map((city) => (
              <option key={city} value={city}>
                {city === '全台縣市' ? '📍 全台所有縣市' : `📍 ${city}`}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div className="md:col-span-3">
          <select
            id="category-select-filter"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full py-2.5 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
          >
            {INSTITUTION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === '全部類別' ? '🏛️ 全部金融類別' : `🏛️ ${cat}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Filter Badges & Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" />
            快速縣市：
          </span>
          {quickRegions.map((region) => (
            <button
              key={region.label}
              onClick={() => onCityChange(region.value)}
              className={`px-2.5 py-1 text-xs rounded-full font-medium transition ${
                selectedCity === region.value
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {region.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">
            符合條件：<strong className="text-blue-600 font-semibold">{filteredCount}</strong> / {totalCount} 筆
          </span>
          {hasActiveFilters && (
            <button
              id="btn-reset-filters"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-red-600 bg-slate-100 hover:bg-red-50 px-2 py-0.5 rounded transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>重設</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
