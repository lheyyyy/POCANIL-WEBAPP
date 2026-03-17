"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  Calendar, 
  CreditCard, 
  CheckCircle2, 
  XCircle, 
  LogOut, 
  ShieldCheck, 
  Search,
  Filter,
  RefreshCw,
  Mail,
  Phone,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Receipt,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  ChevronRight,
  Trash2,
  RotateCcw,
  AlertTriangle,
  MessageSquare,
  Send,
  User as UserIcon,
  Settings,
  Moon,
  Sun,
  Lock,
  Ban
} from "lucide-react";
import { useRouter } from "next/navigation";
import { db, rtdb } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { ref, onValue, off, update, remove, push, set } from "firebase/database";

export default function AdminDashboardPage() {
  const [reservations, setReservations] = useState<any[]>([]);
  const [deletedReservations, setDeletedReservations] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "reservations" | "users" | "recycle" | "messages">("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);
  const [filterDate, setFilterDate] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [newBookingToast, setNewBookingToast] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string, permanent: boolean } | null>(null);
  const [replyText, setReplyText] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);
  const [isReplying, setIsReplying] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const router = useRouter();

  useEffect(() => {
    // Check theme preference
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    } else {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }

    if (localStorage.getItem("adminAuth") !== "true") {
      router.replace("/admin/login");
      return;
    }

    // Check Firebase Connection Status
    const connectedRef = ref(rtdb, ".info/connected");
    const unsubscribeConnected = onValue(connectedRef, (snap) => {
      setIsDbConnected(snap.val() === true);
    });

    // Real-time Reservations Listener (RTDB)
    const reservationsRef = ref(rtdb, "reservations");
    let initialLoad = true;
    
    const unsubscribeReservations = onValue(reservationsRef, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((childSnapshot) => {
        data.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      
      const sortedData = data.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      setReservations(sortedData);

      if (!initialLoad) {
        const newest = sortedData[0];
        if (newest) {
          setNewBookingToast(newest.contactEmail || "A new guest");
          setTimeout(() => setNewBookingToast(null), 5000);
        }
      }
      initialLoad = false;
    });

    // Real-time Deleted Reservations Listener (RTDB)
    const deletedRef = ref(rtdb, "deleted_reservations");
    const unsubscribeDeleted = onValue(deletedRef, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((childSnapshot) => {
        data.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      setDeletedReservations(data.sort((a, b) => 
        new Date(b.deletedAt || b.createdAt).getTime() - new Date(a.deletedAt || a.createdAt).getTime()
      ));
    });

    // Real-time Users Listener (RTDB)
    const usersRef = ref(rtdb, "users");
    const unsubscribeUsers = onValue(usersRef, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((childSnapshot) => {
        data.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      const sortedUsers = data.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setUsers(sortedUsers);
    });

    // Real-time Messages Listener (RTDB)
    const messagesRef = ref(rtdb, "messages");
    const unsubscribeMessages = onValue(messagesRef, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((childSnapshot) => {
        data.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      setMessages(data.sort((a, b) => 
        new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime()
      ));
    });

    return () => {
      unsubscribeConnected();
      off(reservationsRef); 
      off(deletedRef);
      off(usersRef);
      off(messagesRef);
    };
  }, [router]);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const reservation = reservations.find(r => r.id === id);
      const guestEmail = reservation?.contactEmail || "Guest";

      // Update in RTDB
      const reservationRef = ref(rtdb, `reservations/${id}`);
      await update(reservationRef, {
        status: newStatus
      });

      // Send Real Email via Node.js API
      const emailSubject = newStatus === 'confirmed' ? '✨ Reservation Confirmed - POCANIL Paradise' : '⚠️ Reservation Update - POCANIL Paradise';
      const emailHtml = `
        <div style="background-color: #f8fafc; padding: 40px 10px; font-family: 'Segoe UI', Roboto, sans-serif; text-align: center;">
          <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; overflow: hidden; border-top: 6px solid ${newStatus === 'confirmed' ? '#10b981' : '#ef4444'}; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
            <div style="padding: 40px 30px;">
              <h1 style="color: #0f172a; margin: 0; font-size: 16px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 30px;">POCANIL <span style="color: #3b82f6;">PARADISE</span></h1>
              
              <div style="margin-bottom: 25px;">
                <div style="width: 70px; h-70px; line-height: 70px; background-color: ${newStatus === 'confirmed' ? '#f0fdf4' : '#fef2f2'}; border-radius: 50%; display: inline-block; font-size: 30px;">
                  ${newStatus === 'confirmed' ? '🌊' : '📧'}
                </div>
              </div>

              <h2 style="color: #0f172a; font-size: 20px; font-weight: 900; margin-bottom: 10px;">
                ${newStatus === 'confirmed' ? 'Booking Confirmed!' : 'Update on Booking'}
              </h2>

              <p style="color: #64748b; line-height: 1.5; margin-bottom: 30px; font-size: 14px; font-weight: 500;">
                ${newStatus === 'confirmed' 
                  ? 'We are happy to inform you that your reservation has been officially accepted. We can\'t wait to host you!' 
                  : 'We have updated your reservation status. Unfortunately, we cannot accommodate your request at this time.'}
              </p>

              <div style="background-color: #f8fafc; border-radius: 12px; padding: 20px; margin-bottom: 30px; text-align: left; border: 1px solid #f1f5f9;">
                <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
                  <tr>
                    <td style="color: #94a3b8; padding: 8px 0; font-weight: 700; text-transform: uppercase; font-size: 10px;">Check-in</td>
                    <td style="color: #0f172a; font-weight: 800; text-align: right; padding: 8px 0;">${reservation?.dateIn}</td>
                  </tr>
                  <tr>
                    <td style="color: #94a3b8; padding: 8px 0; font-weight: 700; text-transform: uppercase; font-size: 10px;">Check-out</td>
                    <td style="color: #0f172a; font-weight: 800; text-align: right; padding: 8px 0;">${reservation?.dateOut}</td>
                  </tr>
                  <tr>
                    <td style="color: #94a3b8; padding: 8px 0; font-weight: 700; text-transform: uppercase; font-size: 10px;">Amount</td>
                    <td style="color: #3b82f6; font-weight: 900; text-align: right; padding: 8px 0; font-size: 15px;">₱${reservation?.totalPrice?.toLocaleString()}</td>
                  </tr>
                </table>
              </div>

              <p style="color: #94a3b8; font-size: 11px; margin-bottom: 0; font-weight: 600;">Thank you for choosing POCANIL Paradise Resort.</p>
            </div>
          </div>
        </div>
      `;

      fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: guestEmail,
          subject: emailSubject,
          html: emailHtml
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        setNewBookingToast(`SUCCESS: Booking ${newStatus === 'confirmed' ? 'Accepted' : 'Rejected'}! Gmail notification sent to ${guestEmail}`);
      })
      .catch(err => {
        console.error("Email API Error:", err);
        setNewBookingToast(`Status updated but Gmail failed: ${err.message}`);
      });
      
      setTimeout(() => setNewBookingToast(null), 5000);
      
    } catch (err) {
      console.error("Error updating status in RTDB:", err);
      setNewBookingToast("Error updating status. Please try again.");
    }
  };

  const handleDeleteReservation = async (id: string) => {
    try {
      const reservation = reservations.find(r => r.id === id);
      if (!reservation) return;

      // Move to deleted_reservations
      const deletedRef = ref(rtdb, `deleted_reservations/${id}`);
      await set(deletedRef, {
        ...reservation,
        deletedAt: new Date().toISOString()
      });

      // Remove from active reservations
      const activeRef = ref(rtdb, `reservations/${id}`);
      await remove(activeRef);

      setNewBookingToast("Reservation moved to Recycle Bin");
      setTimeout(() => setNewBookingToast(null), 3000);
    } catch (err) {
      console.error("Delete Error:", err);
      setNewBookingToast("Error deleting reservation");
    }
  };

  const handleRestoreReservation = async (id: string) => {
    try {
      const reservation = deletedReservations.find(r => r.id === id);
      if (!reservation) return;

      // Remove deletedAt field
      const { deletedAt, ...rest } = reservation;

      // Move back to active reservations
      const activeRef = ref(rtdb, `reservations/${id}`);
      await set(activeRef, rest);

      // Remove from deleted_reservations
      const deletedRef = ref(rtdb, `deleted_reservations/${id}`);
      await remove(deletedRef);

      // If last item restored, go back to reservations
      if (deletedReservations.length <= 1) {
        setActiveTab("reservations");
      }

      setNewBookingToast("Reservation restored successfully");
      setTimeout(() => setNewBookingToast(null), 3000);
    } catch (err) {
      console.error("Restore Error:", err);
      setNewBookingToast("Error restoring reservation");
    }
  };

  const handlePermanentDelete = async (id: string) => {
    try {
      const deletedRef = ref(rtdb, `deleted_reservations/${id}`);
      await remove(deletedRef);
      setConfirmDelete(null);

      // If last item deleted, go back to reservations
      if (deletedReservations.length <= 1) {
        setActiveTab("reservations");
      }

      setNewBookingToast("Reservation permanently deleted");
      setTimeout(() => setNewBookingToast(null), 3000);
    } catch (err) {
      console.error("Permanent Delete Error:", err);
      setNewBookingToast("Error permanently deleting reservation");
    }
  };

  const handleReplyMessage = async () => {
    if (!replyText || !selectedMessage) return;
    setIsReplying(true);

    try {
      const emailSubject = `Re: POCANIL Inquiry - ${selectedMessage.subject}`;
      const emailHtml = `
        <div style="background-color: #f8fafc; padding: 40px 10px; font-family: 'Segoe UI', Roboto, sans-serif;">
          <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; overflow: hidden; border-top: 6px solid #3b82f6; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
            <div style="padding: 40px 30px;">
              <h1 style="color: #0f172a; margin: 0; font-size: 16px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 30px; text-align: center;">POCANIL <span style="color: #3b82f6;">PARADISE</span></h1>
              
              <h2 style="color: #0f172a; font-size: 18px; font-weight: 800; margin-bottom: 20px;">Hi ${selectedMessage.fullName},</h2>
              
              <p style="color: #475569; line-height: 1.6; margin-bottom: 25px; font-size: 14px;">
                Thank you for your message. Here is our response to your inquiry:
              </p>

              <div style="background-color: #f8fafc; padding: 25px; border-radius: 12px; border: 1px solid #f1f5f9; margin-bottom: 30px;">
                <p style="color: #0f172a; line-height: 1.6; margin: 0; font-size: 14px; white-space: pre-wrap;">${replyText}</p>
              </div>

              <div style="text-align: center; border-top: 1px solid #f1f5f9; padding-top: 30px;">
                <p style="color: #94a3b8; font-size: 11px; font-weight: 600;">POCANIL Paradise Resort Management</p>
              </div>
            </div>
          </div>
        </div>
      `;

      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: selectedMessage.email,
          subject: emailSubject,
          html: emailHtml
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      // Append admin reply to chats array
      const newReply = {
        role: "admin",
        content: replyText,
        timestamp: new Date().toISOString()
      };

      const existingChats = selectedMessage.chats || [];
      
      await update(ref(rtdb, `messages/${selectedMessage.id}`), {
        status: 'replied',
        updatedAt: new Date().toISOString(),
        chats: [...existingChats, newReply]
      });

      setNewBookingToast(`Reply sent successfully to ${selectedMessage.email}`);
      setReplyText("");
      // Keep selectedMessage updated with new chat
      setSelectedMessage({
        ...selectedMessage,
        status: 'replied',
        chats: [...existingChats, newReply]
      });
    } catch (err: any) {
      console.error("Reply Error:", err);
      setNewBookingToast(`Failed to send reply: ${err.message}`);
    } finally {
      setIsReplying(false);
      setTimeout(() => setNewBookingToast(null), 5000);
    }
  };

  const handleBlockUser = async (email: string) => {
    if (!confirm(`Are you sure you want to block ${email}? They will no longer be able to send messages.`)) return;
    
    try {
      const sanitizedEmail = email.replace(/\./g, "_at_").replace(/@/g, "_at_");
      await set(ref(rtdb, `blocked_users/${sanitizedEmail}`), {
        email,
        blockedAt: new Date().toISOString()
      });
      setNewBookingToast(`${email} has been blocked.`);
    } catch (err) {
      console.error("Block User Error:", err);
      setNewBookingToast("Failed to block user.");
    } finally {
      setTimeout(() => setNewBookingToast(null), 3000);
    }
  };

  const deleteMessage = async (id: string) => {
    try {
      await remove(ref(rtdb, `messages/${id}`));
      setNewBookingToast("Message deleted");
      if (selectedMessage?.id === id) setSelectedMessage(null);
    } catch (err) {
      console.error("Delete Message Error:", err);
    } finally {
      setTimeout(() => setNewBookingToast(null), 3000);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    router.replace("/admin/login");
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const adminCredsRef = ref(rtdb, "admin_credentials");
      await update(adminCredsRef, {
        password: newPassword
      });
      setPasswordSuccess("Admin password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordSuccess("");
      }, 2000);
    } catch (error) {
      console.error("Error updating password:", error);
      setPasswordError("Failed to update password. Try again.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDownloadReport = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayData = reservations.filter(r => r.createdAt?.startsWith(todayStr));
    
    if (todayData.length === 0) {
      alert("No payments recorded for today.");
      return;
    }

    // CSV Header
    let csvContent = "Guest Name,Email,Phone,Check-in,Check-out,Guests,Total Price,Status,Reference No\n";
    
    // CSV Rows
    todayData.forEach(r => {
      const userProfile = users.find(u => u.id === r.userId);
      const name = userProfile?.fullName || r.contactEmail?.split('@')[0] || "Guest";
      csvContent += `"${name}","${r.contactEmail}","${r.contactPhone}","${r.dateIn}","${r.dateOut}",${r.guests},${r.totalPrice},"${r.status}","${r.refNo}"\n`;
    });

    // Create and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `POCANIL_Daily_Report_${todayStr}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredReservations = reservations.filter(res => {
    const matchesSearch = res.contactEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.refNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.contactPhone?.includes(searchTerm);
    
    const matchesDate = filterDate ? res.createdAt?.startsWith(filterDate) : true;
    
    return matchesSearch && matchesDate;
  });

  const filteredUsers = users.filter(user => 
    user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const todayReservations = reservations.filter(r => r.createdAt?.startsWith(todayStr));

  const stats = {
    totalBookings: reservations.length,
    totalUsers: users.length,
    pending: reservations.filter(r => r.status === "pending_verification").length,
    confirmed: reservations.filter(r => r.status === "confirmed").length,
    totalRevenue: reservations.reduce((acc, r) => acc + (r.status === "confirmed" ? r.totalPrice : 0), 0),
    todayRevenue: todayReservations.reduce((acc, r) => acc + (r.status === "confirmed" ? r.totalPrice : 0), 0),
    todayPayments: todayReservations.length
  };

  return (
    <main className={`h-screen font-sans flex overflow-hidden transition-colors duration-500 ${
      theme === 'dark' ? 'bg-[#020617] text-white' : 'bg-gray-50 text-slate-900'
    }`}>
      {/* Sidebar Navigation */}
      <motion.aside 
        initial={false}
        animate={{ width: sidebarOpen ? 320 : 100 }}
        className={`h-full border-r flex flex-col z-[100] backdrop-blur-xl shrink-0 transition-colors duration-500 ${
          theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-xl'
        }`}
      >
        <div className={`p-8 flex items-center justify-between border-b h-24 shrink-0 transition-colors ${
          theme === 'dark' ? 'border-white/10' : 'border-slate-100'
        }`}>
          <AnimatePresence mode="wait">
            {sidebarOpen ? (
              <motion.div 
                key="logo-full"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-3"
              >
                <div className="h-10 w-10 rounded-xl overflow-hidden border border-white/10">
                  <img src="/logo.png" alt="Logo" className="h-full w-full object-cover" />
                </div>
                <div>
                  <h1 className={`text-lg font-black uppercase tracking-tighter leading-none transition-colors duration-500 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>POCANIL</h1>
                  <p className={`text-[8px] font-black uppercase tracking-[0.3em] mt-1 ${theme === 'dark' ? 'text-white/30' : 'text-slate-400'}`}>Admin Dashboard</p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="logo-short"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mx-auto h-10 w-10 rounded-xl overflow-hidden border border-white/10"
              >
                <img src="/logo.png" alt="Logo" className="h-full w-full object-cover" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 p-6 space-y-3 overflow-y-auto custom-scrollbar">
          {[
            { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
            { id: "reservations", label: "Reservations", icon: Receipt },
            { id: "users", label: "Registered Users", icon: Users },
          ].map((item) => {
            const unreadCount = item.id === "messages" ? messages.filter(m => m.status === 'unread').length : 0;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group ${
                  activeTab === item.id 
                    ? "bg-blue-600 text-white shadow-xl shadow-blue-500/20" 
                    : item.id === "recycle"
                    ? (theme === 'dark' ? "text-red-400 hover:text-red-500 hover:bg-red-500/5" : "text-red-500 hover:text-red-600 hover:bg-red-50")
                    : (theme === 'dark' ? "text-white/40 hover:text-white hover:bg-white/5" : "text-slate-400 hover:text-slate-900 hover:bg-slate-50")
                }`}
              >
                <div className="relative">
                  <item.icon className={`h-6 w-6 shrink-0 ${activeTab === item.id ? "text-white" : (theme === 'dark' ? "group-hover:text-blue-500" : "group-hover:text-blue-600")} transition-colors`} />
                  {item.id === "recycle" && deletedReservations.length > 0 && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  )}
                  {unreadCount > 0 && (
                    <div className={`absolute -top-2 -right-2 bg-blue-500 text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full border-2 ${
                      theme === 'dark' ? 'border-[#020617]' : 'border-white'
                    }`}>
                      {unreadCount}
                    </div>
                  )}
                </div>
                {sidebarOpen && <span className="font-black uppercase tracking-widest text-xs">{item.label}</span>}
                {sidebarOpen && activeTab === item.id && (
                  <motion.div layoutId="sidebar-indicator" className="ml-auto">
                    <ChevronRight className="h-4 w-4" />
                  </motion.div>
                )}
              </button>
            );
          })}
        </nav>

        <div className={`p-6 border-t space-y-4 shrink-0 ${theme === 'dark' ? 'border-white/10' : 'border-slate-100'}`}>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
              theme === 'dark' ? 'text-white/40 hover:text-white hover:bg-white/5' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Menu className="h-6 w-6 shrink-0" />
            {sidebarOpen && <span className="font-black uppercase tracking-widest text-xs">Collapse</span>}
          </button>
          <button 
            onClick={handleLogout}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all ${
              theme === 'dark' ? 'text-red-500 bg-red-500/5 hover:bg-red-500/10 border-red-500/10' : 'text-red-600 bg-red-50 hover:bg-red-100 border-red-100'
            }`}
          >
            <LogOut className="h-6 w-6 shrink-0" />
            {sidebarOpen && <span className="font-black uppercase tracking-widest text-xs">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Navbar */}
        <header className={`h-24 border-b px-10 flex items-center justify-between backdrop-blur-xl shrink-0 transition-colors duration-500 relative z-50 ${
          theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center gap-4">
            <h2 className={`text-2xl font-black uppercase tracking-tight transition-colors ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              {activeTab === "dashboard" ? "System Overview" : 
               activeTab === "reservations" ? "Manage Reservations" : 
               activeTab === "users" ? "Member Directory" : 
               activeTab === "messages" ? "Inquiries & Messages" : "Recycle Bin"}
            </h2>
            <div className={`w-2 h-2 rounded-full ${isDbConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              {(activeTab === 'reservations' || activeTab === 'recycle' || activeTab === 'users') && (
                <>
                  <div className="relative group">
                    <Calendar className={`absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors ${
                      theme === 'dark' ? 'text-white/20 group-focus-within:text-blue-500' : 'text-slate-300 group-focus-within:text-blue-600'
                    }`} />
                    <input 
                      type="date" 
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                      className={`border rounded-2xl pl-12 pr-6 py-3 w-48 text-sm font-bold focus:outline-none transition-all ${
                        theme === 'dark' ? 'bg-white/5 border-white/10 text-white focus:border-blue-500 focus:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-600 focus:bg-white'
                      }`}
                    />
                  </div>
                  <div className="relative group">
                    <Search className={`absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors ${
                      theme === 'dark' ? 'text-white/20 group-focus-within:text-blue-500' : 'text-slate-300 group-focus-within:text-blue-600'
                    }`} />
                    <input 
                      type="text" 
                      placeholder="Search records..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className={`border rounded-2xl pl-12 pr-6 py-3 w-80 text-sm font-bold focus:outline-none transition-all ${
                        theme === 'dark' ? 'bg-white/5 border-white/10 focus:border-blue-500 focus:bg-white/10 text-white' : 'bg-slate-50 border-slate-200 focus:border-blue-600 focus:bg-white text-slate-900'
                      }`}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Inbox Button */}
            <button
              onClick={() => setActiveTab("messages")}
              className={`relative p-4 rounded-2xl transition-all group ${
                activeTab === "messages" 
                  ? "bg-blue-600 text-white shadow-xl shadow-blue-500/20" 
                  : theme === 'dark' 
                    ? "bg-white/5 text-white/40 hover:text-white hover:bg-white/10 border border-white/10"
                    : "bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <MessageSquare className={`h-6 w-6 ${activeTab === "messages" ? "text-white" : "group-hover:text-blue-500 transition-colors"}`} />
              {messages.filter(m => m.status === 'unread').length > 0 && (
                <div className={`absolute -top-1 -right-1 bg-blue-500 text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 animate-bounce ${
                  theme === 'dark' ? 'border-[#020617]' : 'border-white'
                }`}>
                  {messages.filter(m => m.status === 'unread').length}
                </div>
              )}
            </button>

            {/* Consolidated Settings Button */}
            {activeTab === 'dashboard' && (
              <div className="relative">
                <button
                  onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                  className={`p-4 rounded-2xl transition-all group border ${
                    showSettingsMenu 
                      ? "bg-blue-600 text-white border-blue-500 shadow-xl shadow-blue-500/20" 
                      : theme === 'dark'
                        ? "bg-white/5 text-white/40 hover:text-white hover:bg-white/10 border-white/10"
                        : "bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 border-slate-200"
                  }`}
                  title="Settings"
                >
                  <Settings className={`h-6 w-6 ${showSettingsMenu ? "rotate-90" : "group-hover:rotate-45"} transition-transform duration-500`} />
                </button>

                <AnimatePresence>
                  {showSettingsMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className={`absolute right-0 mt-4 w-72 border rounded-[2.5rem] shadow-2xl p-3 z-[200] backdrop-blur-xl ${
                        theme === 'dark' ? 'bg-[#0f172a] border-white/10' : 'bg-white border-slate-200 shadow-slate-200'
                      }`}
                    >
                      <div className={`p-4 border-b mb-2 ${theme === 'dark' ? 'border-white/5' : 'border-slate-100'}`}>
                        <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${theme === 'dark' ? 'text-white/30' : 'text-slate-400'}`}>Admin Settings</p>
                      </div>

                      <div className="space-y-1">
                        {/* Theme Toggle Item */}
                        <button
                          onClick={() => {
                            toggleTheme();
                          }}
                          className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${
                            theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-blue-500/10 text-blue-400' : 'bg-amber-500/10 text-amber-400'}`}>
                              {theme === "light" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                            </div>
                            <span className={`font-bold text-sm ${theme === 'dark' ? 'text-white/80' : 'text-slate-700'}`}>Dark Mode</span>
                          </div>
                          <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${theme === 'dark' ? 'bg-blue-600' : 'bg-slate-200'}`}>
                            <motion.div 
                              animate={{ x: theme === 'dark' ? 24 : 0 }}
                              className="w-4 h-4 bg-white rounded-full shadow-sm"
                            />
                          </div>
                        </button>

                        {/* Password Change Item */}
                        <button
                          onClick={() => {
                            setShowSettingsMenu(false);
                            setShowPasswordModal(true);
                          }}
                          className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all group ${
                            theme === 'dark' ? 'hover:bg-red-500/5 text-red-400/80 hover:text-red-400' : 'hover:bg-red-50 text-red-500/80 hover:text-red-500'
                          }`}
                        >
                          <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-red-500/10' : 'bg-red-50'}`}>
                            <Lock className="h-4 w-4" />
                          </div>
                          <span className="font-bold text-sm">Change Password</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-hidden h-full relative">
          <div className="absolute inset-0 flex flex-col overflow-hidden">
            {activeTab === "messages" ? (
              <div className="flex-1 p-10 flex flex-col min-h-0 overflow-hidden">
                <div className="grid lg:grid-cols-3 gap-10 h-full">
                  {/* Message List */}
                  <div className={`lg:col-span-1 border rounded-[3rem] flex flex-col overflow-hidden backdrop-blur-md transition-colors duration-500 ${
                    theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
                  }`}>
                    <div className={`p-8 border-b flex items-center justify-between ${
                      theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'
                    }`}>
                      <h3 className={`text-xl font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Messages</h3>
                      <div className={`px-3 py-1 border rounded-full text-[10px] font-black uppercase tracking-widest ${
                        theme === 'dark' ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' : 'bg-blue-100 border-blue-200 text-blue-600'
                      }`}>
                        {messages.length} Total
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
                      {messages.length === 0 ? (
                        <div className={`py-20 text-center ${theme === 'dark' ? 'text-white/20' : 'text-slate-300'}`}>
                          <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-10" />
                          <p className="font-black text-xs uppercase tracking-widest">No messages yet</p>
                        </div>
                      ) : (
                        messages.map((msg) => (
                          <button
                            key={msg.id}
                            onClick={() => setSelectedMessage(msg)}
                            className={`w-full text-left p-6 rounded-[2rem] transition-all border ${
                              selectedMessage?.id === msg.id 
                                ? "bg-blue-600 border-blue-500 shadow-xl shadow-blue-500/20" 
                                : theme === 'dark' ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-slate-50 border-slate-100 hover:bg-slate-100"
                            }`}
                          >
                            <div className="flex justify-between items-start mb-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm border ${
                                selectedMessage?.id === msg.id 
                                  ? "bg-white/20 border-white/20 text-white" 
                                  : theme === 'dark' ? "bg-blue-500/10 border-blue-500/20 text-blue-500" : "bg-blue-100 border-blue-200 text-blue-600"
                              }`}>
                                {msg.fullName[0].toUpperCase()}
                              </div>
                              <p className={`text-[8px] font-black uppercase tracking-widest ${
                                selectedMessage?.id === msg.id ? "text-white/60" : theme === 'dark' ? "text-white/20" : "text-slate-400"
                              }`}>
                                {new Date(msg.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <p className={`font-black text-sm mb-1 truncate ${
                              selectedMessage?.id === msg.id ? "text-white" : theme === 'dark' ? "text-white/80" : "text-slate-900"
                            }`}>{msg.fullName}</p>
                            <p className={`text-[10px] font-bold mb-3 truncate ${
                              selectedMessage?.id === msg.id ? "text-blue-100/60" : "text-blue-400"
                            }`}>{msg.subject}</p>
                            <p className={`text-xs line-clamp-2 leading-relaxed ${
                              selectedMessage?.id === msg.id ? "text-white/70" : theme === 'dark' ? "text-white/40" : "text-slate-500"
                            }`}>
                              {msg.chats ? msg.chats[msg.chats.length - 1].content : msg.message}
                            </p>
                            {msg.status === 'unread' && (
                              <div className="mt-4 flex items-center gap-2">
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                                <span className="text-[8px] font-black uppercase tracking-widest text-blue-400">New Message Thread</span>
                              </div>
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Chat View */}
                  <div className={`lg:col-span-2 border rounded-[3rem] flex flex-col overflow-hidden backdrop-blur-md relative transition-colors duration-500 ${
                    theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
                  }`}>
                    {selectedMessage ? (
                      <>
                        <div className={`p-8 border-b flex items-center justify-between ${
                          theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'
                        }`}>
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                              theme === 'dark' ? 'bg-blue-600/10 border-blue-500/20 text-blue-500' : 'bg-blue-100 border-blue-200 text-blue-600'
                            }`}>
                              <UserIcon className="h-6 w-6" />
                            </div>
                            <div>
                              <h3 className={`font-black text-lg leading-none mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{selectedMessage.fullName}</h3>
                              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{selectedMessage.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleBlockUser(selectedMessage.email)}
                              className={`p-4 rounded-2xl transition-all ${
                                theme === 'dark' ? 'hover:bg-amber-500/10 text-amber-500/40 hover:text-amber-500' : 'hover:bg-amber-50 text-amber-600 hover:text-amber-700'
                              }`}
                              title="Block User"
                            >
                              <Ban className="h-5 w-5" />
                            </button>
                            <button 
                              onClick={() => deleteMessage(selectedMessage.id)}
                              className={`p-4 rounded-2xl transition-all ${
                                theme === 'dark' ? 'hover:bg-red-500/10 text-red-500/40 hover:text-red-500' : 'hover:bg-red-50 text-red-300 hover:text-red-600'
                              }`}
                              title="Delete Conversation"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-10">
                          {selectedMessage.chats && selectedMessage.chats.map((chat: any, index: number) => (
                            <div 
                              key={index} 
                              className={`flex flex-col ${chat.role === 'admin' ? 'items-end self-end' : 'items-start'} max-w-[80%]`}
                            >
                              <div className={`p-8 rounded-[2.5rem] ${
                                chat.role === 'admin' 
                                  ? 'bg-blue-600 rounded-tr-none shadow-xl shadow-blue-500/20 text-white' 
                                  : theme === 'dark' 
                                    ? 'bg-white/10 border border-white/10 rounded-tl-none text-white/80' 
                                    : 'bg-slate-100 border border-slate-200 rounded-tl-none text-slate-700'
                              }`}>
                                {chat.role === 'user' && index === 0 && (
                                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Subject: {selectedMessage.subject}</p>
                                )}
                                <p className="leading-relaxed font-medium">
                                  {chat.content}
                                </p>
                              </div>
                              <p className={`mt-3 text-[8px] font-black uppercase tracking-widest ${
                                chat.role === 'admin' ? 'mr-2 text-blue-400' : `ml-2 ${theme === 'dark' ? 'text-white/20' : 'text-slate-400'}`
                              }`}>
                                {chat.role === 'admin' ? 'Replied' : 'Sent'} on {new Date(chat.timestamp).toLocaleString()}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Reply Input */}
                        <div className={`p-8 border-t ${theme === 'dark' ? 'bg-black/20 border-white/10' : 'bg-slate-50 border-slate-100'}`}>
                          <div className="relative">
                            <textarea
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder={`Reply to ${selectedMessage.fullName}...`}
                              className={`w-full border rounded-[2rem] px-8 py-6 pr-24 focus:outline-none transition-all min-h-[120px] resize-none font-medium ${
                                theme === 'dark' ? 'bg-white/5 border-white/10 focus:border-blue-500 focus:bg-white/10 text-white' : 'bg-white border-slate-200 focus:border-blue-600 text-slate-900'
                              }`}
                            />
                            <button
                              onClick={handleReplyMessage}
                              disabled={!replyText || isReplying}
                              className="absolute bottom-4 right-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center gap-3 transition-all shadow-xl shadow-blue-500/40"
                            >
                              {isReplying ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  Send Reply
                                  <Send className="h-4 w-4" />
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-20">
                        <div className={`w-24 h-24 rounded-[2.5rem] flex items-center justify-center mb-8 border ${
                          theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'
                        }`}>
                          <MessageSquare className={`h-10 w-10 ${theme === 'dark' ? 'text-white/10' : 'text-slate-200'}`} />
                        </div>
                        <h3 className={`text-2xl font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white/40' : 'text-slate-300'}`}>Select a message</h3>
                        <p className={`text-sm font-bold uppercase tracking-widest mt-4 max-w-xs ${theme === 'dark' ? 'text-white/20' : 'text-slate-400'}`}>
                          Choose a message from the list to view details and send a reply.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : activeTab === "dashboard" ? (
              <div className="h-full overflow-hidden p-10 space-y-12 relative flex flex-col">
                {/* Background Glow Accents */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2 pointer-events-none" />

                {/* Welcome Header Section */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`relative overflow-hidden border rounded-[3rem] p-12 transition-colors duration-500 ${
                    theme === 'dark' 
                      ? 'bg-gradient-to-br from-blue-600/20 to-purple-600/20 border-white/10' 
                      : 'bg-gradient-to-br from-blue-50 to-purple-50 border-blue-100 shadow-sm'
                  }`}
                >
                  <div className={`absolute top-0 right-0 p-12 transition-opacity ${theme === 'dark' ? 'opacity-10' : 'opacity-5'}`}>
                    <ShieldCheck className={`h-40 w-40 ${theme === 'dark' ? 'text-white' : 'text-blue-600'}`} />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-6">
                      <div className={`px-4 py-1.5 border rounded-full text-[10px] font-black uppercase tracking-[0.3em] ${
                        theme === 'dark' ? 'bg-blue-500/20 border-blue-500/30 text-blue-400' : 'bg-blue-100 border-blue-200 text-blue-600'
                      }`}>
                        Admin Portal
                      </div>
                      <div className={`h-[1px] w-12 ${theme === 'dark' ? 'bg-white/10' : 'bg-slate-200'}`} />
                      <p className={`text-[10px] font-black uppercase tracking-[0.3em] ${theme === 'dark' ? 'text-white/30' : 'text-slate-400'}`}>
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    <h1 className={`text-5xl font-black tracking-tighter mb-4 transition-colors ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                      Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Pocanil Admin</span>
                    </h1>
                    <p className={`font-medium max-w-xl leading-relaxed transition-colors ${theme === 'dark' ? 'text-white/40' : 'text-slate-500'}`}>
                      Here's what's happening at the resort today. You have <span className="text-amber-500 font-bold">{stats.pending} pending</span> reservations that need your attention.
                    </p>
                  </div>
                </motion.div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 shrink-0 relative z-10">
                  {[
                    { label: "Total Bookings", value: stats.totalBookings, icon: Calendar, color: "blue", trend: "+12%" },
                    { label: "Registered Users", value: stats.totalUsers, icon: Users, color: "purple", trend: "+5%" },
                    { label: "Pending Verification", value: stats.pending, icon: Clock, color: "amber", trend: "Action required" },
                    { label: "Confirmed Stays", value: stats.confirmed, icon: CheckCircle2, color: "emerald", trend: "High demand" },
                    { label: "Estimated Revenue", value: `₱${stats.totalRevenue.toLocaleString()}`, icon: TrendingUp, color: "indigo", trend: "Active" }
                  ].map((stat, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => {
                      if (stat.label === "Total Bookings" || stat.label === "Pending Verification") {
                        setActiveTab("reservations");
                      } else if (stat.label === "Registered Users") {
                        setActiveTab("users");
                      }
                    }}
                    className={`border rounded-3xl p-8 group transition-all relative overflow-hidden cursor-pointer backdrop-blur-sm ${
                      theme === 'dark' 
                        ? 'bg-white/5 border-white/10 hover:border-blue-500/50 hover:bg-white/[0.08]' 
                        : 'bg-white border-slate-200 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/5'
                    }`}
                  >
                    <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-125 transition-transform duration-500 ${
                      theme === 'dark' ? `bg-${stat.color}-500/5` : `bg-${stat.color}-500/[0.02]`
                    }`} />
                    <div className="relative z-10 flex flex-col h-full justify-between">
                      <div className="flex items-center justify-between mb-8">
                        <div className={`p-4 rounded-2xl group-hover:scale-110 transition-transform ${
                          theme === 'dark' ? `bg-${stat.color}-500/10` : `bg-${stat.color}-50`
                        }`}>
                          <stat.icon className={`h-6 w-6 text-${stat.color}-500`} />
                        </div>
                        <div className={`text-[8px] font-black uppercase tracking-widest px-2 py-1 border rounded-lg transition-colors ${
                          theme === 'dark' ? 'text-white/20 border-white/5 bg-black/20' : 'text-slate-400 border-slate-100 bg-slate-50'
                        }`}>
                          {stat.trend}
                        </div>
                      </div>
                      <div>
                        <p className={`text-[10px] font-black uppercase tracking-widest mb-1 transition-colors ${
                          theme === 'dark' ? 'text-white/30 group-hover:text-white/50' : 'text-slate-400 group-hover:text-slate-600'
                        }`}>{stat.label}</p>
                        <h3 className={`text-3xl font-black tracking-tight group-hover:scale-105 origin-left transition-transform ${
                          theme === 'dark' ? 'text-white' : 'text-slate-900'
                        }`}>{stat.value}</h3>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 p-10 flex flex-col min-h-0 overflow-hidden">
              <div className={`border rounded-[3rem] flex-1 flex flex-col shadow-2xl backdrop-blur-md overflow-hidden transition-colors duration-500 ${
                theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-slate-200/50'
              }`}>
                <div className={`px-10 py-8 border-b flex items-center justify-between shrink-0 ${
                  theme === 'dark' ? 'border-white/10' : 'border-slate-100'
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${
                      activeTab === 'reservations' ? (theme === 'dark' ? 'bg-blue-600/10' : 'bg-blue-50') : 
                      activeTab === 'recycle' ? (theme === 'dark' ? 'bg-red-600/10' : 'bg-red-50') : 
                      (theme === 'dark' ? 'bg-purple-600/10' : 'bg-purple-50')
                    }`}>
                      {activeTab === 'reservations' ? <Receipt className={`h-6 w-6 ${theme === 'dark' ? 'text-blue-500' : 'text-blue-600'}`} /> : 
                       activeTab === 'recycle' ? <Trash2 className={`h-6 w-6 ${theme === 'dark' ? 'text-red-500' : 'text-red-600'}`} /> : 
                       <Users className={`h-6 w-6 ${theme === 'dark' ? 'text-purple-500' : 'text-purple-600'}`} />}
                    </div>
                    <div>
                      <h2 className={`text-xl font-black uppercase tracking-tight leading-none ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {activeTab === 'reservations' ? 'Recent Reservations' : 
                         activeTab === 'recycle' ? 'Recycle Bin' : 'Registered Members'}
                      </h2>
                      <p className={`text-[10px] font-black uppercase tracking-widest mt-2 ${theme === 'dark' ? 'text-white/20' : 'text-slate-400'}`}>
                        {activeTab === 'reservations' ? `${filteredReservations.length} Active Bookings` : 
                         activeTab === 'recycle' ? `${deletedReservations.length} Items in Bin` : 
                         `${filteredUsers.length} Total Members`}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {activeTab === 'reservations' && (
                      <button 
                        onClick={() => setActiveTab('recycle')}
                        className={`flex items-center gap-2 px-4 py-2 border rounded-xl transition-all group ${
                          theme === 'dark' 
                            ? 'bg-red-500/5 hover:bg-red-500/10 border-red-500/10 text-red-500' 
                            : 'bg-red-50 hover:bg-red-100 border-red-100 text-red-600'
                        }`}
                      >
                        <Trash2 className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Recycle Bin</span>
                        {deletedReservations.length > 0 && (
                          <span className="w-4 h-4 bg-red-500 text-white text-[8px] flex items-center justify-center rounded-full animate-pulse">
                            {deletedReservations.length}
                          </span>
                        )}
                      </button>
                    )}
                    <div className={`h-8 w-[1px] mx-2 ${theme === 'dark' ? 'bg-white/10' : 'bg-slate-200'}`} />
                    <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-white/20' : 'text-slate-400'}`}>
                      <RefreshCw className={`h-3 w-3 ${isDbConnected ? 'animate-spin text-emerald-500' : 'text-red-500'}`} /> 
                      {isDbConnected ? 'Live Sync Active' : 'Connecting...'}
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                  {(activeTab === "reservations" || activeTab === "recycle") ? (
                    <table className="w-full text-left border-collapse">
                      <thead className={`sticky top-0 z-20 ${theme === 'dark' ? 'bg-[#020617]' : 'bg-slate-50'}`}>
                        <tr>
                          <th className={`px-10 py-6 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-white/40' : 'text-slate-500'}`}>Guest Details</th>
                          <th className={`px-6 py-6 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-white/40' : 'text-slate-500'}`}>Booking Period</th>
                          <th className={`px-6 py-6 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-white/40' : 'text-slate-500'}`}>Payment Proof</th>
                          <th className={`px-6 py-6 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-white/40' : 'text-slate-500'}`}>Payment Info</th>
                          <th className={`px-6 py-6 text-[10px] font-black uppercase tracking-widest text-center ${theme === 'dark' ? 'text-white/40' : 'text-slate-500'}`}>Status</th>
                          <th className={`px-10 py-6 text-[10px] font-black uppercase tracking-widest text-right ${theme === 'dark' ? 'text-white/40' : 'text-slate-500'}`}>Actions</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${theme === 'dark' ? 'divide-white/5' : 'divide-slate-100'}`}>
                        <AnimatePresence mode="popLayout">
                          {filteredReservations.map((res) => {
                            const userProfile = users.find(u => u.id === res.userId);
                            const displayName = userProfile?.fullName || res.contactEmail?.split('@')[0] || "Guest";

                            return (
                              <motion.tr 
                                key={res.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="hover:bg-white/5 transition-colors group"
                              >
                                <td className="px-10 py-8">
                                  <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-2xl ${activeTab === 'recycle' ? 'bg-red-600/10 text-red-500' : 'bg-blue-600/10 text-blue-500'} flex items-center justify-center font-black text-xl border border-white/10`}>
                                      {displayName[0].toUpperCase()}
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2 mb-1">
                                        <p className="font-black text-lg tracking-tight leading-none">{displayName}</p>
                                        {userProfile && (
                                          <div className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded text-[8px] font-black text-blue-500 uppercase tracking-widest">
                                            Member
                                          </div>
                                        )}
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                      </div>
                                      <div className="flex flex-col gap-1 mt-2">
                                        <div className="flex items-center gap-2 text-blue-400 text-[10px] font-black uppercase tracking-widest">
                                          <Mail className="h-3 w-3" /> {res.contactEmail}
                                        </div>
                                        <div className="flex items-center gap-2 text-white/30 text-[10px] font-black uppercase tracking-widest">
                                          <Phone className="h-3 w-3" /> {res.contactPhone}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-8">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <Calendar className="h-4 w-4 text-blue-500" />
                                      <span className="text-sm font-black">{res.dateIn}</span>
                                      <ArrowUpRight className="h-3 w-3 text-white/20" />
                                      <span className="text-sm font-black">{res.dateOut}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <div className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-black text-white/40 border border-white/10 uppercase tracking-widest">
                                        {res.days} Nights
                                      </div>
                                      <div className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-black text-white/40 border border-white/10 uppercase tracking-widest">
                                        {res.guests} Guests
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-8">
                                  {res.paymentScreenshot ? (
                                    <motion.div 
                                      whileHover={{ scale: 1.1 }}
                                      className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/10 cursor-pointer group"
                                      onClick={() => setSelectedScreenshot(res.paymentScreenshot)}
                                    >
                                      <img 
                                        src={res.paymentScreenshot} 
                                        alt="Proof" 
                                        className="w-full h-full object-cover"
                                      />
                                      <div className="absolute inset-0 bg-blue-600/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                        <Search className="h-5 w-5 text-white" />
                                      </div>
                                    </motion.div>
                                  ) : (
                                    <div className="w-20 h-20 rounded-2xl bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center">
                                      <ImageIcon className="h-6 w-6 text-white/10" />
                                    </div>
                                  )}
                                </td>
                                <td className="px-6 py-8">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <CreditCard className="h-4 w-4 text-amber-500" />
                                      <span className="font-black text-lg tracking-widest text-amber-500">{res.refNo}</span>
                                    </div>
                                    <p className="text-2xl font-black text-white tracking-tighter">₱{res.totalPrice?.toLocaleString()}</p>
                                  </div>
                                </td>
                                <td className="px-6 py-8 text-center">
                                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border font-black text-[10px] uppercase tracking-widest ${
                                    res.status === 'confirmed' 
                                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                                      : res.status === 'rejected'
                                      ? 'bg-red-500/10 border-red-500/20 text-red-500'
                                      : 'bg-amber-500/10 border-amber-500/20 text-amber-500 animate-pulse'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full ${
                                      res.status === 'confirmed' ? 'bg-emerald-500' : res.status === 'rejected' ? 'bg-red-500' : 'bg-amber-500'
                                    }`} />
                                    {res.status?.replace('_', ' ')}
                                  </div>
                                </td>
                                <td className="px-10 py-8 text-right">
                                  <div className="flex flex-col items-end gap-3">
                                    {activeTab === 'reservations' ? (
                                      <>
                                        {res.status === 'pending_verification' ? (
                                          <>
                                            <button 
                                              onClick={() => handleStatusUpdate(res.id, 'confirmed')}
                                              className="w-40 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                                            >
                                              <CheckCircle2 className="h-4 w-4" />
                                              Accept Booking
                                            </button>
                                            <button 
                                              onClick={() => handleStatusUpdate(res.id, 'rejected')}
                                              className="w-40 py-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 flex items-center justify-center gap-2"
                                            >
                                              <XCircle className="h-4 w-4" />
                                              Reject Booking
                                            </button>
                                          </>
                                        ) : (
                                          <div className="w-40 py-4 bg-white/5 border border-white/10 rounded-2xl font-black uppercase tracking-widest text-[10px] text-white/20 flex items-center justify-center gap-2 cursor-not-allowed">
                                            <ShieldCheck className="h-4 w-4" />
                                            Processed
                                          </div>
                                        )}
                                        <button 
                                          onClick={() => handleDeleteReservation(res.id)}
                                          className="p-3 text-red-500/40 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all"
                                          title="Move to Recycle Bin"
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </button>
                                      </>
                                    ) : (
                                      <div className="flex items-center gap-3">
                                        <button 
                                          onClick={() => handleRestoreReservation(res.id)}
                                          className="w-32 py-4 bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white rounded-2xl font-black uppercase tracking-widest text-[10px] border border-blue-500/20 transition-all flex items-center justify-center gap-2"
                                        >
                                          <RotateCcw className="h-4 w-4" />
                                          Restore
                                        </button>
                                        <button 
                                          onClick={() => setConfirmDelete({ id: res.id, permanent: true })}
                                          className="w-12 h-12 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl font-black transition-all flex items-center justify-center border border-red-500/20"
                                        >
                                          <Trash2 className="h-5 w-5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </motion.tr>
                            );
                          })}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <thead className={`sticky top-0 z-20 ${theme === 'dark' ? 'bg-[#020617]' : 'bg-slate-50'}`}>
                        <tr>
                          <th className="px-10 py-6 text-[10px] font-black text-white/40 uppercase tracking-widest">User Profile</th>
                          <th className="px-6 py-6 text-[10px] font-black text-white/40 uppercase tracking-widest">Email Address</th>
                          <th className="px-6 py-6 text-[10px] font-black text-white/40 uppercase tracking-widest">Account Created</th>
                          <th className="px-6 py-6 text-[10px] font-black text-white/40 uppercase tracking-widest">Auth Method</th>
                          <th className="px-10 py-6 text-[10px] font-black text-white/40 uppercase tracking-widest text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        <AnimatePresence mode="popLayout">
                          {filteredUsers.map((user) => {
                            const userBookings = reservations.filter(r => r.userId === user.id).length;
                            
                            return (
                              <motion.tr 
                                key={user.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="hover:bg-white/5 transition-colors"
                              >
                                <td className="px-10 py-8">
                                  <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-purple-600/10 flex items-center justify-center text-purple-500 font-black text-xl border border-purple-500/20">
                                      {user.fullName?.[0].toUpperCase() || user.email?.[0].toUpperCase()}
                                    </div>
                                    <div>
                                      <p className="font-black text-lg tracking-tight leading-none">{user.fullName || "Google User"}</p>
                                      <p className="mt-1 text-[10px] font-black text-purple-500 uppercase tracking-widest">{user.email}</p>
                                      <div className="mt-2 flex items-center gap-2">
                                        <div className="px-2 py-0.5 bg-purple-500/10 border border-purple-500/20 rounded text-[8px] font-black text-purple-500 uppercase tracking-widest">
                                          {userBookings} {userBookings === 1 ? 'Booking' : 'Bookings'}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-8">
                                  <div className="flex items-center gap-2 text-white/60 font-bold">
                                    <Mail className="h-4 w-4 text-purple-500" />
                                    {user.email}
                                  </div>
                                </td>
                                <td className="px-6 py-8">
                                  <p className="text-sm font-black text-white/40 uppercase tracking-widest">
                                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                  </p>
                                </td>
                                <td className="px-6 py-8">
                                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/40">
                                    {user.authProvider || 'Email'}
                                  </div>
                                </td>
                                <td className="px-10 py-8 text-right">
                                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 font-black text-[10px] uppercase tracking-widest">
                                    Active
                                  </div>
                                </td>
                              </motion.tr>
                            );
                          })}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  )}
                  
                  {((activeTab === "reservations" && filteredReservations.length === 0) || 
                    (activeTab === "recycle" && filteredReservations.length === 0) ||
                    (activeTab === "users" && filteredUsers.length === 0)) && (
                    <div className="p-20 text-center">
                      <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                        <Search className="h-10 w-10 text-white/10" />
                      </div>
                      <h3 className="text-xl font-black uppercase tracking-tight text-white/40">No records found</h3>
                      <p className="text-white/20 text-sm font-bold uppercase tracking-widest mt-2">Try adjusting your search filters</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Screenshot Modal & Confirmation Modals */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReportModal(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md cursor-pointer"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative max-w-4xl w-full bg-[#0f172a] border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            >
              <div className="p-8 border-b border-white/10 flex items-center justify-between bg-black/20 shrink-0">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-600 rounded-2xl">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black uppercase tracking-tight">Daily Profit Report</h3>
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowReportModal(false)}
                  className="p-4 hover:bg-white/10 rounded-2xl transition-colors"
                >
                  <XCircle className="h-8 w-8 text-white/40 hover:text-white" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-6">
                    <p className="text-[10px] font-black text-emerald-500/60 uppercase tracking-widest mb-1">Total Profits</p>
                    <h4 className="text-3xl font-black text-emerald-500">₱{stats.todayRevenue.toLocaleString()}</h4>
                  </div>
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-3xl p-6">
                    <p className="text-[10px] font-black text-blue-500/60 uppercase tracking-widest mb-1">Payments Received</p>
                    <h4 className="text-3xl font-black text-blue-500">{stats.todayPayments}</h4>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-3xl p-6">
                    <p className="text-[10px] font-black text-amber-500/60 uppercase tracking-widest mb-1">Pending Review</p>
                    <h4 className="text-3xl font-black text-amber-500">{todayReservations.filter(r => r.status === 'pending_verification').length}</h4>
                  </div>
                </div>

                <div className="space-y-4">
                  <h5 className="text-xs font-black uppercase tracking-widest text-white/20 ml-2">Transaction Breakdown</h5>
                  <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-white/5">
                        <tr>
                          <th className="px-6 py-4 text-[10px] font-black text-white/40 uppercase">Guest</th>
                          <th className="px-6 py-4 text-[10px] font-black text-white/40 uppercase">Ref No.</th>
                          <th className="px-6 py-4 text-[10px] font-black text-white/40 uppercase text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {todayReservations.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="px-6 py-10 text-center text-white/20 font-black uppercase tracking-widest text-xs">No transactions today</td>
                          </tr>
                        ) : (
                          todayReservations.map((res) => {
                            const userProfile = users.find(u => u.id === res.userId);
                            const name = userProfile?.fullName || res.contactEmail?.split('@')[0] || "Guest";
                            return (
                              <tr key={res.id} className="hover:bg-white/5 transition-colors">
                                <td className="px-6 py-4">
                                  <p className="font-black text-sm">{name}</p>
                                  <p className="text-[10px] font-bold text-white/30">{res.contactEmail}</p>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-xs font-black text-blue-400 font-mono tracking-widest">{res.refNo}</span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <p className="font-black text-sm text-emerald-500">₱{res.totalPrice?.toLocaleString()}</p>
                                  <p className={`text-[8px] font-black uppercase tracking-widest ${res.status === 'confirmed' ? 'text-emerald-500/50' : 'text-amber-500/50'}`}>
                                    {res.status?.replace('_', ' ')}
                                  </p>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-black/20 border-t border-white/10 flex items-center justify-between shrink-0">
                <p className="text-white/20 text-[10px] font-black uppercase tracking-widest">Generate permanent record for today's sales</p>
                <button 
                  onClick={handleDownloadReport}
                  disabled={todayReservations.length === 0}
                  className="flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                >
                  <Receipt className="h-4 w-4" />
                  Download CSV
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {confirmDelete && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmDelete(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative max-w-md w-full bg-[#0f172a] border border-red-500/20 rounded-[2.5rem] p-10 text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8">
                <AlertTriangle className="h-10 w-10 text-red-500" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight mb-4 text-white">Permanent Delete?</h3>
              <p className="text-white/40 text-sm font-bold uppercase tracking-widest leading-relaxed mb-10">
                Are you sure you want to permanently delete this reservation? This action cannot be undone.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setConfirmDelete(null)}
                  className="py-5 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => handlePermanentDelete(confirmDelete.id)}
                  className="py-5 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-red-500/20 transition-all"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {newBookingToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 50, x: "-50%" }}
            className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[300] ${
              newBookingToast.includes('REJECTED') || newBookingToast.includes('deleted') ? 'bg-red-600' : 'bg-blue-600'
            } text-white px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-4 border border-white/20 backdrop-blur-xl`}
          >
            <div className="bg-white/20 p-2 rounded-xl">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-white/60">System Notification</p>
              <p className="font-bold text-sm">{newBookingToast}</p>
            </div>
            <button onClick={() => setNewBookingToast(null)} className="ml-4 p-1 hover:bg-white/10 rounded-lg">
              <XCircle className="h-5 w-5" />
            </button>
          </motion.div>
        )}

        {selectedScreenshot && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 md:p-20">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedScreenshot(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md cursor-pointer"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative max-w-5xl w-full h-full bg-white/5 border border-white/10 rounded-[3rem] overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-white/10 flex items-center justify-between bg-black/20 shrink-0">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-600 rounded-2xl">
                    <ImageIcon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tight">Payment Proof Verification</h3>
                </div>
                <button 
                  onClick={() => setSelectedScreenshot(null)}
                  className="p-4 hover:bg-white/10 rounded-2xl transition-colors"
                >
                  <XCircle className="h-8 w-8 text-white/40 hover:text-white" />
                </button>
              </div>
              <div className="flex-1 overflow-auto p-10 flex items-center justify-center bg-black/40">
                <img src={selectedScreenshot} alt="Payment Screenshot" className="max-w-full max-h-full object-contain shadow-2xl rounded-2xl" />
              </div>
          <div className="p-8 bg-black/20 border-t border-white/10 flex items-center justify-between shrink-0">
                <p className="text-white/20 text-[10px] font-black uppercase tracking-widest">Official POCANIL Verification System</p>
              </div>
            </motion.div>
          </div>
        )}

        {showPasswordModal && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPasswordModal(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md cursor-pointer"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative max-w-md w-full border rounded-[3rem] p-10 shadow-2xl transition-colors duration-500 ${
                theme === 'dark' ? 'bg-[#0f172a] border-white/10' : 'bg-white border-slate-200 shadow-slate-200'
              }`}
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-red-500/10 p-4 rounded-2xl">
                  <Lock className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <h3 className={`text-2xl font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Admin Security</h3>
                  <p className={`text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-white/30' : 'text-slate-400'}`}>Update Admin Password</p>
                </div>
              </div>

              {passwordError && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-[10px] font-black uppercase tracking-widest text-center">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-[10px] font-black uppercase tracking-widest text-center">
                  {passwordSuccess}
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-6">
                <div className="space-y-2">
                  <label className={`text-[10px] font-black uppercase tracking-widest ml-2 ${theme === 'dark' ? 'text-white/30' : 'text-slate-400'}`}>New Secure Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`w-full px-6 py-4 rounded-2xl border focus:border-blue-500 focus:outline-none transition-all font-bold ${
                      theme === 'dark' ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-2">
                  <label className={`text-[10px] font-black uppercase tracking-widest ml-2 ${theme === 'dark' ? 'text-white/30' : 'text-slate-400'}`}>Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full px-6 py-4 rounded-2xl border focus:border-blue-500 focus:outline-none transition-all font-bold ${
                      theme === 'dark' ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                    placeholder="••••••••"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className={`flex-1 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${
                      theme === 'dark' ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="flex-[2] py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isUpdatingPassword ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Update Password"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
