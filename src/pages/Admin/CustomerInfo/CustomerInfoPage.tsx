import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import {
  CloseOutlined,
  LogoutOutlined,
  FileTextOutlined,
  PlusCircleOutlined,
  PlusOutlined,
  QuestionCircleOutlined,
  ReloadOutlined,
  SaveOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Col,
  Collapse,
  DatePicker,
  Drawer,
  Form,
  Image,
  Input,
  InputNumber,
  type InputRef,
  Modal,
  Pagination,
  Popover,
  Row,
  Select,
  Space,
  Table,
  Tooltip,
  Upload,
  type UploadFile,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import "./CustomerInfoPage.scss";

const { RangePicker } = DatePicker;

interface CustomerRecord {
  key: string;
  fullName: string;
  gender: string;
  dob: string;
  phone: string;
  age: number;
  address: string;
  email: string;
  registeredAt: string;
}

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
  const [data, setData] = useState<CustomerRecord[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleColumns, setVisibleColumns] = useState<string[]>(
    COLUMN_OPTIONS.map((c) => c.key),
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pathologyModalOpen, setPathologyModalOpen] = useState(false);
  const [uploadFiles, setUploadFiles] = useState<Record<string, UploadFile[]>>({
    bhytFront: [],
    bhytBack: [],
    avatar: [],
  });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [pathologyOptions, setPathologyOptions] = useState([
    { label: "Tiểu đường", value: "diabetes" },
    { label: "Cao huyết áp", value: "hypertension" },
    { label: "Viêm họng", value: "pharyngitis" },
  ]);
  const [isUppercase, setIsUppercase] = useState(false);
  const fullNameInputRef = useRef<InputRef>(null);
  const [form] = Form.useForm();
  const [pathologyForm] = Form.useForm();
  const heightVal = Form.useWatch("height", form);
  const weightVal = Form.useWatch("weight", form);

  const bmiNum =
    typeof heightVal === "number" &&
    heightVal > 0 &&
    typeof weightVal === "number" &&
    weightVal > 0
      ? Number((weightVal / Math.pow(heightVal / 100, 2)).toFixed(1))
      : null;

  const bmiValue = bmiNum !== null ? bmiNum.toFixed(1) : "--";

  const getBmiInfo = (bmi: number) => {
    if (bmi < 18.5) {
      return { label: "Thiếu cân (Gầy)", colorClass: "text-blue-600" };
    }
    if (bmi <= 22.9) {
      return { label: "Bình thường (Cân đối)", colorClass: "text-green-600" };
    }
    if (bmi <= 24.9) {
      return { label: "Thừa cân (Tiền béo phì)", colorClass: "text-amber-500" };
    }
    if (bmi <= 29.9) {
      return { label: "Béo phì độ I", colorClass: "text-orange-500" };
    }
    return { label: "Béo phì độ II", colorClass: "text-red-600" };
  };

  const bmiInfo = bmiNum !== null ? getBmiInfo(bmiNum) : null;

  const handleCloseDrawer = () => {
    form.resetFields();
    setDrawerOpen(false);
  };

  const handleSave = () => {
    form.validateFields().then((values) => {
      const newRecord: CustomerRecord = {
        key: String(Date.now()),
        fullName: values.fullName || "",
        gender: values.gender || "",
        dob: values.dob ? values.dob.format("DD/MM/YYYY") : "",
        phone: values.phone ? `+84 ${values.phone}` : "",
        age: values.age ?? 0,
        address: [values.address, values.ward].filter(Boolean).join(", "),
        email: values.email || "",
        registeredAt: dayjs().format("DD/MM/YYYY"),
      };
      setData((prev) => [newRecord, ...prev]);
      message.success("Lưu khách hàng thành công!");
      handleCloseDrawer();
    });
  };

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F5") {
        e.preventDefault();
        form.resetFields();
      } else if (e.key === "F8") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  const columns: ColumnsType<CustomerRecord> = [
    {
      title: "Tên khách hàng",
      dataIndex: "fullName",
      key: "fullName",
      width: 200,
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
      key: "gender",
      width: 100,
      filters: [
        { text: "Nam", value: "Nam" },
        { text: "Nữ", value: "Nữ" },
      ],
    },
    {
      title: "Ngày sinh",
      dataIndex: "dob",
      key: "dob",
      width: 120,
      filters: [],
    },
    {
      title: "Điện thoại",
      dataIndex: "phone",
      key: "phone",
      width: 120,
      filters: [],
    },
    {
      title: "Tuổi",
      dataIndex: "age",
      key: "age",
      width: 80,
      filters: [],
    },
    {
      title: "Địa chỉ",
      dataIndex: "address",
      key: "address",
      width: 220,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: 180,
      filters: [],
    },
    {
      title: "Đăng ký",
      dataIndex: "registeredAt",
      key: "registeredAt",
      width: 110,
    },
    {
      title: "",
      key: "spacer",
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
              <div className="flex flex-col gap-2 min-w-[160px]">
                <Checkbox.Group
                  value={visibleColumns}
                  onChange={(vals) => setVisibleColumns(vals as string[])}
                  className="flex flex-col gap-0"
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
            defaultValue={[dayjs(), dayjs()]}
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
            onClick={() => setDrawerOpen(true)}
          >
            Thêm mới
          </Button>
        </div>
      </div>

      <div className="customer-info__table-wrap">
        <Table<CustomerRecord>
          columns={columns}
          dataSource={data}
          locale={{ emptyText: "Không có dữ liệu" }}
          pagination={false}
          scroll={{ x: "max-content" }}
        />
        <div className="px-4 py-3 flex justify-end border-t border-slate-100">
          <Pagination
            current={currentPage}
            pageSize={10}
            total={Math.max(data.length, 1)}
            onChange={(page) => setCurrentPage(page)}
            showSizeChanger={false}
          />
        </div>
      </div>

      <Drawer
        title="Thêm mới khách hàng"
        placement="right"
        width="100%"
        open={drawerOpen}
        onClose={handleCloseDrawer}
        extra={
          <div className="flex items-center gap-2">
            <Button
              shape="round"
              icon={<ReloadOutlined />}
              onClick={() => form.resetFields()}
            >
              F5 - Làm mới
            </Button>
            <Button
              type="primary"
              shape="round"
              icon={<SaveOutlined />}
              onClick={handleSave}
            >
              F8 - Lưu
            </Button>
            <Button
              danger
              shape="round"
              icon={<CloseOutlined />}
              onClick={handleCloseDrawer}
            >
              ESC - Thoát
            </Button>
          </div>
        }
      >
        <Form form={form} layout="horizontal" className="customer-form">
          <Collapse
            defaultActiveKey={["info"]}
            items={[
              {
                key: "info",
                label: (
                  <span className="font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-teal-50 text-teal-700 flex items-center justify-center">
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </span>
                    THÔNG TIN KHÁCH HÀNG
                  </span>
                ),
                extra: (
                  <Checkbox
                    defaultChecked
                    onClick={(e) => e.stopPropagation()}
                  >
                    Thêm hồ sơ
                  </Checkbox>
                ),
                children: (
                  <Row gutter={[16, 4]}>
                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item
                        name="fullName"
                        label="Họ tên"
                        rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
                      >
                        <Input
                          ref={fullNameInputRef}
                          placeholder="Nhập họ và tên khách hàng"
                          onChange={(e) => {
                            if (isUppercase) {
                              form.setFieldValue(
                                "fullName",
                                e.target.value.toUpperCase(),
                              );
                            }
                          }}
                          suffix={
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                const next = !isUppercase;
                                setIsUppercase(next);
                                if (next) {
                                  const current = form.getFieldValue("fullName");
                                  if (typeof current === "string") {
                                    form.setFieldValue(
                                      "fullName",
                                      current.toUpperCase(),
                                    );
                                  }
                                }
                                fullNameInputRef.current?.focus();
                              }}
                              className={`text-xs font-normal px-1 rounded cursor-pointer transition-colors ${
                                isUppercase
                                  ? "text-blue-600"
                                  : "text-slate-600"
                              }`}
                            >
                              Aa
                            </button>
                          }
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item
                        name="gender"
                        label="Giới tính"
                        rules={[{ required: true, message: "Chọn giới tính" }]}
                      >
                        <Select
                          allowClear
                          placeholder="Giới tính"
                          options={[
                            { label: "Nam", value: "Nam" },
                            { label: "Nữ", value: "Nữ" },
                            { label: "Khác", value: "Khác" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item
                        name="dob"
                        label="Ngày sinh"
                        rules={[{ required: true, message: "Chọn ngày sinh" }]}
                      >
                        <DatePicker
                          className="w-full"
                          format="DD/MM/YYYY"
                          placeholder="Ngày sinh"
                          onChange={(date) => {
                            if (date) {
                              const age = dayjs().year() - date.year();
                              form.setFieldValue("age", Math.max(0, age));
                            } else {
                              form.setFieldValue("age", undefined);
                            }
                          }}
                        />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item
                        name="age"
                        label="Tuổi"
                        rules={[{ required: true, message: "Nhập tuổi" }]}
                      >
                        <InputNumber
                          className="w-full!"
                          min={0}
                          max={150}
                          precision={0}
                          controls
                          placeholder="Tuổi"
                          onChange={(val) => {
                            if (typeof val === "number" && val >= 0) {
                              const targetYear = dayjs().year() - val;
                              const currentDob = form.getFieldValue("dob");
                              const nextDob = currentDob
                                ? currentDob.year(targetYear)
                                : dayjs().year(targetYear).month(0).date(1);
                              form.setFieldValue("dob", nextDob);
                            } else {
                              form.setFieldValue("dob", undefined);
                            }
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item
                        name="phone"
                        label="Điện thoại"
                        rules={[{ required: true, message: "Nhập số điện thoại" }]}
                      >
                        <Input
                          prefix={
                            <div className="flex items-center gap-1 pr-1">
                              <img
                                src="https://flagcdn.com/w20/vn.png"
                                alt="VN Flag"
                                style={{ width: 20, borderRadius: 2 }}
                              />
                              <span>+84</span>
                            </div>
                          }
                          placeholder="09xx xxx xxx"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item name="maritalStatus" label="Hôn nhân">
                        <Select
                          allowClear
                          placeholder="Tình trạng hôn nhân"
                          options={[
                            { label: "Độc thân", value: "single" },
                            { label: "Đã kết hôn", value: "married" },
                          ]}
                        />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item name="cccd" label="CCCD">
                        <Input placeholder="Số căn cước" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item
                        name="nationality"
                        label="Quốc tịch"
                        initialValue="Việt Nam"
                      >
                        <Select
                          allowClear
                          placeholder="Chọn quốc tịch"
                          options={[
                            { label: "Việt Nam", value: "Việt Nam" },
                            { label: "Hoa Kỳ", value: "Hoa Kỳ" },
                            { label: "Nhật Bản", value: "Nhật Bản" },
                            { label: "Hàn Quốc", value: "Hàn Quốc" },
                            { label: "Khác", value: "Khác" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item name="address" label="Địa chỉ nhà">
                        <Input placeholder="Tòa nhà, ngõ, tên đường..." />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={24} lg={16} xl={18}>
                      <Form.Item name="ward" label="Phường, xã">
                        <Input placeholder="Ví dụ: gõ 'Phường 1' để chọn" />
                      </Form.Item>
                    </Col>
                  </Row>
                ),
              },
              {
                key: "vitals",
                label: (
                  <span className="font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center">
                      <img
                        src="https://aworkgroup.com/wp-content/uploads/2026/04/pulse-2.webp"
                        alt="Chỉ số sinh hiệu"
                        className="w-4 h-4 object-contain mix-blend-multiply"
                      />
                    </span>
                    CHỈ SỐ SINH HIỆU VÀ HÌNH ẢNH
                  </span>
                ),
                children: (
                  <Row gutter={[16, 16]} align="top">
                    <Col xs={24} sm={12} xl={6}>
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div className="text-xs font-normal text-black mb-2">
                          CHIỀU CAO
                        </div>
                        <Form.Item name="height" noStyle>
                          <InputNumber
                            className="w-full!"
                            min={0}
                            max={300}
                            controls
                            placeholder="---"
                            suffix="cm"
                          />
                        </Form.Item>
                        <div className="text-xs text-slate-400 mt-2">
                          Bình thường: 150-185cm
                        </div>
                      </div>
                    </Col>

                    <Col xs={24} sm={12} xl={6}>
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div className="text-xs font-normal text-black mb-2">
                          CÂN NẶNG
                        </div>
                        <Form.Item name="weight" noStyle>
                          <InputNumber
                            className="w-full!"
                            min={0}
                            max={500}
                            controls
                            placeholder="---"
                            suffix="kg"
                          />
                        </Form.Item>
                        <Tooltip
                          color="#fff"
                          styles={{ root: { maxWidth: 320 } }}
                          title={
                            <div className="text-xs text-slate-700 p-1">
                              <table className="w-full border-collapse">
                                <thead>
                                  <tr className="border-b border-slate-200 text-slate-500">
                                    <th className="text-left py-1 pr-3 font-semibold">
                                      Chỉ số BMI
                                    </th>
                                    <th className="text-left py-1 font-semibold">
                                      Phân loại
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr className="border-b border-slate-100">
                                    <td className="py-1 pr-3">&lt; 18.5</td>
                                    <td className="py-1 font-normal text-blue-600">
                                      Thiếu cân (Gầy)
                                    </td>
                                  </tr>
                                  <tr className="border-b border-slate-100">
                                    <td className="py-1 pr-3">18.5 - 22.9</td>
                                    <td className="py-1 font-normal text-green-600">
                                      Bình thường (Cân đối)
                                    </td>
                                  </tr>
                                  <tr className="border-b border-slate-100">
                                    <td className="py-1 pr-3">23.0 - 24.9</td>
                                    <td className="py-1 font-normal text-amber-500">
                                      Thừa cân (Tiền béo phì)
                                    </td>
                                  </tr>
                                  <tr className="border-b border-slate-100">
                                    <td className="py-1 pr-3">25.0 - 29.9</td>
                                    <td className="py-1 font-normal text-orange-500">
                                      Béo phì độ I
                                    </td>
                                  </tr>
                                  <tr>
                                    <td className="py-1 pr-3">&ge; 30.0</td>
                                    <td className="py-1 font-normal text-red-600">
                                      Béo phì độ II
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          }
                        >
                          <div className="text-xs text-slate-400 mt-2 inline-flex items-center gap-1 cursor-pointer">
                            <QuestionCircleOutlined />
                            <span>
                              BMI:{" "}
                              <span
                                className={
                                  bmiInfo
                                    ? `font-normal ${bmiInfo.colorClass}`
                                    : ""
                                }
                              >
                                {bmiValue}
                              </span>
                              {bmiInfo && (
                                <span
                                  className={`ml-1 font-normal ${bmiInfo.colorClass}`}
                                >
                                  ({bmiInfo.label})
                                </span>
                              )}
                            </span>
                          </div>
                        </Tooltip>
                      </div>
                    </Col>

                    <Col xs={24} lg={12} xl={6}>
                      <Form.Item label="Bệnh lý">
                        <Space.Compact className="w-full">
                          <Form.Item name="pathology" noStyle>
                            <Select
                              allowClear
                              placeholder="Chọn bệnh lý"
                              suffixIcon={
                                <Tooltip title="Cập nhật">
                                  <ReloadOutlined
                                    className="text-slate-400 hover:text-blue-500 cursor-pointer"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                    }}
                                  />
                                </Tooltip>
                              }
                              options={pathologyOptions}
                            />
                          </Form.Item>
                          <Tooltip title="Thêm bệnh lý">
                            <Button
                              type="primary"
                              icon={<PlusCircleOutlined />}
                              onClick={() => setPathologyModalOpen(true)}
                            />
                          </Tooltip>
                        </Space.Compact>
                      </Form.Item>

                      <Form.Item name="medicalHistory" label="Bệnh sử">
                        <Input.TextArea
                          autoSize={{ minRows: 3, maxRows: 5 }}
                          placeholder="Bệnh sử"
                        />
                      </Form.Item>
                    </Col>

                    <Col xs={24} lg={12} xl={6}>
                      <div className="flex flex-wrap gap-3">
                        {[
                          { name: "bhytFront", title: "Thẻ BHYT MT" },
                          { name: "bhytBack", title: "Thẻ BHYT MS" },
                          { name: "avatar", title: "Ảnh cá nhân" },
                        ].map((item) => (
                          <div key={item.name} className="flex flex-col items-center">
                            <span className="text-xs font-medium text-slate-600 mb-1">
                              {item.title}
                            </span>
                            <Upload
                              listType="picture-card"
                              accept="image/png,image/jpeg,image/webp"
                              maxCount={1}
                              fileList={uploadFiles[item.name] || []}
                              beforeUpload={() => false}
                              onChange={({ fileList }) =>
                                setUploadFiles((prev) => ({
                                  ...prev,
                                  [item.name]: fileList,
                                }))
                              }
                              onPreview={(file) => {
                                const src =
                                  file.url ||
                                  file.thumbUrl ||
                                  (file.originFileObj
                                    ? URL.createObjectURL(file.originFileObj)
                                    : "");
                                setPreviewImage(src);
                                setPreviewOpen(true);
                              }}
                            >
                              {(uploadFiles[item.name]?.length ?? 0) < 1 && (
                                <PlusOutlined />
                              )}
                            </Upload>
                          </div>
                        ))}
                      </div>
                    </Col>
                  </Row>
                ),
              },
              {
                key: "details",
                label: (
                  <span className="font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-blue-50 text-blue-500 flex items-center justify-center">
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                        <path d="M12 11h4" />
                        <path d="M12 16h4" />
                        <path d="M8 11h.01" />
                        <path d="M8 16h.01" />
                      </svg>
                    </span>
                    THÔNG TIN CHI TIẾT
                  </span>
                ),
                children: (
                  <Row gutter={[16, 4]}>
                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="identityCode" label="Mã nhận diện">
                        <Input placeholder="Mã nhận diện" />
                      </Form.Item>
                      <Form.Item name="childrenCount" label="Số con">
                        <InputNumber
                          className="w-full!"
                          min={0}
                          precision={0}
                          controls
                          placeholder="Số con"
                        />
                      </Form.Item>
                      <Form.Item name="taxCode" label="Mã số thuế">
                        <InputNumber
                          className="w-full!"
                          min={0}
                          precision={0}
                          controls
                          placeholder="Mã số thuế"
                        />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="ethnicity" label="Dân tộc">
                        <Select
                          allowClear
                          placeholder="Dân tộc"
                          suffixIcon={
                            <Tooltip title="Cập nhật">
                              <ReloadOutlined
                                className="text-slate-400 hover:text-blue-500 cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                }}
                              />
                            </Tooltip>
                          }
                          options={[
                            { label: "Kinh", value: "Kinh" },
                            { label: "Tày", value: "Tày" },
                            { label: "Thái", value: "Thái" },
                            { label: "Hoa", value: "Hoa" },
                            { label: "Khác", value: "Khác" },
                          ]}
                        />
                      </Form.Item>
                      <Form.Item name="occupation" label="Nghề nghiệp">
                        <Select
                          allowClear
                          placeholder="Chọn nghề nghiệp"
                          options={[
                            { label: "Nhân viên văn phòng", value: "office" },
                            { label: "Kinh doanh", value: "business" },
                            { label: "Sinh viên", value: "student" },
                            { label: "Khác", value: "other" },
                          ]}
                        />
                      </Form.Item>
                      <Form.Item name="workplace" label="Nơi làm việc">
                        <Input placeholder="Nơi làm việc" />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="issueDate" label="Ngày cấp">
                        <DatePicker
                          className="w-full"
                          format="DD/MM/YYYY"
                          placeholder="Chọn ngày cấp"
                        />
                      </Form.Item>
                      <Form.Item name="education" label="Trình độ">
                        <Select
                          allowClear
                          placeholder="Chọn trình độ"
                          options={[
                            { label: "THPT", value: "highschool" },
                            { label: "Cao đẳng", value: "college" },
                            { label: "Đại học", value: "university" },
                            { label: "Sau đại học", value: "postgraduate" },
                          ]}
                        />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="issuePlace" label="Nơi cấp">
                        <Input placeholder="Nơi cấp" />
                      </Form.Item>
                      <Form.Item
                        name="email"
                        label="Email"
                        rules={[
                          { type: "email", message: "Email không hợp lệ" },
                        ]}
                      >
                        <Input placeholder="example@mail.com" />
                      </Form.Item>
                    </Col>
                  </Row>
                ),
              },
              {
                key: "guardian",
                label: (
                  <span className="font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-orange-50 text-orange-500 flex items-center justify-center">
                      <UserOutlined />
                    </span>
                    NGƯỜI GIÁM HỘ / NGƯỜI THÂN
                  </span>
                ),
                children: (
                  <Row gutter={[16, 4]}>
                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="guardianName" label="Họ tên">
                        <Input placeholder="Họ tên người giám hộ" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="guardianCccd" label="CCCD">
                        <InputNumber
                          className="!w-full"
                          min={0}
                          precision={0}
                          controls={false}
                          placeholder="Số căn cước người giám hộ"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="guardianPhone" label="Điện thoại">
                        <Input
                          prefix={
                            <div className="flex items-center gap-1 pr-1">
                              <img
                                src="https://flagcdn.com/w20/vn.png"
                                alt="VN Flag"
                                style={{ width: 20, borderRadius: 2 }}
                              />
                              <span>+84</span>
                            </div>
                          }
                          placeholder="Điện thoại người giám hộ"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="guardianAddress" label="Địa chỉ">
                        <Input placeholder="Địa chỉ người giám hộ" />
                      </Form.Item>
                    </Col>
                  </Row>
                ),
              },
            ]}
          />
        </Form>
      </Drawer>

      <Modal
        title={
          <div className="flex items-center gap-2.5 pb-1 border-b border-slate-200">
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileTextOutlined className="text-base" />
            </span>
            <span className="text-[18px] font-semibold text-slate-800">
              Thêm bệnh lý
            </span>
          </div>
        }
        open={pathologyModalOpen}
        onCancel={() => {
          pathologyForm.resetFields();
          setPathologyModalOpen(false);
        }}
        footer={null}
        width={500}
      >
        <Form
          form={pathologyForm}
          layout="vertical"
          className="mt-3"
          requiredMark={(label, { required }) => (
            <>
              {label}
              {required && <span className="text-red-500 ml-1 ">*</span>}
            </>
          )}
        >
          <Form.Item
            name="pathologyName"
            label={<span className="text-[14px] font-medium ">Tên bệnh lý</span>}
            rules={[{ required: true, message: "Vui lòng nhập tên bệnh lý!" }]}
          >
            <Input placeholder="Nhập tên bệnh lý (Ví dụ: Cao huyết áp, Tiểu đường...)"/>
          </Form.Item>
          <div className="flex justify-end gap-2 pt-3 mt-4 border-t border-slate-200">
            <Button
              icon={<ReloadOutlined />}
              onClick={() => pathologyForm.resetFields()}
            >
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              onClick={() => {
                pathologyForm.validateFields().then((values) => {
                  const name = values.pathologyName.trim();
                  const newOption = { label: name, value: name };
                  setPathologyOptions((prev) => [...prev, newOption]);
                  form.setFieldValue("pathology", name);
                  pathologyForm.resetFields();
                  setPathologyModalOpen(false);
                  message.success("Đã thêm bệnh lý mới");
                });
              }}
            >
              Lưu
            </Button>
            <Button
              icon={<LogoutOutlined />}
              onClick={() => {
                pathologyForm.resetFields();
                setPathologyModalOpen(false);
              }}
            >
              Thoát
            </Button>
          </div>
        </Form>
      </Modal>

      {previewImage && (
        <Image
          wrapperStyle={{ display: "none" }}
          preview={{
            visible: previewOpen,
            onVisibleChange: (visible) => setPreviewOpen(visible),
            afterOpenChange: (visible) => !visible && setPreviewImage(""),
          }}
          src={previewImage}
        />
      )}
    </div>
  );
}
