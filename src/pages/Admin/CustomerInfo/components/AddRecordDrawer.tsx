import { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  CalendarOutlined,
  CloseOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  PhoneOutlined,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Checkbox,
  Col,
  Collapse,
  DatePicker,
  Drawer,
  Form,
  Input,
  Popover,
  Row,
  Select,
  Space,
  Table,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useCustomerStore } from "@/features/customers/store/customerStore";
import { useRecordStore } from "@/features/customers/store/recordStore";
import { customerService } from "@/features/customers/services/customerService";
import type { MedicalRecord } from "@/features/customers/types/record.types";
import { IcdSelectField } from "./IcdSelectField";

interface ServiceItem {
  key: string;
  code: string;
  name: string;
  technician: string;
  price: number;
  surcharge: number;
  vat: number;
  quantity: number;
  total: number;
}

interface VisitHistoryItem {
  key: string;
  date: string;
  serviceName: string;
  doctorName: string;
}

interface AddRecordDrawerProps {
  open: boolean;
  customerName?: string;
  editingRecord?: MedicalRecord | null;
  onClose: () => void;
  onCreateCustomer?: () => void;
}

const SERVICE_COLUMN_OPTIONS = [
  { key: "code", label: "Mã ND" },
  { key: "name", label: "Tên DV" },
  { key: "technician", label: "Kỹ thuật viên" },
  { key: "price", label: "Đơn giá" },
  { key: "surcharge", label: "Phụ thu" },
  { key: "vat", label: "VAT (%)" },
  { key: "quantity", label: "Số lượng" },
  { key: "total", label: "Thành tiền" },
];

