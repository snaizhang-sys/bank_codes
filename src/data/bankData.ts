import { BankBranchItem } from "../types";
import { BANK_CHUNK_1 } from "./bankChunk1";
import { BANK_CHUNK_2 } from "./bankChunk2";
import { BANK_CHUNK_3 } from "./bankChunk3";
import { BANK_CHUNK_4 } from "./bankChunk4";
import { BANK_CHUNK_5 } from "./bankChunk5";

export const TAIWAN_CITIES = [
  "臺北市",
  "新北市",
  "桃園市",
  "臺中市",
  "臺南市",
  "高雄市",
  "基隆市",
  "新竹市",
  "新竹縣",
  "苗栗縣",
  "彰化縣",
  "南投縣",
  "雲林縣",
  "嘉義市",
  "嘉義縣",
  "屏東縣",
  "宜蘭縣",
  "花蓮縣",
  "臺東縣",
  "澎湖縣",
  "金門縣",
  "連江縣"
];

export const INSTITUTION_CATEGORIES = [
  "本國銀行",
  "信用合作社",
  "農會信用部",
  "漁會信用部",
  "外商銀行",
  "外商/本國銀行",
  "中華郵政",
  "政府金融機構",
  "票券金融",
  "金融機構"
];

const ALL_RAW_RECORDS = [
  ...BANK_CHUNK_1,
  ...BANK_CHUNK_2,
  ...BANK_CHUNK_3,
  ...BANK_CHUNK_4,
  ...BANK_CHUNK_5
];

export const INITIAL_BANK_DATA: BankBranchItem[] = ALL_RAW_RECORDS.map(([branchCode, bankCode, bankName, branchName, branchShortName, city, district, category]) => {
  const isHeadOffice = branchName.includes("總行") || branchName.includes("營業部") || branchName.includes("總機構");
  return {
    id: "branch_" + branchCode,
    bankCode,
    bankName,
    branchCode,
    branchName,
    branchShortName,
    city,
    district,
    category,
    isHeadOffice,
    notes: isHeadOffice ? "營業部/總行" : ""
  };
});
