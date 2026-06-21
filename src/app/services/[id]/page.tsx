"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch, getToken } from "@/lib/fetcher";

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number | null;
  imageUrl: string | null;
  isActive: boolean;
  vendor: { id: string; name: string; email: string; phone: string | null };
  category: { id: string; name: string; slug: string };
}

export default function ServiceDetailPage() {
  const params = useParams();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [notes, setNotes] = useState("");
  const token = getToken();

  useEffect(() => {
    async function load() {
      const res = await apiFetch<{ service: Service }>(`/api/services/${params.id}`);
      if (res.success && res.data) setService(res.data.service);
      setLoading(false);
    }
    load();
  }, [params.id]);

  const handleBook = async () => {
    setBooking(true);
    const res = await apiFetch<{ order: { id: string } }>("/api/orders", {
      method: "POST",
      body: JSON.stringify({ serviceId: params.id, notes }),
    });
    if (res.success && res.data) {
      window.location.href = `/checkout/${res.data.order.id}`;
    } else {
      alert(res.error || "Failed to book service");
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          <div className="h-40 bg-gray-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-900">Service not found</h2>
        <Link href="/services" className="text-indigo-600 mt-2 inline-block">Browse services</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-700">Home</Link>
        <span>/</span>
        <Link href="/services" className="hover:text-gray-700">Services</Link>
        <span>/</span>
        <Link href={`/categories/${service.category.slug}`} className="hover:text-gray-700">{service.category.name}</Link>
        <span>/</span>
        <span className="text-gray-900">{service.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className="bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 rounded-2xl h-64 flex items-center justify-center mb-6">
            <div className="w-24 h-24 bg-white/80 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-sm">
              <span className="text-4xl">{service.name.charAt(0)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">{service.category.name}</span>
            {service.duration && (
              <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{service.duration} min</span>
            )}
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">{service.name}</h1>

          <div className="flex items-center gap-2 text-gray-500 mb-6">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>Provided by <strong className="text-gray-900">{service.vendor.name}</strong></span>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-3">About This Service</h2>
            <p className="text-gray-600 leading-relaxed">{service.description || "No description provided."}</p>
          </div>

          {service.vendor.phone && (
            <div className="bg-gray-50 rounded-xl p-5">
              <h3 className="font-semibold text-gray-900 mb-2">Contact Vendor</h3>
              <p className="text-gray-600 text-sm">{service.vendor.email} | {service.vendor.phone}</p>
            </div>
          )}
        </div>

        {/* Sidebar - Booking */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24">
            <div className="text-center mb-6">
              <p className="text-sm text-gray-500">Price</p>
              <p className="text-4xl font-bold text-indigo-600">${service.price.toFixed(2)}</p>
              {service.duration && <p className="text-sm text-gray-400 mt-1">{service.duration} minutes</p>}
            </div>

            {token ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Special Notes (optional)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    placeholder="Any specific requirements..."
                  />
                </div>
                <button
                  onClick={handleBook}
                  disabled={booking}
                  className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {booking ? "Booking..." : "Book This Service"}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <Link
                  href={`/auth/login`}
                  className="block w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors text-center"
                >
                  Sign In to Book
                </Link>
                <Link
                  href={`/auth/register`}
                  className="block w-full py-3 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors text-center"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
