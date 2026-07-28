"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supportFormSchema } from "../../logic/support-request-page/supportFormSchema";
import { mediaFilesSchema } from "@/shared/validation/schemas";

import { useAuth } from "@/features/auth/ui/AuthContext";
import { listOrders } from "@/features/orders/logic/api/ordersGateway";
import {
  createTicket,
  uploadTicketAttachments,
} from "@/features/support/logic/api/supportGateway";
import { QUICK_PROMPTS, buildAttachmentPreview, canCreateTechnicalTicket, getInitialType, getProductImage } from "../../logic/support-request-page/supportRequestModel";
import { TYPE_META } from "../../logic/support-request-page/supportRequestPresentation";

import SupportRequestView from "./SupportRequestView";

export default function SupportRequestPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successTicket, setSuccessTicket] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const selectedFilesRef = useRef([]);
  const [form, setForm] = useState({
    type: getInitialType(searchParams),
    orderId: searchParams.get("orderId") || "",
    productId: searchParams.get("productId") || "",
    subject: searchParams.get("subject") || "",
    message: "",
  });

  useEffect(() => {
    selectedFilesRef.current = selectedFiles;
  }, [selectedFiles]);

  useEffect(() => () => {
    selectedFilesRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
  }, []);

  useEffect(() => {
    if (authLoading || isAuthenticated) return;
    router.replace(`/login?redirect=${encodeURIComponent("/support/new")}`);
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;

    async function loadOrders() {
      setLoadingOrders(true);
      try {
        const data = await listOrders({ limit: 50, page: 1 });
        if (!cancelled) {
          setOrders(Array.isArray(data?.items) ? data.items : []);
        }
      } catch {
        if (!cancelled) {
          setOrders([]);
          setError("Không thể tải danh sách đơn hàng lúc này. Bạn vẫn có thể gửi yêu cầu chung.");
        }
      } finally {
        if (!cancelled) setLoadingOrders(false);
      }
    }

    loadOrders();
  return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated]);

  const isTechnicalType = form.type === "PRODUCT_FAULT" || form.type === "WARRANTY";
  const currentTypeMeta = TYPE_META[form.type] || TYPE_META.GENERAL;
  const CurrentTypeIcon = currentTypeMeta.icon;

  const selectableOrders = useMemo(
    () => (isTechnicalType ? orders.filter(canCreateTechnicalTicket) : orders),
    [isTechnicalType, orders],
  );

  const selectedOrder = useMemo(
    () => selectableOrders.find((order) => String(order.id) === String(form.orderId)) || null,
    [selectableOrders, form.orderId],
  );

  const availableProducts = useMemo(() => {
    if (!selectedOrder?.items?.length) return [];

    return selectedOrder.items.map((item, index) => ({
      id: item?.product?.id || `${selectedOrder.id}-${index}`,
      name: item?.product?.name || "Sản phẩm",
      sku: item?.product?.sku || "",
      quantity: item?.quantity || 0,
      image: getProductImage(item),
    }));
  }, [selectedOrder]);

  const steps = useMemo(
    () => [
      {
        key: "type",
        title: "Chọn nhu cầu",
        done: Boolean(form.type),
        description: "Bảo hành, lỗi máy, đơn hàng hoặc hỗ trợ chung.",
      },
      {
        key: "context",
        title: isTechnicalType ? "Chọn đơn và sản phẩm" : "Bổ sung ngữ cảnh",
        done: isTechnicalType ? Boolean(form.orderId && form.productId) : Boolean(form.orderId || form.message.trim()),
        description: isTechnicalType ? "Gắn đúng đơn hàng để chuyển thẳng kỹ thuật." : "Có thể chọn đơn hàng để tra cứu nhanh hơn.",
      },
      {
        key: "describe",
        title: "Mô tả vấn đề",
        done: Boolean(form.message.trim()),
        description: "Nói theo cách tự nhiên như đang nhắn cho nhân viên.",
      },
      {
        key: "confirm",
        title: "Xác nhận gửi",
        done: Boolean(form.subject.trim() && form.message.trim()),
        description: "Kiểm tra phiếu nháp và gửi đúng bộ phận.",
      },
    ],
    [form.message, form.orderId, form.productId, form.subject, form.type, isTechnicalType],
  );

  const recommendedSubject = useMemo(() => {
    if (selectedOrder && availableProducts.length && form.productId) {
      const selectedProduct = availableProducts.find((product) => String(product.id) === String(form.productId));
      if (form.type === "WARRANTY" && selectedProduct) return `Yêu cầu bảo hành ${selectedProduct.name}`;
      if (form.type === "PRODUCT_FAULT" && selectedProduct) return `Báo lỗi ${selectedProduct.name}`;
    }

    if (form.type === "ORDER_SUPPORT" && selectedOrder) {
      return `Hỗ trợ đơn hàng ${selectedOrder.code || `#${selectedOrder.id}`}`;
    }

    return "";
  }, [availableProducts, form.productId, form.type, selectedOrder]);

  const promptSuggestions = QUICK_PROMPTS[form.type] || QUICK_PROMPTS.GENERAL;
  const canUploadEvidence = form.type === "PRODUCT_FAULT";

  function updateField(key, value) {
    setError("");
    setSuccessTicket(null);
    if (key === "type" && value === "WARRANTY") {
      selectedFiles.forEach((item) => { if (item.previewUrl) URL.revokeObjectURL(item.previewUrl); });
      setSelectedFiles([]);
    }

    setForm((current) => {
      if (key === "type") {
        const nextIsTechnicalType = value === "PRODUCT_FAULT" || value === "WARRANTY";

        return {
          ...current,
          type: value,
          ...(value === "ORDER_SUPPORT" || nextIsTechnicalType ? {} : { orderId: "", productId: "" }),
        };
      }

      if (key === "orderId") {
        return {
          ...current,
          orderId: value,
          productId: "",
        };
      }

      if (key === "productId") {
        const stillExists = availableProducts.some((product) => String(product.id) === String(value));
        return {
          ...current,
          productId: stillExists ? value : "",
        };
      }

      return { ...current, [key]: value };
    });
  }

  function applyPromptSuggestion(prompt) {
    setForm((current) => ({
      ...current,
      message: prompt,
      subject: current.subject.trim() ? current.subject : recommendedSubject,
    }));
  }

  function handleFileChange(event) {
    const incomingFiles = Array.from(event.target.files || []);
    if (!incomingFiles.length) return;
    const validation = mediaFilesSchema.safeParse([...selectedFiles.map((item) => item.file), ...incomingFiles]);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Tệp đính kèm không hợp lệ."); event.target.value = ""; return; }

    const remainingSlots = Math.max(0, 5 - selectedFiles.length);
    const acceptedFiles = incomingFiles
      .filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"))
      .slice(0, remainingSlots);

    if (!acceptedFiles.length) return;

    setSelectedFiles((current) => [...current, ...acceptedFiles.map(buildAttachmentPreview)]);
    event.target.value = "";
  }

  function removeSelectedFile(fileId) {
    setSelectedFiles((current) =>
      current.filter((item) => {
        if (item.id === fileId && item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
        return item.id !== fileId;
      }),
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccessTicket(null);

    const result = supportFormSchema.safeParse({ ...form, technical: isTechnicalType });
    if (!result.success) return setError(result.error.issues[0]?.message || "Dữ liệu không hợp lệ.");

    setSubmitting(true);
    try {
      const payload = {
        type: result.data.type,
        subject: result.data.subject,
        message: result.data.message,
        ...(result.data.orderId ? { orderId: Number(result.data.orderId) } : {}),
        ...(result.data.productId ? { productId: Number(result.data.productId) } : {}),
      };

      const created = await createTicket(payload);
      if (selectedFiles.length) {
        await uploadTicketAttachments(
          created.id,
          selectedFiles.map((item) => item.file),
        );
      }
      setSuccessTicket(created);
      selectedFiles.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      setSelectedFiles([]);
      setForm((current) => ({
        ...current,
        subject: "",
        message: "",
        ...(current.type === "ORDER_SUPPORT" || current.type === "PRODUCT_FAULT" || current.type === "WARRANTY"
          ? {}
          : { orderId: "", productId: "" }),
      }));
    } catch (submitError) {
      setError(submitError?.message || "Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.");
    } finally {
      setSubmitting(false);
    }
  }

  return <SupportRequestView availableProducts={availableProducts} applyPromptSuggestion={applyPromptSuggestion} canUploadEvidence={canUploadEvidence} CurrentTypeIcon={CurrentTypeIcon} currentTypeMeta={currentTypeMeta} error={error} form={form} handleFileChange={handleFileChange} handleSubmit={handleSubmit} isTechnicalType={isTechnicalType} loadingOrders={loadingOrders} promptSuggestions={promptSuggestions} recommendedSubject={recommendedSubject} removeSelectedFile={removeSelectedFile} selectedFiles={selectedFiles} selectedOrder={selectedOrder} selectableOrders={selectableOrders} steps={steps} submitting={submitting} successTicket={successTicket} updateField={updateField} />;
}
