export interface CustomerRecord {
  key: string;
  patientCode?: string;
  fullName: string;
  gender: string;
  dob: string;
  phone: string;
  age: number;
  address: string;
  email: string;
  registeredAt: string;
  avatarUrl?: string;
  bhytFrontUrl?: string;
  bhytBackUrl?: string;
  extraFields?: Record<string, unknown>;
}

export interface CatalogOption {
  label: string;
  value: string;
}
