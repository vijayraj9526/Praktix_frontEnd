import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, GraduationCap, MapPin, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { getAusbildungen } from "../api/services";
import { useApi } from "../hooks/useApi";

const DEEP = "#0B1220";
const NAVY = "#071A3E";
const PINK = "#C91D67";

function AusbildungCard({ item, onClick }) {
  const deadline = item.application_deadline
    ? new Date(item.application_deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null;

  return (
    <div
      onClick={onClick}
      className="group cursor-pointer rounded-2xl border transition-all duration-200 p-6 flex flex-col gap-3"
      style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)" }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(201,29,103,0.4)"; e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
    >
      {item.is_featured && (
        <span className="self-start px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{ background: `${PINK}22`, color: PINK }}>Featured</span>
      )}
      <h3 className="text-white font-bold text-lg leading-snug group-hover:text-[#C91D67] transition-colors">{item.title}</h3>
      {item.company_name && (
        <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.55)" }}>{item.company_name}</p>
      )}
      <div className="flex flex-wrap gap-2 text-xs">
        {item.field && (
          <span className="px-2 py-0.5 rounded-full" style={{ background: "rgba(52,211,153,0.12)", color: "#34D399" }}>{item.field}</span>
        )}
        {item.location && (
          <span className="flex items-center gap-1" style={{ color: "rgba(255,255,255,0.45)" }}>
            <MapPin className="w-3 h-3" /> {item.location}
          </span>
        )}
        {item.duration_months && (
          <span className="flex items-center gap-1" style={{ color: "rgba(255,255,255,0.45)" }}>
            <Clock className="w-3 h-3" /> {item.duration_months} months
          </span>
        )}
        {item.language_requirement && (
          <span className="px-2 py-0.5 rounded-full" style={{ background: "rgba(245,158,11,0.12)", color: "#F59E0B" }}>
            {item.language_requirement}
          </span>
        )}
      </div>
      <div className="flex items-center justify-between mt-auto pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
          {item.salary_range ? `${item.salary_range} ${item.currency || "EUR"}` : ""}
        </span>
        <span className="text-xs font-semibold" style={{ color: PINK }}>View details →</span>
      </div>
    </div>
  );
}

export default function AusbildungPage() {
  const navigate = useNavigate();
  const [params, setParams] = useState({ page: 1, search: "", country: "", field: "" });
  const [draftSearch, setDraftSearch] = useState("");

  const { data, loading } = useApi(
    () => getAusbildungen({ page: params.page, search: params.search, country: params.country, field: params.field }),
    [params]
  );

  const items = data?.data || [];
  const meta = data?.meta || { current_page: data?.current_page, last_page: data?.last_page, total: data?.total };

  function applySearch() {
    setParams((p) => ({ ...p, page: 1, search: draftSearch }));
  }

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NAVY} 50%, ${DEEP} 100%)` }}>
      {/* Hero */}
      <div className="pt-24 pb-12 px-6" style={{ background: "linear-gradient(135deg, #050B1F 0%, #0E1E47 100%)" }}>
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4" style={{ background: `${PINK}22`, color: PINK }}>
            Germany
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">Ausbildung Programs</h1>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "rgba(255,255,255,0.55)" }}>
            Dual vocational training programs in Germany — earn while you learn.
          </p>

          <div className="mt-8 flex gap-3 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "rgba(255,255,255,0.35)" }} />
              <input
                type="text"
                placeholder="Search by title, company, or field…"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applySearch()}
                className="w-full rounded-xl py-3 pl-11 pr-4 text-sm text-white outline-none"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
              />
            </div>
            <button onClick={applySearch} className="px-5 py-3 rounded-xl text-sm font-bold text-white" style={{ background: PINK }}>
              Search
            </button>
          </div>

          {/* Country filter */}
          <div className="mt-4 flex justify-center gap-3 flex-wrap">
            {["", "Germany", "Austria", "Switzerland"].map((c) => (
              <button
                key={c || "all"}
                onClick={() => setParams((p) => ({ ...p, page: 1, country: c }))}
                className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                style={params.country === c
                  ? { background: PINK, color: "white" }
                  : { background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.55)" }
                }
              >
                {c || "All countries"}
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
            <GraduationCap className="w-12 h-12 mx-auto mb-4" style={{ color: "rgba(255,255,255,0.15)" }} />
            <p className="text-lg font-semibold" style={{ color: "rgba(255,255,255,0.4)" }}>No Ausbildung programs found</p>
          </div>
        ) : (
          <>
            <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.35)" }}>
              {meta?.total ?? items.length} program{(meta?.total ?? items.length) !== 1 ? "s" : ""} found
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((item) => (
                <AusbildungCard key={item.id} item={item} onClick={() => navigate(`/ausbildung/${item.slug}`)} />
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
