"use client";

import { motion } from "framer-motion";
import { Coffee, Utensils, Waves, Sun, Music, Camera, Wind, Anchor, Sparkles, Dumbbell, Map, Compass } from "lucide-react";
import Link from "next/link";

const mainAmenities = [
  { 
    icon: Waves, 
    title: "Infinity Edge Pool", 
    desc: "Isang malawak na 50-meter pool na tila humahalik sa abot-tanaw ng dagat. Mayroon itong built-in sunken bar at heated jacuzzi zones para sa inyong relaxation.",
    image: "https://images.unsplash.com/photo-1572331165267-854da2b10ccc?auto=format&fit=crop&q=80&w=800"
  },
  { 
    icon: Sun, 
    title: "Beachfront Cabanas", 
    desc: "Eksklusibong mga cabana sa mismong pampang ng dagat. Dito niyo mararanasan ang sariwang hangin at ang tunog ng mga alon habang nagpapahinga kasama ang pamilya.",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800"
  },
  { 
    icon: Anchor, 
    title: "Water Sports Center", 
    desc: "Para sa mga mahilig sa adventure! Nag-aalok kami ng Kayaking, Jet Ski, Paddleboarding, at Snorkeling gear para ma-enjoy niyo ang ganda ng ilalim ng dagat.",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=800"
  },
  { 
    icon: Utensils, 
    title: "Sunset Sand Bar", 
    desc: "Tikman ang aming mga signature cocktails at fresh seafood grill sa gitna ng buhanginan habang pinapanood ang napakagandang paglubog ng araw.",
    image: "https://images.unsplash.com/photo-1515238152791-8216bfdf89a7?auto=format&fit=crop&q=80&w=800"
  }
];

const adventures = [
  {
    icon: Compass,
    title: "Island Hopping",
    desc: "I-explore ang mga karatig na isla gamit ang aming private speedboats kasama ang mga local guides.",
    price: "₱2,500/person"
  },
  {
    icon: Waves,
    title: "Coral Reef Diving",
    desc: "Silipin ang makulay na mundo sa ilalim ng dagat ng POCANIL. Kasama na ang complete diving gear.",
    price: "₱3,500/person"
  },
  {
    icon: Wind,
    title: "Beach Volleyball",
    desc: "Magsaya at makipaglaro sa aming regulation-size beach volleyball court sa puting buhanginan.",
    price: "Free for Guests"
  }
];

export default function Amenities() {
  return (
    <main className="min-h-screen bg-white font-sans">
      {/* Page Hero */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/50 z-10" />
          <img
            src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&q=80&w=1600"
            alt="Amenities Hero"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-20 text-center text-white px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-white font-bold text-sm mb-6 uppercase tracking-[0.2em] border border-white/30"
          >
            Luxury & Leisure
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-black mb-8 uppercase tracking-tighter leading-none"
          >
            Crafted for <span className="text-blue-400">Excellence</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-200 max-w-2xl mx-auto font-medium"
          >
            From deep-sea adventures to world-class wellness, discover the amenities that make POCANIL a world of its own.
          </motion.p>
        </div>
      </section>

      {/* Main Amenities Grid */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16">
          {mainAmenities.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group flex flex-col gap-10 bg-gray-50 rounded-[4rem] p-10 hover:bg-white hover:shadow-2xl transition-all duration-700 border border-transparent hover:border-blue-100"
            >
              <div className="relative h-80 rounded-[3rem] overflow-hidden shadow-2xl">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                />
                <div className="absolute top-8 left-8 bg-blue-600 p-4 rounded-2xl shadow-xl">
                  <item.icon className="h-8 w-8 text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-4xl font-black text-blue-950 mb-6 uppercase tracking-tight">{item.title}</h3>
                <p className="text-gray-500 font-medium text-xl leading-relaxed mb-8">{item.desc}</p>
                <div className="flex items-center gap-4 text-blue-600 font-black uppercase tracking-widest text-sm">
                  <span>Open Daily: 8AM - 10PM</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-200" />
                  <span>Premium Access</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Adventures & Activities */}
      <section className="bg-blue-950 py-32 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row items-end justify-between mb-24 gap-8">
            <div className="max-w-2xl">
              <h2 className="text-5xl md:text-7xl font-black text-white mb-8 uppercase tracking-tighter">Beyond the Shore</h2>
              <p className="text-xl text-blue-200/60 font-medium leading-relaxed">Experience the thrill of the ocean with our curated adventure packages designed for the bold and the curious.</p>
            </div>
            <button className="bg-blue-600 text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20">
              View Adventure Guide
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {adventures.map((adv, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 p-12 rounded-[3rem] hover:bg-white/10 transition-all group"
              >
                <div className="bg-blue-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-10 shadow-lg shadow-blue-500/20 group-hover:rotate-12 transition-transform">
                  <adv.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-black text-white mb-4 uppercase tracking-tight">{adv.title}</h3>
                <p className="text-blue-100/60 font-medium leading-relaxed mb-8">{adv.desc}</p>
                <div className="text-blue-400 font-black text-xl">{adv.price}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Day Pass Section */}
      <section className="py-32 px-6 max-w-7xl mx-auto text-center">
        <div className="bg-gray-900 rounded-[5rem] p-16 md:p-24 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-full opacity-30">
            <img src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-5xl md:text-7xl font-black text-white mb-8 uppercase tracking-tighter"
            >
              The POCANIL Day Pass
            </motion.h2>
            <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl mx-auto font-medium">
              Not staying the night? You can still enjoy our paradise. Get full access to the pool, beach, and dining for one unforgettable day.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-6">
              <div className="bg-white/10 backdrop-blur-md px-10 py-6 rounded-3xl border border-white/20">
                <div className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-1">Entrance Fee</div>
                <div className="text-white text-3xl font-black">₱50</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md px-10 py-6 rounded-3xl border border-white/20">
                <div className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-1">Cottage Rental</div>
                <div className="text-white text-3xl font-black">₱300</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md px-10 py-6 rounded-3xl border border-white/20">
                <div className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-1">Standard Room</div>
                <div className="text-white text-3xl font-black">₱1,000</div>
              </div>
            </div>
            <Link href="/reservation" className="mt-12 inline-block bg-blue-600 text-white px-12 py-6 rounded-2xl font-black text-xl hover:bg-blue-700 transition-all shadow-2xl">
              Purchase Day Pass
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-24 px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <img src="/logo.png" alt="Logo" className="h-full w-full object-cover" />
            </div>
            <h3 className="text-3xl font-black tracking-tighter text-blue-950 uppercase">POCANIL</h3>
          </div>
          <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">&copy; {new Date().getFullYear()} Designed for the Extraordinary</p>
        </div>
      </footer>
    </main>
  );
}
