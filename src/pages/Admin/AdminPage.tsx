import { useEffect, useRef, useState } from "react";
import {
  CloseOutlined,
  HomeOutlined,
  LogoutOutlined,
  MedicineBoxOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ReloadOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Breadcrumb,
  Button,
  Card,
  Col,
  Dropdown,
  Empty,
  Input,
  Layout,
  Menu,
  Modal,
  Row,
  Select,
  Tooltip,
  message,
} from "antd";
import { useAuthStore } from "@/features/auth/store/authStore";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import { CustomerInfoPage } from "./CustomerInfo/CustomerInfoPage";
import { CustomerRecordsPage } from "./CustomerRecords/CustomerRecordsPage";
import { MedicationManagementPage } from "./MedicationManagement/MedicationManagementPage";
import "./AdminPage.scss";

const { Sider, Header, Content } = Layout;

const statCards = dashboardService.getDashboardStats();
const monthlyFinance = dashboardService.getMonthlyFinance();
const MAX_FINANCE = dashboardService.getMaxFinance();

const SCREEN_META: Record<string, { title: string; breadcrumb?: string }> = {
  home: { title: "Trang chủ" },
  "customer-info": {
    title: "Thông tin khách hàng",
    breadcrumb: "Quản trị khách hàng > Thông tin khách hàng",
  },
  "customer-records": {
    title: "Hồ sơ khách hàng",
    breadcrumb: "Quản trị khách hàng > Hồ sơ khách hàng",
  },
  "medication-templates": {
    title: "Xuất mẫu",
    breadcrumb: "Quản trị thuốc > Xuất mẫu",
  },
};

