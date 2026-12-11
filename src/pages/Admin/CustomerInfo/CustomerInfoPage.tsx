import { useState } from "react";
import dayjs from "dayjs";
import {
  DeleteOutlined,
  EditOutlined,
  ExclamationCircleFilled,
  PlusOutlined,
  ReloadOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Checkbox,
  DatePicker,
  Input,
  Modal,
  Pagination,
  Popover,
  Table,
  Tag,
  Tooltip,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  type CustomerRecord,
  useCustomerStore,
} from "@/features/customers/store/customerStore";
import { ColumnFilterPopover } from "@/components/table/ColumnFilterPopover";
import {
  type ColumnFilterState,
  matchesColumnFilter,
} from "@/components/table/columnFilter.utils";
import { AddRecordDrawer } from "./components/AddRecordDrawer";
import { CustomerFormDrawer } from "./components/CustomerFormDrawer";
import "./CustomerInfoPage.scss";

const { RangePicker } = DatePicker;

const COLUMN_OPTIONS = [
  { key: "fullName", label: "Tên Khách hàng" },
  { key: "gender", label: "Giới tính" },
  { key: "dob", label: "Ngày sinh" },
  { key: "phone", label: "Điện thoại" },
  { key: "age", label: "Tuổi" },
  { key: "address", label: "Địa chỉ" },
  { key: "email", label: "Email" },
  { key: "registeredAt", label: "Đăng ký" },
];

