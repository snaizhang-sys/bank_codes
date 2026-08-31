import json
import csv

with open('src/data/bankData.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print('Total items:', len(data))

# Generate CSV file in public
csv_path = 'public/taiwan_banks_4987.csv'
headers = ['機構代碼 (7碼)', '銀行代碼 (3碼)', '金融機構名稱', '分支機構全名', '機構簡稱', '所屬縣市', '鄉鎮市區', '機構類別']
with open(csv_path, 'w', encoding='utf-8-sig', newline='') as f:
    writer = csv.writer(f)
    writer.writerow(headers)
    for item in data:
        writer.writerow([
            item['branchCode'],
            item['bankCode'],
            item['bankName'],
            item['branchName'],
            item['branchShortName'],
            item['city'],
            item['district'],
            item['category']
        ])

print('Saved public/taiwan_banks_4987.csv')

# Generate standalone single-file HTML (opens in any browser offline without install)
html_content = f"""<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>台灣金融機構及分支機構縣市對照表 (4,987筆完整版)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"></script>
  <style>
    body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans TC', sans-serif; }}
  </style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col">

  <header class="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 py-3 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow">
          台
        </div>
        <div>
          <h1 class="text-lg font-bold text-slate-900 leading-tight">台灣金融機構及分支機構縣市對照表</h1>
          <p class="text-xs text-slate-500">4,987 筆全台銀行分行、郵局支局、信用合作社、農漁會完整資料庫</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="exportExcel()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow transition cursor-pointer">
          📊 下載完整 Excel (.xlsx)
        </button>
        <button onclick="exportCSV()" class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg border border-slate-300 transition cursor-pointer">
          下載 CSV
        </button>
      </div>
    </div>
  </header>

  <main class="max-w-7xl mx-auto px-4 py-5 sm:px-6 flex-1 w-full flex flex-col gap-4">
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
      <div class="flex-1 flex flex-col sm:flex-row gap-2">
        <input 
          type="text" 
          id="searchInput" 
          oninput="applyFilter()" 
          placeholder="搜尋代碼 (如 004, 0040037)、銀行名稱、分行、或鄉鎮區..." 
          class="w-full pl-3 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
        />
        <select id="citySelect" onchange="applyFilter()" class="py-2 px-3 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">全部縣市 (22縣市)</option>
        </select>
        <select id="categorySelect" onchange="applyFilter()" class="py-2 px-3 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">全部機構類別</option>
          <option value="本國銀行">本國銀行</option>
          <option value="中華郵政">中華郵政</option>
          <option value="信用合作社">信用合作社</option>
          <option value="農會信用部">農會信用部</option>
          <option value="漁會信用部">漁會信用部</option>
          <option value="外商銀行">外商銀行</option>
        </select>
      </div>
      <div class="text-xs text-slate-500 flex items-center justify-between md:justify-end gap-2">
        <span>篩選結果：<strong id="resultCount" class="text-blue-600 font-bold text-sm">4987</strong> 筆</span>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex-1 flex flex-col">
      <div class="overflow-x-auto flex-1 max-h-[650px] overflow-y-auto">
        <table class="w-full text-left border-collapse text-xs sm:text-sm">
          <thead class="bg-slate-100/80 sticky top-0 z-10 text-slate-600 font-semibold border-b border-slate-200">
            <tr>
              <th class="py-2.5 px-3 whitespace-nowrap">7碼機構代碼</th>
              <th class="py-2.5 px-3 whitespace-nowrap">金融機構名稱</th>
              <th class="py-2.5 px-3 whitespace-nowrap">分支機構全名</th>
              <th class="py-2.5 px-3 whitespace-nowrap">簡稱</th>
              <th class="py-2.5 px-3 whitespace-nowrap">縣市</th>
              <th class="py-2.5 px-3 whitespace-nowrap">鄉鎮市區</th>
              <th class="py-2.5 px-3 whitespace-nowrap">機構類別</th>
            </tr>
          </thead>
          <tbody id="tableBody" class="divide-y divide-slate-200/70 text-slate-700"></tbody>
        </table>
      </div>
      <div class="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <div id="pageInfo">顯示 1 至 100 筆</div>
        <div class="flex items-center gap-1">
          <button onclick="prevPage()" class="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">上一頁</button>
          <button onclick="nextPage()" class="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">下一頁</button>
        </div>
      </div>
    </div>
  </main>

  <script>
    const RAW_DATA = {json.dumps(data, ensure_ascii=False)};
    
    const CITIES = [
      '臺北市', '新北市', '桃園市', '臺中市', '臺南市', '高雄市',
      '基隆市', '新竹市', '新竹縣', '苗栗縣', '彰化縣', '南投縣',
      '雲林縣', '嘉義市', '嘉義縣', '屏東縣', '宜蘭縣', '花蓮縣',
      '臺東縣', '澎湖縣', '金門縣', '連江縣'
    ];

    const citySelect = document.getElementById('citySelect');
    CITIES.forEach(c => {{
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      citySelect.appendChild(opt);
    }});

    let filteredData = [...RAW_DATA];
    let currentPage = 1;
    const pageSize = 100;

    function applyFilter() {{
      const query = document.getElementById('searchInput').value.trim().toLowerCase();
      const city = document.getElementById('citySelect').value;
      const category = document.getElementById('categorySelect').value;

      filteredData = RAW_DATA.filter(item => {{
        if (city && item.city !== city) return false;
        if (category && item.category !== category) return false;
        if (query) {{
          const matchCode = item.branchCode.toLowerCase().includes(query) || item.bankCode.toLowerCase().includes(query);
          const matchName = item.bankName.toLowerCase().includes(query) || item.branchName.toLowerCase().includes(query) || item.branchShortName.toLowerCase().includes(query);
          const matchLoc = item.city.toLowerCase().includes(query) || (item.district && item.district.toLowerCase().includes(query));
          return matchCode || matchName || matchLoc;
        }}
        return true;
      }});

      currentPage = 1;
      document.getElementById('resultCount').textContent = filteredData.length;
      renderTable();
    }}

    function renderTable() {{
      const tbody = document.getElementById('tableBody');
      tbody.innerHTML = '';

      const start = (currentPage - 1) * pageSize;
      const end = Math.min(start + pageSize, filteredData.length);
      const pageItems = filteredData.slice(start, end);

      if (pageItems.length === 0) {{
        tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8 text-slate-400">查無符合條件的機構資料</td></tr>';
        document.getElementById('pageInfo').textContent = '共 0 筆';
        return;
      }}

      pageItems.forEach(item => {{
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-blue-50/40 transition-colors';
        tr.innerHTML = `
          <td class="py-2 px-3 font-mono font-bold text-blue-600">${{item.branchCode}}</td>
          <td class="py-2 px-3 font-medium text-slate-800">${{item.bankName}}</td>
          <td class="py-2 px-3 text-slate-700">${{item.branchName}}</td>
          <td class="py-2 px-3 text-slate-500 text-xs">${{item.branchShortName}}</td>
          <td class="py-2 px-3"><span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-medium text-xs">${{item.city}}</span></td>
          <td class="py-2 px-3 text-slate-600 text-xs">${{item.district || '-'}}</td>
          <td class="py-2 px-3 text-slate-500 text-xs">${{item.category}}</td>
        `;
        tbody.appendChild(tr);
      }});

      document.getElementById('pageInfo').textContent = `顯示第 ${{filteredData.length > 0 ? start + 1 : 0}} 至 ${{end}} 筆，共 ${{filteredData.length}} 筆`;
    }}

    function prevPage() {{
      if (currentPage > 1) {{
        currentPage--;
        renderTable();
      }}
    }}

    function nextPage() {{
      if (currentPage * pageSize < filteredData.length) {{
        currentPage++;
        renderTable();
      }}
    }}

    function exportExcel() {{
      if (typeof XLSX === 'undefined') {{
        exportCSV();
        return;
      }}

      const rows = filteredData.map(item => ({{
        '機構代碼 (7碼)': item.branchCode,
        '銀行代碼 (3碼)': item.bankCode,
        '金融機構名稱': item.bankName,
        '分支機構名稱': item.branchName,
        '機構簡稱': item.branchShortName,
        '所屬縣市': item.city,
        '鄉鎮市區': item.district,
        '機構類別': item.category
      }}));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, '全台金融機構對照表');
      XLSX.writeFile(wb, '台灣金融機構及分支機構縣市對照表(4987筆).xlsx');
    }}

    function exportCSV() {{
      const headers = ['機構代碼 (7碼)', '銀行代碼 (3碼)', '金融機構名稱', '分支機構名稱', '機構簡稱', '所屬縣市', '鄉鎮市區', '機構類別'];
      const rows = filteredData.map(item => [
        item.branchCode,
        item.bankCode,
        item.bankName,
        item.branchName,
        item.branchShortName,
        item.city,
        item.district,
        item.category
      ]);

      let csvContent = '\\uFEFF' + headers.join(',') + '\\n';
      rows.forEach(r => {{
        csvContent += r.map(field => `"${{(field || '').replace(/"/g, '""')}}"`).join(',') + '\\n';
      }});

      const blob = new Blob([csvContent], {{ type: 'text/csv;charset=utf-8;' }});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '台灣金融機構及分支機構縣市對照表(4987筆).csv';
      a.click();
      URL.revokeObjectURL(url);
    }}

    applyFilter();
  </script>
</body>
</html>"""

with open('public/taiwan_banks_standalone.html', 'w', encoding='utf-8') as f:
    f.write(html_content)

print('Successfully generated public/taiwan_banks_standalone.html')
