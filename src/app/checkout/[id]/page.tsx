"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, getToken } from "@/lib/fetcher";

interface Order {
  id: string;
  totalAmount: number;
  status: string;
  notes: string | null;
  service: {
    id: string;
    name: string;
    price: number;
    imageUrl: string | null;
    description: string | null;
  };
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  payment: null | {
    status: string;
    method: string;
    transactionId: string | null;
  };
}

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const token = getToken();

  useEffect(() => {
    if (!token) {
      router.push("/auth/login");
      return;
    }
    async function load() {
      const res = await apiFetch<{ order: Order }>(`/api/orders/${params.id}`);
      if (res.success && res.data) {
        setOrder(res.data.order);
      }
      setLoading(false);
    }
    load();
  }, [params.id, token, router]);

  const handlePayment = async () => {
    setProcessing(true);
    const res = await apiFetch<{ payment: Record<string, unknown>; message: string }>("/api/payment/process", {
      method: "POST",
      body: JSON.stringify({ orderId: params.id, method: paymentMethod }),
    });
    setProcessing(false);

    if (res.success) {
      router.push(`/payment/success?orderId=${params.id}`);
    } else {
      alert(res.error || "Payment failed");
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          <div className="h-40 bg-gray-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-gray-900">Order not found</h2>
        <Link href="/services" className="text-indigo-600 mt-2 inline-block">Browse services</Link>
      </div>
    );
  }

  if (order.payment) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Already Processed</h2>
        <p className="text-gray-500 mb-6">This order has already been paid for.</p>
        <Link href="/dashboard/user" className="text-indigo-600 font-medium">Go to My Orders</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="space-y-6">
        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
              <span className="text-xl">{order.service.name.charAt(0)}</span>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">{order.service.name}</h3>
              <p className="text-sm text-gray-500">{order.service.description?.slice(0, 80)}...</p>
            </div>
          </div>
          <div className="border-t border-gray-100 pt-4 space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Service Price</span>
              <span>${order.service.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Tax</span>
              <span>$0.00</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-100">
              <span>Total</span>
              <span>${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Payment Method</h2>
          <div className="space-y-3">
            {[
              { value: "credit_card", label: "Credit Card", icon: "💳" },
              { value: "debit_card", label: "Debit Card", icon: "🏦" },
              { value: "mobile_banking", label: "Mobile Banking", icon: "📱" },
            ].map((method) => (
              <label
                key={method.value}
                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === method.value
                    ? "border-indigo-300 bg-indigo-50"
                    : "border-gray-100 hover:border-gray-200"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.value}
                  checked={paymentMethod === method.value}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="text-indigo-600"
                />
                <span className="text-xl">{method.icon}</span>
                <span className="text-sm font-medium text-gray-700">{method.label}</span>
              </label>
            ))}
          </div>

          {/* Mock Card Details */}
          <div className="mt-4 p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-2">Sandbox Test Mode - Use any dummy data</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs text-gray-600 mb-1">Card Number</label>
                <input
                  type="text"
                  defaultValue="4242 4242 4242 4242"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  readOnly
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Expiry</label>
                <input
                  type="text"
                  defaultValue="12/28"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  readOnly
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">CVV</label>
                <input
                  type="text"
                  defaultValue="123"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  readOnly
                />
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handlePayment}
          disabled={processing}
          className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 text-lg shadow-lg"
        >
          {processing ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              Processing Payment...
            </span>
          ) : (
            `Pay $${order.totalAmount.toFixed(2)}`
          )}
        </button>

        <p className="text-center text-xs text-gray-400">
          This is a simulated payment in sandbox mode. No real charges will be made.
        </p>
      </div>
    </div>
  );
}
