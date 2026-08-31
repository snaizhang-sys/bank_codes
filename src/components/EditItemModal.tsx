import React, { useState, useEffect } from 'react';
import { X, Building2, MapPin } from 'lucide-react';
import { BankBranchItem } from '../types';
import { TAIWAN_CITIES, INSTITUTION_CATEGORIES } from '../data/bankData';

interface EditItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: BankBranchItem | null;
  onSave: (item: BankBranchItem) => void;
}

export const EditItemModal: React.FC<EditItemModalProps> = ({
  isOpen,
  onClose,
  item,
  onSave,
}) => {
  const [formData, setFormData] = useState<Partial<BankBranchItem>>({
    bankCode: '',
    bankName: '',
    branchCode: '',
    branchName: '',
    branchShortName: '',
    city: '臺北市',
    district: '中正區',
    category: '本國銀行',
    isHeadOffice: false,
    notes: '',
  });

  useEffect(() => {
    if (item) {
      setFormData(item);
    } else {
      setFormData({
        bankCode: '',
        bankName: '',
        branchCode: '',
        branchName: '',
        branchShortName: '',
        city: '臺北市',
        district: '中正區',
        category: '本國銀行',
        isHeadOffice: false,
        notes: '',
      });
    }
  }, [item, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.bankCode || !formData.branchCode || !formData.bankName) {
      alert('請填寫總機構代碼、分支機構代碼與機構名稱！');
      return;
    }

    const newItem: BankBranchItem = {
      id: item ? item.id : `manual_${Date.now()}`,
      bankCode: formData.bankCode || '',
      bankName: formData.bankName || '',
      branchCode: formData.branchCode || '',
      branchName: formData.branchName || formData.bankName || '',
      branchShortName: formData.branchShortName || '',
      city: formData.city || '臺北市',
      district: formData.district || '',
      category: formData.category || '本國銀行',
      isHeadOffice: formData.isHeadOffice || false,
      notes: formData.notes || '',
    };

    onSave(newItem);
    onClose();
  };

  const citiesList = TAIWAN_CITIES.filter((c) => c !== '全台縣市');
  const categoriesList = INSTITUTION_CATEGORIES.filter((c) => c !== '全部類別');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">
                {item ? '編輯金融機構 / 分行資料' : '新增金融機構 / 分行'}
              </h3>
              <p className="text-xs text-slate-400">填寫機構代號並指定所屬縣市與鄉鎮市區</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs sm:text-sm text-slate-700">
          <div className="grid grid-cols-2 gap-3">
            {/* Bank Code */}
            <div>
              <label className="block font-semibold text-slate-600 mb-1">總機構代碼 (3碼) *</label>
              <input
                type="text"
                required
                maxLength={3}
                value={formData.bankCode}
                onChange={(e) => setFormData({ ...formData, bankCode: e.target.value })}
                placeholder="例：004"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>

            {/* Branch Code */}
            <div>
              <label className="block font-semibold text-slate-600 mb-1">分支機構代碼 (3或7碼) *</label>
              <input
                type="text"
                required
                maxLength={7}
                value={formData.branchCode}
                onChange={(e) => setFormData({ ...formData, branchCode: e.target.value })}
                placeholder="例：0040037"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Bank Name */}
            <div>
              <label className="block font-semibold text-slate-600 mb-1">總機構名稱 *</label>
              <input
                type="text"
                required
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                placeholder="例：臺灣銀行"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Branch Name */}
            <div>
              <label className="block font-semibold text-slate-600 mb-1">分支機構名稱 *</label>
              <input
                type="text"
                required
                value={formData.branchName}
                onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                placeholder="例：臺灣銀行營業部"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Short Name */}
            <div>
              <label className="block font-semibold text-slate-600 mb-1">簡稱</label>
              <input
                type="text"
                value={formData.branchShortName}
                onChange={(e) => setFormData({ ...formData, branchShortName: e.target.value })}
                placeholder="例：臺銀營業部"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block font-semibold text-slate-600 mb-1">機構類別</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* County / City & District */}
          <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200">
            <div className="flex items-center gap-1.5 text-blue-900 font-semibold mb-2">
              <MapPin className="w-4 h-4 text-red-500" />
              <span>地理位置設定 (縣市與鄉鎮區)</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">所屬縣市 *</label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-semibold text-blue-900"
                >
                  {citiesList.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">鄉鎮市區</label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="例：中正區"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Checkbox for Head Office */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isHeadOffice-cb"
              checked={formData.isHeadOffice}
              onChange={(e) => setFormData({ ...formData, isHeadOffice: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <label htmlFor="isHeadOffice-cb" className="text-slate-700 select-none cursor-pointer">
              此機構為總行 / 總機構
            </label>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-semibold text-slate-600 mb-1">備註說明</label>
            <input
              type="text"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="例：設有外幣存款業務、ATM"
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow transition"
            >
              {item ? '儲存變更' : '確認新增'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
