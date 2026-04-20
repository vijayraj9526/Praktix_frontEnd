import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Briefcase, Clock, ChevronLeft, ChevronRight, Filter, X } from "lucide-react";
import { getJobs } from "../api/services";

const DEEP = "#0B1220";
const NAVY = "#071A3E";
const PINK = "#C91D67";

const JOB_TYPES = ["full-time", "part-time", "remote", "hybrid", "onsite"];
const EXPERIENCE_LEVELS = ["junior", "mid", "senior", "lead", "intern"];

function JobCard({ job, onClick }) {
  const deadline = job.application_deadline
    ? new Date(job.application_deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null;

  return (
    <div
      onClick={onClick}
      className="group cursor-pointer rounded-2xl border transition-all duration-200 p-6 flex flex-col gap-3"
      style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)" }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(201,29,103,0.4)"; e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
    >
      {job.is_featured && (
        <span className="self-start px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{ background: `${PINK}22`, color: PINK }}>
          Featured
        </span>
      )}
      <h3 className="text-white font-bold text-lg leading-snug group-hover:text-[#C91D67] transition-colors">
        {job.title}
      </h3>
      {job.company_name && (
        <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.6)" }}>{job.company_name}</p>
      )}
      <div className="flex flex-wrap gap-2 text-xs mt-1">
        {job.location && (
          <span className="flex items-center gap-1" style={{ color: "rgba(255,255,255,0.45)" }}>
            <MapPin className="w-3 h-3" /> {job.location}
          </span>
        )}
        {job.job_type && (
          <span className="flex items-center gap-1 capitalize px-2 py-0.5 rounded-full" style={{ background: "rgba(34,211,238,0.12)", color: "#22D3EE" }}>
            <Briefcase className="w-3 h-3" /> {job.job_type}
          </span>
        )}
        {job.experience_level && (
          <span className="flex items-center gap-1 capitalize px-2 py-0.5 rounded-full" style={{ background: "rgba(167,139,250,0.12)", color: "#A78BFA" }}>
            {job.experience_level}
          </span>
        )}
      </div>
      {job.short_description && (
        <p className="text-sm line-clamp-2" style={{ color: "rgba(255,255,255,0.5)" }}>{job.short_description}</p>
      )}
      <div className="flex items-center justify-between mt-auto pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        {deadline ? (
          <span className="flex items-center gap-1.5 text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
            <Clock className="w-3 h-3" /> Deadline: {deadline}
          </span>
        ) : <span />}
        <span className="text-xs font-semibold" style={{ color: PINK }}>View details →</span>
      </div>
    </div>
  );
}

