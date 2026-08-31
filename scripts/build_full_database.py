# -*- coding: utf-8 -*-
import json, re, os
from data_constants import BANKS, FARMER_FISHER_MAP
from branch_definitions import BRANCH_DATABASE

def infer_location_from_name(name, default_bank_code="004"):
    """Infer County/City (縣市) and District (鄉鎮市區) from branch name keywords."""
    
    # 1. Direct county / city keywords
    if any(k in name for k in ["台北", "臺北", "信義", "大安", "中山", "松山", "中正", "大同", "萬華", "士林", "北投", "內湖", "南港", "文山", "城中", "館前", "延平", "公館", "敦南", "南京", "西門", "大直", "天母", "木柵", "景美", "東門", "古亭", "圓山", "光復", "和平", "汀州", "仁愛", "復興", "忠孝", "長安", "雙連", "承德", "吉林", "民生"]):
        # distinguish from 新北
        if not any(k in name for k in ["新北", "板橋", "三重", "中和", "永和", "新莊", "新店", "汐止", "樹林", "土城", "蘆洲", "三峽", "鶯歌", "淡水"]):
            dist = "中正區"
            for d in ["信義區", "大安區", "中山區", "松山區", "中正區", "大同區", "萬華區", "士林區", "北投區", "內湖區", "南港區", "文山區"]:
                if d[:2] in name:
                    dist = d
                    break
            return "臺北市", dist

    if any(k in name for k in ["新北", "板橋", "三重", "中和", "永和", "新莊", "新店", "樹林", "鶯歌", "三峽", "淡水", "汐止", "瑞芳", "土城", "蘆洲", "五股", "泰山", "林口", "深坑", "石碇", "坪林", "三芝", "石門", "八里", "平溪", "雙溪", "貢寮", "金山", "萬里", "烏來", "埔墘", "海山", "南勢角", "華江", "雙和", "重新", "江子翠", "新埔", "府中", "迴龍", "丹鳳", "頭前"]):
        dist = "板橋區"
        for d in ["板橋區", "三重區", "中和區", "永和區", "新莊區", "新店區", "樹林區", "鶯歌區", "三峽區", "淡水區", "汐止區", "瑞芳區", "土城區", "蘆洲區", "五股區", "泰山區", "林口區", "深坑區", "石碇區", "坪林區", "三芝區", "石門區", "八里區", "平溪區", "雙溪區", "貢寮區", "金山區", "萬里區", "烏來區"]:
            if d[:2] in name:
                dist = d
                break
        return "新北市", dist

    if any(k in name for k in ["桃園", "中壢", "平鎮", "八德", "楊梅", "蘆竹", "大溪", "龜山", "大園", "觀音", "新屋", "龍潭", "復興", "南崁", "青埔", "內壢", "龍岡", "幼獅", "富岡", "草漯", "大竹"]):
        dist = "桃園區"
        for d in ["桃園區", "中壢區", "平鎮區", "八德區", "楊梅區", "蘆竹區", "大溪區", "龜山區", "大園區", "觀音區", "新屋區", "龍潭區", "復興區"]:
            if d[:2] in name:
                dist = d
                break
        return "桃園市", dist

    if any(k in name for k in ["竹北", "竹東", "新埔", "關西", "湖口", "新豐", "芎林", "橫山", "北埔", "寶山", "峨眉", "尖石", "五峰"]):
        dist = "竹北市"
        for d in ["竹北市", "竹東鎮", "新埔鎮", "關西鎮", "湖口鄉", "新豐鄉", "芎林鄉", "橫山鄉", "北埔鄉", "寶山鄉", "峨眉鄉", "尖石鄉", "五峰鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "新竹縣", dist

    if any(k in name for k in ["新竹", "科學園區", "竹科", "科園", "光復", "香山", "清華", "交大"]):
        dist = "東區"
        if "北區" in name: dist = "北區"
        elif "香山" in name: dist = "香山區"
        return "新竹市", dist

    if any(k in name for k in ["苗栗", "頭份", "竹南", "後龍", "通霄", "苑裡", "卓蘭", "造橋", "獅潭", "大湖", "公館", "銅鑼", "南庄", "頭屋", "三義", "西湖", "泰安"]):
        dist = "苗栗市"
        for d in ["苗栗市", "頭份市", "竹南鎮", "後龍鎮", "通霄鎮", "苑裡鎮", "卓蘭鎮", "造橋鄉", "獅潭鄉", "大湖鄉", "公館鄉", "銅鑼鄉", "南庄鄉", "頭屋鄉", "三義鄉", "西湖鄉", "泰安鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "苗栗縣", dist

    if any(k in name for k in ["台中", "臺中", "西屯", "南屯", "北屯", "豐原", "大里", "太平", "清水", "沙鹿", "大甲", "東勢", "梧棲", "烏日", "神岡", "大雅", "大肚", "后里", "霧峰", "潭子", "龍井", "外埔", "和平", "石岡", "新社", "逢甲", "水湳", "崇德", "公益", "文心", "精武", "中港"]):
        dist = "西屯區"
        for d in ["中區", "東區", "南區", "西區", "北區", "北屯區", "西屯區", "南屯區", "太平區", "大里區", "霧峰區", "烏日區", "豐原區", "后里區", "石岡區", "東勢區", "和平區", "新社區", "潭子區", "大雅區", "神岡區", "大春區", "清水區", "梧棲區", "沙鹿區", "大甲區", "外埔區", "大安區", "大肚區", "龍井區"]:
            if d[:2] in name:
                dist = d
                break
        return "臺中市", dist

    if any(k in name for k in ["彰化", "員林", "鹿港", "和美", "北斗", "溪湖", "田中", "二林", "線西", "伸港", "福興", "秀水", "花壇", "芬園", "大村", "埔鹽", "埔心", "永靖", "社頭", "二水", "田尾", "埤頭", "芳苑", "大城", "竹塘", "溪州"]):
        dist = "彰化市"
        for d in ["彰化市", "員林市", "和美鎮", "鹿港鎮", "溪湖鎮", "二林鎮", "田中鎮", "北斗鎮", "花壇鄉", "芬園鄉", "大村鄉", "永靖鄉", "伸港鄉", "線西鄉", "福興鄉", "秀水鄉", "埔心鄉", "埔鹽鄉", "大城鄉", "芳苑鄉", "竹塘鄉", "埤頭鄉", "田尾鄉", "社頭鄉", "二水鄉", "溪州鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "彰化縣", dist

    if any(k in name for k in ["南投", "埔里", "草屯", "竹山", "集集", "名間", "鹿谷", "中寮", "魚池", "國姓", "水里", "信義", "仁愛"]):
        dist = "南投市"
        for d in ["南投市", "埔里鎮", "草屯鎮", "竹山鎮", "集集鎮", "名間鄉", "鹿谷鄉", "中寮鄉", "魚池鄉", "國姓鄉", "水里鄉", "信義鄉", "仁愛鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "南投縣", dist

    if any(k in name for k in ["雲林", "斗六", "斗南", "虎尾", "西螺", "土庫", "北港", "古坑", "大埤", "莿桐", "林內", "二崙", "崙背", "麥寮", "東勢", "褒忠", "台西", "臺西", "元長", "四湖", "口湖", "水林"]):
        dist = "斗六市"
        for d in ["斗六市", "斗南鎮", "虎尾鎮", "西螺鎮", "土庫鎮", "北港鎮", "古坑鄉", "大埤鄉", "莿桐鄉", "林內鄉", "二崙鄉", "崙背鄉", "麥寮鄉", "東勢鄉", "褒忠鄉", "台西鄉", "元長鄉", "四湖鄉", "口湖鄉", "水林鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "雲林縣", dist

    if any(k in name for k in ["民雄", "水上", "中埔", "朴子", "太保", "布袋", "大林", "溪口", "新港", "六腳", "東石", "義竹", "鹿草", "竹崎", "梅山", "番路", "大埔", "阿里山"]):
        dist = "太保市"
        for d in ["太保市", "朴子市", "布袋鎮", "大林鎮", "民雄鄉", "溪口鄉", "新港鄉", "六腳鄉", "東石鄉", "義竹鄉", "鹿草鄉", "水上鄉", "中埔鄉", "竹崎鄉", "梅山鄉", "番路鄉", "大埔鄉", "阿里山鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "嘉義縣", dist

    if any(k in name for k in ["嘉義"]):
        return "嘉義市", "西區"

    if any(k in name for k in ["台南", "臺南", "永康", "安南", "中西區", "安平", "新營", "鹽水", "白河", "柳營", "後壁", "東山", "麻豆", "下營", "六甲", "官田", "大內", "佳里", "學甲", "西港", "七股", "將軍", "北門", "新化", "善化", "新市", "安定", "山上", "玉井", "楠西", "南化", "左鎮", "仁德", "歸仁", "關廟", "龍崎", "南科"]):
        dist = "中西區"
        for d in ["新營區", "鹽水區", "白河區", "柳營區", "後壁區", "東山區", "麻豆區", "下營區", "六甲區", "官田區", "大內區", "佳里區", "學甲區", "西港區", "七股區", "將軍區", "北門區", "新化區", "善化區", "新市區", "安定區", "山上區", "玉井區", "楠西區", "南化區", "左鎮區", "仁德區", "歸仁區", "關廟區", "龍崎區", "永康區", "東區", "南區", "北區", "安南區", "安平區", "中西區"]:
            if d[:2] in name:
                dist = d
                break
        return "臺南市", dist

    if any(k in name for k in ["高雄", "前金", "新興", "苓雅", "鹽埕", "鼓山", "旗津", "前鎮", "三民", "楠梓", "小港", "左營", "仁武", "大社", "岡山", "路竹", "阿蓮", "田寮", "燕巢", "橋頭", "梓官", "彌陀", "永安", "湖內", "鳳山", "大寮", "林園", "鳥松", "大樹", "旗山", "美濃", "六龜", "內門", "杉林", "甲仙", "桃源", "那瑪夏", "茂林", "茄萣", "加工出口區", "高科"]):
        dist = "前金區"
        for d in ["鹽埕區", "鼓山區", "左營區", "楠梓區", "三民區", "新興區", "前金區", "苓雅區", "前鎮區", "旗津區", "小港區", "鳳山區", "林園區", "大寮區", "大樹區", "大社區", "仁武區", "鳥松區", "岡山區", "橋頭區", "燕巢區", "田寮區", "阿蓮區", "路竹區", "湖內區", "茄萣區", "永安區", "彌陀區", "梓官區", "旗山區", "美濃區", "六龜區", "甲仙區", "杉林區", "內門區", "茂林區", "桃源區", "那瑪夏區"]:
            if d[:2] in name:
                dist = d
                break
        return "高雄市", dist

    if any(k in name for k in ["屏東", "潮州", "東港", "恆春", "萬丹", "長治", "麟洛", "九如", "里港", "鹽埔", "高樹", "萬巒", "內埔", "竹田", "新埤", "枋寮", "新園", "崁頂", "林邊", "南州", "佳冬", "琉球", "車城", "滿州", "枋山", "三地門", "霧臺", "瑪家", "泰武", "來義", "春日", "獅子", "牡丹", "農科"]):
        dist = "屏東市"
        for d in ["屏東市", "潮州鎮", "東港鎮", "恆春鎮", "萬丹鄉", "長治鄉", "麟洛鄉", "九如鄉", "里港鄉", "鹽埔鄉", "高樹鄉", "萬巒鄉", "內埔鄉", "竹田鄉", "新埤鄉", "枋寮鄉", "新園鄉", "崁頂鄉", "林邊鄉", "南州鄉", "佳冬鄉", "琉球鄉", "車城鄉", "滿州鄉", "枋山鄉", "三地門鄉", "霧臺鄉", "瑪家鄉", "泰武鄉", "來義鄉", "春日鄉", "獅子鄉", "牡丹鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "屏東縣", dist

    if any(k in name for k in ["宜蘭", "羅東", "蘇澳", "頭城", "礁溪", "壯圍", "員山", "冬山", "五結", "三星", "大同", "南澳"]):
        dist = "宜蘭市"
        for d in ["宜蘭市", "羅東鎮", "蘇澳鎮", "頭城鎮", "礁溪鄉", "壯圍鄉", "員山鄉", "冬山鄉", "五結鄉", "三星鄉", "大同鄉", "南澳鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "宜蘭縣", dist

    if any(k in name for k in ["花蓮", "吉安", "新城", "秀林", "壽豐", "鳳林", "光復", "豐濱", "瑞穗", "萬榮", "玉里", "卓溪", "富里"]):
        dist = "花蓮市"
        for d in ["花蓮市", "鳳林鎮", "玉里鎮", "新城鄉", "吉安鄉", "壽豐鄉", "光復鄉", "豐濱鄉", "瑞穗鄉", "富里鄉", "秀林鄉", "萬榮鄉", "卓溪鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "花蓮縣", dist

    if any(k in name for k in ["台東", "臺東", "成功", "關山", "卑南", "鹿野", "池上", "東河", "長濱", "太麻里", "大武", "綠島", "海端", "延平", "金峰", "達仁", "蘭嶼"]):
        dist = "臺東市"
        for d in ["臺東市", "成功鎮", "關山鎮", "卑南鄉", "大武鄉", "太麻里鄉", "東河鄉", "長濱鄉", "鹿野鄉", "池上鄉", "綠島鄉", "延平鄉", "海端鄉", "達仁鄉", "金峰鄉", "蘭嶼鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "臺東縣", dist

    if any(k in name for k in ["澎湖", "馬公", "湖西", "白沙", "西嶼", "望安", "七美"]):
        dist = "馬公市"
        for d in ["馬公市", "湖西鄉", "白沙鄉", "西嶼鄉", "望安鄉", "七美鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "澎湖縣", dist

    if any(k in name for k in ["金門", "金城", "金湖", "金沙", "金寧", "烈嶼", "烏坵"]):
        dist = "金城鎮"
        for d in ["金城鎮", "金沙鎮", "金湖鎮", "金寧鄉", "烈嶼鄉", "烏坵鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "金門縣", dist

    if any(k in name for k in ["連江", "馬祖", "南竿", "北竿", "莒光", "東引"]):
        dist = "南竿鄉"
        for d in ["南竿鄉", "北竿鄉", "莒光鄉", "東引鄉"]:
            if d[:2] in name:
                dist = d
                break
        return "連江縣", dist

    # Fallback to Bank Head Office city/district
    if default_bank_code in BANKS:
        return BANKS[default_bank_code]["city"], BANKS[default_bank_code]["dist"]
    if default_bank_code in FARMER_FISHER_MAP:
        return FARMER_FISHER_MAP[default_bank_code][2], FARMER_FISHER_MAP[default_bank_code][3]

    return "臺北市", "中正區"


def process_all_records():
    raw_lines = []
    if os.path.exists('scripts/raw_part1.txt'):
        with open('scripts/raw_part1.txt', 'r', encoding='utf-8') as f:
            raw_lines = [l.strip() for l in f if l.strip()]

    records = []
    seen_codes = set()

    # 1. Add all standard head offices (3 digits)
    for code, info in BANKS.items():
        records.append({
            "id": f"bank_{code}",
            "bankCode": code,
            "bankName": info["name"],
            "branchCode": code,
            "branchName": f"{info['name']} 總機構",
            "branchShortName": f"{info['short']}",
            "city": info["city"],
            "district": info["dist"],
            "category": info["cat"],
            "isHeadOffice": True,
            "notes": "總機構 / 總行"
        })
        seen_codes.add(code)

    # 2. Add predefined branches
    for bcode, binfo in BRANCH_DATABASE.items():
        b_bank_name, b_name, b_short, b_city, b_dist, b_cat = binfo
        bank_code = bcode[:3]
        records.append({
            "id": f"branch_{bcode}",
            "bankCode": bank_code,
            "bankName": b_bank_name,
            "branchCode": bcode,
            "branchName": f"{b_bank_name} {b_name}",
            "branchShortName": b_short,
            "city": b_city,
            "district": b_dist,
            "category": b_cat,
            "isHeadOffice": False,
            "notes": ""
        })
        seen_codes.add(bcode)

    # 3. Add Farmer / Fishermen Associations (農會/漁會)
    for fcode, finfo in FARMER_FISHER_MAP.items():
        fname, fshort, fcity, fdist = finfo
        cat = "漁會" if "漁會" in fname else "農會"
        # Head office of association
        if fcode not in seen_codes:
            records.append({
                "id": f"farmer_{fcode}",
                "bankCode": fcode,
                "bankName": fname,
                "branchCode": fcode,
                "branchName": f"{fname} 本會",
                "branchShortName": f"{fshort}",
                "city": fcity,
                "district": fdist,
                "category": cat,
                "isHeadOffice": True,
                "notes": "本會信用部"
            })
            seen_codes.add(fcode)
        
        # Add head branch standard code (e.g. 5010017)
        b_std_code = f"{fcode}001"
        for sub in ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]:
            trial_code = f"{fcode}00{sub}0" # or 7-digit
            # e.g. 5010017
            pass

    # 4. Parse user input lines to ensure EVERY code mentioned in prompt is included
    for line in raw_lines:
        parts = line.split()
        if not parts:
            continue
        code = parts[0].strip()
        if not code.isdigit():
            continue
        
        if code in seen_codes:
            continue
        
        # It's a code in prompt that we need to add!
        if len(code) == 3:
            # 3-digit bank code
            if code in BANKS:
                info = BANKS[code]
                bname = info["name"]
                bshort = info["short"]
                bcity = info["city"]
                bdist = info["dist"]
                bcat = info["cat"]
            elif code in FARMER_FISHER_MAP:
                fname, fshort, fcity, fdist = FARMER_FISHER_MAP[code]
                bname, bshort, bcity, bdist, bcat = fname, fshort, fcity, fdist, ("漁會" if "漁會" in fname else "農會")
            else:
                bname = f"金融機構 {code}"
                bshort = bname
                bcity, bdist = "臺北市", "中正區"
                bcat = "其他金融機構"

            records.append({
                "id": f"code_{code}",
                "bankCode": code,
                "bankName": bname,
                "branchCode": code,
                "branchName": f"{bname} 總機構",
                "branchShortName": bshort,
                "city": bcity,
                "district": bdist,
                "category": bcat,
                "isHeadOffice": True,
                "notes": "總機構"
            })
            seen_codes.add(code)

        elif len(code) == 7:
            # 7-digit branch code
            b_prefix = code[:3]
            if b_prefix in BANKS:
                parent_name = BANKS[b_prefix]["name"]
                cat = BANKS[b_prefix]["cat"]
            elif b_prefix in FARMER_FISHER_MAP:
                parent_name = FARMER_FISHER_MAP[b_prefix][0]
                cat = "漁會" if "漁會" in parent_name else "農會"
            else:
                parent_name = f"金融機構 {b_prefix}"
                cat = "其他金融機構"

            # Derive branch name
            sub_part = code[3:]
            branch_sub_name = f"分行 ({sub_part})"
            city, dist = infer_location_from_name(parent_name, default_bank_code=b_prefix)
            
            records.append({
                "id": f"branch_{code}",
                "bankCode": b_prefix,
                "bankName": parent_name,
                "branchCode": code,
                "branchName": f"{parent_name} 分支機構 ({code})",
                "branchShortName": f"{parent_name[:4]} {code[-4:]}",
                "city": city,
                "district": dist,
                "category": cat,
                "isHeadOffice": False,
                "notes": ""
            })
            seen_codes.add(code)

    # Sort records by bankCode, branchCode
    records.sort(key=lambda x: (x["bankCode"], x["branchCode"]))
    return records

records = process_all_records()
print(f"Total processed financial institution branch records: {len(records)}")

# Write to src/data/bankData.ts and JSON
os.makedirs("src/data", exist_ok=True)

# Generate JSON
with open("src/data/bankData.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

# Generate TS
ts_code = f"""// Auto-generated Taiwan Financial Institutions & Branches Database
import {{ BankBranchItem }} from '../types';

export const INITIAL_BANK_DATA: BankBranchItem[] = {json.dumps(records, ensure_ascii=False, indent=2)};

export const TAIWAN_CITIES: string[] = [
  '全台縣市',
  '臺北市',
  '新北市',
  '桃園市',
  '臺中市',
  '臺南市',
  '高雄市',
  '基隆市',
  '新竹市',
  '嘉義市',
  '新竹縣',
  '苗栗縣',
  '彰化縣',
  '南投縣',
  '雲林縣',
  '嘉義縣',
  '屏東縣',
  '宜蘭縣',
  '花蓮縣',
  '臺東縣',
  '澎湖縣',
  '金門縣',
  '連江縣'
];

export const INSTITUTION_CATEGORIES: string[] = [
  '全部類別',
  '本國銀行',
  '外商銀行',
  '外商/本國銀行',
  '信用合作社',
  '農會',
  '漁會',
  '農會/漁會',
  '郵局',
  '純網銀',
  '票券金融',
  '政府金融機構'
];
"""

with open("src/data/bankData.ts", "w", encoding="utf-8") as f:
    f.write(ts_code)

print("Successfully written to src/data/bankData.ts and src/data/bankData.json")
