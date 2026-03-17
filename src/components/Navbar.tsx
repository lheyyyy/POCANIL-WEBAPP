"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Palmtree, ChevronRight, LogOut, User, Settings, Moon, Sun, ShieldCheck, Lock, RefreshCw } from "lucide-react";
import { auth, rtdb } from "@/lib/firebase";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import { ref, get, set, update } from "firebase/database";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Admin Password Change States
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Check theme preference
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);

    // Listen for Auth changes
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    // Check if user is admin (using the simple localStorage check for now)
    setIsAdmin(localStorage.getItem("adminAuth") === "true");

    return () => {
      window.removeEventListener("scroll", handleScroll);
      unsubscribe();
    };
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const adminCredsRef = ref(rtdb, "admin_credentials");
      await update(adminCredsRef, {
        password: newPassword
      });
      setPasswordSuccess("Admin password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordSuccess("");
      }, 2000);
    } catch (error) {
      console.error("Error updating password:", error);
      setPasswordError("Failed to update password. Try again.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsOpen(false);
      setShowLogoutConfirm(false);
      window.location.href = "/";
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Hide Navbar on Auth Pages - check mounted to avoid hydration mismatch
  if (!mounted) return null;
  if (pathname && pathname.startsWith("/auth")) {
    return null;
  }

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Rooms", href: "/rooms" },
    { name: "Amenities", href: "/amenities" },
    { name: "Events", href: "/events" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <nav
      className={`fixed w-full z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/95 backdrop-blur-xl shadow-lg py-3 border-b border-gray-200/50"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative h-12 w-12 sm:h-14 sm:w-14 overflow-hidden rounded-2xl border border-white/20">
              <img 
                src="/logo.png" 
                alt="POCANIL Logo" 
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <span
              className={`text-3xl font-black tracking-tighter transition-colors hidden sm:block ${
                scrolled ? "text-blue-950" : "text-white drop-shadow-md"
              }`}
            >
              POCANIL
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-10">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative text-lg font-bold tracking-tight transition-all duration-300 hover:text-blue-500 ${
                    scrolled 
                      ? (isActive ? "text-blue-600" : "text-gray-700") 
                      : (isActive ? "text-blue-400" : "text-white drop-shadow-md")
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className={`absolute -bottom-2 left-0 right-0 h-1 rounded-full ${
                        scrolled ? "bg-blue-600" : "bg-blue-400"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
            
            {user ? (
              <div className="flex items-center gap-6">
                <div className={`flex items-center gap-3 px-4 py-2 rounded-2xl border transition-all ${
                  scrolled ? "bg-gray-100 border-gray-200" : "bg-white/20 border-white/30 backdrop-blur-md shadow-lg"
                }`}>
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-black">
                    {user.displayName?.[0] || user.email?.[0] || "U"}
                  </div>
                  <span className={`text-sm font-black uppercase tracking-widest ${
                    scrolled ? "text-blue-950" : "text-white drop-shadow-sm"
                  }`}>
                    {user.displayName?.split(" ")[0] || "User"}
                  </span>
                </div>
                <button
                  onClick={() => setShowLogoutConfirm(true)}
                  className={`p-3 rounded-xl transition-all hover:bg-red-500/10 hover:text-red-500 ${
                    scrolled ? "text-gray-500" : "text-white drop-shadow-md"
                  }`}
                  title="Sign Out"
                >
                  <LogOut className="h-6 w-6" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-2xl transition-all font-black text-lg shadow-xl shadow-blue-500/20 hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                Sign In
                <ChevronRight className="h-5 w-5" />
              </Link>
            )}
          </div>

          {/* Mobile Navigation Toggle */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`p-3 rounded-2xl transition-all duration-300 shadow-lg ${
                scrolled 
                  ? "text-blue-950 bg-gray-100 hover:bg-gray-200" 
                  : "text-white bg-white/20 hover:bg-white/30 backdrop-blur-md"
              }`}
            >
              {isOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
            </button>
          </div>
        </div>
      </div>

      {/* Sign Out Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl border border-gray-100 text-center"
            >
              <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <LogOut className="h-10 w-10 text-red-500" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2 uppercase tracking-tight">Sign Out?</h3>
              <p className="text-gray-500 font-medium mb-8">
                Are you sure you want to leave paradise? You'll need to sign in again to book.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleSignOut}
                  className="w-full bg-red-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-red-200 hover:bg-red-700 transition-all active:scale-95"
                >
                  Yes, Sign Out
                </button>
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="w-full bg-gray-100 text-gray-600 py-4 rounded-2xl font-black text-lg hover:bg-gray-200 transition-all active:scale-95"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin Password Change Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPasswordModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border border-gray-100"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-red-500/10 p-4 rounded-2xl">
                  <Lock className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Admin Password</h3>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Update Secure Credentials</p>
                </div>
              </div>

              {passwordError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-black uppercase tracking-widest text-center">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="mb-6 p-4 bg-green-50 border border-green-100 rounded-2xl text-green-600 text-xs font-black uppercase tracking-widest text-center">
                  {passwordSuccess}
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:border-blue-500 focus:outline-none transition-all font-bold"
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:border-blue-500 focus:outline-none transition-all font-bold"
                    placeholder="••••••••"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isUpdatingPassword ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Update Password"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white/95 backdrop-blur-2xl border-t border-gray-100 shadow-2xl overflow-hidden fixed w-full top-20 left-0"
          >
            <div className="px-6 py-10 space-y-6 max-h-[calc(100vh-5rem)] overflow-y-auto">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`block text-2xl font-black transition-colors ${
                      isActive ? "text-blue-600" : "text-gray-800 hover:text-blue-500"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}

              {isAdmin && (
                <button
                  onClick={() => {
                    setShowPasswordModal(true);
                    setIsOpen(false);
                  }}
                  className="w-full bg-blue-50 text-blue-600 px-8 py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-colors hover:bg-blue-100 border border-blue-100"
                >
                  <ShieldCheck className="h-6 w-6" />
                  Admin Settings
                </button>
              )}
              
              {user ? (
                <div className="space-y-6 pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                    <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white text-lg font-black">
                      {user.displayName?.[0] || user.email?.[0] || "U"}
                    </div>
                    <div>
                      <p className="text-lg font-black text-gray-900 leading-none">
                        {user.displayName || "User Account"}
                      </p>
                      <p className="text-sm font-medium text-gray-500">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowLogoutConfirm(true)}
                    className="w-full bg-red-50 text-red-600 px-8 py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-colors hover:bg-red-100"
                  >
                    <LogOut className="h-6 w-6" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setIsOpen(false)}
                  className="w-full mt-6 bg-blue-600 text-white px-8 py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 shadow-xl shadow-blue-100"
                >
                  Sign In
                  <ChevronRight className="h-6 w-6" />
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
