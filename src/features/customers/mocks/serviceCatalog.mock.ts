export type ServiceCategoryType =
  | "package"
  | "group"
  | "orientation"
  | "regimen";

export interface CatalogServiceItem {
  code: string;
  name: string;
  groupName: string;
  categoryType: ServiceCategoryType;
  categoryValue: string;
  price: number;
}

export const CATEGORY_TYPE_CONFIG: Record<
  ServiceCategoryType,
  { placeholder: string; options: { label: string; value: string }[] }
> = {
  package: {
    placeholder: "Chọn gói dịch vụ",
    options: [
      { label: "B", value: "B" },
      { label: "A", value: "A" },
      { label: "Gói chọn nhiều Dv", value: "Gói chọn nhiều Dv" },
      { label: "Happy birth day", value: "Happy birth day" },
    ],
  },
  group: {
    placeholder: "Chọn nhóm dịch vụ",
    options: [
      { label: "Đo mật độ xương", value: "Đo mật độ xương" },
      { label: "Chụp CT", value: "Chụp CT" },
      { label: "Nội khoa", value: "Nội khoa" },
      { label: "Phòng da liễu", value: "Phòng da liễu" },
    ],
  },
  orientation: {
    placeholder: "Chọn định hướng",
    options: [{ label: "Men gan", value: "Men gan" }],
  },
  regimen: {
    placeholder: "Chọn liệu trình",
    options: [],
  },
};

export const SERVICE_CATALOG: CatalogServiceItem[] = [
  {
    code: "5545",
    name: "Đo MĐX toàn thân",
    groupName: "Đo mật độ xương",
    categoryType: "group",
    categoryValue: "Đo mật độ xương",
    price: 450000,
  },
  {
    code: "5546",
    name: "Đo MĐX cột sống và cổ xương đùi",
    groupName: "Đo mật độ xương",
    categoryType: "group",
    categoryValue: "Đo mật độ xương",
    price: 350000,
  },
  {
    code: "5547",
    name: "Đo mật độ xương cột sống",
    groupName: "Đo mật độ xương",
    categoryType: "group",
    categoryValue: "Đo mật độ xương",
    price: 180000,
  },
  {
    code: "5548",
    name: "Đo mật độ xương cổ tay 2 bên",
    groupName: "Đo mật độ xương",
    categoryType: "group",
    categoryValue: "Đo mật độ xương",
    price: 350000,
  },
  {
    code: "5549",
    name: "Đo mật độ xương cổ tay trái",
    groupName: "Đo mật độ xương",
    categoryType: "group",
    categoryValue: "Đo mật độ xương",
    price: 180000,
  },
  {
    code: "5550",
    name: "Đo mật độ xương cổ tay phải",
    groupName: "Đo mật độ xương",
    categoryType: "group",
    categoryValue: "Đo mật độ xương",
    price: 180000,
  },
  {
    code: "1001",
    name: "Khám tổng quát cơ bản",
    groupName: "Gói khám A",
    categoryType: "package",
    categoryValue: "A",
    price: 500000,
  },
  {
    code: "1002",
    name: "Khám chuyên sâu gói B",
    groupName: "Gói khám B",
    categoryType: "package",
    categoryValue: "B",
    price: 850000,
  },
  {
    code: "2001",
    name: "Xét nghiệm men gan AST/ALT",
    groupName: "Men gan",
    categoryType: "orientation",
    categoryValue: "Men gan",
    price: 150000,
  },
];
