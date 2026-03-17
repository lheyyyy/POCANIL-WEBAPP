"use client";

import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Send, MessageCircle, Clock, Facebook, Instagram, Twitter, Youtube, ChevronDown, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { rtdb } from "@/lib/firebase";
import { ref, push, set, get, child } from "firebase/database";

const faqs = [
  {
    q: "How do I book a room at POCANIL?",
    a: "You can book directly through our website by clicking any 'Book Now' button. You'll need to sign in with your Google account for a secure transaction."
  },
  {
    q: "What is your cancellation policy?",
    a: "We offer free cancellation up to 48 hours before your check-in date. For late cancellations, a one-night stay fee will be charged."
  },
  {
    q: "Do you allow pets in the resort?",
    a: "We love animals! However, to maintain the cleanliness of our beach and rooms, only small breed pets are allowed in designated pet-friendly villas."
  },
  {
    q: "Is there an airport shuttle service?",
    a: "Yes, we provide private shuttle services from Clark and Manila airports. Please coordinate with our front desk at least 3 days before your arrival."
  }
];

export default function Contact() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    subject: "Room Reservation",
    message: ""
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.message) {
      alert("Please fill in all fields.");
      return;
    }

    setStatus("loading");
    try {
      // Check if user is blocked
      const sanitizedEmail = formData.email.replace(/\./g, "_at_").replace(/@/g, "_at_");
      const blockedRef = ref(rtdb, `blocked_users/${sanitizedEmail}`);
      const blockedSnapshot = await get(blockedRef);
      
      if (blockedSnapshot.exists()) {
        alert("Your email has been restricted from sending messages. Please contact support via phone if this is a mistake.");
        setStatus("idle");
        return;
      }

      const conversationRef = ref(rtdb, `messages/${sanitizedEmail}`);
      
      // Get existing conversation or create new one
      const snapshot = await get(conversationRef);
      const existingData = snapshot.val();
      
      const newMessage = {
        role: "user",
        content: formData.message,
        timestamp: new Date().toISOString()
      };

      if (existingData) {
        // Append to existing messages
        const messages = existingData.chats || [];
        await set(conversationRef, {
          ...existingData,
          fullName: formData.fullName, // Update in case it changed
          subject: formData.subject,   // Update in case it changed
          status: "unread",
          updatedAt: new Date().toISOString(),
          chats: [...messages, newMessage]
        });
      } else {
        // Create new conversation
        await set(conversationRef, {
          fullName: formData.fullName,
          email: formData.email,
          subject: formData.subject,
          status: "unread",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          chats: [newMessage]
        });
      }
      
      setStatus("success");
      setFormData({
        fullName: "",
        email: "",
        subject: "Room Reservation",
        message: ""
      });
      setTimeout(() => setStatus("idle"), 5000);
    } catch (error) {
      console.error("Error sending message:", error);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 5000);
    }
  };

  return (
    <main className="min-h-screen bg-white font-sans">
      {/* Page Hero */}
      <section className="relative h-[50vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-blue-950/70 z-10" />
          <img
            src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=1600"
            alt="Contact Hero"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-20 text-center text-white px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 py-1.5 bg-blue-600/30 backdrop-blur-md rounded-full text-blue-200 font-bold text-sm mb-6 uppercase tracking-[0.2em]"
          >
            Connect With Us
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-black mb-6 uppercase tracking-tighter"
          >
            Get In <span className="text-blue-400">Touch</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-200 max-w-2xl mx-auto font-medium"
          >
            Our dedicated team is available 24/7 to ensure your POCANIL experience is nothing short of perfect.
          </motion.p>
        </div>
      </section>

      {/* Main Contact Content */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-24 items-start">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="mb-12">
              <h2 className="text-5xl font-black text-blue-950 mb-6 uppercase tracking-tight">Reach Out</h2>
              <p className="text-xl text-gray-500 font-medium leading-relaxed">
                Whether you're planning a wedding or a weekend escape, we're here to help.
              </p>
            </div>

            <div className="space-y-10 mb-16">
              {[
                { icon: MapPin, title: "Our Location", content: "Brgy. POCANIL, Beach Area, Pangasinan, PH" },
                { icon: Phone, title: "Call Us", content: "+63 123 456 7890 / +63 987 654 3210" },
                { icon: Mail, title: "Email Support", content: "hello@pocanilresort.com" },
                { icon: Clock, title: "Operating Hours", content: "Front Desk: 24/7 | Inquiries: 8AM-8PM" }
              ].map((item, i) => (
                <div key={i} className="flex gap-8 items-start group">
                  <div className="bg-blue-600 p-5 rounded-[1.5rem] shadow-xl shadow-blue-200 group-hover:scale-110 transition-transform">
                    <item.icon className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-blue-950 mb-1 uppercase tracking-tight">{item.title}</h3>
                    <p className="text-lg text-gray-600 font-medium">{item.content}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Social Media Links */}
            <div>
              <h3 className="text-sm font-black text-gray-400 uppercase tracking-[0.3em] mb-8">Follow Our Journey</h3>
              <div className="flex gap-4">
                {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                  <button key={i} className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-blue-950 hover:bg-blue-600 hover:text-white transition-all shadow-sm hover:shadow-xl">
                    <Icon className="h-6 w-6" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white p-12 rounded-[4rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] border border-gray-100 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-[5rem] -mr-10 -mt-10" />
            
            {status === "success" ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 py-20 text-center space-y-6"
              >
                <div className="w-20 h-20 bg-green-500 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-green-100">
                  <CheckCircle2 className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-3xl font-black text-blue-950 uppercase tracking-tight">Message Sent!</h3>
                <p className="text-gray-500 font-medium max-w-xs mx-auto">
                  Thank you for reaching out. Our team will get back to you shortly via your Gmail.
                </p>
                <button 
                  onClick={() => setStatus("idle")}
                  className="text-blue-600 font-black uppercase tracking-widest text-sm hover:text-blue-700"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-xs font-black text-blue-950 uppercase tracking-widest ml-1">Full Name</label>
                    <input 
                      type="text" 
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      className="w-full px-6 py-4 rounded-2xl border-2 border-gray-100 focus:border-blue-600 focus:outline-none transition-all font-medium text-lg bg-white text-blue-950 placeholder:text-gray-400" 
                      placeholder="John Doe" 
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-blue-950 uppercase tracking-widest ml-1">Email Address</label>
                    <input 
                      type="email" 
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-6 py-4 rounded-2xl border-2 border-gray-100 focus:border-blue-600 focus:outline-none transition-all font-medium text-lg bg-white text-blue-950 placeholder:text-gray-400" 
                      placeholder="john@example.com" 
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-black text-blue-950 uppercase tracking-widest ml-1">Subject</label>
                  <select 
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-gray-100 focus:border-blue-600 focus:outline-none transition-all font-medium text-lg appearance-none bg-white text-blue-950"
                  >
                    <option>Room Reservation</option>
                    <option>Event Inquiry</option>
                    <option>General Question</option>
                    <option>Feedback</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-black text-blue-950 uppercase tracking-widest ml-1">Your Message</label>
                  <textarea 
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-gray-100 h-48 focus:border-blue-600 focus:outline-none transition-all font-medium text-lg resize-none bg-white text-blue-950 placeholder:text-gray-400" 
                    placeholder="Tell us how we can help..."
                  ></textarea>
                </div>
                <button 
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full bg-blue-600 text-white py-6 rounded-2xl font-black text-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-3 group shadow-xl shadow-blue-100 disabled:opacity-50"
                >
                  {status === "loading" ? (
                    <>
                      <Loader2 className="h-6 w-6 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Message
                      <Send className="h-6 w-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-gray-50 py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-black text-blue-950 mb-6 uppercase tracking-tight">Frequently Asked Questions</h2>
            <p className="text-xl text-gray-500 font-medium">Everything you need to know about your stay at POCANIL.</p>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-8 text-left"
                >
                  <span className="text-xl font-black text-blue-950">{faq.q}</span>
                  <ChevronDown className={`h-6 w-6 text-blue-600 transition-transform duration-300 ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: openFaq === i ? "auto" : 0, opacity: openFaq === i ? 1 : 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-8 pb-8 text-lg text-gray-500 font-medium leading-relaxed border-t border-gray-50 pt-4">
                    {faq.a}
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="px-6 pb-32">
        <div className="max-w-7xl mx-auto h-[600px] rounded-[4rem] overflow-hidden relative shadow-2xl border-8 border-white">
          <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3896.7634706804633!2d121.41304489999999!3d12.3987613!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33bb2591f242a8e3%3A0xd925318e0f068ca6!2sPocanil%20Beach%20Resort!5e0!3m2!1sen!2sph!4v1773642877370!5m2!1sen!2sph"
            width="100%" 
            height="100%" 
            style={{ border:0 }}
            allowFullScreen={true} 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-blue-950 py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-3xl font-black tracking-tighter text-white uppercase mb-4 italic">POCANIL RESORT</h3>
          <div className="w-20 h-1 bg-blue-600 mx-auto rounded-full mb-8" />
          <p className="text-blue-100/30 font-bold text-sm uppercase tracking-[0.5em]">&copy; {new Date().getFullYear()} Designed for the Extraordinary</p>
        </div>
      </footer>
    </main>
  );
}
