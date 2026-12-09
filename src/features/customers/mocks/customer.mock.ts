import type { CatalogOption } from "../types/customer.types";

export const DEFAULT_PATHOLOGY_OPTIONS: CatalogOption[] = [
  { label: "Tiểu đường", value: "diabetes" },
  { label: "Cao huyết áp", value: "hypertension" },
  { label: "Viêm họng", value: "pharyngitis" },
];

export const NATIONALITY_OPTIONS: CatalogOption[] = [
  { label: "Việt Nam", value: "Việt Nam" },
  { label: "Hoa Kỳ", value: "Hoa Kỳ" },
  { label: "Nhật Bản", value: "Nhật Bản" },
  { label: "Hàn Quốc", value: "Hàn Quốc" },
  { label: "Khác", value: "Khác" },
];

export const ETHNICITY_OPTIONS: CatalogOption[] = [
  { label: "Kinh", value: "Kinh" },
  { label: "Tày", value: "Tày" },
  { label: "Thái", value: "Thái" },
  { label: "Hoa", value: "Hoa" },
  { label: "Khác", value: "Khác" },
];

export const OCCUPATION_OPTIONS: CatalogOption[] = [
  { label: "Nhân viên văn phòng", value: "office" },
  { label: "Kinh doanh", value: "business" },
  { label: "Sinh viên", value: "student" },
  { label: "Khác", value: "other" },
];

export const EDUCATION_OPTIONS: CatalogOption[] = [
  { label: "THPT", value: "highschool" },
  { label: "Cao đẳng", value: "college" },
  { label: "Đại học", value: "university" },
  { label: "Sau đại học", value: "postgraduate" },
];

export const SERVICE_PACKAGE_OPTIONS: CatalogOption[] = [
  { label: "Gói khám tổng quát", value: "general" },
  { label: "Gói da liễu cơ bản", value: "derma" },
];

export const TECHNICIAN_OPTIONS: CatalogOption[] = [
  { label: "KTV Nguyễn Văn A", value: "ktv1" },
  { label: "KTV Trần Thị B", value: "ktv2" },
];

export const RECEIVER_OPTIONS: CatalogOption[] = [
  { label: "Vũ Mạnh Cường", value: "Vũ Mạnh Cường" },
  { label: "Admin", value: "Admin" },
];

export const SALES_STAFF_OPTIONS: CatalogOption[] = [
  { label: "NV Kinh doanh 1", value: "sale1" },
  { label: "NV Kinh doanh 2", value: "sale2" },
];

export const DEPARTMENT_OPTIONS: CatalogOption[] = [
  { label: "Phòng Da Liễu", value: "Phòng Da Liễu" },
  { label: "Phòng Khám Nội", value: "Phòng Khám Nội" },
];

export const SENDER_OPTIONS: CatalogOption[] = [
  { label: "Bác sĩ A", value: "bs1" },
  { label: "Bác sĩ B", value: "bs2" },
];
