import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Clock, CreditCard, CheckCircle, AlertCircle, ArrowRight, User } from "lucide-react";
import { getEnrollments, getStudentProfile } from "../api/services";
import { useAuth } from "../context/AuthContext";

const ACCENT = "#C51F5D";
const DEEP = "#141D26";
const NAVY = "#243447";

const STATUS_CONFIG = {
  pending:  { label: "Pending Review", color: "#F59E0B", bg: "#FEF3C7" },
  approved: { label: "Approved",       color: "#10B981", bg: "#D1FAE5" },
  active:   { label: "Active",         color: "#3B82F6", bg: "#DBEAFE" },
  completed:{ label: "Completed",      color: "#6B7280", bg: "#F3F4F6" },
  rejected: { label: "Rejected",       color: "#EF4444", bg: "#FEE2E2" },
};

const PAYMENT_CONFIG = {
  unpaid:           { label: "Unpaid",            color: "#EF4444", bg: "#FEE2E2" },
  partial:          { label: "Partial",           color: "#F59E0B", bg: "#FEF3C7" },
  paid:             { label: "Paid",              color: "#10B981", bg: "#D1FAE5" },
  refunded:         { label: "Refunded",          color: "#6B7280", bg: "#F3F4F6" },
};

function StatusBadge({ value, map }) {
  const cfg = map[value] ?? { label: value, color: "#6B7280", bg: "#F3F4F6" };
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold"
      style={{ background: cfg.bg, color: cfg.color }}>
      {cfg.label}
    </span>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState([]);
  const [profile, setProfile]         = useState(null);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    Promise.all([getEnrollments(), getStudentProfile()])
      .then(([enrollData, profileData]) => {
        setEnrollments(enrollData.data || []);
        setProfile(profileData.profile || null);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: ACCENT }} />
      </div>
    );
  }

  const active    = enrollments.filter((e) => ["approved", "active"].includes(e.status));
  const pending   = enrollments.filter((e) => e.status === "pending");
  const completed = enrollments.filter((e) => e.status === "completed");

  return (
    <div className="min-h-screen" style={{ background: "#F8F7F4" }}>
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: ACCENT }}>
              Student Dashboard
            </p>
            <h1 className="text-3xl font-extrabold" style={{ color: DEEP }}>
              Welcome back, {user?.first_name || user?.name || "Learner"}
            </h1>
            <p className="text-sm mt-1" style={{ color: NAVY, opacity: 0.6 }}>
              Track your enrollments and learning progress
            </p>
          </div>
          <button
            onClick={() => navigate("/students-graduates")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold text-white transition"
            style={{ background: ACCENT }}
          >
            Browse Programs <ArrowRight size={15} />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Enrollments", value: enrollments.length, icon: BookOpen, color: ACCENT },
            { label: "Active",            value: active.length,      icon: CheckCircle, color: "#10B981" },
            { label: "Pending",           value: pending.length,     icon: Clock,       color: "#F59E0B" },
            { label: "Completed",         value: completed.length,   icon: CreditCard,  color: "#3B82F6" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                style={{ background: `${stat.color}15` }}>
                <stat.icon size={18} style={{ color: stat.color }} />
              </div>
              <p className="text-2xl font-extrabold" style={{ color: DEEP }}>{stat.value}</p>
              <p className="text-xs font-semibold mt-0.5" style={{ color: NAVY, opacity: 0.55 }}>{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Profile card */}
        {profile && (
          <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-extrabold text-lg"
              style={{ background: ACCENT }}>
              {(profile.name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-base truncate" style={{ color: DEEP }}>{profile.name}</p>
              <p className="text-sm" style={{ color: NAVY, opacity: 0.55 }}>{profile.email}</p>
            </div>
            <div className="flex gap-6 text-sm">
              {profile.phone && (
                <div>
                  <p className="text-xs font-bold uppercase" style={{ color: NAVY, opacity: 0.4 }}>Phone</p>
                  <p style={{ color: NAVY }}>{profile.phone}</p>
                </div>
              )}
              {profile.country && (
                <div>
                  <p className="text-xs font-bold uppercase" style={{ color: NAVY, opacity: 0.4 }}>Country</p>
                  <p style={{ color: NAVY }}>{profile.country}</p>
                </div>
              )}
            </div>
            <button
              onClick={() => navigate("/profile")}
              className="shrink-0 flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition"
              style={{ color: ACCENT, background: `${ACCENT}10` }}
            >
              <User size={13} /> Edit Profile
            </button>
          </div>
        )}

        {/* Enrollments */}
        <div>
          <h2 className="text-lg font-extrabold mb-4" style={{ color: DEEP }}>
            My Enrollments
          </h2>

          {enrollments.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
              <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4"
                style={{ background: `${ACCENT}10` }}>
                <BookOpen size={28} style={{ color: ACCENT }} />
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: DEEP }}>No enrollments yet</h3>
              <p className="text-sm mb-6" style={{ color: NAVY, opacity: 0.55 }}>
                Find a program that matches your goals and apply today.
              </p>
              <button
                onClick={() => navigate("/students-graduates")}
                className="px-6 py-2.5 rounded-2xl text-sm font-bold text-white"
                style={{ background: ACCENT }}
              >
                Explore Programs
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {enrollments.map((enr) => (
                <div key={enr.id} className="bg-white rounded-2xl p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <StatusBadge value={enr.status} map={STATUS_CONFIG} />
                        <StatusBadge value={enr.payment_status} map={PAYMENT_CONFIG} />
                      </div>
                      <h3 className="text-base font-extrabold truncate" style={{ color: DEEP }}>
                        {enr.program?.title ?? `Program #${enr.program_id}`}
                      </h3>
                      <div className="flex flex-wrap gap-4 mt-2 text-xs" style={{ color: NAVY, opacity: 0.6 }}>
                        {enr.track && <span><span className="font-bold">Track:</span> {enr.track}</span>}
                        {enr.persona && <span><span className="font-bold">Persona:</span> {enr.persona}</span>}
                        {enr.start_timeline && <span><span className="font-bold">Start:</span> {enr.start_timeline}</span>}
                        {enr.payment_plan && <span><span className="font-bold">Plan:</span> {enr.payment_plan.replace("_", " ")}</span>}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {enr.amount_due > 0 && (
                        <div>
                          <p className="text-xs font-bold uppercase" style={{ color: NAVY, opacity: 0.4 }}>Amount Due</p>
                          <p className="text-lg font-extrabold" style={{ color: DEEP }}>€{enr.amount_due}</p>
                          {enr.amount_paid > 0 && (
                            <p className="text-xs" style={{ color: "#10B981" }}>€{enr.amount_paid} paid</p>
                          )}
                        </div>
                      )}
                      <p className="text-xs mt-1" style={{ color: NAVY, opacity: 0.4 }}>
                        {new Date(enr.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  </div>

                  {enr.status === "pending" && (
                    <div className="mt-4 flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl"
                      style={{ background: "#FEF3C7", color: "#92400E" }}>
                      <AlertCircle size={13} />
                      Your application is under review. We'll contact you within 2–3 business days.
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