export function CustomerInfoPage() {
  const [searchText, setSearchText] = useState("");
  const [dateRange, setDateRange] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  >([dayjs(), dayjs()]);
  const { customers, addCustomer, updateCustomer, deleteCustomer } =
    useCustomerStore();
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(
    null,
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleColumns, setVisibleColumns] = useState<string[]>(
    COLUMN_OPTIONS.map((c) => c.key),
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [recordDrawerOpen, setRecordDrawerOpen] = useState(false);
  const [lastSavedCustomerName, setLastSavedCustomerName] = useState("");
  const [colFilters, setColFilters] = useState<
    Record<string, ColumnFilterState>
  >({});

  const setColFilter = (key: string, next: ColumnFilterState) =>
    setColFilters((prev) => ({ ...prev, [key]: next }));

  const filteredCustomers = customers.filter((item) => {
    const keyword = searchText.trim().toLowerCase();
    const patientCode = (
      item.patientCode || `PT${item.key.slice(-8)}`
    ).toLowerCase();
    const matchesSearch =
      !keyword ||
      item.fullName.toLowerCase().includes(keyword) ||
      item.phone.toLowerCase().includes(keyword) ||
      patientCode.includes(keyword) ||
      item.email.toLowerCase().includes(keyword) ||
      item.address.toLowerCase().includes(keyword);

    let matchesDate = true;
    if (dateRange && dateRange[0] && dateRange[1] && item.registeredAt) {
      const regDate = dayjs(item.registeredAt, "DD/MM/YYYY");
      matchesDate =
        !regDate.isBefore(dateRange[0], "day") &&
        !regDate.isAfter(dateRange[1], "day");
    }

    const matchesColFilters =
      matchesColumnFilter(item.gender, colFilters.gender) &&
      matchesColumnFilter(item.dob, colFilters.dob) &&
      matchesColumnFilter(
        item.phone?.replace(/^\+84\s*/, ""),
        colFilters.phone,
      ) &&
      matchesColumnFilter(item.age, colFilters.age) &&
      matchesColumnFilter(item.email, colFilters.email);

    return matchesSearch && matchesDate && matchesColFilters;
  });

  const columns: ColumnsType<CustomerRecord> = [
    {
      title: "Tên khách hàng",
      dataIndex: "fullName",
      key: "fullName",
      width: 210,
      render: (fullName: string, record: CustomerRecord) => (
        <div className="flex items-center gap-2.5">
          <Avatar
            size={36}
            src={record.avatarUrl}
            icon={!record.avatarUrl ? <UserOutlined /> : undefined}
            className="shrink-0 !bg-slate-400"
          />
          <div className="min-w-0">
            <div className="font-semibold text-slate-800 text-sm leading-tight truncate">
              {fullName}
            </div>
            <div className="text-xs text-slate-400 truncate">
              {record.patientCode || `PT${record.key.slice(-8)}`}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: (
        <ColumnFilterPopover
          title="Giới tính"
          values={customers.map((c) => c.gender)}
          value={colFilters.gender}
          onChange={(next) => setColFilter("gender", next)}
        />
      ),
      dataIndex: "gender",
      key: "gender",
      width: 110,
      render: (gender: string) =>
        gender ? (
          <Tag color="blue" className="!rounded-full !px-2.5 !m-0">
            {gender}
          </Tag>
        ) : null,
    },
    {
      title: (
        <ColumnFilterPopover
          title="Ngày sinh"
          values={customers.map((c) => c.dob)}
          value={colFilters.dob}
          onChange={(next) => setColFilter("dob", next)}
        />
      ),
      dataIndex: "dob",
      key: "dob",
      width: 120,
    },
    {
      title: (
        <ColumnFilterPopover
          title="Điện thoại"
          values={customers.map((c) => c.phone?.replace(/^\+84\s*/, ""))}
          value={colFilters.phone}
          onChange={(next) => setColFilter("phone", next)}
        />
      ),
      dataIndex: "phone",
      key: "phone",
      width: 135,
      render: (phone: string) => (
        <span className="whitespace-nowrap">
          {phone ? phone.replace(/^\+84\s*/, "") : ""}
        </span>
      ),
    },
    {
      title: (
        <ColumnFilterPopover
          title="Tuổi"
          values={customers.map((c) => String(c.age ?? ""))}
          value={colFilters.age}
          onChange={(next) => setColFilter("age", next)}
        />
      ),
      dataIndex: "age",
      key: "age",
      width: 90,
    },
    { title: "Địa chỉ", dataIndex: "address", key: "address", width: 220 },
    {
      title: (
        <ColumnFilterPopover
          title="Email"
          values={customers.map((c) => c.email)}
          value={colFilters.email}
          onChange={(next) => setColFilter("email", next)}
        />
      ),
      dataIndex: "email",
      key: "email",
      width: 180,
    },
    { title: "Đăng ký", dataIndex: "registeredAt", key: "registeredAt", width: 110 },
    { title: "", key: "spacer" },
    {
      title: (
        <span className="flex items-center justify-center gap-1">
          Thao tác
          <Popover
            trigger="hover"
            placement="bottomRight"
            title={<span className="font-semibold">Cấu hình cột</span>}
            content={
              <div className="flex flex-col gap-2 min-w-[160px]">
                <Checkbox.Group
                  value={visibleColumns}
                  onChange={(vals) => setVisibleColumns(vals as string[])}
                  className="flex flex-col gap-0.5 [&_.ant-checkbox+span]:!ps-1.5"
                >
                  {COLUMN_OPTIONS.map((col) => (
                    <Checkbox key={col.key} value={col.key}>
                      {col.label}
                    </Checkbox>
                  ))}
                </Checkbox.Group>
                <div className="pt-2 border-t border-slate-100 flex justify-center">
                  <Button
                    size="small"
                    onClick={() =>
                      setVisibleColumns(COLUMN_OPTIONS.map((c) => c.key))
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
      align: "center" as const,
      fixed: "right" as const,
      width: 110,
      render: (_: unknown, record: CustomerRecord) => (
        <div className="flex items-center justify-center gap-1.5">
          <Tooltip title="Sửa">
            <Button
              shape="circle"
              size="small"
              icon={<EditOutlined />}
              className="!text-blue-500 !border-blue-400 hover:!bg-blue-50"
              onClick={() => {
                setEditingCustomer(record);
                setDrawerOpen(true);
              }}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Button
              shape="circle"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => {
                Modal.confirm({
                  title: "Xác nhận xóa khách hàng",
                  icon: <ExclamationCircleFilled />,
                  centered: true,
                  content: (
                    <span>
                      Bạn có chắc chắn muốn xóa khách hàng{" "}
                      <span className="text-red-500 font-semibold">
                        {record.fullName}
                      </span>
                      ?
                    </span>
                  ),
                  okText: "Xóa",
                  cancelText: "Hủy",
                  okButtonProps: { danger: true, type: "default" },
                  onOk: () => {
                    deleteCustomer(record.key);
                    message.success("Đã xóa khách hàng");
                  },
                });
              }}
            />
          </Tooltip>
        </div>
      ),
    },
  ].filter(
    (col) =>
      col.key === "spacer" ||
      col.key === "actions" ||
      visibleColumns.includes(col.key as string),
  );

  return (
    <div className="customer-info">
      <div className="customer-info__toolbar">
        <div className="customer-info__filters">
          <Input.Search
            className="customer-info__search"
            placeholder="Tìm theo tên, SĐT, mã BN, CCCD..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
          <RangePicker
            format="DD/MM/YYYY"
            value={dateRange}
            onChange={(dates) => setDateRange(dates)}
          />
        </div>

        <div className="customer-info__actions">
          <Button
            shape="round"
            icon={<ReloadOutlined />}
            onClick={() => message.info("Đã làm mới danh sách")}
          >
            Làm mới
          </Button>
          <Button
            type="primary"
            shape="round"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingCustomer(null);
              setDrawerOpen(true);
            }}
          >
            Thêm mới
          </Button>
        </div>
      </div>

      <div className="customer-info__table-wrap">
        <Table<CustomerRecord>
          size="small"
          columns={columns}
          dataSource={filteredCustomers}
          locale={{ emptyText: "Không có dữ liệu" }}
          pagination={false}
          scroll={{ x: "max-content" }}
        />
        <div className="px-4 py-2 flex justify-end border-t border-slate-100">
          <Pagination
            current={currentPage}
            pageSize={10}
            total={Math.max(filteredCustomers.length, 1)}
            onChange={(page) => setCurrentPage(page)}
            showSizeChanger={false}
          />
        </div>
      </div>

      <CustomerFormDrawer
        open={drawerOpen}
        editingCustomer={editingCustomer}
        onClose={() => {
          setEditingCustomer(null);
          setDrawerOpen(false);
        }}
        onSaved={(recordData, isEdit, createRecordAfterSave) => {
          if (isEdit) {
            updateCustomer(recordData);
            message.success("Cập nhật khách hàng thành công!");
          } else {
            addCustomer(recordData);
            message.success("Lưu khách hàng thành công!");
            if (createRecordAfterSave) {
              setLastSavedCustomerName(recordData.fullName);
              setRecordDrawerOpen(true);
            }
          }
        }}
      />

      <AddRecordDrawer
        open={recordDrawerOpen}
        customerName={lastSavedCustomerName}
        onClose={() => setRecordDrawerOpen(false)}
        onCreateCustomer={() => {
          setEditingCustomer(null);
          setDrawerOpen(true);
        }}
      />
    </div>
  );
}
