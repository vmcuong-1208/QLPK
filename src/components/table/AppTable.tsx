import type { ReactNode } from "react";
import { Pagination, Select, Table } from "antd";
import type { ColumnsType, TableProps } from "antd/es/table";

export interface AppTablePagination {
  current: number;
  pageSize: number;
  total: number;
  pageSizeOptions?: number[];
  onChange: (page: number, pageSize: number) => void;
}

export interface AppTableProps<T extends object> {
  dataSource: T[];
  columns: ColumnsType<T>;
  rowKey: TableProps<T>["rowKey"];
  loading?: boolean;
  summary?: TableProps<T>["summary"];
  pagination?: AppTablePagination;
  scroll?: TableProps<T>["scroll"];
  locale?: TableProps<T>["locale"];
  className?: string;
  size?: TableProps<T>["size"];
  bordered?: boolean;
  empty?: ReactNode;
}

export function AppTable<T extends object>({
  dataSource,
  columns,
  rowKey,
  loading = false,
  summary,
  pagination,
  scroll = { x: "max-content" },
  locale,
  className = "",
  size = "small",
  bordered = true,
}: AppTableProps<T>) {
  const pageSizeOptions = pagination?.pageSizeOptions || [
    20, 50, 100, 200, 500,
  ];

  return (
    <div className={`customer-info__table-wrap ${className}`.trim()}>
      <Table<T>
        size={size}
        bordered={bordered}
        loading={loading}
        pagination={false}
        dataSource={dataSource}
        columns={columns}
        rowKey={rowKey}
        scroll={scroll}
        locale={locale}
        summary={summary}
      />

      {pagination && (
        <div className="flex items-center justify-end gap-3 py-3 pr-3">
          <Select
            value={pagination.pageSize}
            onChange={(val) => pagination.onChange(1, val)}
            options={pageSizeOptions.map((v) => ({
              value: v,
              label: String(v),
            }))}
            style={{ width: 76 }}
          />
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={Math.max(pagination.total, 1)}
            onChange={(page) => pagination.onChange(page, pagination.pageSize)}
            showSizeChanger={false}
          />
        </div>
      )}
    </div>
  );
}