export function AddRecordDrawer({
  open,
  customerName,
  editingRecord,
  onClose,
  onCreateCustomer,
}: AddRecordDrawerProps) {
  const [form] = Form.useForm();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [visibleServiceCols, setVisibleServiceCols] = useState<string[]>(
    SERVICE_COLUMN_OPTIONS.map((c) => c.key),
  );
  const customers = useCustomerStore((state) => state.customers);
  const { records, addRecord, updateRecord } = useRecordStore();

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (
      (parts[parts.length - 2]?.[0] || "") + (parts[parts.length - 1]?.[0] || "")
    ).toUpperCase();
  };

  useEffect(() => {
    if (!open) return;
    if (editingRecord) {
      form.setFieldsValue({
        customer: editingRecord.customerName,
        registeredDate: editingRecord.registeredDate
          ? dayjs(editingRecord.registeredDate, "DD/MM/YYYY")
          : dayjs(),
        receiver: editingRecord.receiver || undefined,
        salesStaff: editingRecord.salesStaff || undefined,
        department: editingRecord.department || undefined,
        sender: editingRecord.sender || undefined,
        symptoms: editingRecord.symptoms || undefined,
      });
    } else {
      form.setFieldsValue({
        customer: customerName || undefined,
        registeredDate: dayjs(),
      });
    }
  }, [open, customerName, editingRecord, form]);

  const handleClose = () => {
    form.resetFields();
    setServices([]);
    onClose();
  };

  const handleSave = (withPayment = false) => {
    form.validateFields().then((values) => {
      const matchedCustomer = customers.find(
        (c) => c.fullName === values.customer,
      );
      const prefix = `BA${dayjs().format("YYMMDD")}`;
      const sameDaySeqs = records
        .filter((r) => r.recordCode.startsWith(prefix))
        .map((r) => Number(r.recordCode.slice(prefix.length)) || 0);
      const nextSeq =
        (sameDaySeqs.length > 0 ? Math.max(...sameDaySeqs) : 0) + 1;
      const generatedCode = `${prefix}${String(nextSeq).padStart(5, "0")}`;

      const recordData: MedicalRecord = {
        key: editingRecord ? editingRecord.key : String(Date.now()),
        recordCode: editingRecord ? editingRecord.recordCode : generatedCode,
        registeredDate: values.registeredDate
          ? values.registeredDate.format("DD/MM/YYYY")
          : dayjs().format("DD/MM/YYYY"),
        customerName: values.customer || "",
        patientCode:
          editingRecord?.patientCode ||
          matchedCustomer?.patientCode ||
          (matchedCustomer ? `PT${matchedCustomer.key.slice(-8)}` : ""),
        sender: values.sender || "",
        salesStaff: values.salesStaff || "",
        appointmentTime: editingRecord?.appointmentTime || "",
        symptoms: values.symptoms || "",
        paymentStatus: withPayment
          ? "paid"
          : editingRecord?.paymentStatus || "none",
        receiver: values.receiver || "",
        department: values.department || "",
        creator: editingRecord?.creator || "Admin",
        serviceCount: editingRecord
          ? editingRecord.serviceCount
          : services.length,
      };

      if (editingRecord) {
        updateRecord(recordData);
        message.success("Cập nhật hồ sơ thành công!");
      } else {
        addRecord(recordData);
        message.success(
          withPayment
            ? "Lưu hồ sơ & thu tiền thành công!"
            : "Lưu hồ sơ thành công!",
        );
      }
      handleClose();
    });
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F5") {
        e.preventDefault();
        form.resetFields();
        form.setFieldsValue({
          customer: customerName || undefined,
          registeredDate: dayjs(),
        });
      } else if (e.key === "F9") {
        e.preventDefault();
        handleSave(true);
      } else if (e.key === "F8") {
        e.preventDefault();
        handleSave(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, customerName]);

  const serviceColumns: ColumnsType<ServiceItem> = [
    { title: "Mã ND", dataIndex: "code", key: "code", width: 90 },
    { title: "Tên DV", dataIndex: "name", key: "name", width: 180 },
    {
      title: "Kỹ thuật viên",
      dataIndex: "technician",
      key: "technician",
      width: 130,
    },
    { title: "Đơn giá", dataIndex: "price", key: "price", width: 100 },
    { title: "Phụ thu", dataIndex: "surcharge", key: "surcharge", width: 90 },
    { title: "VAT (%)", dataIndex: "vat", key: "vat", width: 80 },
    { title: "Số lượng", dataIndex: "quantity", key: "quantity", width: 90 },
    { title: "", key: "spacer" },
    {
      title: "Thành tiền",
      dataIndex: "total",
      key: "total",
      width: 110,
      fixed: "right" as const,
    },
    {
      title: (
        <span className="flex items-center justify-center gap-1">
          Hủy
          <Popover
            trigger="hover"
            placement="bottomRight"
            title={<span className="font-semibold">Cấu hình cột</span>}
            content={
              <div className="flex flex-col gap-2 min-w-[160px]">
                <Checkbox.Group
                  value={visibleServiceCols}
                  onChange={(vals) => setVisibleServiceCols(vals as string[])}
                  className="flex flex-col gap-0.5 [&_.ant-checkbox+span]:ps-1.5!"
                >
                  {SERVICE_COLUMN_OPTIONS.map((col) => (
                    <Checkbox key={col.key} value={col.key}>
                      {col.label}
                    </Checkbox>
                  ))}
                </Checkbox.Group>
                <div className="pt-2 border-t border-slate-100 flex justify-center">
                  <Button
                    size="small"
                    onClick={() =>
                      setVisibleServiceCols(
                        SERVICE_COLUMN_OPTIONS.map((c) => c.key),
                      )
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
      key: "cancel",
      align: "center" as const,
      fixed: "right" as const,
      width: 80,
    },
  ].filter(
    (col) =>
      col.key === "cancel" ||
      col.key === "spacer" ||
      visibleServiceCols.includes(col.key as string),
  );

  const visitHistoryColumns: ColumnsType<VisitHistoryItem> = [
    { title: "Ngày", dataIndex: "date", key: "date", width: 140, filters: [] },
    {
      title: "Dịch vụ",
      dataIndex: "serviceName",
      key: "serviceName",
      width: 200,
      filters: [],
    },
    {
      title: "BS thực hiện",
      dataIndex: "doctorName",
      key: "doctorName",
      width: 180,
    },
    { title: "", key: "spacer" },
  ];

  const totalAmount = services.reduce((sum, item) => sum + item.total, 0);

  return (
    <Drawer
      title={editingRecord ? "Chỉnh sửa hồ sơ" : "Thêm mới hồ sơ"}
      placement="right"
      width="100%"
      open={open}
      onClose={handleClose}
      extra={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            shape="round"
            icon={<ReloadOutlined />}
            onClick={() => {
              form.resetFields();
              form.setFieldsValue({
                customer: customerName || undefined,
                registeredDate: dayjs(),
              });
            }}
          >
            F5 - Làm mới
          </Button>
          <Button
            shape="round"
            icon={<SaveOutlined />}
            style={{ borderColor: "#91caff", color: "#1677ff" }}
            onClick={() => handleSave(true)}
          >
            F9 - Lưu &amp; thu tiền
          </Button>
          <Button
            type="primary"
            shape="round"
            icon={<SaveOutlined />}
            onClick={() => handleSave(false)}
          >
            F8 - Lưu
          </Button>
          <Button
            danger
            shape="round"
            icon={<CloseOutlined />}
            onClick={handleClose}
          >
            ESC - Thoát
          </Button>
        </div>
      }
    >
      <div className="overflow-x-auto h-full">
        <div className="flex gap-4 min-w-[900px] h-full">
          {/* Cột trái: Bộ lọc & Gói dịch vụ (cố định 340px, không co lại) */}
          <div className="w-[340px] min-w-[340px] shrink-0 border-r border-slate-200 pr-4 flex flex-col gap-3">
            <Input
              placeholder="Nhập từ khóa cần tìm"
              suffix={<ReloadOutlined className="text-slate-400 cursor-pointer" />}
            />
            <div className="flex gap-2">
              <Select
                className="w-[31.25] shrink-0"
                defaultValue="package"
                options={[
                  { label: "Gói dịch vụ", value: "package" },
                  { label: "Nhóm dịch vụ", value: "group" },
                  { label: "Định hướng", value: "direction" },
                  { label: "Liệu trình", value: "treatment" },
                ]}
              />
              <Select
                className="flex-1 min-w-0"
                allowClear
                placeholder="Chọn gói dịch vụ"
                suffixIcon={<ReloadOutlined className="text-slate-400" />}
                options={customerService.getServicePackageOptions()}
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button type="primary" shape="round" size="small">
                Chọn tất cả
              </Button>
              <Button
                shape="round"
                size="small"
                style={{ color: "#fa8c16", borderColor: "#fa8c16" }}
                onClick={() => setServices([])}
              >
                Hủy chọn
              </Button>
            </div>
          </div>

          {/* Cột phải: Thông tin hồ sơ + Bảng dịch vụ + Collapse */}
          <div className="flex-1 min-w-0 overflow-y-auto">
          <Form form={form} layout="horizontal" className="customer-form">
            <div className="border border-slate-200 rounded-lg overflow-hidden mb-3">
              <div className="bg-blue-50/70 px-4 py-2 font-semibold text-blue-600 text-sm border-b border-slate-200">
                Thông tin hồ sơ
              </div>
              <div className="p-4 bg-white">
                <Row gutter={[16, 4]}>
                  <Col xs={24} md={8}>
                    <Form.Item
                      name="customer"
                      label="Khách hàng"
                      rules={[{ required: true, message: "Chọn khách hàng" }]}
                    >
                      <Space.Compact className="w-full">
                        <Form.Item name="customer" noStyle>
                          <Select
                            showSearch
                            allowClear
                            placeholder="Chọn khách hàng"
                            optionFilterProp="searchText"
                            styles={{ popup: { root: { minWidth: 360 } } }}
                            suffixIcon={
                              <ReloadOutlined className="text-slate-400" />
                            }
                            popupRender={(menu) => (
                              <div>
                                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-600 uppercase border-b border-slate-100">
                                  KẾT QUẢ PHÙ HỢP
                                </div>
                                {menu}
                                <div className="border-t border-slate-100 py-1.5 text-center">
                                  <Button
                                    type="link"
                                    size="small"
                                    icon={<PlusOutlined />}
                                    onClick={() => onCreateCustomer?.()}
                                  >
                                    Tạo khách hàng mới
                                  </Button>
                                </div>
                              </div>
                            )}
                            options={customers.map((c) => ({
                              value: c.fullName,
                              label: c.fullName,
                              searchText: `${c.fullName} ${c.phone} ${c.address}`,
                              customer: c,
                            }))}
                            optionRender={(option) => {
                              const c = option.data.customer;
                              return (
                                <div className="flex items-start gap-2.5 py-1">
                                  <Avatar
                                    size={30}
                                    src={c.avatarUrl}
                                    className="shrink-0 bg-slate-400! mt-0.5"
                                  >
                                    {getInitials(c.fullName)}
                                  </Avatar>
                                  <div className="min-w-0 flex-1">
                                    <div className="font-semibold text-slate-800 text-sm leading-tight truncate">
                                      {c.fullName}
                                    </div>
                                    <div className="flex flex-nowrap items-center gap-1.5 text-[11px] mt-1">
                                      <span className="font-medium bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap">
                                        <PhoneOutlined />
                                        {c.phone || "--"}
                                      </span>
                                      <span className="font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap">
                                        <CalendarOutlined />
                                        {c.dob
                                          ? `${c.dob} (${c.age} tuổi)`
                                          : "--"}
                                      </span>
                                    </div>
                                    <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                                      <EnvironmentOutlined />
                                      <span className="truncate">
                                        {c.address || "Chưa cập nhật địa chỉ"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            }}
                          />
                        </Form.Item>
                        <Button type="primary" icon={<EyeOutlined />} />
                      </Space.Compact>
                    </Form.Item>
                    <Form.Item name="registeredDate" label="Ngày đăng ký">
                      <DatePicker
                        className="w-full"
                        format="DD/MM/YYYY"
                        placeholder="Ngày đăng ký"
                      />
                    </Form.Item>
                    <Form.Item name="technician" label="Kỹ thuật viên">
                      <Select
                        allowClear
                        placeholder="Kỹ thuật viên"
                        options={customerService.getTechnicianOptions()}
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={8}>
                    <Form.Item
                      name="receiver"
                      label="Người tiếp nhận"
                      rules={[
                        { required: true, message: "Chọn người tiếp nhận" },
                      ]}
                    >
                      <Select
                        allowClear
                        placeholder="Chọn người tiếp nhận"
                        options={customerService.getReceiverOptions()}
                      />
                    </Form.Item>
                    <Form.Item name="salesStaff" label="NV kinh doanh">
                      <Select
                        allowClear
                        placeholder="NV kinh doanh"
                        options={customerService.getSalesStaffOptions()}
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={8}>
                    <Form.Item
                      name="department"
                      label="Khoa tiếp nhận"
                      rules={[
                        { required: true, message: "Chọn khoa tiếp nhận" },
                      ]}
                    >
                      <Select
                        allowClear
                        placeholder="Chọn khoa tiếp nhận"
                        options={customerService.getDepartmentOptions()}
                      />
                    </Form.Item>
                    <Form.Item name="sender" label="Người gửi">
                      <Select
                        allowClear
                        placeholder="Chọn người gửi"
                        options={customerService.getSenderOptions()}
                      />
                    </Form.Item>
                  </Col>
                </Row>

                <div className="customer-info__table-wrap mt-2">
                  <Table<ServiceItem>
                    size="small"
                    columns={serviceColumns}
                    dataSource={services}
                    locale={{ emptyText: "Chưa có dịch vụ nào được chọn" }}
                    pagination={false}
                    scroll={{ x: "max-content" }}
                  />
                </div>
                <div className="flex justify-end gap-4 text-xs text-slate-600 mt-2">
                  <span>
                    Dịch vụ: <strong>{services.length}</strong>
                  </span>
                  <span>
                    Tổng thanh toán:{" "}
                    <strong>{totalAmount.toLocaleString("vi-VN")}</strong>
                  </span>
                </div>
              </div>
            </div>

            <Collapse
              defaultActiveKey={["diagnosis"]}
              items={[
                {
                  key: "diagnosis",
                  label: (
                    <span className="font-semibold text-blue-600">
                      Chẩn đoán và triệu chứng
                    </span>
                  ),
                  children: (
                    <Row gutter={[16, 4]}>
                      <Col xs={24} md={16}>
                        <Form.Item name="icd" label="Chẩn đoán ICD">
                          <IcdSelectField />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={8}>
                        <Form.Item name="symptoms" label="Triệu chứng">
                          <Input placeholder="Nhập triệu chứng..." />
                        </Form.Item>
                      </Col>
                    </Row>
                  ),
                },
                {
                  key: "history",
                  label: (
                    <span className="font-semibold text-blue-600">
                      Các lần khám trước
                    </span>
                  ),
                  children: (
                    <div className="customer-info__table-wrap">
                      <Table<VisitHistoryItem>
                        size="small"
                        columns={visitHistoryColumns}
                        dataSource={[]}
                        locale={{ emptyText: "Không có dữ liệu" }}
                        pagination={false}
                        scroll={{ x: "max-content" }}
                      />
                    </div>
                  ),
                },
              ]}
            />
            </Form>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