export function AdminPage() {
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(true);
  const [selectedKey, setSelectedKey] = useState("home");
  const [openScreens, setOpenScreens] = useState<string[]>([]);
  const [splitScreenKey, setSplitScreenKey] = useState<string | null>(null);
  const [splitRatio, setSplitRatio] = useState(50);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const modalSelectRef = useRef<React.ComponentRef<typeof Select>>(null);

  const navigateToScreen = (key: string) => {
    setSelectedKey(key);
    setOpenScreens((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

  return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

    const renderScreenContent = (key: string) => {
    if (key === "customer-info") {
      return <CustomerInfoPage />;
    }
    if (key === "customer-records") {
      return <CustomerRecordsPage />;
    }
    if (key === "medication-templates") {
      return <MedicationManagementPage />;
    }
    return (
      <>
        <Row gutter={[16, 16]}>
          {statCards.map((card) => (
            <Col key={card.title} xs={24} sm={12} lg={6}>
              <Card className="stat-card" bordered={false}>
                <div className="stat-card__header">
                  <span className="stat-card__dot" style={{ backgroundColor: card.dotColor }} />
                  <span>{card.title}</span>
                </div>
                {card.rows.map((row) => (
                  <div key={row.label} className="stat-card__row">
                    <span>{row.label}</span>
                    <span className="stat-card__value">{row.value}</span>
                  </div>
                ))}
              </Card>
            </Col>
          ))}
        </Row>
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} lg={12}>
            <Card className="chart-card" bordered={false}>
              <div className="chart-card__header">
                <span className="chart-card__title">Tỉ lệ doanh số theo nhóm dịch vụ</span>
              </div>
              <div className="chart-card__empty">Không có dữ liệu hiển thị</div>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card className="chart-card" bordered={false}>
              <div className="chart-card__header">
                <span className="chart-card__title">Thống kê tài chính năm 2026</span>
                <span className="chart-card__unit">Đơn vị: VNĐ</span>
              </div>
              <div className="bar-chart">
                {monthlyFinance.map((item) => {
                  const heightPercent = Math.round((item.value / MAX_FINANCE) * 100);
                  return (
                    <div key={item.month} className="bar-chart__col">
                      <Tooltip title={`${item.month}: ${item.value.toLocaleString("vi-VN")} VNĐ`}>
                        <div className="bar-chart__bar" style={{ height: item.value > 0 ? `${heightPercent}%` : "2px", backgroundColor: item.color }} />
                      </Tooltip>
                      <span className="bar-chart__label">{item.month}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </Col>
        </Row>
      </>
    );
  };

  const renderPaneHeader = (key: string) => (
    <Header className="admin-layout__header">
      <div className="admin-layout__header-left min-w-0">
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => setCollapsed(!collapsed)}
          style={{ fontSize: 16 }}
        />

        {key === "customer-info" ? (
          <Breadcrumb
            className="inline-flex whitespace-nowrap [&>ol]:flex-nowrap [&>ol]:items-center"
            separator=">"
            items={[
              {
                title: (
                  <span className="hidden xl:inline text-slate-500 font-medium">
                    Quản trị khách hàng
                  </span>
                ),
              },
              {
                title: (
                  <span className="admin-layout__header-title hidden sm:inline">
                    Thông tin khách hàng
                  </span>
                ),
              },
            ]}
          />
        ) : key === "customer-records" ? (
          <Breadcrumb
            className="inline-flex whitespace-nowrap [&>ol]:flex-nowrap [&>ol]:items-center"
            separator=">"
            items={[
              {
                title: (
                  <span className="hidden xl:inline text-slate-500 font-medium">
                    Quản trị khách hàng
                  </span>
                ),
              },
              {
                title: (
                  <span className="admin-layout__header-title hidden sm:inline">
                    Hồ sơ khách hàng
                  </span>
                ),
              },
            ]}
          />
        ) : key === "medication-templates" ? (
          <Breadcrumb
            className="inline-flex whitespace-nowrap [&>ol]:flex-nowrap [&>ol]:items-center"
            separator=">"
            items={[
              {
                title: (
                  <span className="hidden xl:inline text-slate-500 font-medium">
                    Quản trị thuốc
                  </span>
                ),
              },
              {
                title: (
                  <span className="admin-layout__header-title hidden sm:inline">
                    Xuất mẫu
                  </span>
                ),
              },
            ]}
          />
        ) : (
          <span className="admin-layout__header-title hidden md:inline whitespace-nowrap">
            Trang chủ
          </span>
        )}

        <Input
          className="admin-layout__search cursor-pointer"
          prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
          suffix={<span className="admin-layout__shortcut">Ctrl F</span>}
          placeholder="Tìm màn hình..."
          variant="filled"
          readOnly
          onClick={(e) => {
            e.currentTarget.blur();
            setSearchModalOpen(true);
          }}
        />

        {key === "medication-templates" && (
          <div className="hidden lg:flex items-center gap-1 ml-2 shrink-0">
            {["Danh mục thuốc", "Hệ thống kho", "Xuất mẫu", "Đường dùng"].map(
              (label) => {
                const isActive = label === "Xuất mẫu";
                return (
                  <div
                    key={label}
                    className={`px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#2f6fdf] text-white font-semibold"
                        : "bg-transparent text-slate-700 hover:bg-slate-100 font-normal"
                    }`}
                  >
                    {label}
                  </div>
                );
              },
            )}
          </div>
        )}
      </div>

      <div className="admin-layout__header-right shrink-0">
        {key !== "customer-records" && key !== "medication-templates" && (
          <Button
            shape="round"
            icon={<ReloadOutlined />}
            style={{ borderColor: "#91caff", color: "#1677ff" }}
            onClick={() => message.info("Đã làm mới dữ liệu")}
          >
            Làm mới
          </Button>
        )}
      </div>
    </Header>
  );

  return (
    <Layout className="admin-layout">
      <Sider
        width={300}
        collapsedWidth={60}
        collapsed={collapsed}
        className="admin-layout__sider"
      >
        <div className="admin-layout__sider-top">
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            onClick={({ key }) => navigateToScreen(key)}
            inlineCollapsed={collapsed}
            items={[
              {
                key: "home",
                icon: <HomeOutlined style={{ color: "#ff7a45" }} />,
                label: "Trang chủ",
              },
              {
                key: "users",
                icon: <UserOutlined style={{ color: "#52c41a" }} />,
                label: "Quản trị khách hàng",
                children: collapsed
                  ? [
                      {
                        type: "group",
                        label: (
                          <span style={{ color: "#1677ff", fontWeight: 600 }}>
                            Quản trị khách hàng
                          </span>
                        ),
                        children: [
                          {
                            type: "divider",
                          },
                          {
                            key: "customer-info",
                            label: "Thông tin khách hàng",
                          },
                          {
                            key: "customer-records",
                            label: "Hồ sơ khách hàng",
                          },
                        ],
                      },
                    ]
                  : [
                      {
                        key: "customer-info",
                        label: "Thông tin khách hàng",
                      },
                      {
                        key: "customer-records",
                        label: "Hồ sơ khách hàng",
                      },
                    ],
              },
              {
                key: "medications-group",
                icon: <MedicineBoxOutlined style={{ color: "#1677ff" }} />,
                label: "Quản trị thuốc",
                children: [
                  {
                    key: "medication-templates",
                    label: "Thuốc",
                  },
                  {
                    key: "med-main-warehouse",
                    label: "Tổng kho thuốc",
                  },
                  {
                    key: "med-station-warehouse",
                    label: "Kho trạm thuốc",
                  },
                  {
                    key: "med-sync-data",
                    label: "Dữ liệu liên thông",
                  },
                ],
              },
            ]}
          />
        </div>
        <div className="admin-layout__sider-bottom px-2 py-2">
          <Dropdown
            trigger={["click"]}
            placement="top"
            styles={{ root: { minWidth: collapsed ? 160 : 280 } }}
            menu={{
              items: [
                {
                  key: "profile",
                  icon: <UserOutlined />,
                  label: "Thông tin",
                  onClick: () =>
                    message.info(
                      `Tài khoản: ${user?.fullName || "Admin"} (${user?.role || "admin"})`,
                    ),
                },
                {
                  key: "reload-page",
                  icon: <ReloadOutlined />,
                  label: "Làm mới",
                  onClick: () => window.location.reload(),
                },
                {
                  type: "divider",
                },
                {
                  key: "logout",
                  icon: <LogoutOutlined />,
                  label: "Đăng xuất",
                  danger: true,
                  onClick: logout,
                },
              ],
            }}
          >
            <div
              style={{ width: collapsed ? "auto" : 280 }}
              className={`mx-auto flex items-start gap-2 py-1 rounded-full hover:bg-slate-50 cursor-pointer ${
                collapsed
                  ? "justify-center px-1 border border-transparent"
                  : "px-3 border border-slate-200"
              }`}
            >
              <Avatar style={{ backgroundColor: "#64748b", flexShrink: 0 }}>
                {user?.fullName?.slice(0, 2).toUpperCase() || "AD"}
              </Avatar>
              {!collapsed && (
                <div className="overflow-hidden">
                  <div className="text-xs font-medium text-slate-700 truncate leading-normal">
                    {user?.fullName || "Admin"}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate min-w-0 leading-tight -mt-0.5">
                    {user?.role || "admin"}
                  </div>
                </div>
              )}
            </div>
          </Dropdown>
        </div>
      </Sider>

      <Layout>
        {splitScreenKey ? (
          <div
            ref={splitContainerRef}
            className="flex flex-col lg:flex-row h-full overflow-hidden"
          >
            <div
              style={{ width: `${splitRatio}%` }}
              className="flex flex-col h-full min-w-0 shrink-0"
            >
              {renderPaneHeader(selectedKey)}
              <Content className="admin-layout__content">
                {renderScreenContent(selectedKey)}
              </Content>
            </div>

            <div
              onMouseDown={(e) => {
                e.preventDefault();
                const onMouseMove = (moveEvent: MouseEvent) => {
                  if (!splitContainerRef.current) return;
                  const rect = splitContainerRef.current.getBoundingClientRect();
                  const nextRatio =
                    ((moveEvent.clientX - rect.left) / rect.width) * 100;
                  setSplitRatio(Math.min(75, Math.max(25, nextRatio)));
                };
                const onMouseUp = () => {
                  window.removeEventListener("mousemove", onMouseMove);
                  window.removeEventListener("mouseup", onMouseUp);
                };
                window.addEventListener("mousemove", onMouseMove);
                window.addEventListener("mouseup", onMouseUp);
              }}
              className="hidden lg:flex w-1.5 bg-gray-200 hover:bg-gray-300 cursor-col-resize shrink-0 items-center justify-center transition-colors"
            >
              <div className="w-0.5 h-8 bg-gray-400 rounded-full" />
            </div>

            <div className="flex flex-col h-full flex-1 min-w-0">
              {renderPaneHeader(splitScreenKey)}
              <Content className="admin-layout__content">
                {renderScreenContent(splitScreenKey)}
              </Content>
            </div>
          </div>
        ) : (
          <>
            {renderPaneHeader(selectedKey)}
            <Content className="admin-layout__content">
              {renderScreenContent(selectedKey)}
            </Content>
          </>
        )}
      </Layout>

      <Modal
        open={searchModalOpen}
        onCancel={() => setSearchModalOpen(false)}
        afterOpenChange={(open) => {
          if (open) {
            modalSelectRef.current?.focus();
          }
        }}
        footer={null}
        closable={false}
        width={700}
        styles={{ body: { padding: 0 } }}
      >
        <div className="flex flex-col">
          <div className="px-4 py-3 border-b border-gray-200">
            <Select
              ref={modalSelectRef}
              showSearch
              value={null}
              className="w-full"
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Tìm kiếm màn hình"
              optionFilterProp="searchText"
              onSelect={(value) => {
                if (value) navigateToScreen(value);
                setSearchModalOpen(false);
              }}
              options={[
                {
                  value: "home",
                  searchText: "Trang chủ",
                  label: <div>Trang chủ</div>,
                },
                {
                  value: "customer-info",
                  searchText: "Thông tin khách hàng Quản trị khách hàng",
                  label: (
                    <div>
                      <div>Thông tin khách hàng</div>
                      <div className="text-xs text-gray-500 truncate">
                        Quản trị khách hàng &gt; Thông tin khách hàng
                      </div>
                    </div>
                  ),
                },
                {
                  value: "customer-records",
                  searchText: "Hồ sơ khách hàng Quản trị khách hàng",
                  label: (
                    <div>
                      <div>Hồ sơ khách hàng</div>
                      <div className="text-xs text-gray-500 truncate">
                        Quản trị khách hàng &gt; Hồ sơ khách hàng
                      </div>
                    </div>
                  ),
                },
              ]}
            />
          </div>
          <div className="px-0 py-0.5 flex items-center justify-between text-xs text-slate-700">
            <span className="font-medium text-green-600">Màn hình đang mở</span>
            <div className="flex items-center gap-1">
              <Tooltip title="Đóng các màn hình bên trái">
                <Button
                  size="middle"
                  icon={
                    <svg
                      viewBox="0 0 24 24"
                      width="24"
                      height="24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M11 17l-5-5 5-5" />
                      <path d="M16 17l-5-5 5-5" />
                      <path d="M18 9l4 6M22 9l-4 6" />
                    </svg>
                  }
                  onClick={() => {
                    const idx = openScreens.indexOf(selectedKey);
                    if (idx > 0) {
                      setOpenScreens(openScreens.slice(idx));
                    }
                  }}
                />
              </Tooltip>
              <Tooltip title="Đóng các màn hình bên phải">
                <Button
                  size="middle"
                  icon={
                    <svg
                      viewBox="0 0 24 24"
                      width="24"
                      height="24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 9l4 6M6 9l-4 6" />
                      <path d="M9 17l5-5-5-5" />
                      <path d="M14 17l5-5-5-5" />
                    </svg>
                  }
                  onClick={() => {
                    const idx = openScreens.indexOf(selectedKey);
                    if (idx !== -1) {
                      setOpenScreens(openScreens.slice(0, idx + 1));
                    }
                  }}
                />
              </Tooltip>
              <Tooltip title="Đóng tất cả màn hình">
                <Button
                  size="middle"
                  icon={<CloseOutlined style={{ fontSize: 16 }} />}
                  style={{ color: "#eb2f96", borderColor: "#eb2f96" }}
                  onClick={() => {
                    setOpenScreens([]);
                    setSplitScreenKey(null);
                    setSelectedKey("home");
                  }}
                />
              </Tooltip>
            </div>
          </div>
          <div className="max-h-87.5 overflow-y-auto px-4 pb-3 pt-1">
            {openScreens.length === 0 ? (
              <div className="py-8">
                <Empty description="Trống" />
              </div>
            ) : (
              <div
                className={`grid gap-2 ${
                  splitScreenKey ? "grid-cols-2" : "grid-cols-1"
                }`}
              >
                <ul className="list-none m-0 p-0 flex flex-col gap-1">
                  {openScreens
                    .filter((key) => key !== splitScreenKey)
                    .map((key) => {
                      const meta = SCREEN_META[key];
                      if (!meta) return null;

  return (
                        <li
                          key={key}
                          onClick={() => {
                            setSelectedKey(key);
                            setSearchModalOpen(false);
                          }}
                          className="group px-2 py-1.5 rounded cursor-pointer flex items-center justify-between hover:bg-blue-50"
                        >
                          <div className="min-w-0">
                            <div className="text-[14px] font-normal text-slate-800 truncate">
                              {meta.title}
                            </div>
                            {meta.breadcrumb && (
                              <div className="text-[11px] text-gray-400 truncate">
                                {meta.breadcrumb}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <Tooltip title="Đẩy qua phải">
                              <Button
                                type="text"
                                size="small"
                                className="text-blue-500 hover:bg-blue-100 flex items-center justify-center"
                                icon={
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
                                    <path d="M3 5v14" />
                                    <path d="M21 12H7" />
                                    <path d="m15 18 6-6-6-6" />
                                  </svg>
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSplitScreenKey(key);
                                  setSearchModalOpen(false);
                                }}
                              />
                            </Tooltip>
                            <Tooltip title="Đóng màn hình">
                              <Button
                                type="text"
                                size="small"
                                className="text-red-500 hover:bg-red-50 flex items-center justify-center"
                                icon={<CloseOutlined style={{ fontSize: 12 }} />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenScreens((prev) =>
                                    prev.filter((item) => item !== key),
                                  );
                                }}
                              />
                            </Tooltip>
                          </div>
                        </li>
                      );
                    })}
                </ul>

                {splitScreenKey && SCREEN_META[splitScreenKey] && (
                  <ul className="list-none m-0 p-0 flex flex-col gap-1 border-l border-gray-200 pl-2">
                    <li
                      onClick={() => setSearchModalOpen(false)}
                      className="group px-2 py-1.5 rounded cursor-pointer flex items-center justify-between hover:bg-blue-50"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-normal text-slate-800 truncate">
                          {SCREEN_META[splitScreenKey].title}
                        </div>
                        {SCREEN_META[splitScreenKey].breadcrumb && (
                          <div className="text-xs text-gray-400 truncate">
                            {SCREEN_META[splitScreenKey].breadcrumb}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <Tooltip title="Đóng màn hình">
                          <Button
                            type="text"
                            size="small"
                            className="text-red-500 hover:bg-red-50 flex items-center justify-center"
                            icon={<CloseOutlined style={{ fontSize: 12 }} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenScreens((prev) =>
                                prev.filter((item) => item !== splitScreenKey),
                              );
                              setSplitScreenKey(null);
                            }}
                          />
                        </Tooltip>
                      </div>
                    </li>
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
