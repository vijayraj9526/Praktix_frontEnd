import React, { useState, useEffect } from "react";
import {
  User,
  Lock,
  LogOut,
  ChevronRight,
  Mail,
  Gift,
  FileText,
  Briefcase,
  LayoutDashboard,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Navigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PersonalInfoTab from "./tabs/PersonalInfoTab";
import PasswordTab from "./tabs/PasswordTab";
import InboxTab from "./tabs/InboxTab";
import { ReferralsTab } from "./tabs/ReferralsTab";
import { getMessages } from "../../api/services";

const ACCENT = "#C51F5D";
const DEEP = "#141D26";
const NAVY = "#243447";
const SAND = "#E9E7DF";

const TABS = {
  student: [
    { id: "info", label: "Personal Info", icon: User },
    { id: "inbox", label: "Inbox", icon: Mail },
    { id: "referrals", label: "Referrals", icon: Gift },
    { id: "password", label: "Password", icon: Lock },
  ],
  institution: [
    { id: "info", label: "Personal Info", icon: User },
    { id: "inbox", label: "Inbox", icon: Mail },
    { id: "referrals", label: "Referrals", icon: Gift },
    { id: "password", label: "Password", icon: Lock },
  ],
};

const TabComponents = {
  info: PersonalInfoTab,
  password: PasswordTab,
  inbox: InboxTab,
  referrals: ReferralsTab,
};

function getRoleTabs(user) {
  const role = user?.role || (user?.roles?.[0]?.name ?? "student");
  if (role === "expert") return null; // experts use /experts/dashboard
  return TABS[role] ?? TABS.student;
}

function getInitials(user) {
  const first = user?.first_name || user?.name || "U";
  const last = user?.last_name || "";
  return (first[0] + (last[0] || "")).toUpperCase();
}

function getRoleLabel(user) {
  const role = user?.role || user?.roles?.[0]?.name || "learner";
  const labels = {
    student: "Learner",
    institution: "Organisation",
    expert: "Expert",
  };
  return labels[role] ?? role.charAt(0).toUpperCase() + role.slice(1);
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("info");
  const [unreadCount, setUnreadCount] = useState(0);

  // Redirect experts to their dedicated dashboard
  const role = user?.role || user?.roles?.[0]?.name;
  if (role === "expert") {
    return <Navigate to="/experts/dashboard" replace />;
  }

  const tabs = getRoleTabs(user);
  const ActiveComponent = TabComponents[activeTab] || PersonalInfoTab;

  // Fetch unread message count on mount
  useEffect(() => {
    getMessages()
      .then((data) => {
        const msgs = data.messages || [];
        setUnreadCount(msgs.filter((m) => m.status !== "read").length);
      })
      .catch(() => {});
  }, []);

  // Clear unread badge when user opens the inbox tab
  function handleTabClick(tabId) {
    setActiveTab(tabId);
    if (tabId === "inbox") setUnreadCount(0);
  }

  async function handleLogout() {
    await logout();
    navigate("/portal");
  }

  return (
    <div
      className="min-h-screen pt-24 pb-20 px-4 sm:px-6"
      style={{ background: SAND }}
    >
      {/* Ambient blobs */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden
      >
        <div
          className="absolute -top-32 right-0 w-[500px] h-[500px] rounded-full blur-[120px] opacity-10"
          style={{ background: ACCENT }}
        />
        <div
          className="absolute bottom-0 -left-20 w-[400px] h-[400px] rounded-full blur-[100px] opacity-10"
          style={{ background: NAVY }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* ── Sidebar ── */}
          <div className="w-full lg:w-72 space-y-4 shrink-0">
            <div
              className="rounded-[32px] p-6 shadow-xl ring-1"
              style={{
                background: "rgba(255,255,255,0.85)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 24px 64px rgba(20,29,38,0.08)",
                ring: "rgba(0,0,0,0.06)",
              }}
            >
              {/* Avatar + name */}
              <div className="flex items-center gap-4 mb-8">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${ACCENT} 0%, #A5164E 100%)`,
                  }}
                >
                  {getInitials(user)}
                </div>
                <div className="min-w-0">
                  <h2
                    className="font-bold leading-tight truncate"
                    style={{ color: DEEP }}
                  >
                    {user?.first_name
                      ? `${user.first_name} ${user.last_name || ""}`.trim()
                      : user?.name || "My Account"}
                  </h2>
                  <span
                    className="inline-block mt-1 text-xs font-bold px-2.5 py-0.5 rounded-full"
                    style={{ background: `${ACCENT}18`, color: ACCENT }}
                  >
                    {getRoleLabel(user)}
                  </span>
                </div>
              </div>

              {/* Nav tabs */}
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  const showBadge =
                    tab.id === "inbox" && unreadCount > 0 && !active;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleTabClick(tab.id)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all"
                      style={{
                        background: active ? ACCENT : "transparent",
                        color: active ? "#fff" : `${NAVY}99`,
                        boxShadow: active ? `0 8px 20px ${ACCENT}33` : "none",
                      }}
                    >
                      <div className="relative flex-shrink-0">
                        <Icon size={17} />
                        {showBadge && (
                          <span
                            className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 rounded-full text-white text-[10px] font-black flex items-center justify-center px-0.5 leading-none"
                            style={{ background: ACCENT }}
                          >
                            {unreadCount}
                          </span>
                        )}
                      </div>
                      <span className="flex-1 text-left">{tab.label}</span>
                      {active && (
                        <ChevronRight size={15} className="opacity-70" />
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Student Dashboard shortcut */}
              {(user?.role || user?.roles?.[0]?.name) === "student" && (
                <div className="mt-4">
                  <Link
                    to="/student-dashboard"
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all"
                    style={{
                      background: `linear-gradient(135deg, ${ACCENT} 0%, #A5164E 100%)`,
                      color: "#fff",
                      boxShadow: `0 8px 20px ${ACCENT}33`,
                    }}
                  >
                    <LayoutDashboard size={17} />
                    <span className="flex-1 text-left">My Dashboard</span>
                    <ChevronRight size={15} className="opacity-70" />
                  </Link>
                </div>
              )}

              {/* Sign out */}
              <div
                className="mt-6 pt-6 border-t"
                style={{ borderColor: "rgba(0,0,0,0.06)" }}
              >
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all hover:bg-red-50"
                  style={{ color: "#EF4444" }}
                >
                  <LogOut size={17} /> Sign Out
                </button>
              </div>
            </div>
          </div>

          {/* ── Main Panel ── */}
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
                className="rounded-[40px] p-8 sm:p-10 shadow-xl ring-1"
                style={{
                  background: "rgba(255,255,255,0.92)",
                  backdropFilter: "blur(20px)",
                  boxShadow: "0 24px 64px rgba(20,29,38,0.08)",
                }}
              >
                <ActiveComponent />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
