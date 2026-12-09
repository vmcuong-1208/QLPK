import type { IcdItem } from "../types/icd.types";

export const ICD_LIST: IcdItem[] = [
  { code: "A00", name: "Bệnh tả", subName: "Cholera" },
  {
    code: "A00.0",
    name: "Bệnh tả do Vibrio cholerae 01, typ sinh học cholerae",
    subName: "Cholera due to Vibrio cholerae 01, biovar cholerae",
  },
  {
    code: "A00.1",
    name: "Bệnh tả do Vibrio cholerae 01, typ sinh học eltor",
    subName: "Cholera due to Vibrio cholerae 01, biovar eltor",
  },
  {
    code: "A00.9",
    name: "Bệnh tả, không đặc hiệu",
    subName: "Cholera, unspecified",
  },
  {
    code: "A01",
    name: "Bệnh thương hàn và phó thương hàn",
    subName: "Typhoid and paratyphoid fevers",
  },
  { code: "A01.0", name: "Thương hàn", subName: "Typhoid fever" },
  {
    code: "A01.1",
    name: "Bệnh phó thương hàn A",
    subName: "Paratyphoid fever A",
  },
  {
    code: "J00",
    name: "Viêm mũi họng cấp",
    subName: "Acute nasopharyngitis",
  },
  { code: "L20", name: "Viêm da cơ địa", subName: "Atopic dermatitis" },
];
