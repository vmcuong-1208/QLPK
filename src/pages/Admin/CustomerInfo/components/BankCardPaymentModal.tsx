import { useEffect, useState } from "react";
import { CloseOutlined, ReloadOutlined, SaveOutlined } from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Input,
  InputNumber,
  Modal,
  Radio,
  Select,
} from "antd";

import { paymentService } from "@/features/customers/services/paymentService";
import type {
  BankOption,
  CurrencyOption,
} from "@/features/customers/mocks/payment.mock";

interface BankCardPaymentModalProps {
  open: boolean;
  defaultAmount: number;
  onClose: () => void;
  onSave: (convertedAmount: number) => void;
}

export function BankCardPaymentModal({
  open,
  defaultAmount,
  onClose,
  onSave,
}: BankCardPaymentModalProps) {
  const [cardType, setCardType] = useState<"Nội địa" | "Quốc tế">("Quốc tế");
  const [isTransfer, setIsTransfer] = useState(false);
  const [bank, setBank] = useState<string | undefined>(undefined);
  const [cardNumber, setCardNumber] = useState("");
  const [amount, setAmount] = useState<number>(defaultAmount);
  const [currency, setCurrency] = useState("VND");
  const [exchangeRate, setExchangeRate] = useState<number>(1);
  const [convertedAmount, setConvertedAmount] = useState<number>(0);
  const [note, setNote] = useState("");
  const [bankOptions, setBankOptions] = useState<BankOption[]>([]);
  const [currencyOptions, setCurrencyOptions] = useState<CurrencyOption[]>([]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    Promise.all([
      paymentService.fetchBanks(),
      paymentService.fetchCurrencies(),
    ]).then(([banks, currencies]) => {
      if (!active) return;
      setBankOptions(banks);
      setCurrencyOptions(currencies);
    });
    return () => {
      active = false;
    };
  }, [open]);

  const syncInitial = () => {
    setCardType("Quốc tế");
    setIsTransfer(false);
    setBank(undefined);
    setCardNumber("");
    setAmount(defaultAmount);
    setCurrency("VND");
    setExchangeRate(1);
    setConvertedAmount(0);
    setNote("");
  };

  const handleRefresh = () => {
    setCardNumber("");
    setNote("");
  };

  const recalcConverted = (amt: number, rate: number) => {
    setConvertedAmount(Math.round((amt || 0) * (rate || 1)));
  };

  const handleSave = () => {
    const finalConverted =
      convertedAmount > 0 ? convertedAmount : Math.round(amount * exchangeRate);
    onSave(finalConverted);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F5") {
        e.preventDefault();
        handleRefresh();
      } else if (e.key === "F8") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, amount, exchangeRate, convertedAmount]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      afterOpenChange={(isOpen) => {
        if (isOpen) syncInitial();
      }}
      title={
        <span className="font-semibold text-slate-800">
          Thanh toán bằng thẻ ngân hàng
        </span>
      }
      footer={null}
      centered
      width={520}
    >
      <div className="flex flex-col gap-3 pt-2">
        <div className="flex items-center gap-3">
          <span className="w-24 text-sm text-slate-600 shrink-0">
            Loại Thẻ:
          </span>
          <div className="flex items-center gap-4">
            <Radio.Group
              value={cardType}
              onChange={(e) => {
                setCardType(e.target.value);
                recalcConverted(amount, exchangeRate);
              }}
              options={[
                { label: "Nội địa", value: "Nội địa" },
                { label: "Quốc tế", value: "Quốc tế" },
              ]}
            />
            <Checkbox
              checked={isTransfer}
              onChange={(e) => {
                setIsTransfer(e.target.checked);
                recalcConverted(amount, exchangeRate);
              }}
            >
              Chuyển khoản
            </Checkbox>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="w-24 text-sm text-slate-600 shrink-0">
            Ngân hàng
          </span>
          <Select
            allowClear
            showSearch
            className="flex-1"
            placeholder="Chọn ngân hàng"
            value={bank}
            onChange={(val) => {
              setBank(val);
              recalcConverted(amount, exchangeRate);
            }}
            suffixIcon={<ReloadOutlined className="text-slate-400" />}
            options={bankOptions}
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="w-24 text-sm text-slate-600 shrink-0">
            Số thẻ:
          </span>
          <Input
            placeholder="Nhập số thẻ"
            value={cardNumber}
            onChange={(e) => {
              setCardNumber(e.target.value);
              recalcConverted(amount, exchangeRate);
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3">
            <span className="w-24 text-sm text-slate-600 shrink-0">
              Số Tiền:
            </span>
            <InputNumber
              min={0}
              className="flex-1! w-full!"
              style={{ width: "100%" }}
              value={amount}
              formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              parser={(v) => Number((v || "").replace(/,/g, ""))}
              onChange={(val) => {
                const nextAmt = val ?? 0;
                setAmount(nextAmt);
                recalcConverted(nextAmt, exchangeRate);
              }}
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-20 text-sm text-slate-600 shrink-0">
              Loại tiền:
            </span>
            <Select
              className="flex-1"
              value={currency}
              options={currencyOptions}
              onChange={(val) => {
                setCurrency(val);
                const found = currencyOptions.find((c) => c.value === val);
                const nextRate = found?.rate ?? 1;
                setExchangeRate(nextRate);
                recalcConverted(amount, nextRate);
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3">
            <span className="w-24 text-sm text-slate-600 shrink-0">
              Quy đổi:
            </span>
            <Input
              readOnly
              value={convertedAmount.toLocaleString("en-US")}
              className="text-right bg-slate-50!"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-20 text-sm text-slate-600 shrink-0">
              Tỉ giá:
            </span>
            <InputNumber
              min={1}
              className="flex-1! w-full!"
              style={{ width: "100%" }}
              value={exchangeRate}
              onChange={(val) => {
                const nextRate = val ?? 1;
                setExchangeRate(nextRate);
                recalcConverted(amount, nextRate);
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="w-24 text-sm text-slate-600 shrink-0">
            Ghi chú:
          </span>
          <Input
            placeholder="Ghi chú thanh toán..."
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              recalcConverted(amount, exchangeRate);
            }}
          />
        </div>

        <div className="flex items-center justify-between pt-3 mt-1 border-t border-slate-100">
          <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
            Làm mới - F5
          </Button>
          <div className="flex items-center gap-2">
            <Button
              type="primary"
              icon={<SaveOutlined />}
              onClick={handleSave}
            >
              Lưu - F8
            </Button>
            <Button icon={<CloseOutlined />} onClick={onClose}>
              Thoát - ESC
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
