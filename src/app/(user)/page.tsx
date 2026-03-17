"use client";

import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronRight, 
  Star, 
  Heart, 
  Camera, 
  Users, 
  ArrowRight, 
  ShieldCheck, 
  MapPin, 
  Palmtree, 
  Play, 
  MessageCircle, 
  Share2, 
  X, 
  Send,
  Facebook,
  Twitter,
  Link2,
  ArrowUpRight
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { auth, rtdb } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { ref, onValue, set, push, remove, serverTimestamp } from "firebase/database";
import { useRouter } from "next/navigation";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [showComments, setShowComments] = useState<string | null>(null);
  const [videoInteractions, setVideoInteractions] = useState<any>({});
  const [commentText, setCommentText] = useState("");
  const [showToast, setShowToast] = useState<string | null>(null);
  const [showAllVideos, setShowAllVideos] = useState(false);
  const router = useRouter();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const videos = [
    {
      id: "v1",
      title: "Crystal Clear Waters",
      url: "https://player.vimeo.com/external/370331493.sd.mp4?s=7b9273932467b4587c67761043328e1844b24f57&profile_id=139&oauth2_token_id=57447761",
      thumbnail: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "v2",
      title: "Sunset Bliss",
      url: "https://player.vimeo.com/external/370467553.sd.mp4?s=30784af9778cd30507ef110196853e4c6e0004f2&profile_id=139&oauth2_token_id=57447761",
      thumbnail: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "v3",
      title: "Resort Walkthrough",
      url: "https://player.vimeo.com/external/370331493.sd.mp4?s=7b9273932467b4587c67761043328e1844b24f57&profile_id=139&oauth2_token_id=57447761",
      thumbnail: "https://images.unsplash.com/photo-1572331165267-854da2b10ccc?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "v4",
      title: "Pool Fun",
      url: "https://player.vimeo.com/external/370467553.sd.mp4?s=30784af9778cd30507ef110196853e4c6e0004f2&profile_id=139&oauth2_token_id=57447761",
      thumbnail: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "v5",
      title: "Beach Morning",
      url: "https://player.vimeo.com/external/370331493.sd.mp4?s=7b9273932467b4587c67761043328e1844b24f57&profile_id=139&oauth2_token_id=57447761",
      thumbnail: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "v6",
      title: "Night Vibes",
      url: "https://player.vimeo.com/external/370467553.sd.mp4?s=30784af9778cd30507ef110196853e4c6e0004f2&profile_id=139&oauth2_token_id=57447761",
      thumbnail: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&q=80&w=800"
    }
  ];

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    // Listen to video interactions
    const interactionsRef = ref(rtdb, "video_interactions");
    const unsubscribeInteractions = onValue(interactionsRef, (snapshot) => {
      if (snapshot.exists()) {
        setVideoInteractions(snapshot.val());
      }
    });

    return () => {
      unsubscribeAuth();
      unsubscribeInteractions();
    };
  }, []);

  const handleLike = async (videoId: string) => {
    if (!user) {
      setShowToast("You must be signed in to like this video!");
      setTimeout(() => setShowToast(null), 3000);
      return;
    }

    const likeRef = ref(rtdb, `video_interactions/${videoId}/likes/${user.uid}`);
    const currentLikes = videoInteractions[videoId]?.likes || {};
    
    if (currentLikes[user.uid]) {
      await remove(likeRef);
    } else {
      await set(likeRef, true);
    }
  };

  const handleComment = async (videoId: string) => {
    if (!user) {
      setShowToast("You must be signed in to comment!");
      setTimeout(() => setShowToast(null), 3000);
      return;
    }

    if (!commentText.trim()) return;

    const commentsRef = ref(rtdb, `video_interactions/${videoId}/comments`);
    const newCommentRef = push(commentsRef);
    
    await set(newCommentRef, {
      userId: user.uid,
      userName: user.displayName || user.email.split('@')[0],
      text: commentText,
      createdAt: serverTimestamp()
    });

    setCommentText("");
  };

  const shareVideo = (platform: string, video: any) => {
    const shareUrl = window.location.href;
    const shareText = `Check out this amazing video from POCANIL Resort: ${video.title}`;
    
    let url = "";
    if (platform === 'facebook') {
      url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    } else if (platform === 'twitter') {
      url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    } else if (platform === 'copy') {
      navigator.clipboard.writeText(shareUrl);
      setShowToast("Link copied to clipboard!");
      setTimeout(() => setShowToast(null), 3000);
      return;
    }
    
    if (url) window.open(url, '_blank');
  };

  const VideoCard = ({ video, i }: { video: any, i: number }) => {
    const interactions = videoInteractions[video.id] || {};
    const likes = Object.keys(interactions.likes || {}).length;
    const isLiked = user && interactions.likes?.[user.uid];
    const commentsCount = Object.keys(interactions.comments || {}).length;
    const isPlayingInline = playingVideoId === video.id;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8, rotateY: 20 }}
        whileInView={{ 
          opacity: 1, 
          scale: 1, 
          rotateY: 0,
          transition: { 
            type: "spring",
            stiffness: 100,
            damping: 20,
            delay: i * 0.1 
          }
        }}
        viewport={{ once: true, margin: "-100px" }}
        whileHover={{ y: -10, transition: { duration: 0.3 } }}
        className="relative aspect-[9/16] rounded-[3rem] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] group cursor-pointer bg-black"
      >
        {/* Background Glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        
        {/* Video/Thumbnail Area */}
        <div className="absolute inset-0">
          {isPlayingInline ? (
            <video 
              src={video.url} 
              className="w-full h-full object-cover" 
              autoPlay 
              loop 
              muted 
              playsInline
            />
          ) : (
            <img 
              src={video.thumbnail} 
              alt={video.title} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        </div>

        {/* Content Overlay */}
        <div className="absolute inset-0 p-8 flex flex-col justify-between z-10">
          {/* Top Bar */}
          <div className="flex justify-between items-start">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20">
              <p className="text-[10px] font-black text-white uppercase tracking-widest">{video.title}</p>
            </div>
            <div className="flex flex-col gap-3">
              <button 
                onClick={(e) => { e.stopPropagation(); handleLike(video.id); }}
                className={`p-3 rounded-2xl backdrop-blur-md border transition-all ${
                  isLiked ? 'bg-red-500 border-red-400 text-white' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                }`}
              >
                <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setShowComments(video.id); }}
                className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all"
              >
                <MessageCircle className="h-5 w-5" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); shareVideo('copy', video); }}
                className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all"
              >
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="space-y-6">
            <div className="flex items-center gap-4 text-white/60 text-[10px] font-black uppercase tracking-[0.2em]">
              <div className="flex items-center gap-2">
                <Heart className="h-3 w-3 fill-current text-red-500" />
                {likes}
              </div>
              <div className="w-1 h-1 bg-white/20 rounded-full" />
              <div className="flex items-center gap-2">
                <MessageCircle className="h-3 w-3 fill-current text-blue-400" />
                {commentsCount}
              </div>
            </div>

            <div className="flex gap-3">
              {isPlayingInline ? (
                <>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setPlayingVideoId(null); }}
                    className="p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedVideo(video); }}
                    className="flex-1 bg-white text-blue-950 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-2xl hover:bg-blue-50 transition-all"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                    Maximize
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => setPlayingVideoId(video.id)}
                  className="w-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white text-white hover:text-blue-950 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 transition-all group/play"
                >
                  <Play className="h-5 w-5 fill-current group-hover/play:scale-110 transition-transform" />
                  Play Story
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Professional Border Glow */}
        <div className="absolute inset-0 border-2 border-white/0 group-hover:border-white/20 rounded-[3rem] transition-colors pointer-events-none" />
      </motion.div>
    );
  };

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.8 },
    viewport: { once: true }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  return (
    <main className="min-h-screen bg-white font-sans">
      {/* Hero Section */}
      <section className="relative h-[100vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-white z-10" />
          <motion.img
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10, repeat: Infinity, repeatType: "reverse" }}
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=2000"
            alt="Beach background"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-20 text-center text-white px-6 max-w-5xl">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-6xl md:text-8xl font-black mb-8 tracking-tighter leading-none"
          >
            Experience <span className="text-blue-400">Pure</span> Bliss at POCANIL
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-xl md:text-2xl mb-12 text-gray-200 max-w-3xl mx-auto font-medium leading-relaxed"
          >
            Discover a sanctuary where the azure sea meets golden sands. The perfect destination for family retreats, romantic getaways, and unforgettable celebrations.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="flex flex-col sm:flex-row justify-center gap-6"
          >
            <Link
              href="/auth"
              className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-5 rounded-2xl text-xl font-black transition-all transform hover:scale-105 shadow-2xl shadow-blue-500/40 flex items-center justify-center gap-2"
            >
              Book Your Paradise
              <ArrowRight className="h-6 w-6" />
            </Link>
            <Link
              href="/amenities"
              className="bg-white/10 backdrop-blur-xl hover:bg-white/20 text-white border-2 border-white/30 px-10 py-5 rounded-2xl text-xl font-black transition-all transform hover:scale-105 flex items-center justify-center"
            >
              Discover More
            </Link>
          </motion.div>
        </div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20"
        >
          <div className="w-8 h-14 border-2 border-white/30 rounded-full flex justify-center pt-3">
            <motion.div 
              animate={{ height: [8, 16, 8] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 bg-blue-400 rounded-full" 
            />
          </div>
        </motion.div>
      </section>

      {/* About Section */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <motion.div {...fadeIn}>
            <div className="mb-6 flex items-center gap-2 text-blue-600 font-black tracking-widest uppercase text-sm">
              <span className="w-10 h-0.5 bg-blue-600"></span>
              Our Story
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-blue-950 mb-8 leading-tight">
              A Paradise Hidden in Plain Sight
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed font-medium">
              Escape the chaos of city life. POCANIL Resort is more than just a destination; it's a feeling of tranquility designed for those who seek the extraordinary.
            </p>
            <div className="grid sm:grid-cols-2 gap-6 mb-10">
              {[
                { title: "Ocean Views", desc: "Wake up to the sound of waves." },
                { title: "Family First", desc: "Designed for all generations." },
                { title: "Event Venue", desc: "Celebrate life's big moments." },
                { title: "Eco-Friendly", desc: "We love and protect our beach." }
              ].map((item, i) => (
                <div key={i} className="flex flex-col gap-2 p-4 rounded-2xl bg-gray-50 hover:bg-blue-50 transition-colors">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-blue-600" />
                    <span className="font-black text-blue-950 uppercase text-xs tracking-wider">{item.title}</span>
                  </div>
                  <p className="text-sm text-gray-500 font-medium">{item.desc}</p>
                </div>
              ))}
            </div>
            <Link
              href="/rooms"
              className="inline-flex items-center gap-2 text-blue-600 font-black text-lg hover:gap-4 transition-all"
            >
              View Our Accommodations <ChevronRight className="h-6 w-6" />
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="relative h-[600px] rounded-[3rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)]"
          >
            <img
              src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&q=80&w=1000"
              alt="Resort view"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
            />
          </motion.div>
        </div>
      </section>

      {/* Quick Rates / Day Pass Section */}
      <section className="py-20 px-6 bg-blue-50">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-[4rem] p-12 md:p-20 shadow-xl border border-blue-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full -mr-32 -mt-32" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
              <div className="max-w-xl text-center md:text-left">
                <div className="mb-4 flex items-center justify-center md:justify-start gap-2 text-blue-600 font-black tracking-widest uppercase text-xs">
                  <Palmtree className="h-4 w-4" />
                  Day Visit Rates
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-blue-950 mb-6 uppercase tracking-tighter">
                  Plano bang bumisita <span className="text-blue-600">ngayong araw?</span>
                </h2>
                <p className="text-lg text-gray-500 font-medium leading-relaxed">
                  Para sa mga nais mag-enjoy sa aming beach at pool nang hindi overnight, narito ang aming affordable day pass rates.
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
                <div className="bg-blue-600 p-8 rounded-[2.5rem] text-center text-white shadow-xl shadow-blue-500/20 transform hover:scale-105 transition-transform">
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 text-blue-200">Entrance Fee</div>
                  <div className="text-4xl font-black italic">₱50</div>
                </div>
                <div className="bg-white border-2 border-blue-100 p-8 rounded-[2.5rem] text-center text-blue-950 shadow-xl shadow-blue-500/5 transform hover:scale-105 transition-transform">
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 text-blue-400">Cottage Rental</div>
                  <div className="text-4xl font-black italic">₱300</div>
                </div>
              </div>
            </div>
            
            <div className="mt-12 pt-12 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-center gap-8">
              <div className="flex items-center gap-3 text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                Open Daily: 8AM - 6PM
              </div>
              <div className="flex items-center gap-3 text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                Pool & Beach Access
              </div>
              <div className="flex items-center gap-3 text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                Free Parking
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experience Section */}
      <section className="bg-blue-950 py-32 px-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px] -mr-48 -mt-48" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-[120px] -ml-48 -mb-48" />
        
        <div className="max-w-7xl mx-auto text-center mb-24 relative z-10">
          <motion.div {...fadeIn} className="inline-block px-4 py-1.5 bg-blue-500/20 rounded-full text-blue-300 font-bold text-sm mb-6 uppercase tracking-widest">
            Unmatched Experience
          </motion.div>
          <motion.h2 {...fadeIn} className="text-5xl md:text-7xl font-black text-white mb-8">
            Why Choose POCANIL?
          </motion.h2>
          <motion.p {...fadeIn} className="text-xl text-blue-100/70 max-w-2xl mx-auto font-medium">
            We provide more than just a stay. We provide memories that last a lifetime.
          </motion.p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid md:grid-cols-4 gap-8 max-w-7xl mx-auto relative z-10"
        >
          {[
            { icon: Heart, title: "Unwind", desc: "Release stress and find your inner peace by the crystal clear waters." },
            { icon: Users, title: "Connect", desc: "The perfect setting for quality time with your family and loved ones." },
            { icon: Star, title: "Celebrate", desc: "A premium venue for birthdays, weddings, and grand reunions." },
            { icon: Camera, title: "Capture", desc: "Endless photo opportunities for your most memorable social media posts." },
          ].map((feature, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0 }
              }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] hover:bg-white/10 transition-all group"
            >
              <div className="bg-blue-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/20">
                <feature.icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-black text-white mb-4 uppercase tracking-tight">{feature.title}</h3>
              <p className="text-blue-100/60 font-medium leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Resort Stories (Video) Section */}
      <section className="py-32 px-6 bg-gray-50 overflow-hidden relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <div className="max-w-2xl">
              <div className="mb-4 flex items-center gap-2 text-blue-600 font-black tracking-widest uppercase text-sm">
                <span className="w-10 h-0.5 bg-blue-600"></span>
                Resort Stories
              </div>
              <h2 className="text-5xl md:text-6xl font-black text-blue-950 mb-6 uppercase tracking-tighter italic">Experience <span className="text-blue-600">The Vibe</span></h2>
              <p className="text-xl text-gray-500 font-medium leading-relaxed">
                Take a virtual tour through our guest's favorite moments. Heart your favorites and join the conversation!
              </p>
            </div>
            <div className="flex flex-wrap gap-4 items-center">
              <Link 
                href="/stories"
                className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95 flex items-center gap-2"
              >
                View All Stories
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <div className="flex gap-2">
                <button 
                  onClick={() => scrollContainerRef.current?.scrollBy({ left: -400, behavior: 'smooth' })}
                  className="p-4 bg-white border border-gray-100 rounded-full shadow-lg hover:bg-blue-50 text-blue-600 transition-all"
                >
                  <ChevronRight className="h-6 w-6 rotate-180" />
                </button>
                <button 
                  onClick={() => scrollContainerRef.current?.scrollBy({ left: 400, behavior: 'smooth' })}
                  className="p-4 bg-white border border-gray-100 rounded-full shadow-lg hover:bg-blue-50 text-blue-600 transition-all"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key="carousel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              ref={scrollContainerRef}
              className="flex gap-12 overflow-x-auto pb-20 pt-10 snap-x snap-mandatory no-scrollbar perspective-1000"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', paddingLeft: 'max(1.5rem, calc((100vw - 80rem) / 2))', paddingRight: 'max(1.5rem, calc((100vw - 80rem) / 2))' }}
            >
              {videos.map((video, i) => (
                <div key={video.id} className="min-w-[320px] md:min-w-[450px] snap-center">
                  <VideoCard video={video} i={i} />
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Video Play Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-20">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedVideo(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl aspect-[9/16] bg-black rounded-[3rem] overflow-hidden shadow-2xl"
            >
              <button 
                onClick={() => setSelectedVideo(null)}
                className="absolute top-8 right-8 z-20 bg-white/10 hover:bg-white/20 p-4 rounded-full text-white backdrop-blur-md transition-all"
              >
                <X className="h-6 w-6" />
              </button>
              <video 
                src={selectedVideo.url} 
                className="w-full h-full object-cover" 
                controls 
                autoPlay
                loop
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Comments Panel */}
      <AnimatePresence>
        {showComments && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowComments(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-lg bg-white rounded-t-[3rem] sm:rounded-[3rem] overflow-hidden shadow-2xl flex flex-col h-[80vh]"
            >
              <div className="p-8 border-b border-gray-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-xl text-blue-950 uppercase tracking-tight">Comments</h3>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Resort Stories</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowComments(null)}
                  className="p-4 hover:bg-gray-50 rounded-2xl transition-all text-gray-400"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                {Object.entries(videoInteractions[showComments]?.comments || {}).length === 0 ? (
                  <div className="py-20 text-center text-gray-300">
                    <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-20" />
                    <p className="font-black text-xs uppercase tracking-widest">No comments yet. Be the first!</p>
                  </div>
                ) : (
                  Object.entries(videoInteractions[showComments]?.comments || {})
                    .sort((a: any, b: any) => b[1].createdAt - a[1].createdAt)
                    .map(([id, comment]: any) => (
                      <div key={id} className="flex gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-black shrink-0">
                          {comment.userName[0].toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-black text-sm text-blue-950 uppercase tracking-tight">{comment.userName}</span>
                            <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest">
                              {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : 'Just now'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 leading-relaxed font-medium">{comment.text}</p>
                        </div>
                      </div>
                    ))
                )}
              </div>

              <div className="p-8 border-t border-gray-100 shrink-0">
                {user ? (
                  <div className="flex items-center gap-4">
                    <input 
                      type="text" 
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleComment(showComments)}
                      placeholder="Write a comment..."
                      className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-sm font-medium focus:outline-none focus:border-blue-600 transition-all text-black"
                    />
                    <button 
                      onClick={() => handleComment(showComments)}
                      disabled={!commentText.trim()}
                      className="bg-blue-600 text-white p-4 rounded-2xl shadow-lg shadow-blue-500/20 disabled:opacity-50 transition-all active:scale-95"
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => router.push("/auth")}
                    className="w-full bg-blue-50 text-blue-600 font-black uppercase tracking-widest text-xs py-5 rounded-2xl border border-blue-100 hover:bg-blue-100 transition-all"
                  >
                    Sign in to leave a comment
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 50, x: "-50%" }}
            className="fixed bottom-10 left-1/2 z-[200] bg-blue-950 text-white px-8 py-4 rounded-2xl shadow-2xl border border-white/10 backdrop-blur-xl flex items-center gap-4"
          >
            <ShieldCheck className="h-5 w-5 text-blue-400" />
            <p className="text-sm font-black uppercase tracking-widest">{showToast}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Section Preview */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-2 text-blue-600 font-black tracking-widest uppercase text-sm">
              <span className="w-10 h-0.5 bg-blue-600"></span>
              Visual Tour
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-blue-950">Our Beautiful Grounds</h2>
          </div>
          <Link href="/amenities" className="bg-gray-100 hover:bg-gray-200 text-gray-900 px-8 py-4 rounded-2xl font-black transition-all">
            Explore All Amenities
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[800px]">
          <motion.div 
            initial={{ opacity: 0, x: -20 }} 
            whileInView={{ opacity: 1, x: 0 }} 
            viewport={{ once: true }}
            className="md:col-span-8 relative rounded-[2.5rem] overflow-hidden group"
          >
            <img src="https://images.unsplash.com/photo-1572331165267-854da2b10ccc?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-10">
              <p className="text-white text-2xl font-black uppercase tracking-widest">The Infinity Pool</p>
            </div>
          </motion.div>
          <div className="md:col-span-4 grid grid-rows-2 gap-6">
            <motion.div 
              initial={{ opacity: 0, x: 20 }} 
              whileInView={{ opacity: 1, x: 0 }} 
              viewport={{ once: true }}
              className="relative rounded-[2.5rem] overflow-hidden group"
            >
              <img src="https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 20 }} 
              whileInView={{ opacity: 1, x: 0 }} 
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="relative rounded-[2.5rem] overflow-hidden group"
            >
              <img src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-7xl mx-auto bg-blue-600 rounded-[4rem] p-16 md:p-24 text-center text-white relative overflow-hidden shadow-2xl shadow-blue-500/20"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
          <div className="relative z-10">
            <h2 className="text-5xl md:text-7xl font-black mb-8 leading-tight">Ready for your <span className="text-blue-200">Best Getaway?</span></h2>
            <p className="text-xl md:text-2xl mb-12 text-blue-100 max-w-2xl mx-auto font-medium">
              Don't wait! Secure your spot in paradise and start creating memories with your loved ones today.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-6">
              <Link href="/auth" className="bg-white text-blue-600 hover:bg-blue-50 px-12 py-6 rounded-2xl text-xl font-black transition-all transform hover:scale-105 shadow-xl">
                Book My Stay Now
              </Link>
              <button className="bg-blue-700 text-white hover:bg-blue-800 px-12 py-6 rounded-2xl text-xl font-black transition-all border border-blue-500">
                Inquire Packages
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-blue-950 text-white py-24 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-20">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-4 mb-8">
              <div className="h-14 w-14 rounded-2xl overflow-hidden border border-white/10">
                <img src="/logo.png" alt="Logo" className="h-full w-full object-cover" />
              </div>
              <h3 className="text-3xl font-black tracking-tighter">POCANIL</h3>
            </div>
            <p className="text-blue-100/50 max-w-md text-lg leading-relaxed font-medium">
              Your luxury home away from home. The premier beach resort for families, friends, and special celebrations.
            </p>
          </div>
          <div>
            <h4 className="text-xl font-black mb-8 uppercase tracking-widest text-blue-400">Navigation</h4>
            <ul className="space-y-4 text-blue-100/60 font-bold">
              <li><Link href="/" className="hover:text-blue-400 transition-colors">Home</Link></li>
              <li><Link href="/rooms" className="hover:text-blue-400 transition-colors">Rooms</Link></li>
              <li><Link href="/amenities" className="hover:text-blue-400 transition-colors">Amenities</Link></li>
              <li><Link href="/events" className="hover:text-blue-400 transition-colors">Events</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xl font-black mb-8 uppercase tracking-widest text-blue-400">Connect</h4>
            <ul className="space-y-4 text-blue-100/60 font-bold">
              <li>Pangasinan, Philippines</li>
              <li>+63 123 456 7890</li>
              <li>hello@pocanilresort.com</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-white/5 mt-20 pt-10 flex flex-col md:flex-row justify-between items-center gap-6 text-blue-100/30 font-bold text-sm">
          <p>&copy; {new Date().getFullYear()} POCANIL RESORT. Designed for Excellence.</p>
          <div className="flex gap-10">
            <span className="hover:text-blue-400 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-blue-400 cursor-pointer transition-colors">Terms of Service</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
