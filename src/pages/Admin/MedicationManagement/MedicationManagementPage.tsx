import { useCallback, useEffect, useState } from "react";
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
  Select,
  Space,
  Tooltip,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { AppTable } from "@/components/table/AppTable";
import { medicationService } from "@/features/medications/services/medicationService";
import { SampleFormEditDrawer } from "./components/SampleFormEditDrawer";
import type {
  SampleForm,
  SampleFormDto,
  SampleFormItem,
  SampleFormItemDto,
} from "@/features/medications/types/medication.types";
import "../CustomerInfo/CustomerInfoPage.scss";

function mapSampleFormItem(
  item: SampleFormItemDto,
  index: number,
): SampleFormItem {
  return {
    key: item.product_id,
    stt: item.num_ord ?? index + 1,
    productCode: item.product_code || item.product_id,
    productName: item.name_vn || "",
    quantity: item.qty_min ?? 0,
    dosage: item.dosage || "",
    instruction: item.guide || "",
  };
}

function mapSampleForm(dto: SampleFormDto): SampleForm {
  return {
    key: dto.dss_id,
    name: dto.dss_name,
    items: (dto.list_item || []).map(mapSampleFormItem),
  };
}

export function MedicationManagementPage() {
  const [templates, setTemplates] = useState<SampleForm[]>([]);
  const [selectedItems, setSelectedItems] = useState<SampleFormItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [listCollapsed, setListCollapsed] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalTemplates, setTotalTemplates] = useState(0);
  const [editingTemplate, setEditingTemplate] = useState<SampleForm | null>(
    null,
  );
  const [formDrawerOpen, setFormDrawerOpen] = useState(false);

  const loadTemplates = useCallback(
    async (page = currentPage, size = pageSize, keyword = appliedSearch) => {
      setLoading(true);
      try {
        const res = await medicationService.searchSampleForms({
          type_id: "DP",
          search: keyword.trim() || undefined,
          page,
          page_size: size,
        });
        if (res.success && Array.isArray(res.data)) {
          const mapped = res.data.map(mapSampleForm);
          setTemplates(mapped);
          setTotalTemplates(res.pagination?.total ?? mapped.length);

          let isExist = false;
          for (const item of mapped) {
            if (item.key === selectedId) {
              isExist = true;
              break;
            }
          }

          if (isExist) {
            setSelectedId(selectedId);
          } else {
            setSelectedId(mapped.length > 0 ? mapped[0].key : "");
          }
        } else {
          message.error(res.message || "Không tải được danh sách đơn mẫu");
        }
      } catch (err) {
        message.error(
          err instanceof Error
            ? err.message
            : "Lỗi kết nối khi tải danh sách đơn mẫu",
        );
      } finally {
        setLoading(false);
      }
    },
    [appliedSearch, currentPage, pageSize],
  );

  const loadTemplateItems = useCallback(async (dssId: string) => {
    if (!dssId) {
      setSelectedItems([]);
      return;
    }
    setItemsLoading(true);
    try {
      const res = await medicationService.searchSampleFormItems({
        dss_id: dssId,
        page: 1,
        page_size: 100,
      });
      if (res.success && Array.isArray(res.data)) {
        setSelectedItems(res.data.map(mapSampleFormItem));
      } else {
        setSelectedItems([]);
      }
    } catch {
      setSelectedItems([]);
    } finally {
      setItemsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    medicationService
      .searchSampleForms({
        type_id: "DP",
        search: appliedSearch.trim() || undefined,
        page: currentPage,
        page_size: pageSize,
      })
      .then((res) => {
        if (!active) return;
        if (res.success && Array.isArray(res.data)) {
          const mapped = res.data.map(mapSampleForm);
          setTemplates(mapped);
          setTotalTemplates(res.pagination?.total ?? mapped.length);

          let isExist = false;
          for (const item of mapped) {
            if (item.key === selectedId) {
              isExist = true;
              break;
            }
          }

          if (isExist) {
            setSelectedId(selectedId);
          } else {
            setSelectedId(mapped.length > 0 ? mapped[0].key : "");
          }
        } else {
          message.error(res.message || "Không tải được danh sách đơn mẫu");
        }
      })
      .catch((err) => {
        if (!active) return;
        message.error(
          err instanceof Error
            ? err.message
            : "Lỗi kết nối khi tải danh sách đơn mẫu",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentPage, pageSize, appliedSearch]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    medicationService
      .searchSampleFormItems({
        dss_id: selectedId,
        page: 1,
        page_size: 100,
      })
      .then((res) => {
        if (!active) return;
        if (res.success && Array.isArray(res.data)) {
          setSelectedItems(res.data.map(mapSampleFormItem));
        } else {
          setSelectedItems([]);
        }
      })
      .catch(() => {
        if (active) setSelectedItems([]);
      })
      .finally(() => {
        if (active) setItemsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  const selectedTemplate =
    templates.find((t) => t.key === selectedId) || templates[0] || null;

  const handleDeleteTemplate = (tpl: SampleForm) => {
    Modal.confirm({
      centered: true,
      title: "Xác nhận xóa đơn mẫu",
      content: (
        <span>
          Bạn có chắc muốn xóa{" "}
          <span className="font-semibold text-red-500">{tpl.name}</span>?
        </span>
      ),
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const res = await medicationService.deleteSampleForm({
            dss_id: tpl.key,
          });
          if (res.success) {
            message.success("Đã xóa đơn mẫu");
            await loadTemplates(currentPage, pageSize, appliedSearch);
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
        dss_id: selectedTemplate.key,
        product_id: productId,
      });
      if (res.success) {
        message.success("Đã xóa thuốc khỏi đơn mẫu");
        await loadTemplateItems(selectedTemplate.key);
      } else {
        message.error(res.message || "Xóa thuốc thất bại");
      }
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Lỗi khi xóa thuốc khỏi đơn mẫu",
      );
    }
  };

  const columns: ColumnsType<SampleFormItem> = [
    {
      title: "Mã SP",
      dataIndex: "productCode",
      key: "productCode",
      width: 150,
    },
    {
      title: "Tên sản phẩm",
      dataIndex: "productName",
      key: "productName",
      width: 240,
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      key: "quantity",
      width: 100,
      align: "center",
    },
    {
      title: "Liều dùng",
      dataIndex: "dosage",
      key: "dosage",
      width: 180,
    },
    {
      title: "Hướng dẫn",
      dataIndex: "instruction",
      key: "instruction",
      width: 220,
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 90,
      align: "center",
      fixed: "right",
      render: (_: unknown, record: SampleFormItem) => (
        <Tooltip title="Xóa thuốc">
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => void handleDeleteMedication(record.key)}
          />
        </Tooltip>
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
                    void loadTemplates(1, pageSize, "");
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
                  const isActive = selectedTemplate?.key === tpl.key;
                  return (
                    <div
                      key={tpl.key}
                      onClick={() => setSelectedId(tpl.key)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                        isActive
                          ? "border-blue-400 bg-blue-50/40"
                          : "border-slate-200 bg-white hover:border-blue-200"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                            isActive ? "border-blue-500" : "border-slate-300"
                          }`}
                        >
                          {isActive && (
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                          )}
                        </span>
                        <span
                          className={`text-sm truncate ${
                            isActive
                              ? "font-semibold text-slate-900"
                              : "text-slate-700"
                          }`}
                        >
                          {tpl.name}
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
                                items:
                                  tpl.key === selectedTemplate?.key
                                    ? selectedItems
                                    : tpl.items,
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
                onChange={(page) => setCurrentPage(page)}
              />
              <Select
                size="small"
                value={pageSize}
                onChange={(val) => {
                  setPageSize(val);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 10, label: "10 / trang" },
                  { value: 20, label: "20 / trang" },
                  { value: 50, label: "50 / trang" },
                ]}
                style={{ width: 96 }}
              />
            </div>
          </>
        )}
      </div>

      <div className="flex-1 min-w-0 bg-white border border-slate-200 rounded-lg p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-800 m-0">
            {selectedTemplate?.name || "Chưa chọn đơn mẫu"}
          </h2>
          <Button
            shape="round"
            icon={<ReloadOutlined />}
            onClick={() => {
              void loadTemplates(currentPage, pageSize, appliedSearch);
              if (selectedId) {
                void loadTemplateItems(selectedId);
              }
            }}
          >
            Làm mới
          </Button>
        </div>

        <AppTable<SampleFormItem>
          loading={itemsLoading}
          columns={columns}
          dataSource={selectedItems}
          rowKey="key"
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
        onSave={(updated) => {
          setTemplates((prev) =>
            prev.map((tpl) => (tpl.key === updated.key ? updated : tpl)),
          );
          if (selectedId === updated.key) {
            setSelectedItems(updated.items);
          }
        }}
      />
    </div>
  );
}
