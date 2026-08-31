# -*- coding: utf-8 -*-
import json

with open('src/data/bankData.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print(f"Loaded {len(data)} items.")

ts_content = "import { BankBranchItem } from '../types';\n\n"
ts_content += "export const INITIAL_BANK_DATA: BankBranchItem[] = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n\n"

ts_content += """export const TAIWAN_CITIES = [
  '臺北市',
  '新北市',
  '桃園市',
  '臺中市',
  '臺南市',
  '高雄市',
  '基隆市',
  '新竹市',
  '新竹縣',
  '苗栗縣',
  '彰化縣',
  '南投縣',
  '雲林縣',
  '嘉義市',
  '嘉義縣',
  '屏東縣',
  '宜蘭縣',
  '花蓮縣',
  '臺東縣',
  '澎湖縣',
  '金門縣',
  '連江縣'
];

export const INSTITUTION_CATEGORIES = [
  '本國銀行',
  '信用合作社',
  '農會信用部',
  '漁會信用部',
  '外商銀行',
  '外商/本國銀行',
  '中華郵政',
  '政府金融機構',
  '票券金融',
  '金融機構'
];
"""

with open('src/data/bankData.ts', 'w', encoding='utf-8') as f:
    f.write(ts_content)

print("Successfully converted bankData.json into pure TypeScript array in src/data/bankData.ts")
