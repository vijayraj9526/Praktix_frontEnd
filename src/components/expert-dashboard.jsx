import React, { useState, useEffect } from "react";
import {
    ArrowRight,
    User,
    FileText,
    Settings,
    LogOut,
    Plus,
    ChevronRight,
    Clock,
    CheckCircle,
    AlertCircle,
    Mail,
    Phone,
    Globe,
    Linkedin,
    Building2,
    Briefcase,
    MapPin
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getExpertProfile, getExpertApplications, updateExpertProfile, logout } from "../api/services";
import InboxTab from "./profile/tabs/InboxTab";
import { ReferralsTab } from "./profile/tabs/ReferralsTab";
import { Gift } from "lucide-react";

const THEME = {
    deep: "#0B1220",
    sand: "#E9E7DF",
    pink: "#C91D67",
    accent: "#C51F5D",
    accent2: "#356BB0",
    accent3: "#0D9488",
    error: "#EF4444",
    success: "#10B981",
    warning: "#F59E0B"
};

const StatusBadge = ({ status }) => {
    const configs = {
        pending: { color: THEME.warning, icon: Clock, label: "Pending Review" },
        approved: { color: THEME.success, icon: CheckCircle, label: "Approved" },
        rejected: { color: THEME.error, icon: AlertCircle, label: "Declined" },
        received: { color: THEME.accent2, icon: Clock, label: "Received" }
    };

    const config = configs[status.toLowerCase()] || configs.pending;
    const Icon = config.icon;

    return (
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
            style={{ backgroundColor: `${config.color}15`, color: config.color }}>
            <Icon className="w-3.5 h-3.5" />
            {config.label}
        </div>
    );
};

