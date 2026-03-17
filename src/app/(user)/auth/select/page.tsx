"use client";

import { motion } from "framer-motion";
import { Chrome, User, Plus, ArrowLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { auth, rtdb } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { ref, set, get } from "firebase/database";
import { useState } from "react";

export default function SelectAccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const accounts = [
    { name: "Juan Dela Cruz", email: "juan.delacruz@gmail.com", avatar: "J", color: "bg-blue-600" },
    { name: "Maria Clara", email: "m.clara@gmail.com", avatar: "M", color: "bg-purple-600" },
  ];

  const handleSelect = async (email: string) => {
    // In this simulation, we'll trigger the real Google popup
    // but the accounts above are just for UI design.
    await handleRealGoogleSignIn();
  };

  const handleRealGoogleSignIn = async () => {
    setLoading(true);
    setError("");
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user exists in RTDB "POCANIL" System
      const userRef = ref(rtdb, `users/${user.uid}`);
      const userSnap = await get(userRef);

      if (!userSnap.exists()) {
        // Save new Google user to POCANIL System
        await set(userRef, {
          fullName: user.displayName || "Google User",
          email: user.email,
          createdAt: new Date().toISOString(),
          system: "POCANIL",
          authProvider: "google"
        });
      }

      router.push("/auth/verify");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden">
      {/* Background Image with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-blue-950/90 backdrop-blur-sm z-10" />
        <img
          src="https://images.unsplash.com/photo-1506929199175-60903ee8f8a9?auto=format&fit=crop&q=80&w=2000"
          alt="Luxury Resort"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="max-w-[450px] w-full relative z-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] border border-gray-100"
        >
          <div className="text-center mb-10">
            <div className="flex justify-center mb-6">
              <svg width="75" height="24" viewBox="0 0 75 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12.24 4.42C12.24 3.9 12.19 3.41 12.11 2.93H6.25V5.31H9.62C9.47 6.13 9.01 6.83 8.32 7.29V8.84H10.42C11.65 6.91 12.36 4.58 12.36 4.42H12.24Z" fill="#4285F4"/>
                <path d="M6.25 10.5C7.94 10.5 9.35 9.94 10.42 8.98L8.32 7.43C7.74 7.82 7.03 8.05 6.25 8.05C4.62 8.05 3.24 6.95 2.75 5.47H0.58V7.15C1.61 10.23 4.68 12.36 8.25 12.36L6.25 10.5Z" fill="#34A853"/>
                <path d="M2.75 5.47C2.62 5.09 2.55 4.68 2.55 4.27C2.55 3.86 2.62 3.45 2.75 3.07V1.39H0.58C0.21 2.53 0 3.75 0 5C0 6.25 0.21 7.47 0.58 8.61L2.75 6.93V5.47Z" fill="#FBBC05"/>
                <path d="M6.25 2.1C7.17 2.1 8 2.42 8.65 3.04L10.46 1.25C9.35 0.48 7.94 0 6.25 0C2.68 0 1.61 2.13 0.58 5.21L2.75 6.89C3.24 5.41 4.62 4.31 6.25 4.31L6.25 2.1Z" fill="#EA4335"/>
                <text x="16" y="18" fill="#5F6368" font-family="Arial" font-size="18" font-weight="500">Google</text>
              </svg>
            </div>
            <h1 className="text-3xl font-black text-gray-900 mb-2 uppercase tracking-tighter">Choose Account</h1>
            <p className="text-gray-600 font-medium">to continue to <span className="text-blue-600 font-bold">POCANIL</span></p>
          </div>

          {error && (
            <div className="mb-6 p-3 rounded-lg bg-red-50 text-red-600 text-xs font-bold text-center border border-red-100">
              {error}
            </div>
          )}

          {loading && (
            <div className="mb-8 flex flex-col items-center justify-center gap-4 py-10">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-black text-blue-600 uppercase tracking-widest">Connecting to Google...</p>
            </div>
          )}

          {!loading && (
            <div className="border border-gray-100 rounded-3xl overflow-hidden mb-8 shadow-sm">
              {accounts.map((acc, i) => (
                <button
                  key={i}
                  onClick={() => handleSelect(acc.email)}
                  className="w-full flex items-center gap-5 p-6 hover:bg-gray-50 transition-all border-b border-gray-100 last:border-0 text-left group"
                >
                  <div className={`w-12 h-12 rounded-full ${acc.color} flex items-center justify-center text-white font-black text-lg shadow-lg`}>
                    {acc.avatar}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-lg font-black text-gray-900 truncate tracking-tight">{acc.name}</p>
                    <p className="text-sm font-medium text-gray-500 truncate">{acc.email}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                </button>
              ))}

              <button 
                onClick={handleRealGoogleSignIn}
                className="w-full flex items-center gap-5 p-6 hover:bg-gray-50 transition-all text-left group"
              >
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                  <User className="h-6 w-6" />
                </div>
                <p className="text-lg font-black text-gray-900 flex-1 tracking-tight">Use another account</p>
                <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          )}

          <div className="text-xs text-gray-400 leading-relaxed mb-10 px-4 text-center font-medium">
            Google will share your information with POCANIL. Review the <span className="text-blue-600 font-bold cursor-pointer hover:underline">privacy policy</span> and <span className="text-blue-600 font-bold cursor-pointer hover:underline">terms of service</span>.
          </div>

          <div className="flex justify-between items-center px-4 border-t border-gray-50 pt-8">
            <button 
              onClick={() => router.back()}
              className="flex gap-3 text-xs font-black text-gray-400 hover:text-blue-600 transition-colors items-center uppercase tracking-widest"
            >
              <ArrowLeft className="h-4 w-4" />
              Cancel
            </button>
            <div className="flex gap-6 text-xs font-black text-gray-400 uppercase tracking-widest">
              <span className="hover:text-blue-600 cursor-pointer">Help</span>
              <span className="hover:text-blue-600 cursor-pointer">Privacy</span>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
