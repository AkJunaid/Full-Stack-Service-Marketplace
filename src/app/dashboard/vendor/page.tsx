"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, getToken, getUser } from "@/lib/fetcher";

interface VendorService {
  id: string;
  name: string;
  price: number;
  duration: number | null;
  isActive: boolean;
  _count?: { orders: number };
  category: { name: string };
}

interface VendorOrder {
  id: string;
  status: string;
  totalAmount: number;
  notes: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string; phone: string | null };
  service: { id: string; name: string };
}

export default function VendorDashboard() {
  const router = useRouter();
  const [services, setServices] = useState<VendorService[]>([]);
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"services" | "orders">("services");
  const token = getToken();
  const user = getUser();

  useEffect(() => {
    if (!token) { router.push("/auth/login"); return; }
    async function load() {
      const [svcRes, ordRes] = await Promise.all([
        apiFetch<{ services: VendorService[] }>(`/api/services?vendorId=${user?.id}`),
        apiFetch<{ orders: VendorOrder[] }>("/api/orders"),
      ]);
      if (svcRes.success && svcRes.data) setServices(svcRes.data.services);
      if (ordRes.success && ordRes.data) setOrders(ordRes.data.orders);
      setLoading(false);
    }
    load();
  }, [token, router, user?.id]);

  const updateOrderStatus = async (orderId: string, status: string) => {
    const res = await apiFetch(`/api/orders/${orderId}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    if (res.success) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    }
  };

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    IN_PROGRESS: "bg-purple-100 text-purple-700",
    COMPLETED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-40 bg-gray-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  // Redirect if not vendor
  if (user?.role !== "VENDOR" && user?.role !== "ADMIN") {
    router.push("/");
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vendor Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user && user.name ? String(user.name) : "Vendor"}</p>
        </div>
        <Link
          href="/dashboard/vendor/services/new"
          className="px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors text-sm"
        >
          + Add New Service
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Total Services</p>
          <p className="text-2xl font-bold text-gray-900">{services.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Active Services</p>
          <p className="text-2xl font-bold text-green-600">{services.filter((s) => s.isActive).length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Total Orders</p>
          <p className="text-2xl font-bold text-indigo-600">{orders.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6 w-fit">
        <button
          onClick={() => setActiveTab("services")}
          className={`px-5 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === "services" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          My Services
        </button>
        <button
          onClick={() => setActiveTab("orders")}
          className={`px-5 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === "orders" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Received Orders
        </button>
      </div>

      {/* Services Tab */}
      {activeTab === "services" && (
        <>
          {services.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <p className="text-gray-500 mb-4">You haven&apos;t added any services yet.</p>
              <Link
                href="/dashboard/vendor/services/new"
                className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors"
              >
                Add Your First Service
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {services.map((service) => (
                <div key={service.id} className="bg-white rounded-xl border border-gray-100 p-5 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{service.name}</h3>
                      {service.isActive ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Active</span>
                      ) : (
                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Inactive</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      ${service.price.toFixed(2)} | {service.duration ? `${service.duration} min` : "No duration"} | {service.category.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/vendor/services/${service.id}/edit`}
                      className="px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <>
          {orders.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <p className="text-gray-500">No orders received yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-white rounded-xl border border-gray-100 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{order.service.name}</h3>
                      <p className="text-sm text-gray-500">
                        Client: {order.user.name} ({order.user.email})
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString()} | ${order.totalAmount.toFixed(2)}
                      </p>
                    </div>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        statusColors[order.status] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    {order.status === "PENDING" && (
                      <button
                        onClick={() => updateOrderStatus(order.id, "CONFIRMED")}
                        className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Confirm
                      </button>
                    )}
                    {order.status === "CONFIRMED" && (
                      <button
                        onClick={() => updateOrderStatus(order.id, "IN_PROGRESS")}
                        className="px-4 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        Start Work
                      </button>
                    )}
                    {order.status === "IN_PROGRESS" && (
                      <button
                        onClick={() => updateOrderStatus(order.id, "COMPLETED")}
                        className="px-4 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Mark Complete
                      </button>
                    )}
                    {(order.status === "PENDING" || order.status === "CONFIRMED") && (
                      <button
                        onClick={() => updateOrderStatus(order.id, "CANCELLED")}
                        className="px-4 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
