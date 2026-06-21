"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="max-w-md w-full text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-fade-in">
        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-3 animate-fade-in">Payment Successful!</h1>
      <p className="text-gray-500 mb-2 animate-fade-in-delay-1">
        Your booking has been confirmed. The vendor will be notified shortly.
      </p>

      {orderId && (
        <p className="text-sm text-gray-400 mb-8 animate-fade-in-delay-1">
          Order ID: <span className="font-mono text-gray-600">{orderId}</span>
        </p>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-8 animate-fade-in-delay-2">
        <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-sm text-gray-600">
          You&apos;ll receive a confirmation email with all the details. You can track your order status from your dashboard.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center animate-fade-in-delay-3">
        <Link href="/dashboard/user" className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors">
          View My Orders
        </Link>
        <Link href="/services" className="px-8 py-3 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors">
          Browse More Services
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center bg-gray-50 px-4">
      <Suspense fallback={<div className="text-gray-500">Loading...</div>}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
