import { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  DeleteOutlined,
  EditOutlined,
  ExclamationCircleFilled,
  EyeOutlined,
  MoreOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import {
  Badge,
  Button,
  DatePicker,
  Dropdown,
  Input,
  Modal,
  Tag,
  Tooltip,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useRecordStore } from "@/features/customers/store/recordStore";
import { recordService } from "@/features/customers/services/recordService";
import type { MedicalRecord } from "@/features/customers/types/record.types";
import { AppTable } from "@/components/table/AppTable";
import { ColumnConfigPopover } from "@/components/table/ColumnConfigPopover";
import { getColumnConfigOptions } from "@/components/table/columnConfig.utils";
import { ColumnFilterPopover } from "@/components/table/ColumnFilterPopover";
import { CustomerQuickModal } from "./components/CustomerQuickModal";
import { RecordServicesDrawer } from "./components/RecordServicesDrawer";
import { AllServicesView } from "./components/AllServicesView";
import { EditServicesDrawer } from "./components/EditServicesDrawer";
import {
  type ColumnFilterState,
  matchesColumnFilter,
} from "@/components/table/columnFilter.utils";
import { AddRecordDrawer } from "../CustomerInfo/components/AddRecordDrawer";
import "../CustomerInfo/CustomerInfoPage.scss";

const { RangePicker } = DatePicker;

export function CustomerRecordsPage() {
  const { records, deleteRecord } = useRecordStore();
  const [fetchedRecords, setFetchedRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    recordService
      .fetchRecords()
      .then((data) => {
        if (active) setFetchedRecords(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [records]);
  const [searchText, setSearchText] = useState("");
  const [dateRange, setDateRange] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  >([dayjs(), dayjs()]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [visibleColumns, setVisibleColumns] = useState<string[] | null>(null);
  const [quickModalRecord, setQuickModalRecord] =
    useState<MedicalRecord | null>(null);
  const [servicesDrawerRecordKey, setServicesDrawerRecordKey] = useState<
    string | null
  >(null);
  const [viewMode, setViewMode] = useState<"records" | "services">("records");
  const [editServicesRecordKey, setEditServicesRecordKey] = useState<
    string | null
  >(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MedicalRecord | null>(
    null,
  );
  const [colFilters, setColFilters] = useState<
    Record<string, ColumnFilterState>
  >({});

  const setColFilter = (key: string, next: ColumnFilterState) =>
    setColFilters((prev) => ({ ...prev, [key]: next }));

  const filteredRecords = fetchedRecords.filter((item) => {
    const keyword = searchText.trim().toLowerCase();
    const matchesSearch =
      !keyword ||
      item.recordCode.toLowerCase().includes(keyword) ||
      item.customerName.toLowerCase().includes(keyword) ||
      item.patientCode.toLowerCase().includes(keyword);

    let matchesDate = true;
    if (dateRange && dateRange[0] && dateRange[1] && item.registeredDate) {
      const regDate = dayjs(item.registeredDate, "DD/MM/YYYY");
      matchesDate =
        !regDate.isBefore(dateRange[0], "day") &&
        !regDate.isAfter(dateRange[1], "day");
    }

    const matchesColFilters =
      matchesColumnFilter(item.recordCode, colFilters.recordCode) &&
      matchesColumnFilter(item.registeredDate, colFilters.registeredDate) &&
      matchesColumnFilter(item.customerName, colFilters.customerName) &&
      matchesColumnFilter(item.sender, colFilters.sender) &&
      matchesColumnFilter(item.salesStaff, colFilters.salesStaff) &&
      matchesColumnFilter(item.appointmentTime, colFilters.appointmentTime) &&
      matchesColumnFilter(item.receiver, colFilters.receiver) &&
      matchesColumnFilter(item.department, colFilters.department) &&
      matchesColumnFilter(item.creator, colFilters.creator);

    return matchesSearch && matchesDate && matchesColFilters;
  });

  const baseColumns: ColumnsType<MedicalRecord> = [
    {
      title: (
        <ColumnFilterPopover
          title="Mã hồ sơ"
          values={records.map((r) => r.recordCode)}
          value={colFilters.recordCode}
          onChange={(next) => setColFilter("recordCode", next)}
        />
      ),
      dataIndex: "recordCode",
      key: "recordCode",
      width: 145,
      render: (code: string) => (
        <Tag color="blue" className="rounded-full! px-2.5! !m-0! font-medium">
          {code}
        </Tag>
      ),
    },
    {
      title: (
        <ColumnFilterPopover
          title="Ngày đăng ký"
          values={records.map((r) => r.registeredDate)}
          value={colFilters.registeredDate}
          onChange={(next) => setColFilter("registeredDate", next)}
        />
      ),
      dataIndex: "registeredDate",
      key: "registeredDate",
      width: 125,
    },
    {
      title: (
        <ColumnFilterPopover
          title="Tên Khách hàng"
          values={records.map((r) => r.customerName)}
          value={colFilters.customerName}
          onChange={(next) => setColFilter("customerName", next)}
        />
      ),
      dataIndex: "customerName",
      key: "customerName",
      width: 180,
      render: (name: string, record: MedicalRecord) => (
        <div className="flex items-center justify-between gap-2 group">
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-slate-800 text-sm leading-tight truncate">
              {name}
            </div>
            <div className="text-xs text-slate-400 truncate">
              {record.patientCode}
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickModalRecord(record);
            }}
            className="w-7 h-7 rounded-md border border-blue-200 bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-600 flex items-center justify-center shrink-0 opacity-0 group-hover:opacity-100 [.ant-table-row:hover_&]:opacity-100 transition-opacity cursor-pointer"
          >
            <EditOutlined className="text-xs" />
          </button>
        </div>
      ),
    },
    {
      title: (
        <ColumnFilterPopover
          title="Nơi gửi"
          values={records.map((r) => r.sender || "")}
          value={colFilters.sender}
          onChange={(next) => setColFilter("sender", next)}
        />
      ),
      dataIndex: "sender",
      key: "sender",
      width: 140,
    },
    {
      title: (
        <ColumnFilterPopover
          title="NV kinh doanh"
          values={records.map((r) => r.salesStaff || "")}
          value={colFilters.salesStaff}
          onChange={(next) => setColFilter("salesStaff", next)}
        />
      ),
      dataIndex: "salesStaff",
      key: "salesStaff",
      width: 145,
    },
    {
      title: (
        <ColumnFilterPopover
          title="Đặt lịch"
          values={records.map((r) => r.appointmentTime || "")}
          value={colFilters.appointmentTime}
          onChange={(next) => setColFilter("appointmentTime", next)}
        />
      ),
      dataIndex: "appointmentTime",
      key: "appointmentTime",
      width: 105,
    },
    {
      title: "Triệu chứng",
      dataIndex: "symptoms",
      key: "symptoms",
      width: 180,
    },
    {
      title: "Thanh toán",
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      width: 135,
      render: (status: MedicalRecord["paymentStatus"]) => {
        if (status === "paid") {
          return (
            <Tag color="success" className="rounded-full! px-2.5! m-0!">
              Đã thanh toán
            </Tag>
          );
        }
        if (status === "partial") {
          return (
            <Tag color="warning" className="rounded-full! px-2.5! m-0!">
              Thanh toán 1 phần
            </Tag>
          );
        }
        if (status === "unpaid") {
          return (
            <Tag color="error" className="rounded-full! px-2.5! m-0!">
              Chưa thanh toán
            </Tag>
          );
        }
        return null;
      },
    },
    {
      title: (
        <ColumnFilterPopover
          title="Người tiếp nhận"
          values={records.map((r) => r.receiver || "")}
          value={colFilters.receiver}
          onChange={(next) => setColFilter("receiver", next)}
        />
      ),
      dataIndex: "receiver",
      key: "receiver",
      width: 150,
    },
    {
      title: (
        <ColumnFilterPopover
          title="Khoa tiếp nhận"
          values={records.map((r) => r.department || "")}
          value={colFilters.department}
          onChange={(next) => setColFilter("department", next)}
        />
      ),
      dataIndex: "department",
      key: "department",
      width: 155,
    },
    {
      title: (
        <ColumnFilterPopover
          title="Người tạo"
          values={records.map((r) => r.creator || "")}
          value={colFilters.creator}
          onChange={(next) => setColFilter("creator", next)}
        />
      ),
      dataIndex: "creator",
      key: "creator",
      width: 115,
    },
    { title: "", key: "spacer" },
  ];

  const colConfigOptions = getColumnConfigOptions(baseColumns, [
    "spacer",
    "actions",
  ]);
  const activeCols = visibleColumns ?? colConfigOptions.map((c) => c.key);

  const columns: ColumnsType<MedicalRecord> = [
    ...baseColumns.filter(
      (col) => col.key === "spacer" || activeCols.includes(String(col.key)),
    ),
    {
      title: (
        <span className="flex items-center justify-center gap-1">
          Thao tác
          <ColumnConfigPopover
            options={colConfigOptions}
            value={activeCols}
            onChange={setVisibleColumns}
          />
        </span>
      ),
      key: "actions",
      align: "center" as const,
      fixed: "right" as const,
      width: 155,
      render: (_: unknown, record: MedicalRecord) => {
        const hasServices = record.serviceCount > 0;
        return (
          <div className="flex items-center justify-center gap-1.5">
            <Tooltip
              title={
                hasServices ? "Xem danh sách dịch vụ" : "Chưa có dịch vụ"
              }
            >
              {hasServices ? (
                <Badge
                  count={record.serviceCount}
                  size="small"
                  color="#1677ff"
                  offset={[-2, 2]}
                >
                  <Button
                    shape="circle"
                    size="small"
                    icon={<EyeOutlined />}
                    className="text-blue-500! border-blue-400! hover:bg-blue-50!"
                    onClick={() => setServicesDrawerRecordKey(record.key)}
                  />
                </Badge>
              ) : (
                <Button
                  shape="circle"
                  size="small"
                  icon={<EyeOutlined />}
                  className="text-blue-400! border-blue-300! cursor-not-allowed! opacity-60"
                  onClick={(e) => e.preventDefault()}
                />
              )}
            </Tooltip>

            <Tooltip title="Sửa">
              <Button
                shape="circle"
                size="small"
                icon={<EditOutlined />}
                className="text-blue-500! border-blue-400! hover:!bg-blue-50!"
                onClick={() => {
                  setEditingRecord(record);
                  setDrawerOpen(true);
                }}
              />
            </Tooltip>

            <Tooltip
              title={
                hasServices
                  ? "Vui lòng xóa hết dịch vụ trước khi xóa hồ sơ"
                  : "Xóa"
              }
            >
              <Button
                shape="circle"
                size="small"
                danger
                disabled={hasServices}
                icon={<DeleteOutlined />}
                onClick={() => {
                  Modal.confirm({
                    title: "Xác nhận xóa hồ sơ",
                    icon: <ExclamationCircleFilled />,
                    centered: true,
                    content: (
                      <span>
                        Bạn có chắc chắn muốn xóa hồ sơ{" "}
                        <span className="text-red-500 font-semibold">
                          {record.recordCode}
                        </span>
                        ?
                      </span>
                    ),
                    okText: "Xóa",
                    cancelText: "Hủy",
                    okButtonProps: { danger: true, type: "default" },
                    onOk: () => {
                      deleteRecord(record.key);
                      message.success("Đã xóa hồ sơ");
                    },
                  });
                }}
              />
            </Tooltip>

            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  {
                    key: "print",
                    label: "In hồ sơ",
                    onClick: () => message.info(`In hồ sơ ${record.recordCode}`),
                  },
                ],
              }}
            >
              <Button
                type="text"
                size="small"
                icon={<MoreOutlined className="text-slate-500" />}
              />
            </Dropdown>
          </div>
        );
      },
    },
  ];

  return (
    <div className="customer-info">
      <div className="customer-info__toolbar">
        <div className="customer-info__filters">
          <Input.Search
            className="customer-info__search"
            placeholder="Tìm theo tên, mã khách hàng, mã hồ sơ,..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
          <RangePicker
            format="DD/MM/YYYY"
            placeholder={["Ngày bắt đầu", "Ngày kết thúc"]}
            value={dateRange}
            onChange={(dates) => setDateRange(dates)}
          />
          <Button
            shape="round"
            icon={<ReloadOutlined />}
            style={{ borderColor: "#91caff", color: "#1677ff" }}
            onClick={() => {
              setSearchText("");
              setDateRange([dayjs(), dayjs()]);
              setColFilters({});
              setCurrentPage(1);
            }}
          >
            Làm mới
          </Button>
        </div>

        <div className="customer-info__actions">
          <Button
            shape="round"
            icon={<EyeOutlined />}
            style={{ borderColor: "#52c41a", color: "#52c41a" }}
            onClick={() =>
              setViewMode((prev) =>
                prev === "records" ? "services" : "records",
              )
            }
          >
            {viewMode === "services" ? "Xem hồ sơ" : "Xem dịch vụ"}
          </Button>
          <Button
            type="primary"
            shape="round"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingRecord(null);
              setDrawerOpen(true);
            }}
          >
            Thêm mới
          </Button>
        </div>
      </div>

      {viewMode === "services" ? (
        <AllServicesView
          searchText={searchText}
          dateRange={dateRange}
          onEditRecordServices={(rec) => setEditServicesRecordKey(rec.key)}
          onEditRecord={(rec) => {
            setEditingRecord(rec);
            setDrawerOpen(true);
          }}
        />
      ) : (
        <AppTable<MedicalRecord>
          loading={loading}
          columns={columns}
          dataSource={filteredRecords}
          rowKey="key"
          locale={{ emptyText: "Không có dữ liệu" }}
          pagination={{
            current: currentPage,
            pageSize,
            total: filteredRecords.length,
            onChange: (page, nextPageSize) => {
              setCurrentPage(page);
              setPageSize(nextPageSize);
            },
          }}
        />
      )}

      <AddRecordDrawer
        open={drawerOpen}
        editingRecord={editingRecord}
        onClose={() => {
          setEditingRecord(null);
          setDrawerOpen(false);
        }}
      />

      <CustomerQuickModal
        open={Boolean(quickModalRecord)}
        record={quickModalRecord}
        onClose={() => setQuickModalRecord(null)}
        onOpenFullForm={(rec) => {
          setEditingRecord(rec);
          setDrawerOpen(true);
        }}
      />

      <RecordServicesDrawer
        open={Boolean(servicesDrawerRecordKey)}
        record={records.find((r) => r.key === servicesDrawerRecordKey) || null}
        onClose={() => setServicesDrawerRecordKey(null)}
      />

      <EditServicesDrawer
        open={Boolean(editServicesRecordKey)}
        record={records.find((r) => r.key === editServicesRecordKey) || null}
        onClose={() => setEditServicesRecordKey(null)}
      />
    </div>
  );
}