export default function JobsPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ search: "", country: "", job_type: "", experience_level: "" });
  const [draftSearch, setDraftSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const load = useCallback(async (p = 1, f = filters) => {
    setLoading(true);
    try {
      const params = { page: p };
      if (f.search) params.search = f.search;
      if (f.country) params.country = f.country;
      if (f.job_type) params.job_type = f.job_type;
      if (f.experience_level) params.experience_level = f.experience_level;
      const res = await getJobs(params);
      setJobs(res.data || []);
      setMeta(res.meta || { current_page: res.current_page, last_page: res.last_page, total: res.total });
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(page); }, [page]);

  function applyFilters() {
    const f = { ...filters, search: draftSearch };
    setFilters(f);
    setPage(1);
    load(1, f);
    setShowFilters(false);
  }

  function clearFilters() {
    const f = { search: "", country: "", job_type: "", experience_level: "" };
    setFilters(f);
    setDraftSearch("");
    setPage(1);
    load(1, f);
  }

  const hasActiveFilters = filters.country || filters.job_type || filters.experience_level || filters.search;

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NAVY} 50%, ${DEEP} 100%)` }}>
      {/* Hero */}
      <div className="pt-24 pb-12 px-6" style={{ background: "linear-gradient(135deg, #050B1F 0%, #0E1E47 100%)" }}>
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4" style={{ background: `${PINK}22`, color: PINK }}>
            Opportunities
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">Job Listings</h1>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "rgba(255,255,255,0.55)" }}>
            Browse open positions matched to your skills and career goals.
          </p>

          {/* Search bar */}
          <div className="mt-8 flex gap-3 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "rgba(255,255,255,0.35)" }} />
              <input
                type="text"
                placeholder="Search by title or company…"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applyFilters()}
                className="w-full rounded-xl py-3 pl-11 pr-4 text-sm text-white outline-none"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
              />
            </div>
            <button
              onClick={applyFilters}
              className="px-5 py-3 rounded-xl text-sm font-bold text-white"
              style={{ background: PINK }}
            >
              Search
            </button>
            <button
              onClick={() => setShowFilters((v) => !v)}
              className="px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2"
              style={{ background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>

          {/* Filter panel */}
          {showFilters && (
            <div className="mt-4 max-w-2xl mx-auto rounded-xl p-5 grid grid-cols-2 gap-4" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "rgba(255,255,255,0.5)" }}>Job Type</label>
                <select
                  value={filters.job_type}
                  onChange={(e) => setFilters((f) => ({ ...f, job_type: e.target.value }))}
                  className="w-full rounded-lg px-3 py-2 text-sm text-white"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  <option value="">All types</option>
                  {JOB_TYPES.map((t) => <option key={t} value={t} className="bg-gray-900 capitalize">{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "rgba(255,255,255,0.5)" }}>Experience Level</label>
                <select
                  value={filters.experience_level}
                  onChange={(e) => setFilters((f) => ({ ...f, experience_level: e.target.value }))}
                  className="w-full rounded-lg px-3 py-2 text-sm text-white"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  <option value="">All levels</option>
                  {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l} className="bg-gray-900 capitalize">{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "rgba(255,255,255,0.5)" }}>Country</label>
                <input
                  type="text"
                  placeholder="e.g. Germany"
                  value={filters.country}
                  onChange={(e) => setFilters((f) => ({ ...f, country: e.target.value }))}
                  className="w-full rounded-lg px-3 py-2 text-sm text-white"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
                />
              </div>
              <div className="flex items-end gap-2">
                <button onClick={applyFilters} className="flex-1 py-2 rounded-lg text-sm font-bold text-white" style={{ background: PINK }}>Apply</button>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="px-3 py-2 rounded-lg text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {hasActiveFilters && (
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Active filters:</span>
              {filters.job_type && <Tag label={filters.job_type} onRemove={() => { setFilters(f => ({...f, job_type: ""})); setTimeout(applyFilters, 0); }} />}
              {filters.experience_level && <Tag label={filters.experience_level} onRemove={() => { setFilters(f => ({...f, experience_level: ""})); setTimeout(applyFilters, 0); }} />}
              {filters.country && <Tag label={filters.country} onRemove={() => { setFilters(f => ({...f, country: ""})); setTimeout(applyFilters, 0); }} />}
              {filters.search && <Tag label={`"${filters.search}"`} onRemove={() => { setFilters(f => ({...f, search: ""})); setDraftSearch(""); setTimeout(applyFilters, 0); }} />}
            </div>
          )}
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
        ) : jobs.length === 0 ? (
          <div className="text-center py-24">
            <Briefcase className="w-12 h-12 mx-auto mb-4" style={{ color: "rgba(255,255,255,0.15)" }} />
            <p className="text-lg font-semibold" style={{ color: "rgba(255,255,255,0.4)" }}>No jobs found</p>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="mt-4 text-sm underline" style={{ color: PINK }}>Clear filters</button>
            )}
          </div>
        ) : (
          <>
            <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.35)" }}>
              {meta?.total ?? jobs.length} position{(meta?.total ?? jobs.length) !== 1 ? "s" : ""} found
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} onClick={() => navigate(`/jobs/${job.slug}`)} />
              ))}
            </div>
            <Pagination meta={meta} page={page} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}

function Tag({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: `${PINK}22`, color: PINK }}>
      {label}
      <button onClick={onRemove}><X className="w-3 h-3" /></button>
    </span>
  );
}

function Pagination({ meta, page, onChange }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-3 mt-10">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="p-2 rounded-xl disabled:opacity-30"
        style={{ background: "rgba(255,255,255,0.07)", color: "white" }}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <span className="text-sm" style={{ color: "rgba(255,255,255,0.55)" }}>
        Page {page} of {meta.last_page}
      </span>
      <button
        disabled={page >= meta.last_page}
        onClick={() => onChange(page + 1)}
        className="p-2 rounded-xl disabled:opacity-30"
        style={{ background: "rgba(255,255,255,0.07)", color: "white" }}
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
