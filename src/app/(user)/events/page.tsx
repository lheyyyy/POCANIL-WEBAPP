"use client";

import { motion } from "framer-motion";
import { Gift, Heart, Users, Star, ArrowRight, Check, Calendar, MapPin, Music, Utensils } from "lucide-react";
import Link from "next/link";

const eventPackages = [
  {
    title: "Eternal Shore Wedding",
    subtitle: "For the Most Romantic Day",
    icon: Heart,
    price: "Starts at ₱150,000",
    desc: "Exchange vows with the sunset as your backdrop. Ang aming premium wedding package ay kumpleto na mula sa floral arrangements hanggang sa 5-course gourmet reception para sa inyong espesyal na araw.",
    features: ["Beachfront Ceremony Setup", "5-Course Reception Menu", "3-Tier Custom Wedding Cake", "Overnight Suite for Couple", "Professional Sound & Lights"],
    image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Grand Paradise Birthday",
    subtitle: "Celebrate in Style",
    icon: Gift,
    price: "Starts at ₱45,000",
    desc: "Gawing hindi malilimutan ang iyong kaarawan. Whether it's a 1st birthday, a debut, or a 60th, we provide a themed experience na siguradong ikatutuwa ng iyong mga bisita.",
    features: ["Themed Venue Decoration", "International Buffet Menu", "Mobile Bar & Cocktails", "Photo Booth Service", "Pool Access for Guests"],
    image: "https://images.unsplash.com/photo-1530103862676-fa8c9d34bb34?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Pocanil Family Reunion",
    subtitle: "Reunion ng Kamag-anak",
    icon: Users,
    price: "Starts at ₱65,000",
    desc: "Muling magsama-sama ang buong pamilya sa aming resort. Perfect ito para sa mga family reunion, clan gatherings, at bonding ng mga kamag-anak na matagal nang hindi nagkikita.",
    features: ["Private Garden/Function Area", "Family-Style Filipino Buffet", "Group Activities & Games", "Karaoke & Entertainment Setup", "Group Accommodation Discounts"],
    image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Sunset Celebrations",
    subtitle: "Any Special Occasion",
    icon: Star,
    price: "Starts at ₱35,000",
    desc: "Para sa anumang okasyon na nais mong i-celebrate—anniversaries, promotions, or just a simple get-together. Kami ang bahala sa pagkain at ambience habang nag-e-enjoy kayo sa dagat.",
    features: ["Bespoke Event Planning", "Sunset View Reservation", "Customized Menu Options", "Dedicated Event Staff", "Professional Photography Support"],
    image: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=800"
  }
];

export default function Events() {
  return (
    <main className="min-h-screen bg-white font-sans">
      {/* Page Hero */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/60 z-10" />
          <img
            src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1600"
            alt="Events Hero"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-20 text-center text-white px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 py-1.5 bg-blue-600/30 backdrop-blur-md rounded-full text-blue-200 font-bold text-sm mb-6 uppercase tracking-[0.2em]"
          >
            Memorable Moments
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-black mb-8 uppercase tracking-tighter leading-none"
          >
            Celebrate <span className="text-blue-400">Life</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-200 max-w-2xl mx-auto font-medium"
          >
            From intimate sunset proposals to grand corporate summits, we turn your vision into an extraordinary reality.
          </motion.p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          {[
            { label: "Events Hosted", val: "500+" },
            { label: "Happy Clients", val: "10k+" },
            { label: "Awards Won", val: "12" },
            { label: "Years Experience", val: "15" }
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-4xl font-black text-blue-600 mb-2">{stat.val}</div>
              <div className="text-sm font-black text-blue-950 uppercase tracking-widest">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Event Packages Listing */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="space-y-40">
          {eventPackages.map((pkg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className={`flex flex-col ${i % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"} gap-24 items-center`}
            >
              <div className="flex-1">
                <div className="bg-blue-100 w-20 h-20 rounded-[2rem] flex items-center justify-center mb-8 shadow-xl shadow-blue-100/50">
                  <pkg.icon className="h-10 w-10 text-blue-600" />
                </div>
                <div className="mb-8">
                  <h4 className="text-blue-600 font-black uppercase tracking-[0.2em] text-sm mb-2">{pkg.subtitle}</h4>
                  <h3 className="text-5xl md:text-6xl font-black text-blue-950 tracking-tighter">{pkg.title}</h3>
                </div>
                <p className="text-xl text-gray-500 mb-10 leading-relaxed font-medium">{pkg.desc}</p>
                
                <div className="space-y-4 mb-12">
                  {pkg.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-4 text-blue-950 font-bold">
                      <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center">
                        <Check className="h-4 w-4 text-blue-600" />
                      </div>
                      {feature}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between p-8 bg-gray-50 rounded-3xl border border-gray-100 mb-10">
                  <div>
                    <div className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Package Price</div>
                    <div className="text-2xl font-black text-blue-950">{pkg.price}</div>
                  </div>
                  <Link
                    href="/reservation"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black transition-all flex items-center gap-2"
                  >
                    Inquire Now <ArrowRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
              
              <div className="flex-1 w-full relative">
                <div className="h-[600px] rounded-[4rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)]">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-1000"
                  />
                </div>
                {/* Float elements */}
                <div className="absolute -bottom-10 -left-10 bg-white p-8 rounded-[2.5rem] shadow-2xl border border-gray-50 hidden md:block">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-gray-400 uppercase tracking-widest">Available</div>
                      <div className="text-blue-950 font-black">All Year Round</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                      <MapPin className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-gray-400 uppercase tracking-widest">Location</div>
                      <div className="text-blue-950 font-black">Exclusive Garden</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Custom Event CTA */}
      <section className="bg-blue-950 py-32 px-6 overflow-hidden relative">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center relative z-10">
          <div>
            <h2 className="text-5xl md:text-7xl font-black text-white mb-8 uppercase tracking-tighter">Your Event, <br /> Our Passion.</h2>
            <p className="text-xl text-blue-200/60 mb-12 font-medium leading-relaxed">
              Don't see a package that fits? Let's create a bespoke experience tailored to your specific dreams. Our event designers are ready to help.
            </p>
            <div className="grid grid-cols-2 gap-8 mb-12">
              <div className="flex items-center gap-4">
                <Music className="h-8 w-8 text-blue-400" />
                <span className="text-white font-black uppercase tracking-widest text-sm">Custom Music</span>
              </div>
              <div className="flex items-center gap-4">
                <Utensils className="h-8 w-8 text-blue-400" />
                <span className="text-white font-black uppercase tracking-widest text-sm">Bespoke Menu</span>
              </div>
            </div>
            <Link
              href="/auth"
              className="inline-block bg-blue-600 text-white px-12 py-6 rounded-2xl font-black text-xl hover:bg-blue-700 transition-all shadow-2xl"
            >
              Start Planning Now
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-6 h-[500px]">
            <div className="space-y-6 mt-12">
              <img src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-64 w-full object-cover" />
              <img src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-64 w-full object-cover" />
            </div>
            <div className="space-y-6">
              <img src="https://images.unsplash.com/photo-1530103862676-fa8c9d34bb34?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-64 w-full object-cover" />
              <img src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-64 w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-24 px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-3xl font-black tracking-tighter text-blue-950 mb-4">POCANIL EVENTS</h3>
          <p className="text-gray-400 font-bold text-sm uppercase tracking-[0.5em]">&copy; {new Date().getFullYear()} Making Every Moment Count</p>
        </div>
      </footer>
    </main>
  );
}
