"use client";

import { motion } from "framer-motion";
import { Coffee, Wifi, Tv, Wind, Waves, Users, CheckCircle2, Star, Calendar, Info, MapPin } from "lucide-react";
import Link from "next/link";

const rooms = [
  {
    id: 1,
    title: "Standard Fan Room",
    price: "₱1,000",
    desc: "Ang aming pinaka-affordable na kwarto. Simple ngunit komportable, sakto para sa mga budget travelers na nais ma-enjoy ang POCANIL.",
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=800",
    features: ["Double Size Bed", "Electric Fan", "Common CR Access", "Garden View", "Free WiFi"],
    rating: 4.5,
    reviews: 42
  },
  {
    id: 2,
    title: "Ocean View Suite",
    price: "₱5,500",
    desc: "Gising sa tunog ng mga alon. Ang suite na ito ay nag-aalok ng perpektong balanse ng comfort at ganda ng tanawin ng dagat.",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800",
    features: ["Queen Size Bed", "Air Conditioning", "Private Bathroom", "Private Balcony", "Mini Bar"],
    rating: 4.9,
    reviews: 89
  },
  {
    id: 3,
    title: "Family Deluxe Villa",
    price: "₱7,000",
    desc: "Mainam para sa malalaking pamilya. May dalawang magkahiwalay na kwarto at malawak na living area para sa bonding.",
    image: "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&q=80&w=800",
    features: ["2 King Beds", "Full Aircon", "Living Area", "Smart TV", "Private CR"],
    rating: 4.8,
    reviews: 210
  }
];

