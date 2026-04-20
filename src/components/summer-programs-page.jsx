import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Sun, GraduationCap, Globe, Calendar, Clock, Users, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { getSummerPrograms } from "../api/services";

const DEEP = "#0B1220";
const NAVY = "#071A3E";
const PINK = "#C91D67";
const GOLD = "#F5D66B";

function SummerCard({ program, onClick }) {
  const start = program.start_date
    ? new Date(program.start_date).toLocaleDateString("en-GB", { month: "short", year: "numeric" })
    : null;

  const deadline = program.application_deadline
    ? new Date(program.application_deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null;

  return (
    <div
      onClick={onClick}
      className="group cursor-pointer rounded-2xl border transition-all duration-200 overflow-hidden"
      style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)" }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${PINK}66`; e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
    >
      {/* Card top accent bar */}
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${PINK} 0%, ${GOLD} 100%)` }} />

      <div className="p-6 flex flex-col gap-3">
        {program.is_featured && (
          <span className="self-start px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{ background: `${GOLD}22`, color: GOLD }}>
            Featured
          </span>
        )}

        {program.category && (
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: PINK }}>
            {program.category.name}
          </span>
        )}

        <h3 className="text-white font-bold text-xl leading-snug group-hover:text-[#C91D67] transition-colors">
          {program.title}
        </h3>

        {program.university_name && (
          <p className="text-sm font-semibold flex items-center gap-1.5" style={{ color: "rgba(255,255,255,0.6)" }}>
            <GraduationCap className="w-4 h-4 shrink-0" style={{ color: GOLD }} />
            {program.university_name}
          </p>
        )}

        {program.short_description && (
          <p className="text-sm line-clamp-2" style={{ color: "rgba(255,255,255,0.5)" }}>
            {program.short_description}
          </p>
        )}

        <div className="flex flex-wrap gap-2 mt-1 text-xs">
          {program.delivery_mode && (
            <span className="px-2 py-0.5 rounded-full capitalize" style={{ background: "rgba(34,211,238,0.12)", color: "#22D3EE" }}>
              {program.delivery_mode}
            </span>
          )}
          {program.duration && (
            <span className="flex items-center gap-1" style={{ color: "rgba(255,255,255,0.45)" }}>
              <Clock className="w-3 h-3" /> {program.duration}
            </span>
          )}
          {start && (
            <span className="flex items-center gap-1" style={{ color: "rgba(255,255,255,0.45)" }}>
              <Calendar className="w-3 h-3" /> {start}
            </span>
          )}
          {program.language && program.language !== "en" && (
            <span className="flex items-center gap-1" style={{ color: "rgba(255,255,255,0.45)" }}>
              <Globe className="w-3 h-3" /> {program.language}
            </span>
          )}
          {program.seats && (
            <span className="flex items-center gap-1" style={{ color: "rgba(255,255,255,0.45)" }}>
              <Users className="w-3 h-3" /> {program.seats} seats
            </span>
          )}
        </div>

        <div className="flex items-center justify-between mt-auto pt-3 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <div>
            {program.base_price != null ? (
              <span className="text-sm font-bold text-white">
                €{Number(program.base_price).toLocaleString()}
              </span>
            ) : (
              <span className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Contact for pricing</span>
            )}
            {deadline && (
              <p className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>Deadline: {deadline}</p>
            )}
          </div>
          <span className="text-xs font-semibold" style={{ color: PINK }}>Learn more →</span>
        </div>
      </div>
    </div>
  );
}

function StatPill({ icon: Icon, value, label }) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
      <Icon className="w-5 h-5 mb-1" style={{ color: GOLD }} />
      <span className="text-2xl font-black text-white">{value}</span>
      <span className="text-xs font-semibold text-center" style={{ color: "rgba(255,255,255,0.45)" }}>{label}</span>
    </div>
  );
}

export default function SummerProgramsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [draftSearch, setDraftSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("");

  const { data: programs, loading } = useApi(() => getSummerPrograms(), []);

  // Client-side filter (API returns all, no pagination for summer programs)
  const filtered = (programs || []).filter((p) => {
    const matchSearch = !search ||
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.university_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.short_description?.toLowerCase().includes(search.toLowerCase());
    const matchMode = !modeFilter || p.delivery_mode === modeFilter;
    return matchSearch && matchMode;
  });

  function applySearch() {
    setSearch(draftSearch);
  }

  const modes = [...new Set((programs || []).map((p) => p.delivery_mode).filter(Boolean))];

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NAVY} 50%, ${DEEP} 100%)` }}>

      {/* Hero Section */}
      <div className="relative pt-24 pb-16 px-6 overflow-hidden" style={{ background: "linear-gradient(135deg, #050B1F 0%, #0E1E47 100%)" }}>
        {/* Decorative glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full blur-[120px] opacity-10 pointer-events-none" style={{ background: GOLD }} />
        <div className="absolute bottom-0 left-1/4 w-64 h-64 rounded-full blur-[100px] opacity-8 pointer-events-none" style={{ background: PINK }} />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-6" style={{ background: `${GOLD}18`, color: GOLD, border: `1px solid ${GOLD}30` }}>
            <Sun className="w-4 h-4" />
            Summer 2025 / 2026
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight">
            Summer Programs
          </h1>
          <p className="text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>
            Immersive academic and professional programs. Gain experience, earn credits, and expand your global network — in weeks, not years.
          </p>

          {/* Search bar */}
          <div className="mt-10 flex gap-3 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "rgba(255,255,255,0.35)" }} />
              <input
                type="text"
                placeholder="Search programs or universities…"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applySearch()}
                className="w-full rounded-xl py-3.5 pl-11 pr-4 text-sm text-white outline-none"
                style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
              />
            </div>
            <button
              onClick={applySearch}
              className="px-6 py-3.5 rounded-xl text-sm font-bold text-white"
              style={{ background: PINK }}
            >
              Search
            </button>
          </div>

          {/* Mode filter pills */}
          {modes.length > 0 && (
            <div className="mt-5 flex justify-center gap-2 flex-wrap">
              {["", ...modes].map((m) => (
                <button
                  key={m || "all"}
                  onClick={() => setModeFilter(m)}
                  className="px-4 py-1.5 rounded-full text-sm font-semibold capitalize transition-all"
                  style={modeFilter === m
                    ? { background: PINK, color: "white" }
                    : { background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.55)" }
                  }
                >
                  {m || "All formats"}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Stats row */}
        <div className="relative mt-12 max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatPill icon={BookOpen} value="4–12" label="Weeks duration" />
          <StatPill icon={GraduationCap} value="ECTS" label="Credits available" />
          <StatPill icon={Globe} value="100%" label="International cohorts" />
          <StatPill icon={Users} value="30+" label="Universities" />
        </div>
      </div>

      {/* Programs Grid */}
      <div className="max-w-6xl mx-auto px-6 py-14">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl h-64 animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Sun className="w-14 h-14 mx-auto mb-4" style={{ color: "rgba(255,255,255,0.12)" }} />
            <p className="text-xl font-bold text-white mb-2">No programs found</p>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
              {programs?.length === 0 ? "Summer programs will be listed here when available." : "Try adjusting your search or filters."}
            </p>
            {(search || modeFilter) && (
              <button onClick={() => { setSearch(""); setDraftSearch(""); setModeFilter(""); }} className="mt-4 text-sm underline" style={{ color: PINK }}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
                {filtered.length} program{filtered.length !== 1 ? "s" : ""} available
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((program) => (
                <SummerCard
                  key={program.id}
                  program={program}
                  onClick={() => navigate(`/students-graduates/program/${program.slug}`)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* CTA Banner */}
      <div className="max-w-4xl mx-auto px-6 pb-16">
        <div className="rounded-3xl p-10 text-center relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0E1E47 0%, #1A0A2E 100%)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at center, ${PINK}15 0%, transparent 70%)` }} />
          <GraduationCap className="w-12 h-12 mx-auto mb-4" style={{ color: GOLD }} />
          <h2 className="text-2xl md:text-3xl font-black text-white mb-3">Not sure which program fits?</h2>
          <p className="text-base mb-8 max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.55)" }}>
            Our advisors can help match you to the right summer experience based on your goals, field, and availability.
          </p>
          <button
            onClick={() => navigate("/about/partnerships")}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-white"
            style={{ background: PINK }}
          >
            Speak with an advisor
          </button>
        </div>
      </div>
    </div>
  );
}
