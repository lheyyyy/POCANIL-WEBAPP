"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, ArrowRight, Chrome, ShieldCheck, ArrowLeft, Palmtree } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { auth, rtdb } from "@/lib/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "firebase/auth";
import { ref, set, get } from "firebase/database";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        setSuccessMessage("Successfully signed in! Welcome back to Paradise.");
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await updateProfile(user, { displayName: fullName });

        // Save to RTDB
        await set(ref(rtdb, `users/${user.uid}`), {
          fullName: fullName,
          email: email,
          createdAt: new Date().toISOString(),
          system: "POCANIL",
          authProvider: "credentials"
        });
        setSuccessMessage("Successfully registered! Welcome to Paradise.");
      }
      
      // Delay to show success notification then redirect
      setTimeout(() => {
        router.push("/");
      }, 1500);
    } catch (err: any) {
      console.error("Auth Error:", err);
      setError(err.message || "Authentication failed. Please check your credentials.");
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setSuccessMessage("");
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userRef = ref(rtdb, `users/${user.uid}`);
      const userSnap = await get(userRef);

      if (!userSnap.exists()) {
        await set(userRef, {
          fullName: user.displayName || "Google User",
          email: user.email,
          createdAt: new Date().toISOString(),
          system: "POCANIL",
          authProvider: "google"
        });
      }

      setSuccessMessage(`Successfully signed in! Welcome back to Paradise.`);
      
      setTimeout(() => {
        router.push("/");
      }, 1500);
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      setError(err.message || "Google sign-in failed.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden">
      {/* Background Image with Parallax-like effect */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-blue-950/90 to-black z-10" />
        <motion.img
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
          src="https://images.unsplash.com/photo-1506929199175-60903ee8f8a9?auto=format&fit=crop&q=80&w=2000"
          alt="Luxury Resort"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-500/20 rounded-full blur-[120px]" />
      </div>

      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -100, x: "-50%" }}
            animate={{ opacity: 1, y: 40, x: "-50%" }}
            exit={{ opacity: 0, y: -100, x: "-50%" }}
            className="fixed top-0 left-1/2 z-[100] w-full max-w-md px-4"
          >
            <div className="bg-white/10 backdrop-blur-2xl border border-green-500/30 rounded-3xl p-6 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] flex items-center gap-5 overflow-hidden group">
              <div className="absolute inset-0 bg-green-500/5 group-hover:bg-green-500/10 transition-colors" />
              <div className="relative w-14 h-14 bg-green-500 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/40 rotate-[-5deg] group-hover:rotate-0 transition-transform duration-500">
                <ShieldCheck className="h-8 w-8 text-white" />
              </div>
              <div className="relative flex-1">
                <h3 className="text-white font-black text-lg leading-none mb-1">Authenticated</h3>
                <p className="text-green-200/70 text-sm font-medium leading-tight">
                  {successMessage}
                </p>
              </div>
              <div className="relative">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-xl w-full relative z-20">
        <motion.button 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-white/70 hover:text-white font-black mb-8 transition-all group bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          Back to POCANIL
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="bg-white/10 backdrop-blur-2xl rounded-[3.5rem] p-10 md:p-16 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] border border-white/20 relative overflow-hidden"
        >
          {/* Logo Section */}
          <div className="flex justify-center mb-12">
            <div className="h-20 w-20 rounded-[2rem] overflow-hidden shadow-2xl shadow-blue-500/40 rotate-[-5deg] group hover:rotate-0 transition-transform duration-500 border-4 border-white/20">
              <img src="/logo.png" alt="Logo" className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="text-center mb-12">
            <h1 className="text-5xl font-black text-white mb-4 uppercase tracking-tighter leading-none">
              {isLogin ? "Welcome" : "Join Us"}
            </h1>
            <p className="text-blue-100/60 font-medium text-lg">
              {isLogin 
                ? "Step back into paradise." 
                : "Create your gateway to excellence."}
            </p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm font-bold text-center"
            >
              {error}
            </motion.div>
          )}

          <form className="space-y-6" onSubmit={handleAuthSubmit}>
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                >
                  <label className="text-xs font-black text-blue-200 uppercase tracking-[0.2em] ml-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-300/50" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Juan Dela Cruz"
                      className="w-full pl-14 pr-6 py-5 rounded-2xl bg-white/5 border border-white/10 focus:border-blue-400 focus:bg-white/10 focus:outline-none transition-all font-medium text-white placeholder:text-white/20"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              <label className="text-xs font-black text-blue-200 uppercase tracking-[0.2em] ml-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-300/50" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="juan@example.com"
                  className="w-full pl-14 pr-6 py-5 rounded-2xl bg-white/5 border border-white/10 focus:border-blue-400 focus:bg-white/10 focus:outline-none transition-all font-medium text-white placeholder:text-white/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-2">
                <label className="text-xs font-black text-blue-200 uppercase tracking-[0.2em]">Password</label>
                {isLogin && <button type="button" className="text-[10px] font-black text-blue-400 uppercase tracking-widest hover:text-white transition-colors">Forgot?</button>}
              </div>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-300/50" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-14 pr-6 py-5 rounded-2xl bg-white/5 border border-white/10 focus:border-blue-400 focus:bg-white/10 focus:outline-none transition-all font-medium text-white placeholder:text-white/20"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-6 rounded-2xl font-black text-xl shadow-2xl shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center justify-center gap-3 group relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="relative z-10">
                {loading 
                  ? (successMessage ? "Account Connected!" : "Processing...") 
                  : (isLogin ? "Sign In" : "Get Started")}
              </span>
              {!loading && <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform relative z-10" />}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </form>

          <div className="mt-12 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-[0.3em] font-black text-white/30">
              <span className="bg-[#0a192f]/0 px-4">Elite Access</span>
            </div>
          </div>

          <div className="mt-10">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white py-5 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-4 group active:scale-[0.98] disabled:opacity-50"
            >
              <svg width="24" height="24" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
                <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.859-3.048.859-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
                <path d="M3.964 10.705c-.181-.54-.285-1.116-.285-1.705s.104-1.165.285-1.705V4.963H.957A8.996 8.997 0 0 0 0 9c0 1.452.3 2.837.832 4.095l3.132-2.39z" fill="#FBBC05"/>
                <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.443 2.043.957 4.963L4.089 7.35c.708-2.127 2.692-3.77 5.036-3.77z" fill="#EA4335"/>
              </svg>
              {loading ? "Connecting..." : "Continue with Google"}
            </button>
          </div>

          <p className="mt-12 text-center text-blue-100/40 font-bold text-sm">
            {isLogin ? "New to POCANIL?" : "Member of the elite?"}{" "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-blue-400 font-black hover:text-white hover:underline transition-colors ml-1"
            >
              {isLogin ? "Join Now" : "Sign In"}
            </button>
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-12 flex flex-col items-center gap-4 text-white/30 text-xs font-black uppercase tracking-[0.3em]"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-blue-500" />
            <span>Encrypted Security Protocol v2.4</span>
          </div>
          <div className="w-12 h-0.5 bg-white/10 rounded-full" />
          <span>POCANIL Luxury Resorts Group</span>
        </motion.div>
      </div>
    </main>
  );
}
