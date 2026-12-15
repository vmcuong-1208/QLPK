import { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  CalendarOutlined,
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  PhoneOutlined,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Col,
  Collapse,
  DatePicker,
  Drawer,
  Empty,
  Form,
  Input,
  InputNumber,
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
import { ColumnConfigPopover } from "@/components/table/ColumnConfigPopover";
import { getColumnConfigOptions } from "@/components/table/columnConfig.utils";
import {
  clinicService,
  type ServiceCategoryConfig,
} from "@/features/customers/services/clinicService";
import type {
  CatalogServiceItem,
  ServiceCategoryType,
} from "@/features/customers/mocks/serviceCatalog.mock";
import type {
  ClinicReceiverItem,
  ClinicSenderItem,
} from "@/features/customers/mocks/clinicStaff.mock";
import { RetailReceiptDrawer } from "./RetailReceiptDrawer";

interface ServiceItem {
  key: string;
  code: string;
  name: string;
  groupName?: string;
  technician?: string;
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

export function AddRecordDrawer({
  open,
  customerName,
  editingRecord,
  onClose,
  onCreateCustomer,
}: AddRecordDrawerProps) {
  const [form] = Form.useForm();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [serviceKeyword, setServiceKeyword] = useState("");
  const [serviceType, setServiceType] = useState<ServiceCategoryType>("package");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined,
  );
  const [receiptRecord, setReceiptRecord] = useState<MedicalRecord | null>(
    null,
  );
  const [serviceCatalog, setServiceCatalog] = useState<CatalogServiceItem[]>(
    [],
  );
  const [categoryConfig, setCategoryConfig] = useState<ServiceCategoryConfig>({
    package: { placeholder: "Chọn gói dịch vụ", options: [] },
    group: { placeholder: "Chọn nhóm dịch vụ", options: [] },
    orientation: { placeholder: "Chọn định hướng", options: [] },
    regimen: { placeholder: "Chọn liệu trình", options: [] },
  });
  const [departments, setDepartments] = useState<
    { label: string; value: string }[]
  >([]);
  const [receivers, setReceivers] = useState<ClinicReceiverItem[]>([]);
  const [salesStaffList, setSalesStaffList] = useState<
    { label: string; value: string }[]
  >([]);
  const [senders, setSenders] = useState<ClinicSenderItem[]>([]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    Promise.all([
      clinicService.fetchServiceCatalog(),
      clinicService.fetchServiceCategoryConfig(),
      clinicService.fetchDepartments(),
      clinicService.fetchReceivers(),
      clinicService.fetchSalesStaff(),
      clinicService.fetchSenders(),
    ]).then(([cat, cfg, depts, recs, sales, snds]) => {
      if (!active) return;
      setServiceCatalog(cat);
      setCategoryConfig(cfg);
      setDepartments(depts);
      setReceivers(recs);
      setSalesStaffList(sales);
      setSenders(snds);
    });
    return () => {
      active = false;
    };
  }, [open]);
  const [visibleServiceCols, setVisibleServiceCols] = useState<string[] | null>(
    null,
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

  const syncRecordFormOnOpen = () => {
    form.resetFields();
    setServices([]);
    setServiceKeyword("");
    setServiceType("package");
    setSelectedCategory(undefined);
    if (editingRecord) {
      form.setFieldsValue({
        customer: editingRecord.customerName,
        registeredDate: editingRecord.registeredDate
          ? dayjs(editingRecord.registeredDate, "DD/MM/YYYY")
          : dayjs(),
        receiver: editingRecord.receiver || undefined,
        salesStaff: editingRecord.salesStaff || undefined,
        technician: editingRecord.technician || undefined,
        department: editingRecord.department || undefined,
        sender: editingRecord.sender || undefined,
        symptoms: editingRecord.symptoms || undefined,
        icdCodes: editingRecord.icdCodes || [],
      });
      setServices([]);
    } else {
      form.setFieldsValue({
        customer: customerName || undefined,
        registeredDate: dayjs(),
      });
    }
  };

  const handleClose = () => {
    form.resetFields();
    setServices([]);
    setServiceKeyword("");
    setServiceType("package");
    setSelectedCategory(undefined);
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

      const mergedServices = editingRecord
        ? [...(editingRecord.services || []), ...services]
        : services;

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
        technician: values.technician || "",
        appointmentTime: editingRecord?.appointmentTime || "",
        symptoms: values.symptoms || "",
        icdCodes: values.icdCodes || [],
        paymentStatus: withPayment
          ? editingRecord?.paymentStatus || "unpaid"
          : editingRecord?.paymentStatus === "paid"
            ? "paid"
            : "unpaid",
        receiver: values.receiver || "",
        department: values.department || "",
        creator: editingRecord?.creator || "Admin",
        serviceCount: mergedServices.length,
        services: mergedServices,
      };

      if (editingRecord) {
        updateRecord(recordData);
      } else {
        addRecord(recordData);
      }

      if (withPayment) {
        handleClose();
        setReceiptRecord(recordData);
      } else {
        message.success(
          editingRecord
            ? "Cập nhật hồ sơ thành công!"
            : "Lưu hồ sơ thành công!",
        );
        handleClose();
      }
    });
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F5") {
        e.preventDefault();
        syncRecordFormOnOpen();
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
  }, [open, customerName, editingRecord]);

  const calcServiceTotal = (
    price: number,
    surcharge: number,
    vat: number,
    quantity: number,
  ) => {
    const subtotal = price * quantity + surcharge;
    return Math.round(subtotal * (1 + vat / 100));
  };

  const filteredCatalog = selectedCategory
    ? serviceCatalog.filter((item) => {
        const matchType = item.categoryType === serviceType;
        const matchCategory = item.categoryValue === selectedCategory;
        const kw = serviceKeyword.trim().toLowerCase();
        const matchKw =
          !kw ||
          item.name.toLowerCase().includes(kw) ||
          item.code.toLowerCase().includes(kw);
        return matchType && matchCategory && matchKw;
      })
    : [];

  const toggleService = (item: CatalogServiceItem) => {
    setServices((prev) => {
      const exists = prev.some((s) => s.code === item.code);
      if (exists) {
        return prev.filter((s) => s.code !== item.code);
      }
      return [
        ...prev,
        {
          key: item.code,
          code: item.code,
          name: item.name,
          groupName: item.groupName,
          technician: undefined,
          price: item.price,
          surcharge: 0,
          vat: 0,
          quantity: 1,
          total: calcServiceTotal(item.price, 0, 0, 1),
        },
      ];
    });
  };

  const updateServiceField = (
    key: string,
    field: "technician" | "surcharge" | "vat" | "quantity",
    value: string | number | undefined,
  ) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.key !== key) return s;
        const updated = { ...s, [field]: value };
        updated.total = calcServiceTotal(
          updated.price,
          Number(updated.surcharge) || 0,
          Number(updated.vat) || 0,
          Number(updated.quantity) || 1,
        );
        return updated;
      }),
    );
  };

  const baseServiceColumns: ColumnsType<ServiceItem> = [
    {
      title: "Mã ND",
      dataIndex: "code",
      key: "code",
      width: 60,
      align: "center" as const,
    },
    {
      title: "Tên DV",
      dataIndex: "name",
      key: "name",
      width: services.length === 0 ? 150 : undefined,
      align: "center" as const,
      render: (name: string, record: ServiceItem) => (
        <div className="leading-tight text-left">
          <div title={name} className="font-normal text-slate-800">
            {name}
          </div>
          {record.groupName && (
            <div className="text-[11px] text-gray-400 font-medium">
              • {record.groupName}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Kỹ thuật viên",
      dataIndex: "technician",
      key: "technician",
      width: 250,
      align: "center" as const,
      render: (val: string | undefined, record: ServiceItem) => (
        <Select
          size="small"
          allowClear
          showSearch
          placeholder="Kỹ thuật viên"
          className="w-full"
          value={val}
          onChange={(v) => updateServiceField(record.key, "technician", v)}
          options={customerService.getTechnicianOptions()}
        />
      ),
    },
    {
      title: "Đơn giá",
      dataIndex: "price",
      key: "price",
      width: services.length > 0 ? 150 : 100,
      align: "center" as const,
      render: (val: number) => (
        <div className="text-right whitespace-nowrap">
          {val.toLocaleString("en-US")}
        </div>
      ),
    },
    {
      title: "Phụ thu",
      dataIndex: "surcharge",
      key: "surcharge",
      width: 150,
      align: "center" as const,
      render: (val: number, record: ServiceItem) => (
        <InputNumber
          size="small"
          min={0}
          className="w-full"
          value={val}
          onChange={(v) => updateServiceField(record.key, "surcharge", v ?? 0)}
        />
      ),
    },
    {
      title: "VAT (%)",
      dataIndex: "vat",
      key: "vat",
      width: 150,
      align: "center" as const,
      render: (val: number, record: ServiceItem) => (
        <InputNumber
          size="small"
          min={0}
          max={100}
          className="w-full"
          value={val}
          onChange={(v) => updateServiceField(record.key, "vat", v ?? 0)}
        />
      ),
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      key: "quantity",
      width: 150,
      align: "center" as const,
      render: (val: number, record: ServiceItem) => (
        <InputNumber
          size="small"
          min={1}
          className="w-full"
          value={val}
          onChange={(v) => updateServiceField(record.key, "quantity", v ?? 1)}
        />
      ),
    },
    { title: "", key: "spacer" },
    {
      title: "Thành tiền",
      dataIndex: "total",
      key: "total",
      width: services.length > 0 ? 150 : 110,
      align: "center" as const,
      fixed: "right" as const,
      render: (val: number) => (
        <div className="text-right whitespace-nowrap font-semibold text-slate-800">
          {val.toLocaleString("en-US")}
        </div>
      ),
    },
  ];

  const serviceColConfigOptions = getColumnConfigOptions(baseServiceColumns, [
    "spacer",
    "cancel",
  ]);
  const activeServiceCols =
    visibleServiceCols ?? serviceColConfigOptions.map((c) => c.key);

  const serviceColumns: ColumnsType<ServiceItem> = [
    ...baseServiceColumns.filter(
      (col) =>
        (col.key === "spacer" && services.length === 0) ||
        activeServiceCols.includes(String(col.key)),
    ),
    {
      title: (
        <span className="flex items-center justify-center gap-1">
          Hủy
          <ColumnConfigPopover
            options={serviceColConfigOptions}
            value={activeServiceCols}
            onChange={setVisibleServiceCols}
          />
        </span>
      ),
      key: "cancel",
      align: "center" as const,
      fixed: "right" as const,
      width: 80,
      render: (_: unknown, record: ServiceItem) => (
        <Button
          type="text"
          size="small"
          danger
          icon={<DeleteOutlined />}
          onClick={() =>
            setServices((prev) => prev.filter((s) => s.key !== record.key))
          }
        />
      ),
    },
  ];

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
    <>
    <Drawer
      title={editingRecord ? "Chỉnh sửa hồ sơ" : "Thêm mới hồ sơ"}
      placement="right"
      width="100%"
      open={open}
      onClose={handleClose}
      afterOpenChange={(isOpen) => {
        if (isOpen) syncRecordFormOnOpen();
      }}
      extra={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            shape="round"
            icon={<ReloadOutlined />}
            onClick={syncRecordFormOnOpen}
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
              value={serviceKeyword}
              onChange={(e) => setServiceKeyword(e.target.value)}
              suffix={
                <ReloadOutlined
                  className="text-slate-400 cursor-pointer hover:text-blue-500"
                  onClick={() => setServiceKeyword("")}
                />
              }
            />
            <div className="flex gap-2">
              <Select
                className="w-[128px] shrink-0"
                popupMatchSelectWidth={false}
                value={serviceType}
                onChange={(val: ServiceCategoryType) => {
                  setServiceType(val);
                  setSelectedCategory(undefined);
                }}
                options={[
                  { label: "Gói dịch vụ", value: "package" },
                  { label: "Nhóm dịch vụ", value: "group" },
                  { label: "Định hướng", value: "orientation" },
                  { label: "Liệu trình", value: "regimen" },
                ]}
              />
              <Select
                className="flex-1 min-w-0"
                allowClear
                value={selectedCategory}
                onChange={(val) => setSelectedCategory(val)}
                placeholder={categoryConfig[serviceType].placeholder}
                suffixIcon={
                  <ReloadOutlined
                    className="text-slate-400 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCategory(undefined);
                    }}
                  />
                }
                notFoundContent={
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="Trống"
                  />
                }
                options={categoryConfig[serviceType].options}
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button
                type="primary"
                shape="round"
                size="small"
                onClick={() => {
                  setServices((prev) => {
                    const existingCodes = new Set(prev.map((s) => s.code));
                    const additions: ServiceItem[] = filteredCatalog
                      .filter((item) => !existingCodes.has(item.code))
                      .map((item) => ({
                        key: item.code,
                        code: item.code,
                        name: item.name,
                        groupName: item.groupName,
                        technician: undefined,
                        price: item.price,
                        surcharge: 0,
                        vat: 0,
                        quantity: 1,
                        total: calcServiceTotal(item.price, 0, 0, 1),
                      }));
                    return [...prev, ...additions];
                  });
                }}
              >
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

            {/* Danh sách thẻ dịch vụ cuộn dọc */}
            {selectedCategory && (
              <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 pr-1 mt-1">
                {filteredCatalog.length === 0 ? (
                  <div className="py-10">
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description="Trống"
                    />
                  </div>
                ) : (
                  filteredCatalog.map((item) => {
                    const isSelected = services.some((s) => s.code === item.code);
                    return (
                      <div
                        key={item.code}
                        onClick={() => toggleService(item)}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-blue-50 border-blue-400"
                            : "bg-white border-slate-200 hover:border-blue-300"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[12.5px] font-medium text-slate-800 leading-tight">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-slate-400 leading-tight truncate">
                            Mã: {item.code} • {item.groupName}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[13px] font-semibold text-slate-700">
                            {item.price.toLocaleString("en-US")}
                          </span>
                          {isSelected ? (
                            <span className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[11px]">
                              <CheckOutlined />
                            </span>
                          ) : (
                            <span className="w-5 h-5 flex items-center justify-center text-slate-500 text-sm">
                              <PlusOutlined />
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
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
                            disabled={Boolean(editingRecord)}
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
                        disabled={Boolean(editingRecord)}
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
                        showSearch
                        optionFilterProp="label"
                        optionLabelProp="label"
                        placeholder="Người tiếp nhận"
                        suffixIcon={<ReloadOutlined className="text-slate-400" />}
                        options={receivers.map((r) => ({
                          label: r.name,
                          value: r.name,
                          department: r.department,
                        }))}
                        optionRender={(option) => (
                          <div className="leading-tight py-0.5">
                            <div className="text-[13px] font-medium text-slate-800">
                              {option.data.label}
                            </div>
                            {option.data.department && (
                              <div className="text-[11px] text-slate-400">
                                Khoa: {option.data.department}
                              </div>
                            )}
                          </div>
                        )}
                        onChange={(val) => {
                          if (!val) return;
                          const matched = receivers.find(
                            (r) => r.name === val,
                          );
                          if (
                            matched?.department &&
                            !form.getFieldValue("department")
                          ) {
                            form.setFieldValue("department", matched.department);
                          }
                        }}
                      />
                    </Form.Item>
                    <Form.Item name="salesStaff" label="NV kinh doanh">
                      <Select
                        allowClear
                        showSearch
                        optionFilterProp="label"
                        placeholder="NV kinh doanh"
                        suffixIcon={<ReloadOutlined className="text-slate-400" />}
                        options={salesStaffList}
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
                        showSearch
                        optionFilterProp="label"
                        placeholder="Khoa tiếp nhận"
                        suffixIcon={<ReloadOutlined className="text-slate-400" />}
                        options={departments}
                      />
                    </Form.Item>
                    <Form.Item name="sender" label="Người gửi">
                      <Select
                        allowClear
                        showSearch
                        optionFilterProp="searchText"
                        optionLabelProp="label"
                        placeholder="Chọn người gửi"
                        styles={{ popup: { root: { minWidth: 320 } } }}
                        suffixIcon={<ReloadOutlined className="text-slate-400" />}
                        options={senders.map((s) => ({
                          value: s.name,
                          label: s.name,
                          searchText: `${s.name} ${s.phone || ""} ${s.organization || ""}`,
                          sender: s,
                        }))}
                        optionRender={(option) => {
                          const s = option.data.sender as ClinicSenderItem;
                          return (
                            <div className="flex items-start gap-2 py-0.5">
                              <Avatar
                                size={30}
                                className="shrink-0 bg-slate-400! text-white! font-semibold text-[11px] mt-0.5"
                              >
                                {getInitials(s.name)}
                              </Avatar>
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold text-slate-800 text-[12.5px] leading-tight">
                                  {s.name}
                                </div>
                                <div className="flex flex-nowrap items-center gap-1 mt-0.5">
                                  {s.phone && (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0 rounded-full border border-blue-400 text-blue-600 text-[10.5px] bg-white whitespace-nowrap shrink-0">
                                      <PhoneOutlined className="text-[9px]" />
                                      <span>{s.phone}</span>
                                    </span>
                                  )}
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0 rounded-full border border-blue-200 bg-blue-50 text-blue-600 text-[10.5px] whitespace-nowrap truncate">
                                    <span>{s.department}</span>
                                  </span>
                                </div>
                                {s.organization && (
                                  <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5 leading-tight">
                                    <EnvironmentOutlined className="text-[10px]" />
                                    <span className="truncate">{s.organization}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        }}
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

      <RetailReceiptDrawer
        open={Boolean(receiptRecord)}
        record={receiptRecord}
        onClose={() => setReceiptRecord(null)}
      />
    </>
  );
}
