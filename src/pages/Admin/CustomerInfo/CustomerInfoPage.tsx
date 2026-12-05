import { useRef, useState } from "react";
import dayjs from "dayjs";
import {
  CloseOutlined,
  PlusOutlined,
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
  Input,
  type InputRef,
  Row,
  Select,
  Table,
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

export function CustomerInfoPage() {
  const [searchText, setSearchText] = useState("");
  const [data] = useState<CustomerRecord[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isUppercase, setIsUppercase] = useState(false);
  const fullNameInputRef = useRef<InputRef>(null);
  const [form] = Form.useForm();

  const handleCloseDrawer = () => {
    form.resetFields();
    setDrawerOpen(false);
  };

  const columns: ColumnsType<CustomerRecord> = [
    {
      title: "Tên Khách hàng",
      dataIndex: "fullName",
      key: "fullName",
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
      key: "gender",
      filters: [
        { text: "Nam", value: "Nam" },
        { text: "Nữ", value: "Nữ" },
      ],
    },
    {
      title: "Ngày sinh",
      dataIndex: "dob",
      key: "dob",
      filters: [],
    },
    {
      title: "Điện thoại",
      dataIndex: "phone",
      key: "phone",
      filters: [],
    },
    {
      title: "Tuổi",
      dataIndex: "age",
      key: "age",
      filters: [],
    },
    {
      title: "Địa chỉ",
      dataIndex: "address",
      key: "address",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      filters: [],
    },
    {
      title: "Đăng ký",
      dataIndex: "registeredAt",
      key: "registeredAt",
    },
    {
      title: (
        <span className="flex items-center justify-center gap-1">
          Thao tác <SettingOutlined />
        </span>
      ),
      key: "actions",
      align: "center",
      width: 110,
    },
  ];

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
          pagination={{ pageSize: 10 }}
          scroll={{ x: "max-content" }}
        />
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
              onClick={() => {
                form.validateFields().then(() => {
                  message.success("Lưu khách hàng thành công!");
                  handleCloseDrawer();
                });
              }}
            >
              F9 - Lưu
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
                    <UserOutlined className="text-blue-500" />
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
                        />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12} lg={8} xl={6}>
                      <Form.Item
                        name="age"
                        label="Tuổi"
                        rules={[{ required: true, message: "Nhập tuổi" }]}
                      >
                        <Input placeholder="Tuổi" />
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
                        <Input placeholder="Ví dụ gõ 'Phường 1' để ch..." />
                      </Form.Item>
                    </Col>
                  </Row>
                ),
              },
              {
                key: "vitals",
                label: (
                  <span className="font-semibold text-slate-700">
                    CHỈ SỐ SINH HIỆU VÀ HÌNH ẢNH
                  </span>
                ),
                children: (
                  <div className="text-slate-400 text-sm">
                    Chưa có dữ liệu chỉ số sinh hiệu
                  </div>
                ),
              },
              {
                key: "details",
                label: (
                  <span className="font-semibold text-slate-700">
                    THÔNG TIN CHI TIẾT
                  </span>
                ),
                children: (
                  <div className="text-slate-400 text-sm">
                    Thông tin chi tiết bổ sung
                  </div>
                ),
              },
              {
                key: "guardian",
                label: (
                  <span className="font-semibold text-slate-700">
                    NGƯỜI GIÁM HỘ / NGƯỜI THÂN
                  </span>
                ),
                children: (
                  <div className="text-slate-400 text-sm">
                    Thông tin người giám hộ / người thân
                  </div>
                ),
              },
            ]}
          />
        </Form>
      </Drawer>
    </div>
  );
}
