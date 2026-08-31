import { BankBranchItem } from '../types';
import { INITIAL_BANK_DATA, TAIWAN_CITIES } from '../data/bankData';

// Map of 3-digit bank codes to basic info
const BANK_MAP: Record<string, { name: string; short: string; cat: string; city: string; dist: string }> = {};

INITIAL_BANK_DATA.forEach(item => {
  if (item.isHeadOffice || item.bankCode === item.branchCode) {
    BANK_MAP[item.bankCode] = {
      name: item.bankName,
      short: item.branchShortName || item.bankName,
      cat: item.category,
      city: item.city,
      dist: item.district
    };
  }
});

export function parseRawTextToBankItems(rawText: string): BankBranchItem[] {
  const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const results: BankBranchItem[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Split by tabs or multiple spaces
    const parts = line.split(/[\t\s]{2,}|\t/).map(p => p.trim()).filter(Boolean);
    if (parts.length === 0) continue;

    const firstToken = parts[0];
    const matchCode = firstToken.match(/^(\d{3,7})/);
    if (!matchCode) continue;

    const code = matchCode[1];
    let bankCode = '';
    let isHeadOffice = false;
    let branchName = parts[1] || '';
    let branchShortName = parts[2] || '';

    if (code.length === 3) {
      bankCode = code;
      isHeadOffice = true;
      if (!branchName) {
        branchName = BANK_MAP[bankCode]?.name || `金融機構 ${bankCode}`;
      }
    } else if (code.length === 7) {
      bankCode = code.substring(0, 3);
      isHeadOffice = false;
      if (!branchName) {
        branchName = `${BANK_MAP[bankCode]?.name || '金融機構'} 分支機構 (${code})`;
      }
    } else {
      continue;
    }

    const bankInfo = BANK_MAP[bankCode] || {
      name: `金融機構 ${bankCode}`,
      short: `機構${bankCode}`,
      cat: '其他金融機構',
      city: '臺北市',
      dist: '中正區'
    };

    const bankName = bankInfo.name;
    const { city, dist } = detectCityAndDistrict(branchName + ' ' + branchShortName, bankInfo.city, bankInfo.dist);
    const category = bankInfo.cat;

    results.push({
      id: `custom_${code}_${Date.now()}_${i}`,
      bankCode,
      bankName,
      branchCode: code,
      branchName: branchName || `${bankName} 分支`,
      branchShortName: branchShortName || branchName.substring(0, 10),
      city,
      district: dist,
      category,
      isHeadOffice,
      notes: '使用者匯入'
    });
  }

  return results;
}

