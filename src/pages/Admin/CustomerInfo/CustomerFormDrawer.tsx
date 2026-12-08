import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import {
  CloseOutlined,
  PlusCircleOutlined,
  PlusOutlined,
  QuestionCircleOutlined,
  ReloadOutlined,
  SaveOutlined,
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
  Row,
  Select,
  Space,
  Tooltip,
  Upload,
  type UploadFile,
} from "antd";
import {
  type CustomerRecord,
  useCustomerStore,
} from "@/features/customers/store/customerStore";
import { AddPathologyModal } from "./AddPathologyModal";

interface CustomerFormDrawerProps {
  open: boolean;
  editingCustomer: CustomerRecord | null;
  onClose: () => void;
  onSaved: (record: CustomerRecord, isEdit: boolean) => void;
}

export function CustomerFormDrawer({
  open,
  editingCustomer,
  onClose,
  onSaved,
}: CustomerFormDrawerProps) {
  const customers = useCustomerStore((state) => state.customers);
  const [form] = Form.useForm();
  const fullNameInputRef = useRef<InputRef>(null);

  const [activeCollapseKeys, setActiveCollapseKeys] = useState<string[]>([
    "info",
  ]);
  const [isUppercase, setIsUppercase] = useState(false);
  const [pathologyModalOpen, setPathologyModalOpen] = useState(false);
  const [pathologyOptions, setPathologyOptions] = useState([
    { label: "Tiểu đường", value: "diabetes" },
    { label: "Cao huyết áp", value: "hypertension" },
    { label: "Viêm họng", value: "pharyngitis" },
  ]);
  const [uploadFiles, setUploadFiles] = useState<Record<string, UploadFile[]>>({
    bhytFront: [],
    bhytBack: [],
    avatar: [],
  });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");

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
    if (bmi < 18.5) return { label: "Thiếu cân (Gầy)", colorClass: "text-blue-600" };
    if (bmi <= 22.9) return { label: "Bình thường (Cân đối)", colorClass: "text-green-600" };
    if (bmi <= 24.9) return { label: "Thừa cân (Tiền béo phì)", colorClass: "text-amber-500" };
    if (bmi <= 29.9) return { label: "Béo phì độ I", colorClass: "text-orange-500" };
    return { label: "Béo phì độ II", colorClass: "text-red-600" };
  };
  const bmiInfo = bmiNum !== null ? getBmiInfo(bmiNum) : null;

  const syncFormOnOpen = () => {
    if (editingCustomer) {
      const extra = editingCustomer.extraFields || {};
      form.setFieldsValue({
        ...extra,
        fullName: editingCustomer.fullName,
        gender: editingCustomer.gender,
        dob: editingCustomer.dob
          ? dayjs(editingCustomer.dob, "DD/MM/YYYY")
          : undefined,
        phone: editingCustomer.phone.replace(/^\+84\s*/, ""),
        age: editingCustomer.age,
        address:
          typeof extra.rawAddress === "string"
            ? extra.rawAddress
            : editingCustomer.address,
        email: editingCustomer.email,
        issueDate:
          typeof extra.issueDate === "string"
            ? dayjs(extra.issueDate, "DD/MM/YYYY")
            : undefined,
      });
      setUploadFiles({
        bhytFront: editingCustomer.bhytFrontUrl
          ? [{ uid: "-1", name: "bhyt-mt.png", status: "done", url: editingCustomer.bhytFrontUrl }]
          : [],
        bhytBack: editingCustomer.bhytBackUrl
          ? [{ uid: "-2", name: "bhyt-ms.png", status: "done", url: editingCustomer.bhytBackUrl }]
          : [],
        avatar: editingCustomer.avatarUrl
          ? [{ uid: "-3", name: "avatar.png", status: "done", url: editingCustomer.avatarUrl }]
          : [],
      });
    } else {
      form.resetFields();
      setUploadFiles({ bhytFront: [], bhytBack: [], avatar: [] });
    }
  };

  const fileToDataUrl = (file?: UploadFile): Promise<string | undefined> =>
    new Promise((resolve) => {
      if (!file) return resolve(undefined);
      if (file.url) return resolve(file.url);
      if (!file.originFileObj) return resolve(file.thumbUrl);
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(file.originFileObj);
    });

  const handleClose = () => {
    form.resetFields();
    setUploadFiles({ bhytFront: [], bhytBack: [], avatar: [] });
    setActiveCollapseKeys(["info"]);
    onClose();
  };

  const handleSave = () => {
    form.validateFields().then(async (values) => {
      const [avatarUrl, bhytFrontUrl, bhytBackUrl] = await Promise.all([
        fileToDataUrl(uploadFiles.avatar?.[0]),
        fileToDataUrl(uploadFiles.bhytFront?.[0]),
        fileToDataUrl(uploadFiles.bhytBack?.[0]),
      ]);

      const prefix = `PT${dayjs().format("YYMMDD")}`;
      const sameDaySeqs = customers
        .filter((c) => c.patientCode?.startsWith(prefix))
        .map((c) => Number(c.patientCode!.slice(prefix.length)) || 0);
      const nextSeq =
        (sameDaySeqs.length > 0 ? Math.max(...sameDaySeqs) : 0) + 1;
      const generatedCode = `${prefix}${String(nextSeq).padStart(5, "0")}`;

      const {
        fullName,
        gender,
        dob,
        phone,
        age,
        address,
        ward,
        email,
        issueDate,
        ...restValues
      } = values;

      const recordData: CustomerRecord = {
        key: editingCustomer ? editingCustomer.key : String(Date.now()),
        patientCode: editingCustomer
          ? editingCustomer.patientCode
          : generatedCode,
        fullName: fullName || "",
        gender: gender || "",
        dob: dob ? dob.format("DD/MM/YYYY") : "",
        phone: phone ? String(phone).trim() : "",
        age: age ?? 0,
        address: [address, ward].filter(Boolean).join(", "),
        email: email || "",
        registeredAt: editingCustomer
          ? editingCustomer.registeredAt
          : dayjs().format("DD/MM/YYYY"),
        avatarUrl,
        bhytFrontUrl,
        bhytBackUrl,
        extraFields: {
          ...restValues,
          ward,
          rawAddress: address,
          issueDate: issueDate ? issueDate.format("DD/MM/YYYY") : undefined,
        },
      };

      onSaved(recordData, Boolean(editingCustomer));
      handleClose();
    });
  };

  useEffect(() => {
    if (!open) return;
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
  }, [open, editingCustomer]);

  return (
    <>
      <Drawer
        title={editingCustomer ? "Chỉnh sửa khách hàng" : "Thêm mới khách hàng"}
        placement="right"
        width="100%"
        open={open}
        onClose={handleClose}
        afterOpenChange={(isOpen) => {
          if (isOpen) syncFormOnOpen();
        }}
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
              onClick={handleClose}
            >
              ESC - Thoát
            </Button>
          </div>
        }
      >
        <Form form={form} layout="horizontal" className="customer-form">
          <Collapse
            activeKey={activeCollapseKeys}
            onChange={(keys) => setActiveCollapseKeys(keys as string[])}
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
                  <Checkbox defaultChecked onClick={(e) => e.stopPropagation()}>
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
                              form.setFieldValue("fullName", e.target.value.toUpperCase());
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
                                    form.setFieldValue("fullName", current.toUpperCase());
                                  }
                                }
                                fullNameInputRef.current?.focus();
                              }}
                              className={`text-xs font-semibold px-1 rounded cursor-pointer transition-colors ${
                                isUppercase
                                  ? "text-blue-600 bg-blue-50"
                                  : "text-slate-400 hover:text-slate-600"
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
                              form.setFieldValue("age", Math.max(0, dayjs().year() - date.year()));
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
                              form.setFieldValue(
                                "dob",
                                currentDob
                                  ? currentDob.year(targetYear)
                                  : dayjs().year(targetYear).month(0).date(1),
                              );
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
                      <Form.Item name="nationality" label="Quốc tịch" initialValue="Việt Nam">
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
                      <div className="border border-slate-200 rounded-lg p-3 bg-white">
                        <div className="text-xs font-semibold text-slate-500 mb-2">CHIỀU CAO</div>
                        <Form.Item name="height" noStyle>
                          <InputNumber className="!w-full" min={0} max={300} controls placeholder="---" suffix="cm" />
                        </Form.Item>
                        <div className="text-xs text-slate-400 mt-2">Bình thường: 150-185cm</div>
                      </div>
                    </Col>
                    <Col xs={24} sm={12} xl={6}>
                      <div className="border border-slate-200 rounded-lg p-3 bg-white">
                        <div className="text-xs font-semibold text-slate-500 mb-2">CÂN NẶNG</div>
                        <Form.Item name="weight" noStyle>
                          <InputNumber className="!w-full" min={0} max={500} controls placeholder="---" suffix="kg" />
                        </Form.Item>
                        <Tooltip
                          color="#fff"
                          styles={{ root: { maxWidth: 320 } }}
                          title={
                            <div className="text-xs text-slate-700 p-1">
                              <table className="w-full border-collapse">
                                <thead>
                                  <tr className="border-b border-slate-200 text-slate-500">
                                    <th className="text-left py-1 pr-3 font-semibold">Chỉ số BMI</th>
                                    <th className="text-left py-1 font-semibold">Phân loại</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr className="border-b border-slate-100">
                                    <td className="py-1 pr-3">&lt; 18.5</td>
                                    <td className="py-1 font-semibold text-blue-600">Thiếu cân (Gầy)</td>
                                  </tr>
                                  <tr className="border-b border-slate-100">
                                    <td className="py-1 pr-3">18.5 - 22.9</td>
                                    <td className="py-1 font-semibold text-green-600">Bình thường (Cân đối)</td>
                                  </tr>
                                  <tr className="border-b border-slate-100">
                                    <td className="py-1 pr-3">23.0 - 24.9</td>
                                    <td className="py-1 font-semibold text-amber-500">Thừa cân (Tiền béo phì)</td>
                                  </tr>
                                  <tr className="border-b border-slate-100">
                                    <td className="py-1 pr-3">25.0 - 29.9</td>
                                    <td className="py-1 font-semibold text-orange-500">Béo phì độ I</td>
                                  </tr>
                                  <tr>
                                    <td className="py-1 pr-3">&ge; 30.0</td>
                                    <td className="py-1 font-semibold text-red-600">Béo phì độ II</td>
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
                              <span className={bmiInfo ? `font-semibold ${bmiInfo.colorClass}` : ""}>
                                {bmiValue}
                              </span>
                              {bmiInfo && (
                                <span className={`ml-1 font-normal ${bmiInfo.colorClass}`}>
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
                                <Tooltip title="Làm mới danh sách bệnh lý">
                                  <ReloadOutlined
                                    className="text-slate-400 hover:text-blue-500 cursor-pointer"
                                    onClick={(e) => e.stopPropagation()}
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
                        <Input.TextArea autoSize={{ minRows: 3, maxRows: 5 }} placeholder="Bệnh sử" />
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
                            <span className="text-xs font-medium text-slate-600 mb-1">{item.title}</span>
                            <Upload
                              listType="picture-card"
                              accept="image/png,image/jpeg,image/webp"
                              maxCount={1}
                              fileList={uploadFiles[item.name] || []}
                              beforeUpload={() => false}
                              onChange={({ fileList }) =>
                                setUploadFiles((prev) => ({ ...prev, [item.name]: fileList }))
                              }
                              onPreview={(file) => {
                                const src =
                                  file.url ||
                                  file.thumbUrl ||
                                  (file.originFileObj ? URL.createObjectURL(file.originFileObj) : "");
                                setPreviewImage(src);
                                setPreviewOpen(true);
                              }}
                            >
                              {(uploadFiles[item.name]?.length ?? 0) < 1 && <PlusOutlined />}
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
                        <InputNumber className="!w-full" min={0} precision={0} controls placeholder="Số con" />
                      </Form.Item>
                      <Form.Item name="taxCode" label="Mã số thuế">
                        <InputNumber className="!w-full" min={0} precision={0} controls placeholder="Mã số thuế" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="ethnicity" label="Dân tộc">
                        <Select
                          allowClear
                          placeholder="Dân tộc"
                          suffixIcon={
                            <Tooltip title="Làm mới danh sách dân tộc">
                              <ReloadOutlined
                                className="text-slate-400 hover:text-blue-500 cursor-pointer"
                                onClick={(e) => e.stopPropagation()}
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
                        <DatePicker className="w-full" format="DD/MM/YYYY" placeholder="Chọn ngày cấp" />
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
                      <Form.Item name="email" label="Email" rules={[{ type: "email", message: "Email không hợp lệ" }]}>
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
                        <InputNumber className="!w-full" min={0} precision={0} controls={false} placeholder="Số căn cước người giám hộ" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} xl={6}>
                      <Form.Item name="guardianPhone" label="Điện thoại">
                        <Input
                          prefix={
                            <div className="flex items-center gap-1 pr-1">
                              <img src="https://flagcdn.com/w20/vn.png" alt="VN Flag" style={{ width: 20, borderRadius: 2 }} />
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

      <AddPathologyModal
        open={pathologyModalOpen}
        onClose={() => setPathologyModalOpen(false)}
        onSuccess={(name) => {
          setPathologyOptions((prev) => [...prev, { label: name, value: name }]);
          form.setFieldValue("pathology", name);
        }}
      />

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
    </>
  );
}
