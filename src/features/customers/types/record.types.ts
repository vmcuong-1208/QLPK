export type PaymentStatus = "paid" | "unpaid" | "none";

export interface MedicalRecord {
  key: string;
  recordCode: string;
  registeredDate: string;
  customerName: string;
  patientCode: string;
  sender?: string;
  salesStaff?: string;
  appointmentTime?: string;
  symptoms?: string;
  paymentStatus: PaymentStatus;
  receiver?: string;
  department?: string;
  creator?: string;
  serviceCount: number;
}
