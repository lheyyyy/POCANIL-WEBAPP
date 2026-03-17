"use client";

import { motion, AnimatePresence } from "framer-motion";
import { 
  CreditCard, 
  ArrowLeft, 
  CheckCircle2, 
  Calendar, 
  Users, 
  Phone, 
  User, 
  ShieldCheck,
  Palmtree,
  Copy,
  ArrowRight,
  Receipt,
  AlertCircle,
  Mail,
  Upload,
  Image as ImageIcon,
  X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { auth, rtdb } from "@/lib/firebase";
import { ref, push, set } from "firebase/database";
import { onAuthStateChanged } from "firebase/auth";

export default function ReservationPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Details, 2: Payment
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Form States
  const [dateIn, setDateIn] = useState("");
  const [dateOut, setDateOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [refNo, setRefNo] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState<string | null>(null);
  const [totalPrice, setTotalPrice] = useState(0);
  const [days, setDays] = useState(0);
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const PRICE_PER_NIGHT = 5500;

  const gcashDetails = {
    name: "JB ESCONDO",
    number: "09932536045",
    qrCode: "/gcash-qr.png"
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(gcashDetails.number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace("/auth");
      } else {
        setAuthLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (dateIn && dateOut) {
      const start = new Date(dateIn);
      const end = new Date(dateOut);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 0) {
        setDays(diffDays);
        setTotalPrice(diffDays * PRICE_PER_NIGHT);
      } else {
        setDays(0);
        setTotalPrice(0);
      }
    }
  }, [dateIn, dateOut]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check if file is too large (Firestore limit is 1MB per document)
      if (file.size > 800000) { // ~800KB limit for the whole doc to be safe
        alert("File is too large! Please upload a smaller screenshot (less than 800KB).");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReservationSubmit = () => {
    setShowConfirmModal(false);
    setLoading(true);
    setError("");

    try {
      const user = auth.currentUser;
      const reservationData = {
        userId: user?.uid || "anonymous",
        userEmail: user?.email || "anonymous",
        contactEmail: email,
        contactPhone: phone,
        dateIn,
        dateOut,
        guests,
        totalPrice,
        days,
        refNo,
        paymentScreenshot, // base64 string
        status: "pending_verification",
        createdAt: new Date().toISOString(),
        system: "POCANIL" 
      };

      console.log("Saving reservation to Realtime Database...");
      
      // Save to RTDB in background
      const reservationsRef = ref(rtdb, "reservations");
      const newReservationRef = push(reservationsRef);
      
      // Show success message IMMEDIATELY as requested
      setSuccessMessage("Your reservation has been successfully submitted! Please wait for a message from your Gmail to see if the admin accepts or rejects your booking.");
      setLoading(false);

      // Fire and forget the save
      set(newReservationRef, reservationData).catch(err => {
        console.error("Background Save Error:", err);
      });
      
    } catch (err: any) {
      console.error("Database Error:", err);
      setError(`Reservation failed: ${err.message}`);
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#020617] relative overflow-hidden font-sans pt-32 pb-20 text-white">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <AnimatePresence>
          {successMessage && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/90 backdrop-blur-md"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 40 }}
                className="relative bg-white/10 backdrop-blur-2xl border border-green-500/30 rounded-[3rem] p-12 max-w-lg w-full shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] text-center overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-40 h-40 bg-green-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                
                <div className="relative z-10 space-y-8">
                  <div className="w-24 h-24 bg-green-500 rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-green-500/40 rotate-[-5deg]">
                    <ShieldCheck className="h-12 w-12 text-white" />
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-white font-black text-4xl uppercase tracking-tighter leading-none">Reservation Sent</h3>
                    <p className="text-green-100/60 text-lg font-medium leading-relaxed">
                      {successMessage}
                    </p>
                  </div>

                  <button 
                    onClick={() => window.location.assign("/")}
                    className="w-full py-6 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-green-500/20 transition-all active:scale-95 flex items-center justify-center gap-3"
                  >
                    CLOSE
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {showConfirmModal && (
            <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowConfirmModal(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-[#020617] border border-white/10 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                
                <div className="relative z-10 text-center space-y-6">
                  <div className="w-20 h-20 bg-blue-600/20 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
                    <AlertCircle className="h-10 w-10 text-blue-500" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-3xl font-black uppercase tracking-tight">Confirm Booking?</h3>
                    <p className="text-white/40 text-sm font-medium leading-relaxed">
                      Are you sure you want to finalize your reservation? Please ensure all payment details are correct.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <button 
                      onClick={() => setShowConfirmModal(false)}
                      className="py-4 rounded-2xl border border-white/10 font-black uppercase tracking-widest text-xs hover:bg-white/5 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleReservationSubmit}
                      className="py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 font-black uppercase tracking-widest text-xs shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                    >
                      Yes, Reserve
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
          <motion.button 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => step === 1 ? router.back() : setStep(1)}
            className="inline-flex items-center gap-2 text-white/50 hover:text-white font-black transition-all group"
          >
            <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
            {step === 1 ? "BACK TO EXPLORE" : "BACK TO DETAILS"}
          </motion.button>

          {/* Stepper UI */}
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border transition-all ${step === 1 ? "bg-blue-600 border-blue-500 text-white" : "bg-white/5 border-white/10 text-white/40"}`}>
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-black">1</div>
              <span className="text-xs font-black uppercase tracking-widest">Booking Details</span>
            </div>
            <div className="w-8 h-px bg-white/10" />
            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border transition-all ${step === 2 ? "bg-blue-600 border-blue-500 text-white" : "bg-white/5 border-white/10 text-white/40"}`}>
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-black">2</div>
              <span className="text-xs font-black uppercase tracking-widest">Payment</span>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid lg:grid-cols-2 gap-12"
            >
              <div className="space-y-8">
                <div>
                  <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none mb-6">
                    Book Your <br /><span className="text-blue-500">Stay.</span>
                  </h1>
                  <p className="text-gray-400 text-lg font-medium">
                    Please provide your travel dates and the number of guests. Total price will be calculated automatically.
                  </p>
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm font-bold text-center"
                  >
                    {error}
                  </motion.div>
                )}

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Calendar className="h-3 w-3 text-blue-500" /> Check-In
                      </label>
                      <input 
                        type="date" 
                        value={dateIn}
                        onChange={(e) => setDateIn(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-blue-500 font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Calendar className="h-3 w-3 text-blue-500" /> Check-Out
                      </label>
                      <input 
                        type="date" 
                        value={dateOut}
                        onChange={(e) => setDateOut(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-blue-500 font-bold"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <Users className="h-3 w-3 text-blue-500" /> Number of Guests
                    </label>
                    <select 
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-blue-500 font-bold appearance-none"
                    >
                      {[1,2,3,4,5,6,7,8,9,10].map(n => (
                        <option key={n} value={n} className="bg-[#020617]">{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Phone className="h-3 w-3 text-blue-500" /> Phone Number
                      </label>
                      <input 
                        type="tel" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="09XXXXXXXXX"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-blue-500 font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Mail className="h-3 w-3 text-blue-500" /> Email Address
                      </label>
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-blue-500 font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 backdrop-blur-md self-start">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center">
                    <Receipt className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-tight">Summary</h3>
                    <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Pricing Breakdown</p>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center py-4 border-b border-white/5">
                    <span className="text-white/60 font-medium">Price per night</span>
                    <span className="font-black text-lg">₱{PRICE_PER_NIGHT.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-4 border-b border-white/5">
                    <span className="text-white/60 font-medium">Total Nights</span>
                    <span className="font-black text-lg text-blue-400">{days} Nights</span>
                  </div>
                  <div className="flex justify-between items-center pt-4">
                    <span className="text-xl font-black uppercase">Total Price</span>
                    <span className="text-3xl font-black text-blue-500">₱{totalPrice.toLocaleString()}</span>
                  </div>
                </div>

                <button 
                  onClick={() => dateIn && dateOut && days > 0 && phone && email ? setStep(2) : alert("Please fill up all details correctly.")}
                  disabled={!dateIn || !dateOut || days <= 0 || !phone || !email}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-6 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all shadow-2xl shadow-blue-500/20 group"
                >
                  PROCEED TO PAYMENT
                  <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto"
            >
              <div className="grid lg:grid-cols-2 gap-12 items-start">
                <div className="space-y-8">
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm font-bold text-center"
                    >
                      {error}
                    </motion.div>
                  )}
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-3xl p-8">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/40">
                        <CreditCard className="h-6 w-6 text-white" />
                      </div>
                      <h2 className="text-2xl font-black uppercase tracking-tight">Payment Details</h2>
                    </div>
                    <p className="text-blue-100/60 font-medium leading-relaxed mb-8">
                      Please send the total amount of <span className="text-white font-black">₱{totalPrice.toLocaleString()}</span> to the GCash account below.
                    </p>
                    
                    <div className="space-y-4">
                      <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between group">
                        <div>
                          <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Account Name</p>
                          <p className="text-lg font-black tracking-tight">{gcashDetails.name}</p>
                        </div>
                        <User className="h-5 w-5 text-white/20" />
                      </div>
                      <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between group">
                        <div>
                          <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Mobile Number</p>
                          <p className="text-lg font-black tracking-widest">{gcashDetails.number}</p>
                        </div>
                        <button onClick={handleCopy} className="p-3 hover:bg-white/10 rounded-xl transition-colors text-blue-400">
                          {copied ? <CheckCircle2 className="h-5 w-5 text-green-500" /> : <Copy className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <Receipt className="h-5 w-5 text-blue-500" />
                      <h3 className="text-lg font-black uppercase">Reference Confirmation</h3>
                    </div>
                    <div className="space-y-4">
                      <div className="relative">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] absolute left-6 top-4">GCash Reference No.</label>
                        <input 
                          type="text" 
                          placeholder="Enter Reference Number"
                          value={refNo}
                          onChange={(e) => setRefNo(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 pt-10 pb-5 focus:outline-none focus:border-blue-500 font-black text-xl tracking-widest placeholder:text-white/10"
                        />
                      </div>
                      <div className="flex gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl">
                        <AlertCircle className="h-5 w-5 text-yellow-500 shrink-0" />
                        <p className="text-[10px] font-bold text-yellow-200/70 uppercase leading-relaxed">
                          Note: Double check your Reference Number. Invalid entries will result in booking cancellation.
                        </p>
                      </div>

                      <div className="space-y-4 pt-4">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                          <ImageIcon className="h-3 w-3" /> Payment Screenshot
                        </label>
                        <div className="relative group max-w-sm">
                          {paymentScreenshot ? (
                            <div className="relative rounded-3xl overflow-hidden border-2 border-blue-500/50 aspect-video">
                              <img src={paymentScreenshot} alt="Payment Proof" className="w-full h-full object-cover" />
                              <button 
                                onClick={() => setPaymentScreenshot(null)}
                                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ) : (
                            <label className="flex flex-col items-center justify-center w-full h-24 bg-white/5 border-2 border-dashed border-white/10 rounded-2xl cursor-pointer hover:bg-white/10 hover:border-blue-500/50 transition-all group">
                              <div className="flex flex-col items-center justify-center">
                                <Upload className="w-5 h-5 text-white/20 group-hover:text-blue-500 mb-2 transition-colors" />
                                <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Upload Screenshot</p>
                              </div>
                              <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-white rounded-[3rem] p-10 text-center relative overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 bg-blue-600 opacity-5" />
                    <div className="relative z-10">
                      <p className="text-blue-950 font-black text-xs uppercase tracking-[0.3em] mb-8">Scan to Pay</p>
                      <div className="relative inline-block group">
                        <div className="absolute inset-0 bg-blue-600/20 blur-2xl rounded-full group-hover:bg-blue-600/30 transition-all" />
                        <img 
                          src={gcashDetails.qrCode} 
                          alt="GCash QR Code" 
                          className="w-56 h-auto relative rounded-3xl shadow-xl border-4 border-white group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="mt-10 flex items-center justify-center gap-3 text-blue-950/40">
                        <ShieldCheck className="h-5 w-5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Official POCANIL Merchant</span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      if (!refNo) return alert("Please enter the GCash Reference Number.");
                      if (!paymentScreenshot) return alert("Please upload your payment screenshot.");
                      setShowConfirmModal(true);
                    }}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-6 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all shadow-2xl shadow-blue-500/20 group"
                  >
                    {loading ? (
                      <>
                        <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                        />
                        SENDING...
                      </>
                    ) : (
                      <>
                        CONFIRM RESERVATION
                        <CheckCircle2 className="h-6 w-6 group-hover:scale-110 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-20 text-center border-t border-white/5 pt-10">
          <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.5em]">
            POCANIL LUXURY RESORTS GROUP • RICO SYSTEM v2.4
          </p>
        </div>
      </div>
    </main>
  );
}
