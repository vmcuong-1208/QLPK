export interface MockProductCatalogItem {
  key: string;
  productCode: string;
  productName: string;
  sku?: string;
  strength?: string;
  unit: string;
  instruction?: string;
}

export const PRODUCT_CATALOG_MOCK: MockProductCatalogItem[] = [
  {
    key: "p-11",
    productCode: "PD2612000011",
    productName: "POPULI 32",
    sku: "SKU-POP-32",
    strength: "31,57mg",
    unit: "Viên",
  },
  {
    key: "p-06",
    productCode: "PD2612000006",
    productName: "Lysosafe 30",
    sku: "SKU-LYS-30",
    strength: "30mg",
    unit: "Viên",
  },
  {
    key: "p-05",
    productCode: "PD2612000005",
    productName: "TBZemitin 250",
    sku: "SKU-TBZ-250",
    strength: "500 mg",
    unit: "Viên",
  },
  {
    key: "p-04",
    productCode: "PD2612000004",
    productName: "Laxee",
    sku: "SKU-LAX-01",
    unit: "Viên",
  },
  {
    key: "p-03",
    productCode: "PD2612000003",
    productName: "Alphachoy",
    sku: "SKU-ALP-01",
    unit: "Viên",
  },
  {
    key: "p-02",
    productCode: "PD2612000002",
    productName: "Paracetamol",
    sku: "SKU-PAR-500",
    unit: "Viên",
  },
  {
    key: "p-01",
    productCode: "PD2612000001",
    productName: "test giá bán",
    sku: "SKU-TST-01",
    unit: "Viên",
  },
  {
    key: "p-07",
    productCode: "PD2612000007",
    productName: "SOLPIVIN 50",
    sku: "SKU-SOL-50",
    strength: "50mg",
    unit: "Viên",
    instruction: "Uống sau ăn",
  },
  {
    key: "p-10",
    productCode: "PD2612000010",
    productName: "Lysosafe 15",
    sku: "SKU-LYS-15",
    strength: "15mg",
    unit: "Viên",
  },
  {
    key: "p-09",
    productCode: "PD2612000009",
    productName: "Lipis-LTF 40",
    sku: "SKU-LIP-40",
    strength: "40mg",
    unit: "Viên",
  },
  {
    key: "p-08",
    productCode: "PD2612000008",
    productName: "Mecarbamol 1500",
    sku: "SKU-MEC-1500",
    strength: "1500mg",
    unit: "Viên",
  },
  {
    key: "p-21",
    productCode: "PD2612000021",
    productName: "Amoxicillin 500mg",
    sku: "SKU-AMO-500",
    strength: "500mg",
    unit: "Viên",
    instruction: "Uống sau ăn sáng và tối",
  },
  {
    key: "p-22",
    productCode: "PD2612000022",
    productName: "Omeprazole 20mg",
    sku: "SKU-OME-20",
    strength: "20mg",
    unit: "Viên",
    instruction: "Uống trước ăn sáng 30 phút",
  },
  {
    key: "p-31",
    productCode: "PD2612000031",
    productName: "Cetirizine 10mg",
    sku: "SKU-CET-10",
    strength: "10mg",
    unit: "Viên",
    instruction: "Uống buổi tối",
  },
];
