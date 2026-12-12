export type PaymentStatus = "paid" | "unpaid" | "partial" | "none";

export interface RecordServiceItem {
  key: string;
  code: string;
  name: string;
  groupName?: string;
  technician?: string;
  price: number;
  surcharge: number;
  vat: number;
  quantity: number;
  total: number;
}

export interface MedicalRecord {
  key: string;
  recordCode: string;
  registeredDate: string;
  customerName: string;
  patientCode: string;
  sender?: string;
  salesStaff?: string;
  technician?: string;
  appointmentTime?: string;
  symptoms?: string;
  icdCodes?: string[];
  paymentStatus: PaymentStatus;
  receiver?: string;
  department?: string;
  creator?: string;
  serviceCount: number;
  services?: RecordServiceItem[];
  deletedServices?: RecordServiceItem[];
}
