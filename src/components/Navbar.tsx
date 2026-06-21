"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getToken, getUser, removeToken } from "@/lib/fetcher";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function Navbar() {
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window !== "undefined") {
      const token = getToken();
      if (token) {
        return getUser() as unknown as User;
      }
    }
    return null;
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    const next = token ? (getUser() as unknown as User | null) : null;
    if (next?.id !== user?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUser(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleLogout = () => {
    removeToken();
    setUser(null);
    router.push("/");
    router.refresh();
  };

  const isActive = (path: string) =>
    pathname === path ? "text-indigo-600 font-semibold" : "text-gray-600 hover:text-gray-900";

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Servify</span>
            </Link>
            <div className="hidden md:flex ml-10 space-x-6">
              <Link href="/services" className={`text-sm font-medium transition-colors ${isActive("/services")}`}>
                Browse Services
              </Link>
              <Link href="/categories" className={`text-sm font-medium transition-colors ${isActive("/categories")}`}>
                Categories
              </Link>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <div className="hidden md:flex items-center space-x-3">
                  {user.role === "VENDOR" && (
                    <Link
                      href="/dashboard/vendor"
                      className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Vendor Dashboard
                    </Link>
                  )}
                  {user.role === "USER" && (
                    <Link
                      href="/dashboard/user"
                      className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      My Orders
                    </Link>
                  )}
                  {user.role === "ADMIN" && (
                    <Link
                      href="/dashboard/admin"
                      className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Admin
                    </Link>
                  )}
                  <span className="text-sm text-gray-400">|</span>
                  <span className="text-sm text-gray-500">{user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-gray-500 hover:text-red-600 transition-colors"
                  >
                    Logout
                  </button>
                </div>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="md:hidden p-2 rounded-md text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {menuOpen ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                  </svg>
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/auth/login"
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="text-sm font-medium bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && user && (
          <div className="md:hidden pb-4 space-y-2 animate-fade-in">
            <Link href="/services" className="block px-3 py-2 text-sm text-gray-600 hover:text-gray-900" onClick={() => setMenuOpen(false)}>
              Browse Services
            </Link>
            <Link href="/categories" className="block px-3 py-2 text-sm text-gray-600 hover:text-gray-900" onClick={() => setMenuOpen(false)}>
              Categories
            </Link>
            {user.role === "VENDOR" && (
              <Link href="/dashboard/vendor" className="block px-3 py-2 text-sm text-gray-600 hover:text-gray-900" onClick={() => setMenuOpen(false)}>
                Vendor Dashboard
              </Link>
            )}
            {user.role === "USER" && (
              <Link href="/dashboard/user" className="block px-3 py-2 text-sm text-gray-600 hover:text-gray-900" onClick={() => setMenuOpen(false)}>
                My Orders
              </Link>
            )}
            {user.role === "ADMIN" && (
              <Link href="/dashboard/admin" className="block px-3 py-2 text-sm text-gray-600 hover:text-gray-900" onClick={() => setMenuOpen(false)}>
                Admin Dashboard
              </Link>
            )}
            <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-sm text-red-600 hover:text-red-800">
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
