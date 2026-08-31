import React, { useState, useRef } from 'react';
import { X, FileText, CheckCircle, AlertCircle, ArrowRight, Upload, FileUp } from 'lucide-react';
import { BankBranchItem } from '../types';
import { parseRawTextToBankItems } from '../utils/dataParser';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportItems: (newItems: BankBranchItem[], mode: 'append' | 'replace') => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImportItems,
}) => {
  const [inputText, setInputText] = useState('');
  const [parsedPreview, setParsedPreview] = useState<BankBranchItem[]>([]);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [hasParsed, setHasParsed] = useState(false);
  const [fileName, setFileName] = useState('');
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (file: File) => {
    setFileName(file.name);
    setIsProcessingFile(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      let content = (e.target?.result as string) || '';
      // If contains replacement characters or corrupted chars, try Big5 decode if needed
      if (content.includes('') || content.includes('@')) {
        const big5Reader = new FileReader();
        big5Reader.onload = (b5e) => {
          const b5Content = (b5e.target?.result as string) || content;
          setInputText(b5Content);
          autoParseContent(b5Content);
          setIsProcessingFile(false);
        };
        big5Reader.readAsText(file, 'Big5');
      } else {
        setInputText(content);
        autoParseContent(content);
        setIsProcessingFile(false);
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  const autoParseContent = (text: string) => {
    if (!text.trim()) return;
    const items = parseRawTextToBankItems(text);
    setParsedPreview(items);
    setHasParsed(true);
  };

  const handleParse = () => {
    if (!inputText.trim()) return;
    autoParseContent(inputText);
  };

  const handleConfirmImport = () => {
    if (parsedPreview.length === 0) return;
    onImportItems(parsedPreview, importMode);
    setInputText('');
    setParsedPreview([]);
    setHasParsed(false);
    setFileName('');
    onClose();
  };

  const samplePlaceholder = `範例格式（支援上傳完整 .txt / .csv 檔案，或直接貼上多行文字）：
004
0040037  臺灣銀行營業部  臺銀營業部
0040071  臺灣銀行館前分行  臺銀館前
0050013  土地銀行營業部  土銀營業部
0060014  合作金庫營業部  合庫營業部
0070015  第一銀行營業部  一銀營業部
0130011  國泰世華銀行營業部  國泰營業部
5010017  台北市農會信用部  北市農會`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">匯入檔案或貼上記事本文字</h3>
              <p className="text-xs text-slate-400">支援上傳完整 5,000+ 筆記事本文字檔 (.txt/.csv) 自動全量解析並對照縣市</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 text-sm text-slate-700">
          {!hasParsed ? (
            <div className="space-y-3">
              {/* File Upload Box */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileUpload(e.dataTransfer.files[0]);
                  }
                }}
                className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-5 text-center bg-slate-50 hover:bg-blue-50/50 cursor-pointer transition flex flex-col items-center justify-center gap-2"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".txt,.csv,.tsv"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileUpload(e.target.files[0]);
                    }
                  }}
                />
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-slate-800 text-xs sm:text-sm">
                    {fileName ? `已選取：${fileName}` : '點擊此處上傳記事本文字檔 (.txt / .csv) 或直接拖曳至此'}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    支援數千筆完整文字檔案，系統將自動偵測編碼 (Big5/UTF-8) 並全數解析
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <div className="h-px bg-slate-200 flex-1" />
                <span>或直接在下方貼上文字</span>
                <div className="h-px bg-slate-200 flex-1" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="raw-text-import" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    貼上代碼或記事本清單
                  </label>
                  <button
                    type="button"
                    onClick={() => setInputText(samplePlaceholder)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    填入範例代碼
                  </button>
                </div>
                <textarea
                  id="raw-text-import"
                  rows={6}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={samplePlaceholder}
                  className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>已成功解析 <strong>{parsedPreview.length}</strong> 筆機構與分支機構資料：</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHasParsed(false);
                    setFileName('');
                  }}
                  className="text-xs text-blue-600 hover:underline"
                >
                  重新選擇檔案 / 編輯
                </button>
              </div>

              {/* Preview Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-600 sticky top-0">
                    <tr>
                      <th className="p-2">代碼</th>
                      <th className="p-2">機構名稱</th>
                      <th className="p-2">分支名稱</th>
                      <th className="p-2 text-blue-700 font-bold">自動對照縣市</th>
                      <th className="p-2">鄉鎮市區</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedPreview.slice(0, 50).map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 font-mono font-medium">{item.branchCode}</td>
                        <td className="p-2">{item.bankName}</td>
                        <td className="p-2">{item.branchName}</td>
                        <td className="p-2">
                          <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded text-[11px] font-medium">
                            {item.city}
                          </span>
                        </td>
                        <td className="p-2 text-slate-500">{item.district}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Import Options */}
              <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700">匯入策略：</span>
                <div className="flex items-center gap-4 text-xs">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      value="replace"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      className="text-blue-600"
                    />
                    <span className="text-blue-700 font-semibold">以這份檔案完全覆蓋（全量 {parsedPreview.length} 筆）</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      value="append"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                      className="text-blue-600"
                    />
                    <span>附加至現有清單</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-5 py-4 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            取消
          </button>
          {!hasParsed ? (
            <button
              type="button"
              id="btn-parse-text"
              onClick={handleParse}
              disabled={!inputText.trim()}
              className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span>開始解析對照</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              id="btn-confirm-import"
              onClick={handleConfirmImport}
              className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow transition cursor-pointer"
            >
              確認匯入完整 {parsedPreview.length} 筆
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
