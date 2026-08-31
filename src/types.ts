export interface BankBranchItem {
  id: string;
  bankCode: string;
  bankName: string;
  branchCode: string;
  branchName: string;
  branchShortName: string;
  city: string;
  district: string;
  category: string;
  isHeadOffice?: boolean;
  notes?: string;
}

export interface CityStats {
  city: string;
  count: number;
  bankCount: number;
  creditUnionCount: number;
  farmerFisherCount: number;
  otherCount: number;
}

export interface CategoryStats {
  category: string;
  count: number;
  percentage: number;
}

export type SortField = 'bankCode' | 'branchCode' | 'bankName' | 'branchName' | 'city' | 'district' | 'category';
export type SortOrder = 'asc' | 'desc';
