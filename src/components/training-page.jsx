import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Monitor, MapPin, Clock, Award, ChevronLeft, ChevronRight, Filter, X } from "lucide-react";
import { getTrainings } from "../api/services";
import { useApi } from "../hooks/useApi";

const DEEP = "#0B1220";
const NAVY = "#071A3E";
const PINK = "#C91D67";

const MODES = ["online", "onsite", "hybrid"];

function TrainingCard({ training, onClick }) {
  const deadline = training.application_deadline
    ? new Date(training.application_deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null;

  const modeColor = { online: "#22D3EE", onsite: "#34D399", hybrid: "#A78BFA" };
  const color = modeColor[training.delivery_mode] || "#22D3EE";

  return (
    <div
      onClick={onClick}
      className="group cursor-pointer rounded-2xl border transition-all duration-200 p-6 flex flex-col gap-3"
      style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)" }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(201,29,103,0.4)"; e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
    >
      {training.is_featured && (
        <span className="self-start px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{ background: `${PINK}22`, color: PINK }}>
          Featured
        </span>
      )}
      <h3 className="text-white font-bold text-lg leading-snug group-hover:text-[#C91D67] transition-colors">{training.title}</h3>
      {(training.provider || training.institution) && (
        <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.55)" }}>
          {training.provider || training.institution}
        </p>
      )}
      <div className="flex flex-wrap gap-2 text-xs mt-1">
        {training.delivery_mode && (
          <span className="capitalize px-2 py-0.5 rounded-full flex items-center gap-1" style={{ background: `${color}15`, color }}>
            <Monitor className="w-3 h-3" /> {training.delivery_mode}
          </span>
        )}
        {training.duration && (
          <span className="flex items-center gap-1" style={{ color: "rgba(255,255,255,0.45)" }}>
            <Clock className="w-3 h-3" /> {training.duration}
          </span>
        )}
        {training.certificate_available && (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ background: "rgba(245,214,107,0.12)", color: "#F5D66B" }}>
            <Award className="w-3 h-3" /> Certificate
          </span>
        )}
      </div>
      {training.location && training.delivery_mode !== "online" && (
        <p className="text-xs flex items-center gap-1" style={{ color: "rgba(255,255,255,0.4)" }}>
          <MapPin className="w-3 h-3" /> {training.location}
        </p>
      )}
      <div className="flex items-center justify-between mt-auto pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
          {training.price != null ? `${training.currency || "EUR"} ${Number(training.price).toLocaleString()}` : "Free / Contact"}
        </span>
        <span className="text-xs font-semibold" style={{ color: PINK }}>View details →</span>
      </div>
    </div>
  );
}

export default function TrainingPage() {
  const navigate = useNavigate();
  const [params, setParams] = useState({ page: 1, search: "", delivery_mode: "" });
  const [draftSearch, setDraftSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const { data, loading } = useApi(() => getTrainings({ page: params.page, search: params.search, delivery_mode: params.delivery_mode }), [params]);

  const items = data?.data || [];
  const meta = data?.meta || { current_page: data?.current_page, last_page: data?.last_page, total: data?.total };

  function applySearch() {
    setParams((p) => ({ ...p, page: 1, search: draftSearch }));
  }

  function setMode(mode) {
    setParams((p) => ({ ...p, page: 1, delivery_mode: mode }));
  }

  const hasFilters = params.search || params.delivery_mode;

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NAVY} 50%, ${DEEP} 100%)` }}>
      {/* Hero */}
      <div className="pt-24 pb-12 px-6" style={{ background: "linear-gradient(135deg, #050B1F 0%, #0E1E47 100%)" }}>
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4" style={{ background: `${PINK}22`, color: PINK }}>
            Learning
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">Training Opportunities</h1>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "rgba(255,255,255,0.55)" }}>
            Professional training programs, workshops, and courses to advance your career.
          </p>

          <div className="mt-8 flex gap-3 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "rgba(255,255,255,0.35)" }} />
              <input
                type="text"
                placeholder="Search trainings, providers…"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applySearch()}
                className="w-full rounded-xl py-3 pl-11 pr-4 text-sm text-white outline-none"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
              />
            </div>
            <button onClick={applySearch} className="px-5 py-3 rounded-xl text-sm font-bold text-white" style={{ background: PINK }}>Search</button>
          </div>

          {/* Mode filter pills */}
          <div className="mt-5 flex justify-center gap-2 flex-wrap">
            {["", ...MODES].map((m) => (
              <button
                key={m || "all"}
                onClick={() => setMode(m)}
                className="px-4 py-1.5 rounded-full text-sm font-semibold capitalize transition-all"
                style={params.delivery_mode === m
                  ? { background: PINK, color: "white" }
                  : { background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.55)" }
                }
              >
                {m || "All modes"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl h-52 animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24">
            <Monitor className="w-12 h-12 mx-auto mb-4" style={{ color: "rgba(255,255,255,0.15)" }} />
            <p className="text-lg font-semibold" style={{ color: "rgba(255,255,255,0.4)" }}>No trainings found</p>
          </div>
        ) : (
          <>
            <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.35)" }}>
              {meta?.total ?? items.length} training{(meta?.total ?? items.length) !== 1 ? "s" : ""} found
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((t) => (
                <TrainingCard key={t.id} training={t} onClick={() => navigate(`/training/${t.slug}`)} />
              ))}
            </div>
            {meta?.last_page > 1 && (
              <div className="flex items-center justify-center gap-3 mt-10">
                <button disabled={params.page <= 1} onClick={() => setParams((p) => ({ ...p, page: p.page - 1 }))}
                  className="p-2 rounded-xl disabled:opacity-30" style={{ background: "rgba(255,255,255,0.07)", color: "white" }}>
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.55)" }}>Page {params.page} of {meta.last_page}</span>
                <button disabled={params.page >= meta.last_page} onClick={() => setParams((p) => ({ ...p, page: p.page + 1 }))}
                  className="p-2 rounded-xl disabled:opacity-30" style={{ background: "rgba(255,255,255,0.07)", color: "white" }}>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
