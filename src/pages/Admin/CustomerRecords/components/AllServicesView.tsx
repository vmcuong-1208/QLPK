import { useState } from "react";
import dayjs from "dayjs";
import {
  DeleteOutlined,
  DollarOutlined,
  EditOutlined,
  ExclamationCircleFilled,
  SettingOutlined,
} from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Modal,
  Pagination,
  Popover,
  Select,
  Table,
  Tag,
  Tooltip,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useRecordStore } from "@/features/customers/store/recordStore";
import type {
  MedicalRecord,
  RecordServiceItem,
} from "@/features/customers/types/record.types";
import { ColumnFilterPopover } from "@/components/table/ColumnFilterPopover";
import {
  type ColumnFilterState,
  matchesColumnFilter,
} from "@/components/table/columnFilter.utils";

interface AllServicesViewProps {
  searchText: string;
  dateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null;
  onEditRecordServices: (record: MedicalRecord) => void;
  onEditRecord: (record: MedicalRecord) => void;
}

interface AllServiceRow extends RecordServiceItem {
  rowKey: string;
  record: MedicalRecord;
  isDeleted: boolean;
  isPaid: boolean;
  recordCode: string;
  registeredDate: string;
  customerName: string;
  patientCode: string;
  unit: string;
  sender?: string;
  salesStaff?: string;
  creator?: string;
  outsource: boolean;
}

const SERVICE_TABLE_COLS = [
  { key: "paid", label: "Phí" },
  { key: "recordCode", label: "Mã hồ sơ" },
  { key: "customerName", label: "Tên Khách hàng" },
  { key: "name", label: "Dịch vụ" },
  { key: "groupName", label: "Nhóm DV" },
  { key: "unit", label: "ĐVT" },
  { key: "price", label: "Đơn giá" },
  { key: "surcharge", label: "Phụ thu" },
  { key: "vat", label: "VAT (%)" },
  { key: "quantity", label: "SL" },
  { key: "total", label: "Thành tiền" },
  { key: "performer", label: "Người thực hiện" },
  { key: "sender", label: "Người gửi" },
  { key: "senderOrg", label: "Nơi gửi" },
  { key: "senderDept", label: "Khoa gửi" },
  { key: "salesStaff", label: "NV kinh doanh" },
  { key: "technician", label: "KTV" },
  { key: "nurse", label: "Điều dưỡng" },
  { key: "extraDoctor", label: "Bác sĩ bổ sung" },
  { key: "extraDept", label: "Khoa bổ sung" },
  { key: "package", label: "Gói dịch vụ" },
  { key: "regimen", label: "Liệu trình" },
  { key: "regimenGroup", label: "Nhóm liệu trình" },
  { key: "code", label: "Mã dịch vụ" },
  { key: "confirmTime", label: "Giờ xác nhận" },
  { key: "creator", label: "Người tạo" },
  { key: "outsource", label: "Thuê ngoài" },
];

