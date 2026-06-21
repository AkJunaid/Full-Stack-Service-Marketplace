"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/fetcher";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number | null;
  vendor: { id: string; name: string };
}

export default function CategoryDetailPage() {
  const params = useParams();
  const [services, setServices] = useState<Service[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      // Get category by slug from categories endpoint
      const catRes = await apiFetch<{ categories: Category[] }>("/api/categories");
      if (catRes.success && catRes.data) {
        const cat = catRes.data.categories.find((c) => c.slug === params.slug);
        if (cat) {
          setCategory(cat);
          const svcRes = await apiFetch<{ services: Service[] }>(`/api/services?categoryId=${cat.id}`);
          if (svcRes.success && svcRes.data) setServices(svcRes.data.services);
        }
      }
      setLoading(false);
    }
    load();
  }, [params.slug]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-700">Home</Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-gray-700">Categories</Link>
        <span>/</span>
        <span className="text-gray-900">{category?.name || "Loading..."}</span>
      </nav>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-xl h-48 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{category?.name || "Category"}</h1>
            <p className="text-gray-500">{services.length} services available</p>
          </div>

          {services.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500">No services found in this category yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <Link
                  key={service.id}
                  href={`/services/${service.id}`}
                  className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-lg hover:border-indigo-200 transition-all duration-200 group"
                >
                  <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{service.name}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{service.description}</p>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-lg font-bold text-indigo-600">${service.price.toFixed(2)}</span>
                    <span className="text-xs text-gray-400">by {service.vendor.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
