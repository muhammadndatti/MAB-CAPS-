import { ServiceRecord } from '../types';

const STORAGE_KEY = 'mab_laundry_services_data';

export const StorageService = {
  saveService: (record: Omit<ServiceRecord, 'id' | 'timestamp' | 'date' | 'totalAmount'>): ServiceRecord => {
    const existingData = StorageService.getServices();
    
    const totalAmount = record.unitCost * record.numberOfUnits;
    const newRecord: ServiceRecord = {
      ...record,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      date: new Date().toLocaleString(),
      totalAmount
    };

    const updatedData = [newRecord, ...existingData];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    return newRecord;
  },

  getServices: (): ServiceRecord[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading data", error);
      return [];
    }
  },

  clearData: () => {
    localStorage.removeItem(STORAGE_KEY);
  }
};