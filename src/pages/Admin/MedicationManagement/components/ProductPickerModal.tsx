import { useEffect, useState } from "react";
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
import type { MockProductCatalogItem } from "@/features/medications/mocks/product.mock";
import type { ProductDto } from "@/features/medications/types/medication.types";

interface ProductPickerModalProps {
  open: boolean;
  existingProductCodes?: string[];
  onClose: () => void;
  onConfirm: (products: MockProductCatalogItem[]) => void;
}

function mapProductDto(dto: ProductDto): MockProductCatalogItem {
  return {
    key: dto.product_id || dto.product_code,
    productCode: dto.product_code || dto.product_id,
    productName: dto.name_vn || "",
    unit: "Viên",
  };
}

export function ProductPickerModal({
  open,
  existingProductCodes = [],
  onClose,
  onConfirm,
}: ProductPickerModalProps) {
  const [searchText, setSearchText] = useState("");
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);
  const [selectedItemsMap, setSelectedItemsMap] = useState<
    Record<string, MockProductCatalogItem>
  >({});
  const [products, setProducts] = useState<MockProductCatalogItem[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);

  useEffect(() => {
    if (!open) return;
    let active = true;
    medicationService
      .searchProducts({
        search: searchText.trim() || undefined,
        page: currentPage,
        page_size: pageSize,
      })
      .then((res) => {
        if (!active) return;
        if (res.success && Array.isArray(res.data)) {
          const mapped = res.data.map(mapProductDto);
          setProducts(mapped);
          setTotalProducts(res.pagination?.total ?? mapped.length);
        } else {
          setProducts([]);
          setTotalProducts(0);
        }
      })
      .catch((err) => {
        if (!active) return;
        message.error(
          err instanceof Error
            ? err.message
            : "Lỗi kết nối khi tải danh sách sản phẩm",
        );
        setProducts([]);
        setTotalProducts(0);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, searchText, currentPage, pageSize]);

  const displayedProducts = products.filter(
    (p) => !existingProductCodes.includes(p.productCode),
  );

  const toggleRow = (record: MockProductCatalogItem) => {
    setSelectedKeys((prev) =>
      prev.includes(record.key)
        ? prev.filter((k) => k !== record.key)
        : [...prev, record.key],
    );
    setSelectedItemsMap((prev) => {
      if (prev[record.key]) {
        const next = { ...prev };
        delete next[record.key];
        return next;
      }
      return { ...prev, [record.key]: record };
    });
  };

  const handleClose = () => {
    setSearchText("");
    setSelectedKeys([]);
    setSelectedItemsMap({});
    setCurrentPage(1);
    onClose();
  };

  const handleConfirm = () => {
    const selectedProducts = selectedKeys
      .map((k) => selectedItemsMap[String(k)])
      .filter((item): item is MockProductCatalogItem => Boolean(item));
    onConfirm(selectedProducts);
    handleClose();
  };

  const columns: ColumnsType<MockProductCatalogItem> = [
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
      title: "Hàm lượng",
      dataIndex: "strength",
      key: "strength",
      width: 110,
      render: (val?: string) => val || "-",
    },
    {
      title: "ĐVT",
      dataIndex: "unit",
      key: "unit",
      width: 80,
    },
    {
      title: "Hướng dẫn / Liều dùng",
      dataIndex: "instruction",
      key: "instruction",
      render: (val?: string) => val || "-",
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
          <Table<MockProductCatalogItem>
            size="small"
            bordered
            loading={loading}
            pagination={false}
            dataSource={displayedProducts}
            columns={columns}
            rowKey="key"
            scroll={{ y: 340, x: "max-content" }}
            rowSelection={{
              selectedRowKeys: selectedKeys,
              preserveSelectedRowKeys: true,
              onChange: (keys, rows) => {
                setSelectedKeys(keys);
                setSelectedItemsMap((prev) => {
                  const next = { ...prev };
                  rows.forEach((row) => {
                    if (row) next[row.key] = row;
                  });
                  return next;
                });
              },
            }}
            onRow={(record) => ({
              onClick: () => toggleRow(record),
              className: "cursor-pointer",
            })}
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
            onChange={(val) => {
              setLoading(true);
              setPageSize(val);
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
            Đồng ý ({selectedKeys.length})
          </Button>
        </div>
      </div>
    </Modal>
  );
}
