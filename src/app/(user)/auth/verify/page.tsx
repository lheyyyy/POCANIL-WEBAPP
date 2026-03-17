"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowLeft, RefreshCw, Send, Palmtree } from "lucide-react";
import { useRouter } from "next/navigation";

export default function VerifyPage() {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const router = useRouter();

  useEffect(() => {
    const countdown = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(countdown);
  }, []);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) value = value[0];
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const finalCode = code.join("");
    if (finalCode.length === 6) {
      router.push("/");
    }
  };

  return (
    <main className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden font-sans">
      {/* Background Image with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-blue-950/90 backdrop-blur-md z-10" />
        <img
          src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=2000"
          alt="Luxury Resort"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="max-w-md w-full relative z-20">
        <motion.button 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.push("/auth")}
          className="inline-flex items-center gap-2 text-white/70 hover:text-white font-black mb-8 transition-all group bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          Back to Login
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-2xl rounded-[3.5rem] p-10 md:p-12 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] border border-white/20"
        >
          <div className="text-center mb-10">
            <div className="bg-blue-600 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/40 group hover:scale-110 transition-transform">
              <ShieldCheck className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-4xl font-black text-white mb-4 uppercase tracking-tighter">
              Security
            </h1>
            <p className="text-blue-100/60 font-medium leading-relaxed">
              We've sent a code to your <span className="text-blue-400 font-black">Google Account</span>. Enter it to verify your identity.
            </p>
          </div>

          <div className="flex justify-between gap-3 mb-10">
            {code.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  if (el) inputRefs.current[i] = el;
                }}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className="w-full h-16 text-center text-3xl font-black text-white bg-white/5 border-2 border-white/10 rounded-2xl focus:border-blue-500 focus:bg-white/10 focus:outline-none transition-all shadow-inner placeholder:text-white/10"
              />
            ))}
          </div>

          <button
            onClick={handleVerify}
            className="w-full bg-blue-600 text-white py-6 rounded-2xl font-black text-xl shadow-2xl shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center justify-center gap-3 group mb-10"
          >
            Verify Identity
            <Send className="h-6 w-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>

          <div className="text-center">
            <p className="text-white/30 font-bold text-xs uppercase tracking-widest mb-4">
              Didn't receive the code?
            </p>
            <button
              disabled={timer > 0}
              className={`inline-flex items-center gap-3 font-black uppercase tracking-[0.2em] text-xs transition-all ${
                timer > 0 ? "text-white/20 cursor-not-allowed" : "text-blue-400 hover:text-white"
              }`}
            >
              <RefreshCw className={`h-4 w-4 ${timer > 0 ? "" : "animate-spin-slow"}`} />
              Resend {timer > 0 && `(${timer}s)`}
            </button>
          </div>
        </motion.div>

        <div className="mt-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
             <div className="w-8 h-0.5 bg-white/10 rounded-full" />
             <Palmtree className="h-5 w-5 text-blue-500/50" />
             <div className="w-8 h-0.5 bg-white/10 rounded-full" />
          </div>
          <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] leading-loose">
            POCANIL SafePass™ Encryption<br />
            Military Grade Protection
          </p>
        </div>
      </div>
    </main>
  );
}