export function AllServicesView({
  searchText,
  dateRange,
  onEditRecordServices,
  onEditRecord,
}: AllServicesViewProps) {
  const { records, updateRecord } = useRecordStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [visibleCols, setVisibleCols] = useState<string[]>(
    SERVICE_TABLE_COLS.map((c) => c.key),
  );
  const [colFilters, setColFilters] = useState<
    Record<string, ColumnFilterState | undefined>
  >({});

  const setColFilter = (key: string, next: ColumnFilterState | undefined) => {
    setColFilters((prev) => ({ ...prev, [key]: next }));
    setCurrentPage(1);
  };

  const allRows: AllServiceRow[] = records.flatMap((rec) => {
    const active = (rec.services || []).map((s, idx) => ({
      ...s,
      rowKey: `${rec.key}-act-${s.key}-${idx}`,
      record: rec,
      isDeleted: false,
      isPaid: rec.paymentStatus === "paid",
      recordCode: rec.recordCode,
      registeredDate: rec.registeredDate,
      customerName: rec.customerName,
      patientCode: rec.patientCode,
      unit: "Lần",
      sender: rec.sender || "",
      salesStaff: rec.salesStaff || "",
      creator: rec.creator || "Admin",
      outsource: false,
    }));
    const deleted = (rec.deletedServices || []).map((s, idx) => ({
      ...s,
      rowKey: `${rec.key}-del-${s.key}-${idx}`,
      record: rec,
      isDeleted: true,
      isPaid: false,
      recordCode: rec.recordCode,
      registeredDate: rec.registeredDate,
      customerName: rec.customerName,
      patientCode: rec.patientCode,
      unit: "Lần",
      sender: rec.sender || "",
      salesStaff: rec.salesStaff || "",
      creator: rec.creator || "Admin",
      outsource: false,
    }));
    return [...active, ...deleted];
  });

  const filteredRows = allRows.filter((r) => {
    const kw = searchText.trim().toLowerCase();
    const matchKw =
      !kw ||
      r.customerName.toLowerCase().includes(kw) ||
      r.patientCode.toLowerCase().includes(kw) ||
      r.recordCode.toLowerCase().includes(kw) ||
      r.name.toLowerCase().includes(kw) ||
      r.code.toLowerCase().includes(kw);

    let matchDate = true;
    if (dateRange && dateRange[0] && dateRange[1]) {
      const d = dayjs(r.registeredDate, "DD/MM/YYYY");
      matchDate =
        !d.isBefore(dateRange[0], "day") && !d.isAfter(dateRange[1], "day");
    }

    const matchCols =
      matchesColumnFilter(r.recordCode, colFilters.recordCode) &&
      matchesColumnFilter(r.customerName, colFilters.customerName) &&
      matchesColumnFilter(r.name, colFilters.name) &&
      matchesColumnFilter(r.groupName || "", colFilters.groupName) &&
      matchesColumnFilter(r.technician || "", colFilters.technician) &&
      matchesColumnFilter(r.sender || "", colFilters.sender) &&
      matchesColumnFilter(r.salesStaff || "", colFilters.salesStaff);

    return matchKw && matchDate && matchCols;
  });

  const pagedRows = filteredRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const handleDeleteService = (row: AllServiceRow) => {
    if (row.isDeleted) return;
    const rec = row.record;
    const nextActive = (rec.services || []).filter((s) => s.key !== row.key);
    const nextDeleted = [
      ...(rec.deletedServices || []),
      {
        key: row.key,
        code: row.code,
        name: row.name,
        groupName: row.groupName,
        technician: row.technician,
        price: row.price,
        surcharge: row.surcharge,
        vat: row.vat,
        quantity: row.quantity,
        total: row.total,
      },
    ];
    updateRecord({
      ...rec,
      services: nextActive,
      deletedServices: nextDeleted,
      serviceCount: nextActive.length,
    });
  };

  const columns: ColumnsType<AllServiceRow> = (
    [
      {
        title: "Phí",
        key: "paid",
        width: 55,
        align: "center" as const,
        render: (_: unknown, r: AllServiceRow) =>
          !r.isDeleted && r.isPaid ? (
            <DollarOutlined style={{ color: "#059669", fontSize: 18 }} />
          ) : null,
      },
      {
        title: (
          <ColumnFilterPopover
            title="Mã hồ sơ"
            values={allRows.map((r) => r.recordCode)}
            value={colFilters.recordCode}
            onChange={(next) => setColFilter("recordCode", next)}
          />
        ),
        dataIndex: "recordCode",
        key: "recordCode",
        width: 135,
        render: (code: string) => (
          <Tag color="blue" className="rounded-full! px-2.5! m-0! font-medium">
            {code}
          </Tag>
        ),
      },
      {
        title: (
          <ColumnFilterPopover
            title="Tên Khách hàng"
            values={allRows.map((r) => r.customerName)}
            value={colFilters.customerName}
            onChange={(next) => setColFilter("customerName", next)}
          />
        ),
        dataIndex: "customerName",
        key: "customerName",
        width: 170,
        render: (name: string, r: AllServiceRow) => (
          <div className="leading-tight">
            <div className="font-semibold text-slate-800 text-sm truncate">
              {name}
            </div>
            <div className="text-xs text-slate-400 truncate">
              {r.patientCode}
            </div>
          </div>
        ),
      },
      {
        title: (
          <ColumnFilterPopover
            title="Dịch vụ"
            values={allRows.map((r) => r.name)}
            value={colFilters.name}
            onChange={(next) => setColFilter("name", next)}
          />
        ),
        dataIndex: "name",
        key: "name",
        width: 210,
        render: (name: string) => (
          <span className="text-slate-800 font-medium">{name}</span>
        ),
      },
      {
        title: (
          <ColumnFilterPopover
            title="Nhóm DV"
            values={allRows.map((r) => r.groupName || "")}
            value={colFilters.groupName}
            onChange={(next) => setColFilter("groupName", next)}
          />
        ),
        dataIndex: "groupName",
        key: "groupName",
        width: 130,
      },
      { title: "ĐVT", dataIndex: "unit", key: "unit", width: 65 },
      {
        title: "Đơn giá",
        dataIndex: "price",
        key: "price",
        width: 100,
        render: (v: number) => v.toLocaleString("en-US"),
      },
      {
        title: "Phụ thu",
        dataIndex: "surcharge",
        key: "surcharge",
        width: 90,
        render: (v: number) => v.toLocaleString("en-US"),
      },
      {
        title: "VAT (%)",
        dataIndex: "vat",
        key: "vat",
        width: 75,
      },
      {
        title: "SL",
        dataIndex: "quantity",
        key: "quantity",
        width: 60,
        align: "right" as const,
      },
      {
        title: "Thành tiền",
        dataIndex: "total",
        key: "total",
        width: 110,
        render: (v: number) => (
          <span className="font-semibold text-slate-800">
            {v.toLocaleString("en-US")}
          </span>
        ),
      },
      { title: "Người thực hiện", key: "performer", width: 140 },
      {
        title: (
          <ColumnFilterPopover
            title="Người gửi"
            values={allRows.map((r) => r.sender || "")}
            value={colFilters.sender}
            onChange={(next) => setColFilter("sender", next)}
          />
        ),
        dataIndex: "sender",
        key: "sender",
        width: 135,
      },
      { title: "Nơi gửi", key: "senderOrg", width: 130 },
      { title: "Khoa gửi", key: "senderDept", width: 130 },
      {
        title: (
          <ColumnFilterPopover
            title="NV kinh doanh"
            values={allRows.map((r) => r.salesStaff || "")}
            value={colFilters.salesStaff}
            onChange={(next) => setColFilter("salesStaff", next)}
          />
        ),
        dataIndex: "salesStaff",
        key: "salesStaff",
        width: 140,
      },
      {
        title: (
          <ColumnFilterPopover
            title="KTV"
            values={allRows.map((r) => r.technician || "")}
            value={colFilters.technician}
            onChange={(next) => setColFilter("technician", next)}
          />
        ),
        dataIndex: "technician",
        key: "technician",
        width: 135,
      },
      { title: "Điều dưỡng", key: "nurse", width: 120 },
      { title: "Bác sĩ bổ sung", key: "extraDoctor", width: 135 },
      { title: "Khoa bổ sung", key: "extraDept", width: 130 },
      { title: "Gói dịch vụ", key: "package", width: 120 },
      { title: "Liệu trình", key: "regimen", width: 110 },
      { title: "Nhóm liệu trình", key: "regimenGroup", width: 130 },
      { title: "Mã dịch vụ", dataIndex: "code", key: "code", width: 100 },
      { title: "Giờ xác nhận", key: "confirmTime", width: 110 },
      { title: "Người tạo", dataIndex: "creator", key: "creator", width: 100 },
      {
        title: "Thuê ngoài",
        dataIndex: "outsource",
        key: "outsource",
        width: 90,
        render: (v: boolean) => <Checkbox checked={v} />,
      },
      {
        title: (
          <span className="flex items-center justify-center gap-1">
            Thao tác
            <Popover
              trigger="hover"
              placement="bottomRight"
              title={<span className="font-semibold">Cấu hình cột</span>}
              content={
                <div className="flex flex-col gap-2 min-w-[170px] max-h-[280px] overflow-y-auto">
                  <Checkbox.Group
                    value={visibleCols}
                    onChange={(vals) => setVisibleCols(vals as string[])}
                    className="flex flex-col gap-0.5 [&_.ant-checkbox+span]:ps-1.5!"
                  >
                    {SERVICE_TABLE_COLS.map((col) => (
                      <Checkbox key={col.key} value={col.key}>
                        {col.label}
                      </Checkbox>
                    ))}
                  </Checkbox.Group>
                  <div className="pt-2 border-t border-slate-100 flex justify-center">
                    <Button
                      size="small"
                      onClick={() =>
                        setVisibleCols(SERVICE_TABLE_COLS.map((c) => c.key))
                      }
                    >
                      Đặt lại
                    </Button>
                  </div>
                </div>
              }
            >
              <SettingOutlined className="cursor-pointer" />
            </Popover>
          </span>
        ),
        key: "actions",
        width: 115,
        align: "center" as const,
        fixed: "right" as const,
        render: (_: unknown, r: AllServiceRow) => (
          <div className="flex items-center justify-center gap-1">
            <Tooltip title="Sửa dịch vụ">
              <Button
                size="small"
                shape="circle"
                icon={<EditOutlined />}
                className="border-blue-500! text-blue-600! hover:bg-blue-50!"
                onClick={() => onEditRecordServices(r.record)}
              />
            </Tooltip>
            <Tooltip
              title={
                r.isDeleted
                  ? "Dịch vụ đã xóa"
                  : r.isPaid
                    ? "Không thể xóa dịch vụ khi có người thực hiện"
                    : "Xóa dịch vụ"
              }
            >
              <Button
                size="small"
                shape="circle"
                danger
                disabled={r.isDeleted || r.isPaid}
                icon={<DeleteOutlined />}
                onClick={() =>
                  Modal.confirm({
                    centered: true,
                    icon: <ExclamationCircleFilled className="text-amber-500!" />,
                    title: "Xác nhận xóa dịch vụ",
                    content: `Bạn có chắc muốn xóa dịch vụ "${r.name}"?`,
                    okText: "Đồng ý",
                    cancelText: "Hủy bỏ",
                    okButtonProps: { danger: true, type: "primary" },
                    onOk: () => handleDeleteService(r),
                  })
                }
              />
            </Tooltip>
            <Tooltip title="Sửa hồ sơ">
              <Button
                size="small"
                shape="circle"
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
                  </svg>
                }
                className="border-amber-500! text-amber-500! hover:bg-amber-50! inline-flex! items-center! justify-center!"
                onClick={() => onEditRecord(r.record)}
              />
            </Tooltip>
          </div>
        ),
      },
    ] as ColumnsType<AllServiceRow>
  ).filter(
    (col) => col.key === "actions" || visibleCols.includes(col.key as string),
  );

  const sumPrice = filteredRows.reduce((s, r) => s + r.price, 0);
  const sumSurcharge = filteredRows.reduce((s, r) => s + r.surcharge, 0);
  const sumQty = filteredRows.reduce((s, r) => s + r.quantity, 0);
  const sumTotal = filteredRows.reduce((s, r) => s + r.total, 0);

  return (
    <div className="customer-info__table-wrap [&_thead_th]:text-left!">
      <Table<AllServiceRow>
        size="small"
        bordered
        pagination={false}
        dataSource={pagedRows}
        columns={columns}
        rowKey="rowKey"
        scroll={{ x: "max-content" }}
        summary={() => (
          <Table.Summary.Row className="bg-blue-600 text-white font-semibold">
            {columns.map((col, idx) => {
              if (col.key === "price") {
                return (
                  <Table.Summary.Cell key={col.key} index={idx}>
                    {sumPrice.toLocaleString("en-US")}
                  </Table.Summary.Cell>
                );
              }
              if (col.key === "surcharge") {
                return (
                  <Table.Summary.Cell key={col.key} index={idx}>
                    {sumSurcharge.toLocaleString("en-US")}
                  </Table.Summary.Cell>
                );
              }
              if (col.key === "quantity") {
                return (
                  <Table.Summary.Cell key={col.key} index={idx} align="right">
                    {sumQty}
                  </Table.Summary.Cell>
                );
              }
              if (col.key === "total") {
                return (
                  <Table.Summary.Cell key={col.key} index={idx}>
                    {sumTotal.toLocaleString("en-US")}
                  </Table.Summary.Cell>
                );
              }
              return <Table.Summary.Cell key={String(col.key)} index={idx} />;
            })}
          </Table.Summary.Row>
        )}
      />

      <div className="flex items-center justify-end gap-3 py-3 pr-3">
        <Select
          value={pageSize}
          onChange={(val) => {
            setPageSize(val);
            setCurrentPage(1);
          }}
          options={[20, 50, 100, 200, 500].map((v) => ({
            value: v,
            label: String(v),
          }))}
          style={{ width: 76 }}
        />
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={Math.max(filteredRows.length, 1)}
          onChange={(page) => setCurrentPage(page)}
          showSizeChanger={false}
        />
      </div>
    </div>
  );
}
