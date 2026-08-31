# -*- coding: utf-8 -*-
import json
import urllib.request
import os
import sys

sys.path.append('scripts')
from data_constants import BANKS, FARMER_FISHER_MAP
from build_full_database import infer_location_from_name

url_bank7 = 'https://raw.githubusercontent.com/Jakevin/TaiwanBank7DigitCode/main/bank7.json'
req = urllib.request.Request(url_bank7, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=15) as resp:
        content_bytes = resp.read()
        bank7_list = json.loads(content_bytes.decode('utf-8'))
except Exception as e:
    print("Download error:", e)
    # If download fails, check if local raw file exists or retry
    sys.exit(1)

print(f"Downloaded {len(bank7_list)} bank records.")

items = []
for entry in bank7_list:
    code = str(entry['Value']).strip()
    branch_key = str(entry.get('Key', '')).strip()
    short_name = str(entry.get('Short', '')).strip()
    
    bank_code = code[:3]
    branch_sub = code[3:] if len(code) > 3 else ''
    
    b_info = BANKS.get(bank_code)
    if b_info:
        bank_name = b_info['name']
        cat = b_info['cat']
        default_city = b_info['city']
        default_dist = b_info['dist']
    elif bank_code in FARMER_FISHER_MAP:
        ff = FARMER_FISHER_MAP[bank_code]
        bank_name = ff[0]
        cat = '農會信用部' if '農' in ff[0] else '漁會信用部'
        default_city = ff[2]
        default_dist = ff[3]
    else:
        if '銀行' in short_name:
            bank_name = short_name.split('銀行')[0] + '銀行'
            cat = '本國銀行'
        elif '農會' in short_name:
            bank_name = short_name.split('農會')[0] + '農會'
            cat = '農會信用部'
        elif '漁會' in short_name:
            bank_name = short_name.split('漁會')[0] + '漁會'
            cat = '漁會信用部'
        elif '合作社' in short_name:
            bank_name = short_name.split('合作社')[0] + '合作社'
            cat = '信用合作社'
        elif '郵局' in short_name or bank_code == '700':
            bank_name = '中華郵政'
            cat = '中華郵政'
        else:
            bank_name = short_name
            cat = '金融機構'
        default_city = '臺北市'
        default_dist = '中正區'

    if branch_key.startswith(bank_name):
        full_branch_name = branch_key
    elif bank_name in branch_key:
        full_branch_name = branch_key
    else:
        full_branch_name = f'{bank_name} {branch_key}'
        
    is_head = branch_sub in ['0000', '0010', '0011', '0021', '0037'] and ('總行' in branch_key or '營業部' in branch_key or '總機構' in branch_key)
    
    city, dist = infer_location_from_name(f'{full_branch_name} {short_name} {branch_key}', bank_code)
    if not city:
        city = default_city
        dist = default_dist

    items.append({
        'id': f'branch_{code}',
        'bankCode': bank_code,
        'bankName': bank_name,
        'branchCode': code,
        'branchName': full_branch_name,
        'branchShortName': short_name or branch_key,
        'city': city,
        'district': dist,
        'category': cat,
        'isHeadOffice': is_head,
        'notes': '營業部/總行' if is_head else ''
    })

os.makedirs('src/data', exist_ok=True)
os.makedirs('public', exist_ok=True)

# Write bankData.json
with open('src/data/bankData.json', 'w', encoding='utf-8') as f:
    json.dump(items, f, ensure_ascii=False, indent=2)

# Write public CSV and HTML
import csv
with open('public/taiwan_banks_4987.csv', 'w', encoding='utf-8-sig', newline='') as f:
    writer = csv.writer(f)
    writer.writerow(['機構代碼 (7碼)', '銀行代碼 (3碼)', '金融機構名稱', '分支機構全名', '機構簡稱', '所屬縣市', '鄉鎮市區', '機構類別'])
    for it in items:
        writer.writerow([
            it['branchCode'],
            it['bankCode'],
            it['bankName'],
            it['branchName'],
            it['branchShortName'],
            it['city'],
            it['district'],
            it['category']
        ])

print(f"Successfully generated {len(items)} bank records to src/data/bankData.json and public/taiwan_banks_4987.csv")
