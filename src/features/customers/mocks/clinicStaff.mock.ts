export interface ClinicReceiverItem {
  name: string;
  department?: string;
}

export interface ClinicSenderItem {
  id: string;
  name: string;
  phone?: string;
  department: string;
  organization?: string;
}

export const CLINIC_DEPARTMENTS: { label: string; value: string }[] = [
  { label: "Khoa cơ xương 001", value: "Khoa cơ xương 001" },
  { label: "Phòng CĐHA", value: "Phòng CĐHA" },
  { label: "Phòng Răng", value: "Phòng Răng" },
  { label: "Phòng Tai Mũi Họng", value: "Phòng Tai Mũi Họng" },
  { label: "Phòng Da Liễu", value: "Phòng Da Liễu" },
  { label: "BGĐ", value: "BGĐ" },
  { label: "Chẩn đoán hình ảnh", value: "Chẩn đoán hình ảnh" },
  { label: "Phòng điều dưỡng", value: "Phòng điều dưỡng" },
  { label: "Phòng IT Kỹ thuật", value: "Phòng IT Kỹ thuật" },
];

export const CLINIC_RECEIVERS: ClinicReceiverItem[] = [
  { name: "Vũ Mạnh Cường", department: "Phòng Da Liễu" },
  { name: "Trần Hải Yến", department: "Phòng Tai Mũi Họng" },
  { name: "Hà Đình Khoát" },
  { name: "Hà Huy Tập", department: "Phòng Răng" },
  { name: "Nguyễn Công Hoan", department: "Phòng IT Kỹ thuật" },
  { name: "Nguyễn Anh Tuấn", department: "Phòng Răng" },
  { name: "Nguyễn Đình Vũ" },
  { name: "Trần Tuấn Kiệt", department: "Phòng Răng" },
];

export const CLINIC_SALES_STAFF: { label: string; value: string }[] = [
  { label: "Vũ Mạnh Cường", value: "Vũ Mạnh Cường" },
  { label: "Trần Hải Yến", value: "Trần Hải Yến" },
  { label: "Nguyễn Minh Hiển", value: "Nguyễn Minh Hiển" },
  { label: "Trần Văn Đại Việt", value: "Trần Văn Đại Việt" },
  { label: "Hà Đình Khoát", value: "Hà Đình Khoát" },
  { label: "Hà Huy Tập", value: "Hà Huy Tập" },
  { label: "Nguyễn Công Hoan", value: "Nguyễn Công Hoan" },
  { label: "Nguyễn Anh Tuấn", value: "Nguyễn Anh Tuấn" },
];

export const CLINIC_SENDERS: ClinicSenderItem[] = [
  {
    id: "S01",
    name: "Trần Tuấn Kiệt",
    phone: "0932992794",
    department: "Khoa chấn thương chỉnh hình",
    organization: "Công ty Rạng Đông",
  },
  {
    id: "S02",
    name: "Trần Mẫn Đạt",
    phone: "02581456312",
    department: "Khoa răng hàm mặt",
    organization: "Công ty Rạng Đông",
  },
  {
    id: "S03",
    name: "Huỳnh Kim Thành",
    department: "Khoa chấn thương chỉnh hình",
  },
  {
    id: "S04",
    name: "Lê Minh Quân",
    phone: "0908123456",
    department: "Phòng Da Liễu",
    organization: "Phòng khám Đa khoa Hòa Hảo",
  },
  {
    id: "S05",
    name: "Nguyễn Thị Thu Hà",
    phone: "0912345678",
    department: "Phòng Tai Mũi Họng",
    organization: "Bệnh viện Tai Mũi Họng TP.HCM",
  },
  {
    id: "S06",
    name: "Phạm Quốc Bảo",
    department: "Khoa cơ xương 001",
    organization: "Công ty TNHH Minh Khang",
  },
];
