export interface ServiceRecord {
  id: string;
  fullName: string;
  address: string;
  serviceType: string;
  customServiceType?: string;
  unitCost: number;
  numberOfUnits: number;
  phoneNumber: string;
  paymentMethod: 'Cash' | 'Transfer' | 'Card';
  totalAmount: number;
  date: string;
  timestamp: number;
}

export type ViewState = 'dashboard' | 'form' | 'history';

export interface AnalyticsData {
  totalWankiDaGuga: number;
  totalWankinHula: number;
  totalOther: number;
  totalRevenue: number;
}
