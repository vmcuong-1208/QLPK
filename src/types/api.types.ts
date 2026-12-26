export interface IPaginateInit {
  page: number;
  page_size: number;
  total: number;
  total_page: number;
  has_next?: boolean;
  has_prev?: boolean;
}

export interface IResponse<T = unknown> {
  success: boolean;
  data?: T;
  data_old?: unknown;
  status?: number | string;
  message: string;
  statusCode?: number;
  code?: number;
  pagination?: IPaginateInit;
  error?: string;
}
