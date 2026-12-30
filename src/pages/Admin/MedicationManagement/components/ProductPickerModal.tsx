import { useCallback, useEffect, useRef, useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import {
  Button,
  Input,
  Modal,
  Pagination,
  Select,
  Space,
  Table,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { medicationService } from "@/features/medications/services/medicationService";
import type { ProductDto } from "@/features/medications/types/medication.types";

interface ProductPickerModalProps {
  open: boolean;
  existingProductIds?: string[];
  onClose: () => void;
  onConfirm: (products: ProductDto[]) => void;
}

export function ProductPickerModal({
  open,
  existingProductIds = [],
  onClose,
  onConfirm,
}: ProductPickerModalProps) {
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedItems, setSelectedItems] = useState<ProductDto[]>([]);
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const requestIdRef = useRef(0);

  const getData = useCallback(
    async (params: { page: number; page_size: number; search?: string }) => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      try {
        const res = await medicationService.searchProducts(params);
        if (requestId !== requestIdRef.current) return;
        if (res.success && Array.isArray(res.data)) {
          setProducts(res.data);
          setTotalProducts(res.pagination?.total ?? res.data.length);
        } else {
          setProducts([]);
          setTotalProducts(0);
        }
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        message.error(
          err instanceof Error
            ? err.message
            : "Lỗi kết nối khi tải danh sách sản phẩm",
        );
        setProducts([]);
        setTotalProducts(0);
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    if (!open) return;
    void getData({
      search: debouncedSearch.trim() || undefined,
      page: currentPage,
      page_size: pageSize,
    });
  }, [open, debouncedSearch, currentPage, pageSize, getData]);

  const displayedProducts = products.filter(
    (p) => !existingProductIds.includes(p.product_id),
  );

  const handleClose = () => {
    setSearchText("");
    setDebouncedSearch("");
    setSelectedItems([]);
    setCurrentPage(1);
    onClose();
  };

  const handleConfirm = () => {
    onConfirm(selectedItems);
    handleClose();
  };

  const columns: ColumnsType<ProductDto> = [
    {
      title: "Mã SP",
      dataIndex: "product_code",
      key: "product_code",
      width: 150,
    },
    {
      title: "Tên sản phẩm",
      dataIndex: "name_vn",
      key: "name_vn",
      width: 240,
    },
    {
      title: "Hàm lượng",
      key: "strength",
      width: 110,
      render: () => "-",
    },
    {
      title: "ĐVT",
      key: "unit",
      width: 80,
      render: () => "-",
    },
    {
      title: "Hướng dẫn / Liều dùng",
      key: "instruction",
      render: () => "-",
    },
  ];

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      style={{ top: 60 }}
      width={920}
      footer={null}
      title={
        <span className="font-semibold text-slate-800">
          Tìm và chọn sản phẩm thêm vào đơn mẫu
        </span>
      }
    >
      <div className="flex flex-col gap-3 pt-1">
        <Space.Compact className="w-full">
          <Input
            placeholder="Nhập mã sản phẩm, tên sản phẩm, SKU..."
            value={searchText}
            onChange={(e) => {
              setLoading(true);
              setSearchText(e.target.value);
              setCurrentPage(1);
            }}
            allowClear
          />
          <Button
            type="primary"
            icon={<SearchOutlined />}
            onClick={() => {
              setLoading(true);
              setCurrentPage(1);
            }}
          >
            Tìm kiếm
          </Button>
        </Space.Compact>

        <div className="customer-info__table-wrap [&_thead_th]:text-left! [&_.ant-table-selection-column]:text-center! [&_.ant-table-selection]:justify-center!">
          <Table<ProductDto>
            size="small"
            bordered
            loading={loading}
            pagination={false}
            dataSource={displayedProducts}
            columns={columns}
            rowKey="product_id"
            scroll={{ y: 340, x: "max-content" }}
            rowSelection={{
              selectedRowKeys: selectedItems.map((item) => item.product_id),
              preserveSelectedRowKeys: true,
              onChange: (keys, rows) => {
                const activeIds = new Set(keys.map(String));
                setSelectedItems((prev) => {
                  const nextItems = prev.filter((item) =>
                    activeIds.has(item.product_id),
                  );
                  const addedIds = new Set(
                    nextItems.map((item) => item.product_id),
                  );
                  rows.forEach((row) => {
                    if (row && !addedIds.has(row.product_id)) {
                      nextItems.push(row);
                    }
                  });
                  return nextItems;
                });
              },
            }}
            locale={{ emptyText: "Không tìm thấy sản phẩm phù hợp" }}
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <Pagination
            size="small"
            disabled={loading}
            current={currentPage}
            pageSize={pageSize}
            total={Math.max(totalProducts, 1)}
            onChange={(page) => {
              setLoading(true);
              setCurrentPage(page); 
            }}
            showSizeChanger={false}
          />
          <Select
            size="small"
            disabled={loading}
            value={pageSize}
            onChange={(value) => {
              setLoading(true);
              setPageSize(value);
              setCurrentPage(1);
            }}
            options={[
              { value: 20, label: "20 / trang" },
              { value: 50, label: "50 / trang" },
              { value: 100, label: "100 / trang" },
            ]}
            style={{ width: 100 }}
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <Button onClick={handleClose}>Hủy</Button>
          <Button type="primary" onClick={handleConfirm}>
            Đồng ý ({selectedItems.length})
          </Button>
        </div>
      </div>
    </Modal>
  );
}

