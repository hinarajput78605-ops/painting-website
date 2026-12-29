"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tag,
  MessageSquare,
  FolderTree,
  Plus,
  Trash2,
  Edit3,
  Upload,
  LogOut,
  ShieldCheck,
  X,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import type { Product } from "@/lib/db";
import { formatPKR, ORDER_STATUSES, SKIN_TYPES } from "@/lib/format";

type Tab = "overview" | "products" | "categories" | "orders" | "customers" | "coupons" | "reviews";

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  product_count?: number;
}

interface AdminOrder {
  id: number;
  order_number: string;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  payment_method: string;
  payment_status: string;
  order_status: string;
  total_pkr: number;
  created_at: string;
  items: Array<{ id: number; product_name: string; quantity: number; line_total_pkr: number }>;
}

interface AdminCoupon {
  id: number;
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order_pkr: number;
  is_active: number;
  usage_count: number;
}

interface AdminReview {
  id: number;
  product_name: string;
  customer_name: string;
  rating: number;
  title: string;
  comment: string;
  is_approved: number;
}

export default function AdminDashboardPage() {
  const { user, refreshUser, showToast } = useStore();
  const [tab, setTab] = useState<Tab>("overview");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Data state
  const [metrics, setMetrics] = useState<Record<string, number>>({});
  const [ordersByStatus, setOrdersByStatus] = useState<
    Array<{ order_status: string; count: number; revenue: number }>
  >([]);
  const [customers, setCustomers] = useState<
    Array<{
      id: number;
      full_name: string;
      email: string;
      phone: string;
      default_city: string;
      order_count: number;
      total_spent: number;
    }>
  >([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);

  // Product Form Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState("");
  const [pShort, setPShort] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pDiscount, setPDiscount] = useState("");
  const [pCat, setPCat] = useState("face-serums");
  const [pSkinTypes, setPSkinTypes] = useState<string[]>(["Normal", "Dry"]);
  const [pIngredients, setPIngredients] = useState("");
  const [pBenefits, setPBenefits] = useState("");
  const [pHowToUse, setPHowToUse] = useState("");
  const [pSize, setPSize] = useState("50 ml");
  const [pStock, setPStock] = useState("25");
  const [pImage, setPImage] = useState("/images/prod-serum.svg");
  const [pBestseller, setPBestseller] = useState(false);
  const [pFeatured, setPFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Category Form
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Coupon Form
  const [cCode, setCCode] = useState("");
  const [cType, setCType] = useState<"percent" | "fixed">("percent");
  const [cValue, setCValue] = useState("10");
  const [cMin, setCMin] = useState("0");

  const loadAll = useCallback(async () => {
    if (!user || user.role !== "admin") return;
    const [ov, pr, ca, or, co, re] = await Promise.all([
      fetch("/api/admin/overview").then((r) => r.json()),
      fetch("/api/products?limit=50").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/coupons").then((r) => r.json()),
      fetch("/api/reviews?all=1").then((r) => r.json()),
    ]);
    setMetrics(ov.metrics || {});
    setOrdersByStatus(ov.ordersByStatus || []);
    setCustomers(ov.customers || []);
    setProducts(pr.products || []);
    setCategories(ca.categories || []);
    setOrders(or.orders || []);
    setCoupons(co.coupons || []);
    setReviews(re.reviews || []);
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginError(data.error || "Login failed.");
      return;
    }
    if (data.user?.role !== "admin") {
      setLoginError("This account does not have admin privileges.");
      return;
    }
    await refreshUser();
    showToast("Signed in to Admin Dashboard");
  };

  const openNewProduct = () => {
    setEditingProduct(null);
    setPName("");
    setPShort("");
    setPDesc("");
    setPPrice("");
    setPDiscount("");
    setPCat(categories[0]?.slug || "face-serums");
    setPSkinTypes(["Normal", "Dry"]);
    setPIngredients("");
    setPBenefits("");
    setPHowToUse("");
    setPSize("50 ml");
    setPStock("25");
    setPImage("/images/prod-serum.svg");
    setPBestseller(false);
    setPFeatured(false);
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setPName(p.name);
    setPShort(p.short_description);
    setPDesc(p.description);
    setPPrice(String(p.price_pkr));
    setPDiscount(p.discount_price_pkr ? String(p.discount_price_pkr) : "");
    setPCat(p.category_slug);
    setPSkinTypes(p.skin_types);
    setPIngredients(p.ingredients);
    setPBenefits(p.benefits.join("\n"));
    setPHowToUse(p.how_to_use);
    setPSize(p.size_label);
    setPStock(String(p.stock_qty));
    setPImage(p.images[0] || "/images/prod-serum.svg");
    setPBestseller(p.is_bestseller);
    setPFeatured(p.is_featured);
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setPImage(data.url);
        showToast("Image uploaded");
      } else {
        showToast(data.error || "Upload failed");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: pName,
      short_description: pShort,
      description: pDesc || pShort,
      price_pkr: Number(pPrice),
      discount_price_pkr: pDiscount ? Number(pDiscount) : null,
      category_slug: pCat,
      skin_types: pSkinTypes,
      ingredients: pIngredients,
      benefits: pBenefits
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      how_to_use: pHowToUse,
      size_label: pSize,
      stock_qty: Number(pStock),
      images: [pImage],
      is_bestseller: pBestseller,
      is_featured: pFeatured,
    };

    const url = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";
    const method = editingProduct ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setProductModalOpen(false);
      showToast(editingProduct ? "Product updated" : "Product created");
      loadAll();
    } else {
      const data = await res.json();
      showToast(data.error || "Failed to save product");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Product deleted");
      loadAll();
    }
  };

  const handleOrderStatus = async (orderId: number, order_status: string, payment_status: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_status, payment_status }),
    });
    if (res.ok) {
      showToast("Order updated");
      loadAll();
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: catName, description: catDesc }),
    });
    if (res.ok) {
      setCatName("");
      setCatDesc("");
      showToast("Category added");
      loadAll();
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: cCode,
        discount_type: cType,
        discount_value: Number(cValue),
        min_order_pkr: Number(cMin),
      }),
    });
    if (res.ok) {
      setCCode("");
      showToast("Coupon created");
      loadAll();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl p-8 border border-[#E7DFD4] shadow-sm space-y-5">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F2ECE4] flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="w-6 h-6 text-[#637A67]" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-[#23201E]">Admin Portal</h1>
            <p className="text-xs text-[#6E665E] mt-1">
              Sign in with your store administrator credentials.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#6E665E] mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@soleneskin.pk"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E665E] mb-1">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67] transition-colors"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="pt-4 border-t border-[#E7DFD4] text-[11px] text-[#6E665E]">
            Demo Admin: <span className="font-medium text-[#23201E]">admin@soleneskin.pk</span> /{" "}
            <span className="font-medium text-[#23201E]">Admin@1234</span>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "customers", label: "Customers", icon: Users },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "reviews", label: "Reviews", icon: MessageSquare },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E7DFD4]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#637A67]">
            Store Management
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23201E]">
            Solène Admin Dashboard
          </h1>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D8CEC1] text-xs font-medium hover:bg-[#F2ECE4]"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition-colors ${
                tab === t.id
                  ? "bg-[#23201E] text-[#FAF8F5]"
                  : "bg-white border border-[#E7DFD4] text-[#23201E] hover:bg-[#F2ECE4]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white rounded-3xl p-6 border border-[#E7DFD4]">
                <p className="text-xs text-[#6E665E]">Total Revenue</p>
                <p className="font-serif text-3xl font-semibold text-[#23201E] mt-1">
                  {formatPKR(metrics.total_revenue || 0)}
                </p>
              </div>
              <div className="bg-white rounded-3xl p-6 border border-[#E7DFD4]">
                <p className="text-xs text-[#6E665E]">Total Orders</p>
                <p className="font-serif text-3xl font-semibold text-[#23201E] mt-1">
                  {metrics.total_orders || 0}
                </p>
                <p className="text-xs text-[#637A67] mt-1">
                  {metrics.pending_orders || 0} pending
                </p>
              </div>
              <div className="bg-white rounded-3xl p-6 border border-[#E7DFD4]">
                <p className="text-xs text-[#6E665E]">Active Products</p>
                <p className="font-serif text-3xl font-semibold text-[#23201E] mt-1">
                  {metrics.total_products || 0}
                </p>
                <p className="text-xs text-amber-700 mt-1">
                  {metrics.low_stock_count || 0} low stock (≤10)
                </p>
              </div>
              <div className="bg-white rounded-3xl p-6 border border-[#E7DFD4]">
                <p className="text-xs text-[#6E665E]">Customers & Subscribers</p>
                <p className="font-serif text-3xl font-semibold text-[#23201E] mt-1">
                  {metrics.customer_count || 0}
                </p>
                <p className="text-xs text-[#6E665E] mt-1">
                  {metrics.subscribers_count || 0} newsletter signups
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#E7DFD4]">
              <h2 className="font-serif text-2xl font-semibold mb-4">Sales by Order Status</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {ordersByStatus.map((row) => (
                  <div key={row.order_status} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7DFD4]">
                    <p className="text-xs font-semibold text-[#6E665E]">{row.order_status}</p>
                    <p className="text-xl font-semibold text-[#23201E] mt-1">{row.count}</p>
                    <p className="text-xs text-[#637A67] mt-0.5">{formatPKR(row.revenue)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="font-serif text-2xl font-semibold">
                Products ({products.length})
              </h2>
              <button
                onClick={openNewProduct}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#23201E] text-[#FAF8F5] text-xs font-semibold hover:bg-[#637A67]"
              >
                <Plus className="w-4 h-4" />
                Add Product
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-[#E7DFD4] overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF8F5] border-b border-[#E7DFD4] text-xs uppercase text-[#6E665E]">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE4]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0] || "/images/prod-serum.svg"}
                            alt=""
                            className="w-11 h-11 rounded-xl object-cover bg-[#F2ECE4]"
                          />
                          <div>
                            <p className="font-medium text-[#23201E]">{p.name}</p>
                            <p className="text-xs text-[#6E665E]">{p.size_label}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-xs text-[#6E665E]">{p.category_slug}</td>
                      <td className="p-4">
                        <span className="font-semibold">
                          {formatPKR(p.discount_price_pkr ?? p.price_pkr)}
                        </span>
                        {p.discount_price_pkr && (
                          <span className="block text-xs text-[#6E665E] line-through">
                            {formatPKR(p.price_pkr)}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            p.stock_qty <= 10
                              ? "bg-amber-100 text-amber-800"
                              : "bg-[#8FA893]/20 text-[#5F7864]"
                          }`}
                        >
                          {p.stock_qty} in stock
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => openEditProduct(p)}
                          className="p-2 rounded-full hover:bg-[#F2ECE4] text-[#23201E]"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-2 rounded-full hover:bg-rose-50 text-rose-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "categories" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateCategory}
              className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#E7DFD4] space-y-4 h-fit"
            >
              <h2 className="font-serif text-2xl font-semibold">Add Category</h2>
              <div>
                <label className="block text-xs text-[#6E665E] mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Eye Creams"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6E665E] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#23201E] text-white text-xs font-semibold"
              >
                Create Category
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-3xl p-5 border border-[#E7DFD4] flex items-center justify-between gap-3"
                >
                  <div>
                    <h3 className="font-serif text-xl font-semibold">{c.name}</h3>
                    <p className="text-xs text-[#6E665E]">
                      /{c.slug} • {c.product_count ?? 0} products
                    </p>
                  </div>
                  <button
                    onClick={async () => {
                      await fetch(`/api/categories?id=${c.id}`, { method: "DELETE" });
                      loadAll();
                    }}
                    className="p-2 rounded-full hover:bg-rose-50 text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold">Orders ({orders.length})</h2>
            {orders.map((o) => (
              <div
                key={o.id}
                className="bg-white rounded-3xl p-6 border border-[#E7DFD4] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-[#23201E]">{o.order_number}</p>
                    <p className="text-xs text-[#6E665E]">
                      {o.customer_name} • {o.phone} • {o.city}
                    </p>
                    <p className="text-xs text-[#6E665E]">{o.address}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={o.order_status}
                      onChange={(e) => handleOrderStatus(o.id, e.target.value, o.payment_status)}
                      className="px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7DFD4] text-xs font-medium"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <select
                      value={o.payment_status}
                      onChange={(e) => handleOrderStatus(o.id, o.order_status, e.target.value)}
                      className="px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7DFD4] text-xs font-medium"
                    >
                      <option value="Pending">Payment: Pending</option>
                      <option value="Paid">Payment: Paid</option>
                    </select>

                    <span className="font-semibold text-sm text-[#637A67]">
                      {formatPKR(o.total_pkr)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F2ECE4] text-xs text-[#6E665E] flex flex-wrap gap-4">
                  {o.items.map((it) => (
                    <span key={it.id}>
                      {it.product_name} × {it.quantity} ({formatPKR(it.line_total_pkr)})
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "customers" && (
          <div className="bg-white rounded-3xl border border-[#E7DFD4] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F5] border-b border-[#E7DFD4] text-xs uppercase text-[#6E665E]">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">City</th>
                  <th className="p-4">Orders</th>
                  <th className="p-4">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE4]">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4">
                      <p className="font-medium text-[#23201E]">{c.full_name}</p>
                      <p className="text-xs text-[#6E665E]">{c.email}</p>
                    </td>
                    <td className="p-4 text-xs">{c.phone || "—"}</td>
                    <td className="p-4 text-xs">{c.default_city || "—"}</td>
                    <td className="p-4">{c.order_count}</td>
                    <td className="p-4 font-semibold text-[#637A67]">
                      {formatPKR(c.total_spent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "coupons" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateCoupon}
              className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#E7DFD4] space-y-4 h-fit"
            >
              <h2 className="font-serif text-2xl font-semibold">Create Coupon</h2>
              <div>
                <label className="block text-xs text-[#6E665E] mb-1">Code</label>
                <input
                  type="text"
                  required
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value.toUpperCase())}
                  placeholder="SPRING20"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#6E665E] mb-1">Type</label>
                  <select
                    value={cType}
                    onChange={(e) => setCType(e.target.value as "percent" | "fixed")}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
                  >
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed (PKR)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#6E665E] mb-1">Value</label>
                  <input
                    type="number"
                    required
                    value={cValue}
                    onChange={(e) => setCValue(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#6E665E] mb-1">Min Order (PKR)</label>
                <input
                  type="number"
                  value={cMin}
                  onChange={(e) => setCMin(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#23201E] text-white text-xs font-semibold"
              >
                Create Coupon
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {coupons.map((cp) => (
                <div
                  key={cp.id}
                  className="bg-white rounded-3xl p-5 border border-[#E7DFD4] flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-[#23201E]">{cp.code}</p>
                    <p className="text-xs text-[#6E665E]">
                      {cp.discount_type === "percent"
                        ? `${cp.discount_value}% OFF`
                        : `${formatPKR(cp.discount_value)} OFF`}{" "}
                      • Min {formatPKR(cp.min_order_pkr)} • Used {cp.usage_count} times
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={async () => {
                        await fetch("/api/coupons", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: cp.id, is_active: !cp.is_active }),
                        });
                        loadAll();
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        cp.is_active
                          ? "bg-[#8FA893]/20 text-[#5F7864]"
                          : "bg-[#F2ECE4] text-[#6E665E]"
                      }`}
                    >
                      {cp.is_active ? "Active" : "Paused"}
                    </button>
                    <button
                      onClick={async () => {
                        await fetch(`/api/coupons?id=${cp.id}`, { method: "DELETE" });
                        loadAll();
                      }}
                      className="p-2 rounded-full hover:bg-rose-50 text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "reviews" && (
          <div className="space-y-3">
            {reviews.map((rv) => (
              <div
                key={rv.id}
                className="bg-white rounded-3xl p-5 border border-[#E7DFD4] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-[#637A67]">{rv.product_name}</p>
                  <p className="font-medium text-sm text-[#23201E] mt-0.5">
                    {rv.customer_name} • {rv.rating}/5 ★ {rv.title ? `— "${rv.title}"` : ""}
                  </p>
                  <p className="text-xs text-[#6E665E] mt-1">{rv.comment}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      await fetch("/api/reviews", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: rv.id, is_approved: !rv.is_approved }),
                      });
                      loadAll();
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      rv.is_approved
                        ? "bg-[#8FA893]/20 text-[#5F7864]"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {rv.is_approved ? "Approved" : "Hidden"}
                  </button>
                  <button
                    onClick={async () => {
                      await fetch(`/api/reviews?id=${rv.id}`, { method: "DELETE" });
                      loadAll();
                    }}
                    className="p-2 rounded-full hover:bg-rose-50 text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#23201E]/50 backdrop-blur-xs"
            onClick={() => setProductModalOpen(false)}
          />
          <div className="relative z-10 bg-[#FAF8F5] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-[#E7DFD4] shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E7DFD4]">
              <h2 className="font-serif text-2xl font-semibold">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#F2ECE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6E665E] mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E665E] mb-1">Category *</label>
                  <select
                    value={pCat}
                    onChange={(e) => setPCat(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6E665E] mb-1">Short Description *</label>
                <input
                  type="text"
                  required
                  value={pShort}
                  onChange={(e) => setPShort(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-[#6E665E] mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-[#6E665E] mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E665E] mb-1">Discount PKR</label>
                  <input
                    type="number"
                    value={pDiscount}
                    onChange={(e) => setPDiscount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E665E] mb-1">Stock Qty</label>
                  <input
                    type="number"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E665E] mb-1">Size</label>
                  <input
                    type="text"
                    value={pSize}
                    onChange={(e) => setPSize(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6E665E] mb-1">Product Image</label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    className="flex-1 px-4 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                  />
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F2ECE4] text-xs font-semibold cursor-pointer hover:bg-[#E7DFD4]">
                    <Upload className="w-4 h-4" />
                    {uploading ? "Uploading..." : "Upload"}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6E665E] mb-1">Suitable Skin Types</label>
                <div className="flex flex-wrap gap-2">
                  {SKIN_TYPES.map((st) => {
                    const active = pSkinTypes.includes(st);
                    return (
                      <button
                        type="button"
                        key={st}
                        onClick={() =>
                          setPSkinTypes((prev) =>
                            active ? prev.filter((x) => x !== st) : [...prev, st]
                          )
                        }
                        className={`px-3 py-1 rounded-full text-xs border ${
                          active
                            ? "bg-[#637A67] text-white border-[#637A67]"
                            : "bg-white border-[#E7DFD4]"
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6E665E] mb-1">Ingredients</label>
                <textarea
                  rows={2}
                  value={pIngredients}
                  onChange={(e) => setPIngredients(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-[#6E665E] mb-1">
                  Benefits (one per line)
                </label>
                <textarea
                  rows={2}
                  value={pBenefits}
                  onChange={(e) => setPBenefits(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-[#6E665E] mb-1">How to Use</label>
                <textarea
                  rows={2}
                  value={pHowToUse}
                  onChange={(e) => setPHowToUse(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-white border border-[#E7DFD4] text-sm"
                />
              </div>

              <div className="flex gap-5 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={pBestseller}
                    onChange={(e) => setPBestseller(e.target.checked)}
                  />
                  Mark as Bestseller
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                  />
                  Mark as Featured
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67]"
              >
                {editingProduct ? "Save Changes" : "Create Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