export default function Rooms() {
  return (
    <main className="min-h-screen bg-white font-sans">
      {/* Page Hero */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/60 z-10" />
          <img
            src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&q=80&w=1600"
            alt="Rooms Hero"
            className="w-full h-full object-cover scale-105"
          />
        </div>
        <div className="relative z-20 text-center text-white px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 py-1.5 bg-blue-600/30 backdrop-blur-md rounded-full text-blue-200 font-bold text-sm mb-6 uppercase tracking-[0.2em]"
          >
            Luxury Living
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-black mb-8 uppercase tracking-tighter leading-none"
          >
            Stay in <span className="text-blue-400 italic">Paradise</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto font-medium leading-relaxed"
          >
            Choose from our curated selection of luxury suites and private villas, each designed to provide an unparalleled escape.
          </motion.p>
        </div>
      </section>

      {/* Booking Filter Simulation */}
      <section className="relative z-30 -mt-16 max-w-6xl mx-auto px-6">
        <div className="bg-white rounded-[2.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] p-8 border border-gray-100 grid md:grid-cols-4 gap-8">
          <div className="space-y-2">
            <label className="text-xs font-black text-blue-950 uppercase tracking-widest flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" /> Check-In
            </label>
            <input type="date" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-blue-600 font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-blue-950 uppercase tracking-widest flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" /> Check-Out
            </label>
            <input type="date" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-blue-600 font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-blue-950 uppercase tracking-widest flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" /> Guests
            </label>
            <select className="w-full px-4 py-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-blue-600 font-bold">
              <option>2 Adults, 1 Child</option>
              <option>2 Adults</option>
              <option>4 Adults</option>
              <option>Family (5+)</option>
            </select>
          </div>
          <div className="flex items-end">
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-100">
              Check Availability
            </button>
          </div>
        </div>
      </section>

      {/* Rooms Listing */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16">
          {rooms.map((room, i) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group flex flex-col bg-white rounded-[3rem] overflow-hidden border border-gray-100 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] hover:shadow-2xl transition-all duration-700"
            >
              <div className="h-[400px] overflow-hidden relative">
                <img
                  src={room.image}
                  alt={room.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute top-8 left-8 flex gap-2">
                  <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl font-black text-blue-600 shadow-xl flex items-center gap-2">
                    <Star className="h-4 w-4 fill-blue-600" />
                    {room.rating}
                  </div>
                  <div className="bg-blue-600/90 backdrop-blur-md px-4 py-2 rounded-2xl font-black text-white shadow-xl">
                    NEW
                  </div>
                </div>
                <div className="absolute bottom-8 right-8 bg-blue-950/90 backdrop-blur-md px-6 py-3 rounded-2xl font-black text-white shadow-2xl">
                  <span className="text-2xl">{room.price}</span>
                  <span className="text-xs text-blue-300 font-bold uppercase ml-2 tracking-widest">/ Night</span>
                </div>
              </div>
              <div className="p-12">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-4xl font-black text-blue-950 mb-2 leading-none">{room.title}</h3>
                    <div className="flex items-center gap-2 text-gray-400 font-bold text-sm uppercase tracking-widest">
                      <MapPin className="h-4 w-4" /> POCANIL Beach Front
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-500 font-medium text-lg mb-10 leading-relaxed">
                  {room.desc}
                </p>
                
                <div className="grid grid-cols-2 gap-6 mb-12">
                  {room.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-blue-950 font-black text-sm uppercase tracking-tight">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      {feature}
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    href="/reservation"
                    className="flex-1 bg-blue-600 text-white text-center py-5 rounded-2xl font-black text-lg shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
                  >
                    BOOK NOW
                  </Link>
                  <button className="flex-1 bg-white border-2 border-gray-100 text-blue-950 py-5 rounded-2xl font-black text-lg hover:bg-gray-50 transition-all active:scale-95">
                    VIEW DETAILS
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Premium Services */}
      <section className="bg-blue-950 py-32 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-5xl md:text-7xl font-black text-white mb-8 uppercase tracking-tighter">Everything You Need</h2>
            <p className="text-xl text-blue-200/60 max-w-2xl mx-auto font-medium">All our rooms come standard with premium services to ensure your absolute comfort.</p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-12">
            {[
              { icon: Wifi, title: "High-Speed WiFi", desc: "Enterprise-grade fiber internet in every corner." },
              { icon: Coffee, title: "Artisan Coffee", desc: "Freshly roasted beans and premium brewing machines." },
              { icon: Tv, title: "Smart Entertainment", desc: "4K displays with Netflix, HBO, and premium sound." },
              { icon: Wind, title: "Climate Control", desc: "Whisper-quiet air conditioning for the perfect sleep." }
            ].map((service, i) => (
              <div key={i} className="text-center group">
                <div className="bg-white/5 w-24 h-24 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-white/10 group-hover:bg-blue-600 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6">
                  <service.icon className="h-10 w-10 text-white" />
                </div>
                <h4 className="text-2xl font-black text-white mb-4 uppercase tracking-tight">{service.title}</h4>
                <p className="text-blue-100/50 font-medium leading-relaxed">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Guest Reviews Preview */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-black text-blue-950 mb-4 uppercase tracking-tighter italic">"A dream come true"</h2>
          <p className="text-xl text-gray-500 font-medium">What our guests are saying about their stay.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { name: "Sarah J.", text: "The Ocean View Suite was beyond my expectations. Seeing the sunrise from my bed was magical.", rating: 5 },
            { name: "Michael T.", text: "Perfect for families. The staff treated us like royalty. We'll definitely be back next summer!", rating: 5 },
            { name: "Emily R.", text: "The attention to detail is amazing. Every corner of the resort is like a postcard. Truly a Zen experience.", rating: 5 }
          ].map((review, i) => (
            <div key={i} className="bg-gray-50 p-12 rounded-[3rem] border border-gray-100 hover:bg-white hover:shadow-2xl transition-all duration-500">
              <div className="flex gap-1 mb-6">
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-xl text-blue-950 font-bold mb-8 leading-relaxed italic">"{review.text}"</p>
              <div className="font-black text-blue-600 uppercase tracking-widest text-sm">— {review.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 pb-32">
        <div className="max-w-7xl mx-auto bg-blue-600 rounded-[4rem] p-24 text-center text-white relative overflow-hidden">
          <h2 className="text-6xl font-black mb-8 leading-tight">Your Private Sanctuary <br /> Awaits You.</h2>
          <Link href="/auth" className="inline-block bg-white text-blue-600 px-16 py-6 rounded-2xl text-2xl font-black transition-all transform hover:scale-105 shadow-2xl">
            Book My Room
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-blue-950 text-white py-24 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-3xl font-black tracking-tighter mb-8">POCANIL RESORT</h3>
          <p className="text-blue-100/30 font-bold text-sm uppercase tracking-[0.5em]">&copy; {new Date().getFullYear()} All Rights Reserved</p>
        </div>
      </footer>
    </main>
  );
}
