import * as XLSX from 'xlsx';
import { BankBranchItem } from '../types';

export function exportToExcel(
  data: BankBranchItem[],
  filename: string = '台灣金融機構及分支機構縣市對照表.xlsx',
  mode: 'all' | 'byCity' | 'byBank' = 'all'
) {
  const wb = XLSX.utils.book_new();

  if (mode === 'all') {
    // Single sheet with all records
    const formattedData = data.map((item, index) => ({
      '序號': index + 1,
      '總機構代碼': item.bankCode,
      '總機構名稱': item.bankName,
      '分支機構代碼': item.branchCode,
      '分支機構名稱': item.branchName,
      '簡稱': item.branchShortName,
      '所屬縣市': item.city,
      '鄉鎮市區': item.district,
      '機構類別': item.category,
      '性質': item.isHeadOffice ? '總機構' : '分支機構',
      '備註': item.notes || ''
    }));

    const ws = XLSX.utils.json_to_sheet(formattedData);
    
    // Set column widths
    ws['!cols'] = [
      { wch: 6 },  // 序號
      { wch: 12 }, // 總機構代碼
      { wch: 25 }, // 總機構名稱
      { wch: 14 }, // 分支機構代碼
      { wch: 30 }, // 分支機構名稱
      { wch: 18 }, // 簡稱
      { wch: 12 }, // 所屬縣市
      { wch: 12 }, // 鄉鎮市區
      { wch: 14 }, // 機構類別
      { wch: 10 }, // 性質
      { wch: 15 }  // 備註
    ];

    XLSX.utils.book_append_sheet(wb, ws, '全台金融機構清單');

    // Also add a summary sheet
    const summaryData = createSummaryData(data);
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    wsSummary['!cols'] = [
      { wch: 15 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 }
    ];
    XLSX.utils.book_append_sheet(wb, wsSummary, '各縣市統計摘要');

  } else if (mode === 'byCity') {
    // Create separate sheet for each city
    const cities = Array.from(new Set(data.map(d => d.city || '未分類'))).sort();
    
    // Summary sheet first
    const summaryData = createSummaryData(data);
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    wsSummary['!cols'] = [{ wch: 15 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, '縣市統計總覽');

    for (const city of cities) {
      const cityItems = data.filter(d => (d.city || '未分類') === city);
      const formattedData = cityItems.map((item, idx) => ({
        '序號': idx + 1,
        '總機構代碼': item.bankCode,
        '總機構名稱': item.bankName,
        '分支機構代碼': item.branchCode,
        '分支機構名稱': item.branchName,
        '簡稱': item.branchShortName,
        '鄉鎮市區': item.district,
        '機構類別': item.category,
        '備註': item.notes || ''
      }));

      const ws = XLSX.utils.json_to_sheet(formattedData);
      ws['!cols'] = [
        { wch: 6 },
        { wch: 12 },
        { wch: 25 },
        { wch: 14 },
        { wch: 30 },
        { wch: 18 },
        { wch: 12 },
        { wch: 14 },
        { wch: 15 }
      ];
      // Sheet name max 31 chars
      const sheetName = city.substring(0, 30);
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
    }
  } else if (mode === 'byBank') {
    // Create sheet grouped by top banks
    const banks = Array.from(new Set(data.map(d => d.bankName))).slice(0, 30);
    for (const bank of banks) {
      const bankItems = data.filter(d => d.bankName === bank);
      const formattedData = bankItems.map((item, idx) => ({
        '序號': idx + 1,
        '分支機構代碼': item.branchCode,
        '分支機構名稱': item.branchName,
        '簡稱': item.branchShortName,
        '所屬縣市': item.city,
        '鄉鎮市區': item.district,
        '機構類別': item.category,
        '備註': item.notes || ''
      }));

      const ws = XLSX.utils.json_to_sheet(formattedData);
      ws['!cols'] = [
        { wch: 6 },
        { wch: 14 },
        { wch: 30 },
        { wch: 18 },
        { wch: 12 },
        { wch: 12 },
        { wch: 14 },
        { wch: 15 }
      ];
      const sheetName = bank.replace(/[\\\/\?\*\[\]]/g, '').substring(0, 30);
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
    }
  }

  // Trigger download
  XLSX.writeFile(wb, filename);
}

function createSummaryData(data: BankBranchItem[]) {
  const cityMap: Record<string, { total: number; banks: number; creditUnions: number; farmers: number; others: number }> = {};

  for (const item of data) {
    const city = item.city || '未分類';
    if (!cityMap[city]) {
      cityMap[city] = { total: 0, banks: 0, creditUnions: 0, farmers: 0, others: 0 };
    }
    cityMap[city].total += 1;
    if (item.category.includes('銀行') || item.category === '純網銀') {
      cityMap[city].banks += 1;
    } else if (item.category.includes('信用合作社')) {
      cityMap[city].creditUnions += 1;
    } else if (item.category.includes('農會') || item.category.includes('漁會')) {
      cityMap[city].farmers += 1;
    } else {
      cityMap[city].others += 1;
    }
  }

  const result = Object.entries(cityMap)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([city, stats]) => ({
      '縣市名稱': city,
      '機構/分支總數': stats.total,
      '銀行家數': stats.banks,
      '信用合作社': stats.creditUnions,
      '農漁會信用部': stats.farmers,
      '其他機構': stats.others
    }));

  return result;
}

export function exportToCSV(data: BankBranchItem[], filename: string = '台灣金融機構及分支機構縣市對照表.csv') {
  const headers = ['總機構代碼', '總機構名稱', '分支機構代碼', '分支機構名稱', '簡稱', '所屬縣市', '鄉鎮市區', '機構類別', '性質', '備註'];
  const rows = data.map(item => [
    `"${item.bankCode}"`,
    `"${item.bankName}"`,
    `"${item.branchCode}"`,
    `"${item.branchName}"`,
    `"${item.branchShortName}"`,
    `"${item.city}"`,
    `"${item.district}"`,
    `"${item.category}"`,
    `"${item.isHeadOffice ? '總機構' : '分支機構'}"`,
    `"${item.notes || ''}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
