export interface Reagent {
  reagent_id: string;
  reagent_name: string;
  cas_no: string;
  hazard_class: '인화성' | '독성' | '부식성' | '산화성' | '해당없음' | string;
  storage_temp: 'RT' | '4℃' | '-20℃' | string;
  location: string;
  init_qty: number;
  remain_qty: number | null;
  qty_unit: 'g' | 'mL' | string;
  receipt_date: string;
  expiry_date: string;
  emp_name: string;
  remark: string;
}

export type ActiveTab = 'dashboard' | 'inventory' | 'alerts' | 'import' | 'prd';

export interface FilterState {
  search: string;
  hazardClass: string;
  storageTemp: string;
  location: string;
  expiryStatus: 'all' | 'normal' | 'warning' | 'expired';
  manager: string;
}
