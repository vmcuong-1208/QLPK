export type ProductTypeId = "DP" | "VT" | "HC";

export interface SampleFormItem {
  key: string;
  stt: number;
  productCode: string;
  productName: string;
  unit?: string;
  quantity: number;
  dosage: string; // liều dùng
  instruction: string;
}

export interface SampleForm {
  key: string;
  code?: string;
  name: string;
  items: SampleFormItem[];
}

export interface SampleFormItemDto {
  product_id: string;
  product_code?: string;
  name_vn?: string;
  num_ord: number;  // số thứ tự
  qty_min: number;  // Số lượng
  dosage?: string;
  guide?: string;
  dss_id?: string;
  dec_user?: string;
  dec_user_update?: string;
}

export interface SampleFormDto { 
  dss_id: string;
  dss_name: string;
  dss_lnk?: string;
  dss_app?: boolean;
  type_id?: ProductTypeId;
  dec_user?: string;
  dec_user_update?: string;
  list_item?: SampleFormItemDto[];
}

export interface SearchSampleFormParams {
  dss_id?: string;
  dss_name?: string;
  type_id?: ProductTypeId;
  dss_app?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface UpsertSampleFormPayload {
  dss_id?: string;
  dss_name: string;
  dss_lnk?: string;
  dss_app: boolean;
  type_id: ProductTypeId;
  dec_user?: string;
  dec_user_update?: string;
  list_item: Array<{
    product_id: string;
    num_ord: number;
    qty_min: number;
    dosage: string;
    guide: string;
  }>;
}

export interface DeleteSampleFormPayload {
  dss_id: string;
}

export interface SearchSampleFormItemParams {
  dss_id?: string;
  product_id?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface UpsertSampleFormItemPayload {
  product_id: string;
  num_ord: number;
  qty_min: number;
  dosage: string;
  guide: string;
  dss_id: string;
  dec_user?: string;
  dec_user_update?: string;
}

export interface DeleteSampleFormItemPayload {
  dss_id: string;
  product_id: string;
}

export interface SearchProductParams {
  product_id?: string;
  product_code?: string;
  grp_id?: string;
  name_vn?: string;
  flat_variant?: boolean;
  type_id?: ProductTypeId;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface ProductDto {
  product_id: string;
  product_code: string;
  name_vn: string;  
  type_id?: ProductTypeId;
}

export interface ProductCatalogItem {
  key: string;
  productCode: string;
  productName: string;
  sku?: string;
  strength?: string;
  unit: string;
  instruction?: string;
}
