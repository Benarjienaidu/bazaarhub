"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  IndianRupee,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Category, Coupon, Order, OrderStatus, Product } from "@/lib/types";
import { formatINR, getStatusBadgeColor } from "@/lib/utils";
import { useCart } from "./CartProvider";

type SpecRow = { key: string; value: string };

const PRESET_IMAGES = [
  { label: "Smartphone", url: "/products/smartphone.svg" },
  { label: "Headphones", url: "/products/headphones.svg" },
  { label: "Laptop", url: "/products/laptop.svg" },
  { label: "Smartwatch", url: "/products/watch.svg" },
  { label: "Shirt", url: "/products/shirt.svg" },
  { label: "Dress", url: "/products/dress.svg" },
  { label: "Shoes", url: "/products/shoes.svg" },
  { label: "Cookware", url: "/products/cookware.svg" },
  { label: "Table Lamp", url: "/products/lamp.svg" },
  { label: "Air Fryer", url: "/products/airfryer.svg" },
  { label: "Skincare Serum", url: "/products/serum.svg" },
  { label: "Dumbbell", url: "/products/dumbbell.svg" },
  { label: "Book", url: "/products/book.svg" },
  { label: "Groceries", url: "/products/grocery.svg" },
];

export function AdminDashboardClient({
  initialProducts,
  initialCategories,
  initialOrders,
  initialCoupons,
  demoMode,
}: {
  initialProducts: Product[];
  initialCategories: Category[];
  initialOrders: Order[];
  initialCoupons: Coupon[];
  demoMode: boolean;
}) {
  const { showToast } = useCart();
  const [tab, setTab] = useState<"products" | "orders" | "coupons">("products");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    brand: "",
    category_id: initialCategories[0]?.id ?? "",
    short_description: "",
    description: "",
    price: "",
    mrp: "",
    gst_rate: "18",
    stock: "20",
    image_url: "/products/smartphone.svg",
    highlightsText: "",
    is_featured: false,
    is_deal: false,
    is_active: true,
  });
  const [specRows, setSpecRows] = useState<SpecRow[]>([
    { key: "Brand", value: "" },
    { key: "Warranty", value: "1 Year" },
  ]);

  const stats = useMemo(() => {
    const revenue = orders
      .filter((o) => o.order_status !== "cancelled")
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const lowStock = products.filter((p) => p.stock < 20).length;
    return {
      revenue,
      orderCount: orders.length,
      productCount: products.length,
      lowStock,
    };
  }, [orders, products]);

  const openCreateModal = () => {
    setEditing(null);
    setFormError(null);
    setForm({
      title: "",
      brand: "",
      category_id: initialCategories[0]?.id ?? "",
      short_description: "",
      description: "",
      price: "",
      mrp: "",
      gst_rate: "18",
      stock: "20",
      image_url: "/products/smartphone.svg",
      highlightsText: "",
      is_featured: false,
      is_deal: false,
      is_active: true,
    });
    setSpecRows([
      { key: "Material / Spec", value: "" },
      { key: "Warranty / Shelf Life", value: "1 Year" },
    ]);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditing(p);
    setFormError(null);
    setForm({
      title: p.title,
      brand: p.brand,
      category_id: p.category_id,
      short_description: p.short_description,
      description: p.description,
      price: String(p.price),
      mrp: String(p.mrp),
      gst_rate: String(p.gst_rate),
      stock: String(p.stock),
      image_url: p.images[0] || "/products/smartphone.svg",
      highlightsText: (p.highlights ?? []).join("\n"),
      is_featured: p.is_featured,
      is_deal: p.is_deal,
      is_active: p.is_active,
    });
    const rows = Object.entries(p.specs || {}).map(([key, value]) => ({
      key,
      value,
    }));
    setSpecRows(rows.length > 0 ? rows : [{ key: "", value: "" }]);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Upload failed");
      } else {
        setForm((prev) => ({ ...prev, image_url: data.url }));
        showToast("Image uploaded to Supabase Storage!");
      }
    } catch {
      setFormError("Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    const specs: Record<string, string> = {};
    specRows.forEach((row) => {
      if (row.key.trim() && row.value.trim()) {
        specs[row.key.trim()] = row.value.trim();
      }
    });

    const payload = {
      category_id: form.category_id,
      brand: form.brand.trim(),
      title: form.title.trim(),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      mrp: Math.max(Number(form.mrp || form.price), Number(form.price)),
      gst_rate: Number(form.gst_rate || 18),
      stock: Number(form.stock || 0),
      images: [form.image_url.trim() || "/products/smartphone.svg"],
      highlights: form.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      specs,
      is_featured: form.is_featured,
      is_deal: form.is_deal,
      is_active: form.is_active,
    };

    try {
      const url = editing ? `/api/products/${editing.id}` : "/api/products";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not save product.");
        return;
      }

      if (editing) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editing.id ? { ...p, ...data.product } : p))
        );
        showToast("Product updated!");
      } else {
        setProducts((prev) => [data.product, ...prev]);
        showToast("New product added to catalog!");
      }
      setModalOpen(false);
    } catch {
      setFormError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product removed", "info");
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    order_status: OrderStatus
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status } : o))
      );
      showToast(`Order marked as ${order_status}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            {demoMode
              ? "Demo Mode — changes are stored in memory until you connect Supabase."
              : "Connected to live Supabase PostgreSQL & Storage."}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total Sales",
            value: formatINR(stats.revenue),
            icon: IndianRupee,
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "Total Orders",
            value: String(stats.orderCount),
            icon: ShoppingBag,
            color: "bg-blue-50 text-blue-600",
          },
          {
            label: "Catalog Products",
            value: String(stats.productCount),
            icon: Package,
            color: "bg-indigo-50 text-indigo-600",
          },
          {
            label: "Low Stock (<20)",
            value: String(stats.lowStock),
            icon: AlertTriangle,
            color: "bg-amber-50 text-amber-600",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${kpi.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p className="text-xl font-extrabold text-slate-900">{kpi.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab("products")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === "products"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Package className="h-4 w-4" />
          Products ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === "orders"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("coupons")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === "coupons"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Tag className="h-4 w-4" />
          Coupons ({initialCoupons.length})
        </button>
      </div>

      {/* Products Table */}
      {tab === "products" ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price / MRP</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Flags</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images[0] || "/products/smartphone.svg"}
                        alt={p.title}
                        className="h-11 w-11 shrink-0 rounded-lg bg-slate-100 object-contain p-1"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">{p.title}</p>
                        <p className="text-xs text-slate-500">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-600">
                    {p.category_name ||
                      initialCategories.find((c) => c.id === p.category_id)?.name ||
                      "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-slate-900">
                      {formatINR(p.price)}
                    </span>
                    <span className="ml-1.5 text-xs text-slate-400 line-through">
                      {formatINR(p.mrp)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        p.stock < 20
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.is_deal ? (
                        <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                          DEAL
                        </span>
                      ) : null}
                      {p.is_featured ? (
                        <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                          FEATURED
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="rounded-lg p-2 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                        aria-label="Edit product"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="rounded-lg p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Orders Table */}
      {tab === "orders" ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-bold text-slate-900">
                      {o.order_number}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {new Date(o.created_at).toLocaleDateString("en-IN")}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{o.customer_name}</p>
                    <p className="text-xs text-slate-500">{o.customer_email}</p>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {formatINR(o.total_amount)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${getStatusBadgeColor(
                        o.payment_status
                      )}`}
                    >
                      {o.payment_method} · {o.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.order_status}
                      onChange={(e) =>
                        handleUpdateOrderStatus(o.id, e.target.value as OrderStatus)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-blue-500"
                    >
                      {[
                        "pending",
                        "confirmed",
                        "packed",
                        "shipped",
                        "delivered",
                        "cancelled",
                      ].map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Coupons */}
      {tab === "coupons" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {initialCoupons.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-blue-50 px-3 py-1 font-mono text-sm font-extrabold text-blue-700">
                  {c.code}
                </span>
                <span className="text-xs font-semibold text-emerald-700">
                  {c.is_active ? "Active" : "Paused"}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-600">{c.description}</p>
              <p className="mt-2 text-xs text-slate-400">
                Min order: {formatINR(c.min_order_amount)} · Used {c.used_count} times
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {/* Add / Edit Product Modal */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editing ? "Edit Product" : "Add Any Product to Catalog"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Product Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Sony WH-1000XM5 Headphones or Organic Basmati Rice 5kg"
                    className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Category *
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      setForm({ ...form, category_id: e.target.value })
                    }
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
                  >
                    {initialCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Brand *
                  </label>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="e.g. Sony, Nike, Prestige"
                    className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Selling Price (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    MRP (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Stock Quantity *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    GST Rate (%)
                  </label>
                  <select
                    value={form.gst_rate}
                    onChange={(e) => setForm({ ...form, gst_rate: e.target.value })}
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none"
                  >
                    {["0", "5", "12", "18", "28"].map((g) => (
                      <option key={g} value={g}>
                        {g}% GST
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Image Picker + Supabase Upload */}
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <label className="block text-xs font-bold text-slate-700">
                  Product Image (Paste URL, pick icon, or upload to Supabase Storage)
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={form.image_url}
                    onChange={(e) =>
                      setForm({ ...form, image_url: e.target.value })
                    }
                    placeholder="https://... or /products/..."
                    className="h-10 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-xs outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload File"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setForm({ ...form, image_url: img.url })}
                      className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                        form.image_url === img.url
                          ? "bg-blue-600 text-white"
                          : "border border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Short Summary
                </label>
                <input
                  value={form.short_description}
                  onChange={(e) =>
                    setForm({ ...form, short_description: e.target.value })
                  }
                  placeholder="One-line highlight shown on product cards"
                  className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Highlights (one bullet per line)
                </label>
                <textarea
                  rows={2}
                  value={form.highlightsText}
                  onChange={(e) =>
                    setForm({ ...form, highlightsText: e.target.value })
                  }
                  placeholder={"100% Genuine\n1 Year Warranty"}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* Dynamic Specifications JSONB Editor */}
              <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Dynamic Specifications (works for any product type!)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSpecRows((prev) => [...prev, { key: "", value: "" }])
                    }
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    + Add Spec Row
                  </button>
                </div>
                {specRows.map((row, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      value={row.key}
                      onChange={(e) =>
                        setSpecRows((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, key: e.target.value } : r
                          )
                        )
                      }
                      placeholder="e.g. RAM / Fabric / Weight"
                      className="h-9 flex-1 rounded-lg border border-slate-300 px-2.5 text-xs outline-none"
                    />
                    <input
                      value={row.value}
                      onChange={(e) =>
                        setSpecRows((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, value: e.target.value } : r
                          )
                        )
                      }
                      placeholder="e.g. 8 GB / Cotton / 500 g"
                      className="h-9 flex-1 rounded-lg border border-slate-300 px-2.5 text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSpecRows((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="px-2 text-slate-400 hover:text-rose-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({ ...form, is_featured: e.target.checked })
                    }
                  />
                  Show in Featured
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_deal}
                    onChange={(e) =>
                      setForm({ ...form, is_deal: e.target.checked })
                    }
                  />
                  Show in Today&apos;s Deals
                </label>
              </div>

              {formError ? (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {formError}
                </p>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : editing ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
