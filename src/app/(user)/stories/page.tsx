"use client";

import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, 
  Heart, 
  MessageCircle, 
  Share2, 
  X, 
  Send,
  Facebook,
  Link2,
  Play,
  ArrowUpRight
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { auth, rtdb } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { ref, onValue, set, push, remove, serverTimestamp } from "firebase/database";
import { useRouter } from "next/navigation";

export default function StoriesPage() {
  const [user, setUser] = useState<any>(null);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [showComments, setShowComments] = useState<string | null>(null);
  const [videoInteractions, setVideoInteractions] = useState<any>({});
  const [commentText, setCommentText] = useState("");
  const [showToast, setShowToast] = useState<string | null>(null);
  const router = useRouter();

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
      setShowToast("You must be signed in to like!");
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

  const VideoCard = ({ video, i }: { video: any, i: number }) => {
    const interactions = videoInteractions[video.id] || {};
    const likes = Object.keys(interactions.likes || {}).length;
    const isLiked = user && interactions.likes?.[user.uid];
    const commentsCount = Object.keys(interactions.comments || {}).length;
    const isPlayingInline = playingVideoId === video.id;

    return (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.05 }}
        whileHover={{ y: -10 }}
        className="relative aspect-[9/16] rounded-[2.5rem] overflow-hidden shadow-2xl group cursor-pointer bg-black"
      >
        <div className="absolute inset-0">
          {isPlayingInline ? (
            <video src={video.url} className="w-full h-full object-cover" autoPlay loop muted playsInline />
          ) : (
            <img src={video.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        </div>

        <div className="absolute inset-0 p-6 flex flex-col justify-between z-10">
          <div className="flex justify-between items-start">
            <div className="bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20">
              <p className="text-[8px] font-black text-white uppercase tracking-widest">{video.title}</p>
            </div>
            <div className="flex flex-col gap-2">
              <button 
                onClick={(e) => { e.stopPropagation(); handleLike(video.id); }}
                className={`p-3 rounded-xl backdrop-blur-md border transition-all ${
                  isLiked ? 'bg-red-500 border-red-400 text-white' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setShowComments(video.id); }}
                className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white hover:bg-white/20 transition-all"
              >
                <MessageCircle className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-white/60 text-[8px] font-black uppercase tracking-widest">
              <div className="flex items-center gap-1.5"><Heart className="h-3 w-3 fill-current text-red-500" />{likes}</div>
              <div className="w-1 h-1 bg-white/20 rounded-full" />
              <div className="flex items-center gap-1.5"><MessageCircle className="h-3 w-3 fill-current text-blue-400" />{commentsCount}</div>
            </div>

            <div className="flex gap-2">
              {isPlayingInline ? (
                <>
                  <button onClick={(e) => { e.stopPropagation(); setPlayingVideoId(null); }} className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all"><X className="h-4 w-4" /></button>
                  <button onClick={(e) => { e.stopPropagation(); setSelectedVideo(video); }} className="flex-1 bg-white text-blue-950 py-3 rounded-xl font-black uppercase tracking-widest text-[8px] flex items-center justify-center gap-2 transition-all"><ArrowUpRight className="h-3 w-3" />Maximize</button>
                </>
              ) : (
                <button onClick={() => setPlayingVideoId(video.id)} className="w-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white text-white hover:text-blue-950 py-3 rounded-xl font-black uppercase tracking-widest text-[8px] flex items-center justify-center gap-2 transition-all group/play">
                  <Play className="h-4 w-4 fill-current group-hover/play:scale-110 transition-transform" />Play Story
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <main className="min-h-screen bg-gray-50 pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="p-4 bg-white rounded-2xl shadow-lg border border-gray-100 text-blue-600 hover:bg-blue-50 transition-all"><ChevronLeft className="h-6 w-6" /></Link>
            <div>
              <h1 className="text-4xl md:text-5xl font-black text-blue-950 uppercase tracking-tighter italic">Resort <span className="text-blue-600">Stories</span></h1>
              <p className="text-gray-500 font-medium">Browse through all our guest experiences</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {videos.map((video, i) => (
            <VideoCard key={video.id} video={video} i={i} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedVideo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedVideo(null)} className="absolute inset-0 bg-black/90 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative w-full max-w-xl aspect-[9/16] bg-black rounded-[3rem] overflow-hidden">
              <button onClick={() => setSelectedVideo(null)} className="absolute top-8 right-8 z-20 bg-white/10 p-4 rounded-full text-white"><X className="h-6 w-6" /></button>
              <video src={selectedVideo.url} className="w-full h-full object-cover" controls autoPlay loop />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showComments && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowComments(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="relative w-full max-w-lg bg-white rounded-t-[3rem] sm:rounded-[3rem] overflow-hidden flex flex-col h-[80vh]">
              <div className="p-8 border-b flex items-center justify-between">
                <h3 className="font-black text-xl text-blue-950 uppercase tracking-tight">Comments</h3>
                <button onClick={() => setShowComments(null)} className="p-4 text-gray-400"><X className="h-6 w-6" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                {Object.entries(videoInteractions[showComments]?.comments || {}).length === 0 ? (
                  <div className="py-20 text-center text-gray-300 font-black text-xs uppercase">No comments yet</div>
                ) : (
                  Object.entries(videoInteractions[showComments]?.comments || {}).map(([id, comment]: any) => (
                    <div key={id} className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-black shrink-0">{comment.userName[0]}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1"><span className="font-black text-sm text-blue-950 uppercase">{comment.userName}</span></div>
                        <p className="text-sm text-gray-600 font-medium">{comment.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-8 border-t">
                {user ? (
                  <div className="flex items-center gap-4">
                    <input type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleComment(showComments)} placeholder="Write a comment..." className="flex-1 bg-gray-50 border rounded-2xl px-6 py-4 text-sm text-blue-950 outline-none focus:border-blue-600" />
                    <button onClick={() => handleComment(showComments)} disabled={!commentText.trim()} className="bg-blue-600 text-white p-4 rounded-2xl shadow-lg disabled:opacity-50"><Send className="h-5 w-5" /></button>
                  </div>
                ) : (
                  <button onClick={() => router.push("/auth")} className="w-full bg-blue-50 text-blue-600 font-black uppercase text-xs py-5 rounded-2xl border border-blue-100">Sign in to comment</button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showToast && (
          <motion.div initial={{ opacity: 0, y: 50, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: 50, x: "-50%" }} className="fixed bottom-10 left-1/2 z-[200] bg-blue-950 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4">
            <p className="text-sm font-black uppercase tracking-widest">{showToast}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