export default function ExpertDashboardPage() {
    const [activeTab, setActiveTab] = useState("profile");
    const [profile, setProfile] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saveLoading, setSaveLoading] = useState(false);
    const [showIncompleteModal, setShowIncompleteModal] = useState(false);
    const [expandedApp, setExpandedApp] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [profileRes, appsRes] = await Promise.all([
                getExpertProfile(),
                getExpertApplications()
            ]);
            if (profileRes.has_profile === false || appsRes.applications.length === 0) {
                // If no profile or applications, show the completion modal
                setShowIncompleteModal(true);
            }
            setProfile(profileRes.profile);
            setApplications(appsRes.applications);
        } catch (error) {
            console.error("Error fetching dashboard data", error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                navigate("/portal?mode=login&redirect=/experts/dashboard");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setSaveLoading(true);
        try {
            await updateExpertProfile(profile);
            setEditing(false);
            // Optional: Show success toast
        } catch (error) {
            console.error("Error updating profile", error);
        } finally {
            setSaveLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ background: THEME.sand }}>
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="w-10 h-10 border-4 border-[#C91D67] border-t-transparent rounded-full"
                />
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6" style={{ background: THEME.sand }}>
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-10">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[120px]" style={{ background: THEME.pink }} />
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[100px]" style={{ background: '#356BB0' }} />
            </div>

            <div className="relative mx-auto max-w-6xl">
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Sidebar */}
                    <div className="w-full lg:w-72 space-y-4">
                        <div className="bg-white/80 backdrop-blur-xl rounded-[32px] p-6 shadow-xl shadow-black/5 ring-1 ring-black/5">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-16 h-16 rounded-2xl bg-[#C91D67] flex items-center justify-center text-white text-2xl font-bold">
                                    {profile?.full_name?.charAt(0) || "E"}
                                </div>
                                <div>
                                    <h2 className="font-bold text-[#0B1220] leading-tight">{profile?.full_name}</h2>
                                    <p className="text-xs text-[#0B1220]/50">Expert Network Member</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <button
                                    onClick={() => setActiveTab("profile")}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${activeTab === "profile" ? "bg-[#C91D67] text-white shadow-lg shadow-[#C91D67]/20" : "text-[#0B1220]/60 hover:bg-black/5"}`}
                                >
                                    <User size={18} /> Profile
                                </button>
                                <button
                                    onClick={() => setActiveTab("applications")}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${activeTab === "applications" ? "bg-[#C91D67] text-white shadow-lg shadow-[#C91D67]/20" : "text-[#0B1220]/60 hover:bg-black/5"}`}
                                >
                                    <FileText size={18} /> My Applications
                                </button>
                                <button
                                    onClick={() => setActiveTab("inbox")}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${activeTab === "inbox" ? "bg-[#C91D67] text-white shadow-lg shadow-[#C91D67]/20" : "text-[#0B1220]/60 hover:bg-black/5"}`}
                                >
                                    <Mail size={18} /> Inbox
                                </button>
                                <button
                                    onClick={() => setActiveTab("referrals")}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${activeTab === "referrals" ? "bg-[#C91D67] text-white shadow-lg shadow-[#C91D67]/20" : "text-[#0B1220]/60 hover:bg-black/5"}`}
                                >
                                    <Gift size={18} /> Referrals
                                </button>
                            </div>

                            <div className="mt-8 pt-8 border-t border-black/5">
                                <button
                                    onClick={async () => {
                                        await logout();
                                        localStorage.removeItem("app_auth");
                                        navigate("/portal");
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-red-500 hover:bg-red-50 transition-all"
                                >
                                    <LogOut size={18} /> Sign Out
                                </button>
                            </div>
                        </div>

                        <Link
                            to="/experts/register"
                            className="block bg-white/80 hover:bg-white text-center py-4 rounded-2xl font-bold border-2 border-dashed border-black/10 hover:border-[#C91D67]/30 transition-all group"
                        >
                            <Plus size={20} className="mx-auto mb-1 text-[#C91D67] group-hover:scale-110 transition-transform" />
                            <span className="text-sm text-[#0B1220]/70">New Application</span>
                        </Link>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1">
                        <AnimatePresence mode="wait">
                            {activeTab === "inbox" ? (
                                <motion.div
                                    key="inbox"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="bg-white/90 backdrop-blur-xl rounded-[40px] p-8 sm:p-10 shadow-xl shadow-black/5 ring-1 ring-black/5"
                                >
                                    <InboxTab />
                                </motion.div>
                            ) : activeTab === "referrals" ? (
                                <motion.div
                                    key="referrals"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="bg-white/90 backdrop-blur-xl rounded-[40px] p-8 sm:p-10 shadow-xl shadow-black/5 ring-1 ring-black/5"
                                >
                                    <div className="mb-8">
                                        <h1 className="text-3xl font-bold text-[#0B1220]">Referral Programs</h1>
                                        <p className="text-[#0B1220]/50 mt-1">Share codes and view performance</p>
                                    </div>
                                    <ReferralsTab />
                                </motion.div>
                            ) : activeTab === "profile" ? (
                                <motion.div
                                    key="profile"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="bg-white/90 backdrop-blur-xl rounded-[40px] p-8 sm:p-10 shadow-xl shadow-black/5 ring-1 ring-black/5"
                                >
                                    <div className="flex items-center justify-between mb-10">
                                        <div>
                                            <h1 className="text-3xl font-bold text-[#0B1220]">Profile Settings</h1>
                                            <p className="text-[#0B1220]/50">Manage your expert identity and credentials</p>
                                        </div>
                                        <button
                                            onClick={() => setEditing(!editing)}
                                            className="px-6 py-2.5 rounded-xl font-bold border-2 border-black/10 hover:bg-black/5 transition-all"
                                        >
                                            {editing ? "Cancel" : "Edit Profile"}
                                        </button>
                                    </div>

                                    <form onSubmit={handleUpdateProfile} className="space-y-8">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 ml-1">Full Name</label>
                                                <div className="relative">
                                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0B1220]/30 w-4 h-4" />
                                                    <input
                                                        disabled={!editing}
                                                        value={profile?.full_name || ""}
                                                        onChange={e => setProfile({ ...profile, full_name: e.target.value })}
                                                        className="w-full bg-black/5 rounded-2xl pl-11 pr-5 py-4 text-sm font-semibold text-[#0B1220] outline-none focus:ring-2 focus:ring-[#C91D67]/20 transition-all disabled:opacity-50"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 ml-1">Email Address</label>
                                                <div className="relative">
                                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0B1220]/30 w-4 h-4" />
                                                    <input
                                                        disabled
                                                        value={profile?.email || ""}
                                                        className="w-full bg-black/5 rounded-2xl pl-11 pr-5 py-4 text-sm font-semibold text-[#0B1220] outline-none disabled:opacity-50"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 ml-1">Phone Number</label>
                                                <div className="relative">
                                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0B1220]/30 w-4 h-4" />
                                                    <input
                                                        disabled={!editing}
                                                        value={profile?.phone || ""}
                                                        onChange={e => setProfile({ ...profile, phone: e.target.value })}
                                                        className="w-full bg-black/5 rounded-2xl pl-11 pr-5 py-4 text-sm font-semibold text-[#0B1220] outline-none focus:ring-2 focus:ring-[#C91D67]/20 transition-all disabled:opacity-50"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 ml-1">Country</label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0B1220]/30 w-4 h-4" />
                                                    <input
                                                        disabled={!editing}
                                                        value={profile?.country || ""}
                                                        onChange={e => setProfile({ ...profile, country: e.target.value })}
                                                        className="w-full bg-black/5 rounded-2xl pl-11 pr-5 py-4 text-sm font-semibold text-[#0B1220] outline-none focus:ring-2 focus:ring-[#C91D67]/20 transition-all disabled:opacity-50"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 ml-1">Organization</label>
                                                <div className="relative">
                                                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0B1220]/30 w-4 h-4" />
                                                    <input
                                                        disabled={!editing}
                                                        value={profile?.organization || ""}
                                                        onChange={e => setProfile({ ...profile, organization: e.target.value })}
                                                        className="w-full bg-black/5 rounded-2xl pl-11 pr-5 py-4 text-sm font-semibold text-[#0B1220] outline-none focus:ring-2 focus:ring-[#C91D67]/20 transition-all disabled:opacity-50"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 ml-1">Position</label>
                                                <div className="relative">
                                                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0B1220]/30 w-4 h-4" />
                                                    <input
                                                        disabled={!editing}
                                                        value={profile?.position || ""}
                                                        onChange={e => setProfile({ ...profile, position: e.target.value })}
                                                        className="w-full bg-black/5 rounded-2xl pl-11 pr-5 py-4 text-sm font-semibold text-[#0B1220] outline-none focus:ring-2 focus:ring-[#C91D67]/20 transition-all disabled:opacity-50"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 ml-1">LinkedIn Profile</label>
                                                <div className="relative">
                                                    <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0B1220]/30 w-4 h-4" />
                                                    <input
                                                        disabled={!editing}
                                                        value={profile?.linkedin || ""}
                                                        onChange={e => setProfile({ ...profile, linkedin: e.target.value })}
                                                        className="w-full bg-black/5 rounded-2xl pl-11 pr-5 py-4 text-sm font-semibold text-[#0B1220] outline-none focus:ring-2 focus:ring-[#C91D67]/20 transition-all disabled:opacity-50"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 ml-1">Website / Portfolio</label>
                                                <div className="relative">
                                                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0B1220]/30 w-4 h-4" />
                                                    <input
                                                        disabled={!editing}
                                                        value={profile?.website || ""}
                                                        onChange={e => setProfile({ ...profile, website: e.target.value })}
                                                        className="w-full bg-black/5 rounded-2xl pl-11 pr-5 py-4 text-sm font-semibold text-[#0B1220] outline-none focus:ring-2 focus:ring-[#C91D67]/20 transition-all disabled:opacity-50"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {editing && (
                                            <div className="flex justify-end pt-6">
                                                <button
                                                    disabled={saveLoading}
                                                    type="submit"
                                                    className="px-10 py-4 rounded-2xl bg-[#C91D67] text-white font-bold shadow-xl shadow-[#C91D67]/20 hover:brightness-110 transition-all disabled:opacity-50"
                                                >
                                                    {saveLoading ? "Saving Changes..." : "Save Profile"}
                                                </button>
                                            </div>
                                        )}
                                    </form>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="applications"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="space-y-6"
                                >
                                    <div className="flex items-center justify-between px-2">
                                        <h2 className="text-2xl font-bold text-[#0B1220]">My Applications</h2>
                                        <span className="text-sm font-bold text-[#0B1220]/40 bg-black/5 px-4 py-1.5 rounded-full">{applications.length} Total</span>
                                    </div>

                                    {applications.length === 0 ? (
                                        <div className="bg-white/90 backdrop-blur-xl rounded-[40px] p-16 text-center shadow-xl shadow-black/5 ring-1 ring-black/5">
                                            <div className="w-16 h-16 bg-[#C91D67]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                                <FileText className="text-[#C91D67]" size={28} />
                                            </div>
                                            <h3 className="text-xl font-bold text-[#0B1220] mb-2">No applications yet</h3>
                                            <p className="text-[#0B1220]/50 mb-8 max-w-sm mx-auto">You haven't submitted any expert applications. Join the network to share your knowledge.</p>
                                            <Link to="/experts/register" className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-[#C91D67] text-white font-bold hover:brightness-110 shadow-lg shadow-[#C91D67]/20 transition-all">
                                                <Plus size={18} /> Submit First Application
                                            </Link>
                                        </div>
                                    ) : (
                                        applications.map((app) => {
                                            const isOpen = expandedApp === app.id;
                                            const expertise = Array.isArray(app.expertise_areas) ? app.expertise_areas : [];
                                            const engagement = Array.isArray(app.engagement_types) ? app.engagement_types : [];
                                            return (
                                            <div key={app.id} className="bg-white/90 backdrop-blur-xl rounded-[32px] shadow-xl shadow-black/5 ring-1 ring-black/5 hover:ring-[#C91D67]/20 transition-all group overflow-hidden">
                                                {/* Header row */}
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 sm:p-8">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-2xl bg-black/5 flex items-center justify-center text-[#0B1220] group-hover:bg-[#C91D67]/10 transition-colors">
                                                            <FileText size={22} className="group-hover:text-[#C91D67] transition-colors" />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-3 mb-1">
                                                                <h3 className="font-bold text-[#0B1220]">Application #{app.id}</h3>
                                                                <StatusBadge status={app.status} />
                                                            </div>
                                                            <p className="text-xs text-[#0B1220]/40 font-semibold tracking-wide flex items-center gap-1.5">
                                                                <Clock size={12} /> SUBMITTED ON {new Date(app.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2 sm:self-center">
                                                        <button
                                                            onClick={() => setExpandedApp(isOpen ? null : app.id)}
                                                            className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-bold border-2 border-black/5 hover:bg-black/5 transition-all text-sm text-[#0B1220]/60"
                                                        >
                                                            {isOpen ? "Hide Details" : "View Details"}
                                                        </button>
                                                        <div
                                                            onClick={() => setExpandedApp(isOpen ? null : app.id)}
                                                            className="w-10 h-10 rounded-xl bg-black/5 flex items-center justify-center text-[#0B1220]/30 cursor-pointer transition-transform"
                                                            style={{ transform: isOpen ? "rotate(90deg)" : "none" }}
                                                        >
                                                            <ChevronRight size={18} />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Expandable details */}
                                                <AnimatePresence>
                                                {isOpen && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: "auto", opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.25 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="px-6 sm:px-8 pb-8 border-t border-black/5 pt-6 space-y-6">

                                                            {/* ── Section: Expert Profile ── */}
                                                            <div>
                                                                <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/30 mb-3">Expert Profile</p>
                                                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                                                    {app.role_type && (
                                                                        <div>
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Role Type</p>
                                                                            <p className="text-sm font-semibold text-[#0B1220]">{app.role_type}{app.role_type_other ? ` — ${app.role_type_other}` : ""}</p>
                                                                        </div>
                                                                    )}
                                                                    {app.years_experience && (
                                                                        <div>
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Experience</p>
                                                                            <p className="text-sm font-semibold text-[#0B1220]">{app.years_experience} yrs</p>
                                                                        </div>
                                                                    )}
                                                                    {app.weekly_availability && (
                                                                        <div>
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Weekly Availability</p>
                                                                            <p className="text-sm font-semibold text-[#0B1220]">{app.weekly_availability}</p>
                                                                        </div>
                                                                    )}
                                                                    {app.delivery_preference && (
                                                                        <div>
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Delivery</p>
                                                                            <p className="text-sm font-semibold text-[#0B1220]">{app.delivery_preference}</p>
                                                                        </div>
                                                                    )}
                                                                    {app.collaboration_model && (
                                                                        <div>
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Collaboration Model</p>
                                                                            <p className="text-sm font-semibold text-[#0B1220]">{app.collaboration_model}</p>
                                                                        </div>
                                                                    )}
                                                                    {app.has_material && (
                                                                        <div>
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Training Material</p>
                                                                            <p className="text-sm font-semibold text-[#0B1220]">{app.has_material}</p>
                                                                        </div>
                                                                    )}
                                                                    {app.portfolio_url && (
                                                                        <div>
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Portfolio</p>
                                                                            <a href={app.portfolio_url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[#C91D67] hover:underline truncate block">{app.portfolio_url}</a>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {/* ── Expertise ── */}
                                                            {expertise.length > 0 && (
                                                                <div>
                                                                    <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/30 mb-3">Expertise Areas</p>
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {expertise.map((e, i) => (
                                                                            <span key={i} className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C91D67]/10 text-[#C91D67]">{e}</span>
                                                                        ))}
                                                                        {app.expertise_other && (
                                                                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/5 text-[#0B1220]/60">{app.expertise_other}</span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* ── Engagement ── */}
                                                            {engagement.length > 0 && (
                                                                <div>
                                                                    <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/30 mb-3">Engagement Types</p>
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {engagement.map((e, i) => (
                                                                            <span key={i} className="px-3 py-1 rounded-full text-xs font-semibold bg-[#356BB0]/10 text-[#356BB0]">{e}</span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* ── Content Types ── */}
                                                            {Array.isArray(app.content_types) && app.content_types.length > 0 && (
                                                                <div>
                                                                    <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/30 mb-3">Content Types</p>
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {app.content_types.map((c, i) => (
                                                                            <span key={i} className="px-3 py-1 rounded-full text-xs font-semibold bg-[#0D9488]/10 text-[#0D9488]">{c}</span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* ── Key Projects ── */}
                                                            {app.projects_description && (
                                                                <div>
                                                                    <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/30 mb-2">Key Projects</p>
                                                                    <p className="text-sm text-[#0B1220]/70 bg-black/5 rounded-2xl p-4 leading-relaxed">{app.projects_description}</p>
                                                                </div>
                                                            )}

                                                            {/* ── Pricing ── */}
                                                            {app.pricing_data && typeof app.pricing_data === "object" && Object.keys(app.pricing_data).length > 0 && (
                                                                <div>
                                                                    <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/30 mb-3">Pricing & Monetization</p>
                                                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                                                        {app.pricing_data.defaultCurrency && (
                                                                            <div>
                                                                                <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Currency</p>
                                                                                <p className="text-sm font-semibold text-[#0B1220]">
                                                                                    {app.pricing_data.defaultCurrency === "Custom currency (manual approval)" && app.pricing_data.customCurrency
                                                                                        ? app.pricing_data.customCurrency
                                                                                        : app.pricing_data.defaultCurrency}
                                                                                </p>
                                                                            </div>
                                                                        )}
                                                                        {app.pricing_data.deliveryType && (
                                                                            <div>
                                                                                <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Delivery Type</p>
                                                                                <p className="text-sm font-semibold text-[#0B1220]">{app.pricing_data.deliveryType}</p>
                                                                            </div>
                                                                        )}
                                                                        {app.pricing_data.durationWeeks && (
                                                                            <div>
                                                                                <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Duration</p>
                                                                                <p className="text-sm font-semibold text-[#0B1220]">{app.pricing_data.durationWeeks} weeks</p>
                                                                            </div>
                                                                        )}
                                                                        {app.pricing_data.totalHours && (
                                                                            <div>
                                                                                <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Total Hours</p>
                                                                                <p className="text-sm font-semibold text-[#0B1220]">{app.pricing_data.totalHours} hrs</p>
                                                                            </div>
                                                                        )}
                                                                        {app.pricing_data.hoursPerSession && (
                                                                            <div>
                                                                                <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Hrs / Session</p>
                                                                                <p className="text-sm font-semibold text-[#0B1220]">{app.pricing_data.hoursPerSession}</p>
                                                                            </div>
                                                                        )}
                                                                        {app.pricing_data.numberOfSessions && (
                                                                            <div>
                                                                                <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Sessions</p>
                                                                                <p className="text-sm font-semibold text-[#0B1220]">{app.pricing_data.numberOfSessions}</p>
                                                                            </div>
                                                                        )}
                                                                        {app.pricing_data.vatMode && (
                                                                            <div>
                                                                                <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">VAT</p>
                                                                                <p className="text-sm font-semibold text-[#0B1220]">{app.pricing_data.vatMode}</p>
                                                                            </div>
                                                                        )}
                                                                        {app.pricing_data.taxRegistrationCountry && (
                                                                            <div>
                                                                                <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-1">Tax Country</p>
                                                                                <p className="text-sm font-semibold text-[#0B1220]">{app.pricing_data.taxRegistrationCountry}</p>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    {Array.isArray(app.pricing_data.pricingModels) && app.pricing_data.pricingModels.length > 0 && (
                                                                        <div className="mt-3">
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-2">Pricing Models</p>
                                                                            <div className="flex flex-wrap gap-2">
                                                                                {app.pricing_data.pricingModels.map((m, i) => (
                                                                                    <span key={i} className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F59E0B]/10 text-[#F59E0B]">{m}</span>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    {(() => {
                                                                        const active = ["earlyBirdDiscount","installmentEnabled","separateCorporatePricing","certificationFeeSeparate","groupDiscountEnabled"]
                                                                            .filter(k => app.pricing_data[k] === "1" || app.pricing_data[k] === true)
                                                                            .map(k => ({ earlyBirdDiscount:"Early Bird Discount", installmentEnabled:"Installment Payment", separateCorporatePricing:"Corporate Pricing Separate", certificationFeeSeparate:"Cert. Fee Separate", groupDiscountEnabled:"Group Discount" }[k]));
                                                                        return active.length > 0 ? (
                                                                            <div className="mt-3 flex flex-wrap gap-2">
                                                                                {active.map((label, i) => (
                                                                                    <span key={i} className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">✓ {label}</span>
                                                                                ))}
                                                                            </div>
                                                                        ) : null;
                                                                    })()}
                                                                </div>
                                                            )}

                                                            {/* ── Alignment ── */}
                                                            {(app.motivation || app.desired_impact) && (
                                                                <div className="space-y-4">
                                                                    <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/30">Alignment</p>
                                                                    {app.motivation && (
                                                                        <div>
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-2">Motivation</p>
                                                                            <p className="text-sm text-[#0B1220]/70 bg-black/5 rounded-2xl p-4 leading-relaxed">{app.motivation}</p>
                                                                        </div>
                                                                    )}
                                                                    {app.desired_impact && (
                                                                        <div>
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1220]/40 mb-2">Desired Impact</p>
                                                                            <p className="text-sm text-[#0B1220]/70 bg-black/5 rounded-2xl p-4 leading-relaxed">{app.desired_impact}</p>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}

                                                            {/* ── Reviewer Notes (if reviewed) ── */}
                                                            {app.reviewer_notes && (
                                                                <div className="rounded-2xl border border-[#C91D67]/20 bg-[#C91D67]/5 p-4">
                                                                    <p className="text-xs font-bold uppercase tracking-wider text-[#C91D67]/70 mb-2">Reviewer Notes</p>
                                                                    <p className="text-sm text-[#0B1220]/70 leading-relaxed">{app.reviewer_notes}</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                )}
                                                </AnimatePresence>
                                            </div>
                                            );
                                        })
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
            <AnimatePresence>
                {showIncompleteModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0B1220]/60 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            className="bg-white rounded-[40px] p-10 max-w-md w-full shadow-2xl text-center ring-1 ring-black/5"
                        >
                            <div className="w-20 h-20 bg-[#C91D67]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <AlertCircle className="text-[#C91D67]" size={40} />
                            </div>
                            <h2 className="text-2xl font-bold text-[#0B1220] mb-4">Complete Your Profile</h2>
                            <p className="text-[#0B1220]/60 mb-8 leading-relaxed">
                                To access the expert dashboard, you need to complete your profile data and submit your first application.
                            </p>
                            <div className="space-y-3">
                                <button
                                    onClick={() => navigate("/experts/register")}
                                    className="w-full py-4 rounded-2xl bg-[#C91D67] text-white font-bold shadow-xl shadow-[#C91D67]/20 hover:brightness-110 transition-all flex items-center justify-center gap-2"
                                >
                                    Complete Data & Submit <ArrowRight size={18} />
                                </button>
                                <button
                                    onClick={() => {
                                        logout();
                                        localStorage.removeItem("app_auth");
                                        navigate("/portal");
                                    }}
                                    className="w-full py-3 text-sm font-bold text-[#0B1220]/40 hover:text-[#0B1220]/60 transition-colors"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
