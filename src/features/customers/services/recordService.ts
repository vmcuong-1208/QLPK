import { useRecordStore } from "../store/recordStore";
import type { MedicalRecord } from "../types/record.types";

export const recordService = {
  async fetchRecords(): Promise<MedicalRecord[]> {
    return Promise.resolve(useRecordStore.getState().records);
  },

  async fetchAllServices(): Promise<MedicalRecord[]> {
    return Promise.resolve(useRecordStore.getState().records);
  },
};
