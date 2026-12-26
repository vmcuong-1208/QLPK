import type { SampleForm } from "../types/medication.types";

export const MEDICATION_TEMPLATES_MOCK: SampleForm[] = [
  {
    key: "tpl-6",
    name: "đơn mẫu 6",
    items: [
      {
        key: "m-6-1",
        stt: 1,
        productCode: "PD2612000012",
        productName: "Paracetamol 500mg",
        quantity: 10,
        dosage: "1 viên/lần",
        instruction: "Uống sau ăn",
      },
      {
        key: "m-6-2",
        stt: 2,
        productCode: "PD2612000015",
        productName: "Vitamin C 500mg",
        quantity: 15,
        dosage: "1 viên/ngày",
        instruction: "Uống buổi sáng",
      },
    ],
  },
  {
    key: "tpl-2",
    name: "Đơn mẫu 2",
    items: [
      {
        key: "m-2-1",
        stt: 1,
        productCode: "PD2612000021",
        productName: "Amoxicillin 500mg",
        quantity: 14,
        dosage: "1 viên x 2 lần/ngày",
        instruction: "Uống sau ăn sáng và tối",
      },
      {
        key: "m-2-2",
        stt: 2,
        productCode: "PD2612000022",
        productName: "Omeprazole 20mg",
        quantity: 7,
        dosage: "1 viên/ngày",
        instruction: "Uống trước ăn sáng 30 phút",
      },
    ],
  },
  {
    key: "tpl-1",
    name: "Đơn mẫu 1",
    items: [
      {
        key: "m-1-3",
        stt: 3,
        productCode: "PD2612000007",
        productName: "SOLPIVIN 50",
        quantity: 4,
        dosage: "",
        instruction: "",
      },
      {
        key: "m-1-4",
        stt: 4,
        productCode: "PD2612000010",
        productName: "Lysosafe 15",
        quantity: 1,
        dosage: "",
        instruction: "",
      },
      {
        key: "m-1-5",
        stt: 5,
        productCode: "PD2612000009",
        productName: "Lipis-LTF 40",
        quantity: 1,
        dosage: "",
        instruction: "",
      },
      {
        key: "m-1-6",
        stt: 6,
        productCode: "PD2612000008",
        productName: "Mecarbamol 1500",
        quantity: 1,
        dosage: "",
        instruction: "",
      },
    ],
  },
  {
    key: "tpl-3",
    name: "đơn mẫu 3",
    items: [
      {
        key: "m-3-1",
        stt: 1,
        productCode: "PD2612000031",
        productName: "Cetirizine 10mg",
        quantity: 10,
        dosage: "1 viên/ngày",
        instruction: "Uống buổi tối",
      },
    ],
  },
];
