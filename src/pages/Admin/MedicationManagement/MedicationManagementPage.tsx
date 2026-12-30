import { useEffect, useRef, useState } from "react";
import {
  DeleteOutlined,
  EditOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Button,
  Input,
  Modal,
  Pagination,
  Popconfirm,
  Radio,
  Space,
  Tooltip,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { AppTable } from "@/components/table/AppTable";
import { medicationService } from "@/features/medications/services/medicationService";
import { SampleFormEditDrawer } from "./components/SampleFormEditDrawer";
import type {
  SampleFormDto,
  SampleFormItemDto,
} from "@/features/medications/types/medication.types";
import "../CustomerInfo/CustomerInfoPage.scss";

export function MedicationManagementPage() {
  const [templates, setTemplates] = useState<SampleFormDto[]>([]);
  const [selectedItems, setSelectedItems] = useState<SampleFormItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [listCollapsed, setListCollapsed] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalTemplates, setTotalTemplates] = useState(0);
  const [reload, setReload] = useState(0);
  const [itemsReload, setItemsReload] = useState(0);
  const [editingTemplate, setEditingTemplate] = useState<SampleFormDto | null>(
    null,
  );
  const [formDrawerOpen, setFormDrawerOpen] = useState(false);
  const productNameCacheRef = useRef<Record<string, string>>({});

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch((prev) => {
        if (prev !== searchText) {
          setCurrentPage(1);
        }
        return searchText;
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    let active = true;
    const fetchTemplates = async () => {
      setLoading(true);
      try {
        const res = await medicationService.searchSampleForms({
          type_id: "DP",
          search: appliedSearch.trim() || undefined,
          page: currentPage,
          page_size: pageSize,
        });
        if (!active) return;
        if (res.success && Array.isArray(res.data)) {
          const data = res.data;
          setTemplates(data);
          setTotalTemplates(res.pagination?.total ?? data.length);
          setSelectedId((prev) => {
            if (prev && data.some((t) => t.dss_id === prev)) return prev;
            return data[0]?.dss_id || "";
          });
          if (data.length === 0) {
            setSelectedItems([]);
          }
        } else {
          message.error(res.message || "Không tải được danh sách đơn mẫu");
        }
      } catch (err) {
        if (!active) return;
        message.error(
          err instanceof Error
            ? err.message
            : "Lỗi kết nối khi tải danh sách đơn mẫu",
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchTemplates();
    return () => {
      active = false;
    };
  }, [currentPage, pageSize, appliedSearch, reload]);

  useEffect(() => {
    if (!selectedId) {
      setSelectedItems([]);
      return;
    }
    let active = true;
    const fetchItems = async () => {
      setItemsLoading(true);
      try {
        const res = await medicationService.searchSampleFormItems({
          dss_id: selectedId,
          page: 1,
          page_size: 100,
        });
        if (!active) return;
        if (res.success && Array.isArray(res.data)) {
          const items = res.data.map((item) => {
            if (
              !item.name_vn &&
              productNameCacheRef.current[item.product_id]
            ) {
              return {
                ...item,
                name_vn: productNameCacheRef.current[item.product_id],
              };
            }
            return item;
          });
          setSelectedItems(items);
        } else {
          setSelectedItems([]);
        }
      } catch {
        if (active) setSelectedItems([]);
      } finally {
        if (active) setItemsLoading(false);
      }
    };
    void fetchItems();
    return () => {
      active = false;
    };
  }, [selectedId, itemsReload]);

  const selectedTemplate =
    templates.find((t) => t.dss_id === selectedId) || null;

  const handleDeleteTemplate = (tpl: SampleFormDto) => {
    Modal.confirm({
      centered: true,
      title: "Xác nhận xóa dữ liệu",
      content: (
        <span>
          Hành động này{" "}
          <span className="font-semibold text-red-500">không thể hoàn tác</span>{" "}
          Bạn có chắc chắn muốn tiếp tục?
        </span>
      ),
      okText: "Đồng ý",
      cancelText: "Hủy bỏ",
      okButtonProps: { danger: true, type: "primary" },
      cancelButtonProps: { type: "text" },
      onOk: async () => {
        try {
          const res = await medicationService.deleteSampleForm({
            dss_id: tpl.dss_id,
          });
          if (res.success) {
            if (tpl.dss_id === selectedId) {
              setSelectedId("");
              setSelectedItems([]);
            }
            setReload((prev) => prev + 1);
          } else {
            message.error(res.message || "Xóa đơn mẫu thất bại");
          }
        } catch (err) {
          message.error(
            err instanceof Error ? err.message : "Lỗi khi xóa đơn mẫu",
          );
        }
      },
    });
  };

  const handleDeleteMedication = async (productId: string) => {
    if (!selectedTemplate) return;
    try {
      const res = await medicationService.deleteSampleFormItem({
        dss_id: selectedTemplate.dss_id,
        product_id: productId,
      });
      if (res.success) {
        setItemsReload((prev) => prev + 1);
      } else {
        message.error(res.message || "Xóa thuốc thất bại");
      }
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Lỗi khi xóa thuốc khỏi đơn mẫu",
      );
    }
  };

  const columns: ColumnsType<SampleFormItemDto> = [
    {
      title: "Mã SP",
      dataIndex: "product_code",
      key: "product_code",
      width: 140,
      render: (val: string | undefined, record: SampleFormItemDto) =>
        val || record.product_id,
    },
    {
      title: "Tên sản phẩm",
      dataIndex: "name_vn",
      key: "name_vn",
    },
    {
      title: "Số lượng",
      dataIndex: "qty_min",
      key: "qty_min",
      width: 100,
      align: "center",
    },
    {
      title: "Liều dùng",
      dataIndex: "dosage",
      key: "dosage",
      width: 300,
    },
    {
      title: "Hướng dẫn",
      dataIndex: "guide",
      key: "guide",
      width: 340,
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 80,
      align: "center",
      fixed: "right",
      render: (_: unknown, record: SampleFormItemDto) => (
        <Popconfirm
          title="Xóa sản phẩm này?"
          okText="Đồng ý"
          cancelText="Hủy"
          placement="top"
          onConfirm={() => void handleDeleteMedication(record.product_id)}
        >
          <Tooltip title="Xóa thuốc">
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Tooltip>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="flex gap-3 h-full min-h-[calc(100vh-110px)]">
      {/* Cột trái: Danh sách đơn mẫu */}
      <div
        className={`bg-white border border-slate-200 rounded-lg flex flex-col shrink-0 transition-all duration-200 ${
          listCollapsed ? "w-[56px]" : "w-[320px]"
        }`}
      >
        <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-100">
          {!listCollapsed && (
            <span className="font-semibold text-slate-800 text-sm">
              Danh sách đơn mẫu
            </span>
          )}
          <Button
            type="text"
            size="small"
            icon={listCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setListCollapsed((prev) => !prev)}
          />
        </div>

        {!listCollapsed && (
          <>
            <div className="p-3 flex flex-col gap-2.5">
              <Space.Compact className="w-full">
                <Input
                  placeholder="Tìm kiếm"
                  prefix={<SearchOutlined className="text-blue-500!" />}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onPressEnter={() => {
                    setCurrentPage(1);
                    setAppliedSearch(searchText);
                  }}
                  allowClear
                />
                <Button
                  icon={<SearchOutlined className="text-blue-500!" />}
                  onClick={() => {
                    setSearchText("");
                    setAppliedSearch("");
                    setCurrentPage(1);
                  }}
                />
              </Space.Compact>
              <Button
                type="primary"
                shape="round"
                block
                icon={<PlusOutlined />}
                className="font-semibold!"
                onClick={() => {
                  setEditingTemplate(null);
                  setFormDrawerOpen(true);
                }}
              >
                Thêm mới
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-3 flex flex-col gap-2">
              {loading && templates.length === 0 ? (
                <div className="text-center text-xs text-slate-400 py-8">
                  Đang tải danh sách...
                </div>
              ) : templates.length === 0 ? (
                <div className="text-center text-xs text-slate-400 py-8">
                  Không có dữ liệu
                </div>
              ) : (
                templates.map((tpl) => {
                  const isActive = selectedTemplate?.dss_id === tpl.dss_id;
                  return (
                    <div
                      key={tpl.dss_id}
                      onClick={() => setSelectedId(tpl.dss_id)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                        isActive
                          ? "border-blue-400 bg-blue-50/40"
                          : "border-slate-200 bg-white hover:border-blue-200"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <Radio
                          checked={isActive}
                          className="m-0! shrink-0 pointer-events-none"
                        />
                        <span
                          className={`text-sm truncate ${
                            isActive
                              ? "font-semibold text-slate-900"
                              : "text-slate-700"
                          }`}
                        >
                          {tpl.dss_name}
                        </span>
                      </div>

                      <div
                        className="flex items-center gap-1.5 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Tooltip title="Sửa">
                          <Button
                            shape="circle"
                            size="small"
                            icon={<EditOutlined />}
                            className="!text-blue-500 !border-blue-400 hover:!bg-blue-50"
                            onClick={() => {
                              setEditingTemplate({
                                ...tpl,
                                list_item:
                                  tpl.dss_id === selectedTemplate?.dss_id
                                    ? selectedItems
                                    : tpl.list_item,
                              });
                              setFormDrawerOpen(true);
                            }}
                          />
                        </Tooltip>
                        <Tooltip title="Xóa">
                          <Button
                            shape="circle"
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                            onClick={() => handleDeleteTemplate(tpl)}
                          />
                        </Tooltip>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-slate-100 px-2 py-2 flex items-center justify-between gap-1">
              <Pagination
                simple
                size="small"
                current={currentPage}
                pageSize={pageSize}
                total={Math.max(totalTemplates, 1)}
                onChange={(page, size) => {
                  setCurrentPage(size !== pageSize ? 1 : page);
                  setPageSize(size);
                }}
                pageSizeOptions={[10, 20, 50]}
                showSizeChanger
              />
            </div>
          </>
        )}
      </div>

      <div className="flex-1 min-w-0 bg-white border border-slate-200 rounded-lg p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-800 m-0">
            {selectedTemplate?.dss_name}
          </h2>
          <Button
            shape="round"
            icon={<ReloadOutlined />}
            onClick={() => {
              setReload((prev) => prev + 1);
              if (selectedId) {
                setItemsReload((prev) => prev + 1);
              }
            }}
          >
            Làm mới
          </Button>
        </div>

        <AppTable<SampleFormItemDto>
          loading={itemsLoading}
          columns={columns}
          dataSource={selectedItems}
          rowKey="product_id"
          locale={{ emptyText: "Không có dữ liệu" }}
        />
      </div>

      <SampleFormEditDrawer
        open={formDrawerOpen}
        sampleForm={editingTemplate}
        onClose={() => {
          setFormDrawerOpen(false);
          setEditingTemplate(null);
        }}
        onSave={async (saved, isNew) => {
          try {
            const listItems = saved.list_item || [];
            const res = await medicationService.upsertSampleForm({
              dss_id: isNew ? undefined : saved.dss_id,
              dss_name: saved.dss_name,
              dss_lnk: saved.dss_lnk || "",
              dss_app: true,
              type_id: "DP",
              list_item: listItems.map((item, index) => ({
                product_id: item.product_id,
                num_ord: item.num_ord ?? index + 1,
                qty_min: item.qty_min,
                dosage: item.dosage || "",
                guide: item.guide || "",
              })),
            });

            if (res.success) {
              listItems.forEach((item) => {
                if (item.product_id && item.name_vn) {
                  productNameCacheRef.current[item.product_id] = item.name_vn;
                }
              });

              const savedId = res.data?.dss_id;
              if (isNew) {
                if (savedId) {
                  setSelectedId(savedId);
                }
                setCurrentPage(1);
              }
              setReload((prev) => prev + 1);
              setItemsReload((prev) => prev + 1);
              setFormDrawerOpen(false);
              setEditingTemplate(null);
            } else {
              message.error(res.message || "Lưu đơn mẫu thất bại");
            }
          } catch (err) {
            message.error(
              err instanceof Error ? err.message : "Lỗi khi lưu đơn mẫu",
            );
          }
        }}
      />
    </div>
  );
}
