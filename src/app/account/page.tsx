"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { User, Package, LogOut, ShieldCheck } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPKR } from "@/lib/format";

interface OrderRecord {
  id: number;
  order_number: string;
  order_status: string;
  payment_method: string;
  total_pkr: number;
  created_at: string;
  items: Array<{
    id: number;
    product_name: string;
    quantity: number;
    line_total_pkr: number;
  }>;
}

export default function AccountPage() {
  const { user, refreshUser, showToast } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [profileAddress, setProfileAddress] = useState("");
  const [profileCity, setProfileCity] = useState("");
  const [profilePostal, setProfilePostal] = useState("");
  const [profilePhone, setProfilePhone] = useState("");

  useEffect(() => {
    if (user) {
      setProfileAddress(user.default_address || "");
      setProfileCity(user.default_city || "");
      setProfilePostal(user.default_postal_code || "");
      setProfilePhone(user.phone || "");
      fetch("/api/orders")
        .then((r) => r.json())
        .then((d) => setOrders(d.orders || []))
        .catch(() => {});
    }
  }, [user]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email, password }
            : { full_name: fullName, email, phone, password }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      await refreshUser();
      showToast(`Welcome${data.user?.full_name ? `, ${data.user.full_name}` : ""}!`);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: profilePhone,
        default_address: profileAddress,
        default_city: profileCity,
        default_postal_code: profilePostal,
      }),
    });
    if (res.ok) {
      await refreshUser();
      showToast("Saved shipping preferences.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    setOrders([]);
    showToast("Signed out.");
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 lg:py-20">
        <div className="bg-white rounded-3xl p-8 border border-[#E7DFD4] shadow-sm">
          <div className="text-center mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#637A67]">
              Solène Account
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#23201E] mt-1">
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </h1>
          </div>

          <div className="flex rounded-full bg-[#FAF8F5] p-1 border border-[#E7DFD4] mb-6">
            <button
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 py-2 rounded-full text-xs font-semibold transition-colors ${
                mode === "login" ? "bg-[#23201E] text-white" : "text-[#6E665E]"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex-1 py-2 rounded-full text-xs font-semibold transition-colors ${
                mode === "register" ? "bg-[#23201E] text-white" : "text-[#6E665E]"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#6E665E] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E665E] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#6E665E] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6E665E] mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67] transition-colors"
            >
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E7DFD4] text-[11px] text-[#6E665E] space-y-1">
            <p className="font-semibold text-[#23201E]">Demo Accounts:</p>
            <p>Customer: ayesha@example.com / Customer@123</p>
            <p>Admin: admin@soleneskin.pk / Admin@1234</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E7DFD4]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#637A67]">
            My Account
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23201E]">
            Hello, {user.full_name}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#637A67] text-white text-xs font-semibold"
            >
              <ShieldCheck className="w-4 h-4" />
              Open Admin Dashboard
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D8CEC1] text-xs font-medium hover:bg-[#F2ECE4]"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Saved Shipping Info */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#E7DFD4] space-y-4 h-fit"
        >
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#637A67]" />
            <h2 className="font-serif text-2xl font-semibold">Saved Shipping</h2>
          </div>
          <div>
            <label className="block text-xs text-[#6E665E] mb-1">Email</label>
            <input
              type="text"
              disabled
              value={user.email}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F2ECE4]/60 border border-[#E7DFD4] text-sm text-[#6E665E]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6E665E] mb-1">Phone</label>
            <input
              type="text"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6E665E] mb-1">Address</label>
            <input
              type="text"
              value={profileAddress}
              onChange={(e) => setProfileAddress(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#6E665E] mb-1">City</label>
              <input
                type="text"
                value={profileCity}
                onChange={(e) => setProfileCity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E665E] mb-1">Postal Code</label>
              <input
                type="text"
                value={profilePostal}
                onChange={(e) => setProfilePostal(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#23201E] text-[#FAF8F5] text-xs font-semibold hover:bg-[#637A67] transition-colors"
          >
            Save Preferences
          </button>
        </form>

        {/* Order History */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#637A67]" />
            <h2 className="font-serif text-2xl font-semibold">Order History</h2>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border border-[#E7DFD4] text-center text-sm text-[#6E665E]">
              You haven&apos;t placed any orders yet.{" "}
              <Link href="/shop" className="text-[#637A67] underline">
                Start shopping
              </Link>
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-3xl p-6 border border-[#E7DFD4] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#23201E]">{ord.order_number}</p>
                    <p className="text-xs text-[#6E665E]">
                      {new Date(ord.created_at).toLocaleDateString()} • {ord.payment_method}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-[#F2ECE4] text-xs font-semibold text-[#23201E]">
                      {ord.order_status}
                    </span>
                    <span className="font-semibold text-sm text-[#637A67]">
                      {formatPKR(ord.total_pkr)}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#F2ECE4] space-y-1 text-xs text-[#6E665E]">
                  {ord.items.map((it) => (
                    <div key={it.id} className="flex justify-between">
                      <span>
                        {it.product_name} × {it.quantity}
                      </span>
                      <span>{formatPKR(it.line_total_pkr)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
