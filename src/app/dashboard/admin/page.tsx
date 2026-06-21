"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, getToken, getUser } from "@/lib/fetcher";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Service {
  id: string;
  name: string;
  price: number;
  isActive: boolean;
  vendor: { name: string };
  category: { name: string };
}

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  user: { name: string };
  service: { name: string };
}

export default function AdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const token = getToken();
  const user = getUser();

  useEffect(() => {
    if (!token) { router.push("/auth/login"); return; }
    if (!user || user.role !== "ADMIN") { router.push("/"); return; }

    async function load() {
      const [usrRes, svcRes, ordRes] = await Promise.all([
        apiFetch<{ users: User[] }>("/api/users"),
        apiFetch<{ services: Service[]; pagination: Record<string, unknown> }>("/api/services"),
        apiFetch<{ orders: Order[] }>("/api/orders"),
      ]);
      if (usrRes.success && usrRes.data) setUsers(usrRes.data.users);
      if (svcRes.success && svcRes.data) setServices(svcRes.data.services);
      if (ordRes.success && ordRes.data) setOrders(ordRes.data.orders);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, router, user?.role]);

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

  const pendingOrders = orders.filter((o) => o.status === "PENDING").length;
  const revenue = orders
    .filter((o) => o.status === "COMPLETED")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Platform overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Total Users</p>
          <p className="text-2xl font-bold text-gray-900">{users.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Total Services</p>
          <p className="text-2xl font-bold text-indigo-600">{services.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Pending Orders</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingOrders}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Revenue</p>
          <p className="text-2xl font-bold text-green-600">${revenue.toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Recent Orders</h2>
          {orders.length === 0 ? (
            <p className="text-gray-500 text-sm">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 10).map((order) => (
                <div key={order.id} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-gray-900 font-medium">{order.service.name}</span>
                    <span className="text-gray-400 ml-2">by {order.user.name}</span>
                  </div>
                  <span className="font-medium">${order.totalAmount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Services */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Active Services</h2>
          {services.length === 0 ? (
            <p className="text-gray-500 text-sm">No services yet.</p>
          ) : (
            <div className="space-y-3">
              {services.filter((s) => s.isActive).slice(0, 10).map((svc) => (
                <div key={svc.id} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-gray-900 font-medium">{svc.name}</span>
                    <span className="text-gray-400 ml-2">{svc.vendor.name}</span>
                  </div>
                  <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded">{svc.category.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