export function detectCityAndDistrict(text: string, defaultCity = '臺北市', defaultDist = '中正區'): { city: string; dist: string } {
  // Check exact city name first
  for (const city of TAIWAN_CITIES) {
    if (city === '全台縣市') continue;
    const shortCity = city.replace(/[市縣]/g, '');
    if (text.includes(city) || text.includes(shortCity)) {
      return { city, dist: findDistrict(text, city) };
    }
  }

  // Keywords heuristics
  const heuristics: [RegExp, string, string][] = [
    [/基隆|七堵|暖暖|仁愛|中山|安樂|信義/, '基隆市', '仁愛區'],
    [/板橋|三重|中和|永和|新莊|新店|樹林|鶯歌|三峽|淡水|汐止|瑞芳|土城|蘆洲|五股|泰山|林口|深坑|石碇|坪林|三芝|石門|八里|平溪|雙溪|貢寮|金山|萬里|烏來/, '新北市', '板橋區'],
    [/桃園|中壢|平鎮|八德|楊梅|蘆竹|大溪|龜山|大園|觀音|新屋|龍潭|青埔|南崁/, '桃園市', '桃園區'],
    [/竹北|竹東|新埔|關西|湖口|新豐|芎林|橫山|北埔|寶山|峨眉|尖石|五峰/, '新竹縣', '竹北市'],
    [/新竹|竹科|光復|清華|交大/, '新竹市', '東區'],
    [/苗栗|頭份|竹南|後龍|通霄|苑裡|卓蘭|造橋|獅潭|大湖|公館|銅鑼|南庄|頭屋|三義|西湖|泰安/, '苗栗縣', '苗栗市'],
    [/台中|臺中|豐原|大里|太平|清水|沙鹿|大甲|東勢|梧棲|烏日|神岡|大雅|大肚|后里|霧峰|潭子|龍井|外埔|和平|石岡|新社|逢甲|水湳|崇德|中港/, '臺中市', '西屯區'],
    [/彰化|員林|鹿港|和美|北斗|溪湖|田中|二林|線西|伸港|福興|秀水|花壇|芬園|大村|埔鹽|埔心|永靖|社頭|二水|田尾|埤頭|芳苑|大城|竹塘|溪州/, '彰化縣', '彰化市'],
    [/南投|埔里|草屯|竹山|集集|名間|鹿谷|中寮|魚池|國姓|水里|信義|仁愛/, '南投縣', '南投市'],
    [/斗六|斗南|虎尾|西螺|土庫|北港|古坑|大埤|莿桐|林內|二崙|崙背|麥寮|東勢|褒忠|台西|臺西|元長|四湖|口湖|水林|雲林/, '雲林縣', '斗六市'],
    [/嘉義|民雄|水上|中埔|朴子|太保|布袋|大林|溪口|新港|六腳|東石|義竹|鹿草|竹崎|梅山|番路|大埔|阿里山/, '嘉義縣', '太保市'],
    [/台南|臺南|新營|鹽水|白河|柳營|後壁|東山|麻豆|下營|六甲|官田|大內|佳里|學甲|西港|七股|將軍|北門|新化|善化|新市|安定|山上|玉井|楠西|南化|左鎮|仁德|歸仁|關廟|龍崎|永康|安南|安平|南科/, '臺南市', '中西區'],
    [/高雄|鳳山|岡山|旗山|美濃|前金|新興|苓雅|鹽埕|鼓山|旗津|前鎮|三民|楠梓|小港|左營|仁武|大社|路竹|阿蓮|田寮|燕巢|橋頭|梓官|彌陀|永安|湖內|大寮|林園|鳥松|大樹|六龜|內門|杉林|甲仙|桃源|那瑪夏|茂林|茄萣|高科/, '高雄市', '前金區'],
    [/屏東|潮州|東港|恆春|萬丹|長治|麟洛|九如|里港|鹽埔|高樹|萬巒|內埔|竹田|新埤|枋寮|新園|崁頂|林邊|南州|佳冬|琉球|車城|滿州|枋山|三地門|霧臺|瑪家|泰武|來義|春日|獅子|牡丹|農科/, '屏東縣', '屏東市'],
    [/宜蘭|羅東|蘇澳|頭城|礁溪|壯圍|員山|冬山|五結|三星|大同|南澳/, '宜蘭縣', '宜蘭市'],
    [/花蓮|吉安|新城|秀林|壽豐|鳳林|光復|豐濱|瑞穗|萬榮|玉里|卓溪|富里/, '花蓮縣', '花蓮市'],
    [/台東|臺東|成功|關山|卑南|鹿野|池上|東河|長濱|太麻里|大武|綠島|海端|延平|金峰|達仁|蘭嶼/, '臺東縣', '臺東市'],
    [/澎湖|馬公|湖西|白沙|西嶼|望安|七美/, '澎湖縣', '馬公市'],
    [/金門|金城|金湖|金沙|金寧|烈嶼|烏坵/, '金門縣', '金城鎮'],
    [/連江|馬祖|南竿|北竿|莒光|東引/, '連江縣', '南竿鄉']
  ];

  for (const [regex, city, dist] of heuristics) {
    if (regex.test(text)) {
      return { city, dist };
    }
  }

  return { city: defaultCity, dist: defaultDist };
}

function findDistrict(text: string, city: string): string {
  const match = text.match(/([^\s]+[區市鎮鄉])/);
  if (match) return match[1];
  return '市區';
}
