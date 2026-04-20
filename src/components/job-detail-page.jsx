import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, MapPin, Briefcase, Clock, Calendar, Users,
  Mail, ExternalLink, CheckCircle, AlertCircle, Upload
} from "lucide-react";
import { useApi } from "../hooks/useApi";
import { getJobBySlug, applyToJob } from "../api/services";
import { useAuth } from "../context/AuthContext";

const DEEP = "#0B1220";
const NAVY = "#071A3E";
const PINK = "#C91D67";

function Badge({ children, color = "#22D3EE" }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize"
      style={{ background: `${color}18`, color }}>
      {children}
    </span>
  );
}

function ApplyModal({ job, onClose, onSuccess }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [motivation, setMotivation] = useState("");
  const [cvFile, setCvFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!user) {
    return (
      <ModalShell onClose={onClose} title="Sign in required">
        <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.6)" }}>
          You need to be logged in to apply for this position.
        </p>
        <button
          onClick={() => navigate("/login")}
          className="w-full py-3 rounded-xl font-bold text-white"
          style={{ background: PINK }}
        >
          Sign in / Register
        </button>
      </ModalShell>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const fd = new FormData();
      if (motivation) fd.append("motivation", motivation);
      if (cvFile) fd.append("cv_file", cvFile);
      await applyToJob(job.slug, fd);
      onSuccess();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalShell onClose={onClose} title={`Apply — ${job.title}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "rgba(255,255,255,0.45)" }}>
            Motivation letter (optional)
          </label>
          <textarea
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            rows={5}
            placeholder="Tell us why you're interested in this role…"
            className="w-full rounded-xl px-4 py-3 text-sm text-white resize-none outline-none"
            style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "rgba(255,255,255,0.45)" }}>
            CV / Resume (PDF, max 5 MB)
          </label>
          <label className="flex items-center gap-3 cursor-pointer rounded-xl px-4 py-3" style={{ background: "rgba(255,255,255,0.05)", border: "1px dashed rgba(255,255,255,0.15)" }}>
            <Upload className="w-4 h-4" style={{ color: "rgba(255,255,255,0.4)" }} />
            <span className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
              {cvFile ? cvFile.name : "Click to upload CV"}
            </span>
            <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setCvFile(e.target.files[0])} />
          </label>
        </div>
        {error && (
          <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-xl" style={{ background: "rgba(239,68,68,0.1)", color: "#F87171" }}>
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl font-bold text-white disabled:opacity-60"
          style={{ background: PINK }}
        >
          {submitting ? "Submitting…" : "Submit Application"}
        </button>
      </form>
    </ModalShell>
  );
}

function ModalShell({ onClose, title, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }} onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl p-6" style={{ background: "#0F1B30", border: "1px solid rgba(255,255,255,0.1)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-white text-lg">{title}</h3>
          <button onClick={onClose} className="text-white opacity-40 hover:opacity-70 transition-opacity text-xl">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function JobDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: job, loading, error } = useApi(() => getJobBySlug(slug), [slug]);
  const [showApply, setShowApply] = useState(false);
  const [applied, setApplied] = useState(false);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: DEEP }}>
      <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: PINK, borderTopColor: "transparent" }} />
    </div>
  );

  if (error || !job) return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: DEEP }}>
      <p className="text-white text-lg mb-4">Job not found.</p>
      <button onClick={() => navigate("/jobs")} className="text-sm underline" style={{ color: PINK }}>Back to listings</button>
    </div>
  );

  const deadline = job.application_deadline
    ? new Date(job.application_deadline).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : null;
  const startDate = job.start_date
    ? new Date(job.start_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : null;
  const skills = Array.isArray(job.required_skills) ? job.required_skills : (job.required_skills ? JSON.parse(job.required_skills) : []);

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NAVY} 40%, ${DEEP} 100%)` }}>
      {/* Back */}
      <div className="max-w-5xl mx-auto px-6 pt-24 pb-4">
        <button onClick={() => navigate("/jobs")} className="flex items-center gap-2 text-sm hover:opacity-80 transition-opacity" style={{ color: "rgba(255,255,255,0.5)" }}>
          <ArrowLeft className="w-4 h-4" /> Back to Jobs
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              {job.is_featured && (
                <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold uppercase mb-3" style={{ background: `${PINK}22`, color: PINK }}>
                  Featured
                </span>
              )}
              <h1 className="text-3xl md:text-4xl font-black text-white mb-2">{job.title}</h1>
              {job.company_name && <p className="text-lg font-semibold" style={{ color: "rgba(255,255,255,0.6)" }}>{job.company_name}</p>}
              {job.department && <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>{job.department}</p>}

              <div className="flex flex-wrap gap-2 mt-4">
                {job.job_type && <Badge color="#22D3EE">{job.job_type}</Badge>}
                {job.experience_level && <Badge color="#A78BFA">{job.experience_level}</Badge>}
                {job.location && <Badge color="#34D399"><MapPin className="w-3 h-3" />{job.location}</Badge>}
                {job.country && <Badge color="#F59E0B">{job.country}</Badge>}
                {job.language && <Badge color="#F97316">{job.language}</Badge>}
              </div>
            </div>

            {job.full_description && (
              <Section title="Job Description">
                <div className="prose prose-invert prose-sm max-w-none" style={{ color: "rgba(255,255,255,0.7)" }}
                  dangerouslySetInnerHTML={{ __html: job.full_description }} />
              </Section>
            )}

            {skills.length > 0 && (
              <Section title="Required Skills">
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span key={s} className="px-3 py-1 rounded-full text-xs font-semibold" style={{ background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.7)" }}>
                      {s}
                    </span>
                  ))}
                </div>
              </Section>
            )}

            {job.education_requirements && (
              <Section title="Education Requirements">
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>{job.education_requirements}</p>
              </Section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="rounded-2xl p-6 space-y-4" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              {applied ? (
                <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: "#34D399" }}>
                  <CheckCircle className="w-5 h-5" /> Application submitted!
                </div>
              ) : (
                <>
                  {job.application_mode === "external" && job.external_link ? (
                    <a href={job.external_link} target="_blank" rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-white"
                      style={{ background: PINK }}>
                      Apply Externally <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <button onClick={() => setShowApply(true)} className="w-full py-3 rounded-xl font-bold text-white" style={{ background: PINK }}>
                      Apply Now
                    </button>
                  )}
                </>
              )}

              <div className="space-y-3 pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                {job.salary_range && (
                  <InfoRow icon={Briefcase} label="Salary" value={`${job.salary_range} ${job.currency || "EUR"}`} />
                )}
                {job.open_positions && (
                  <InfoRow icon={Users} label="Open positions" value={job.open_positions} />
                )}
                {deadline && <InfoRow icon={Clock} label="Deadline" value={deadline} />}
                {startDate && <InfoRow icon={Calendar} label="Start date" value={startDate} />}
                {job.contact_email && (
                  <InfoRow icon={Mail} label="Contact" value={job.contact_email} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showApply && (
        <ApplyModal
          job={job}
          onClose={() => setShowApply(false)}
          onSuccess={() => { setShowApply(false); setApplied(true); }}
        />
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <h2 className="text-lg font-bold text-white mb-4">{title}</h2>
      {children}
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "rgba(255,255,255,0.35)" }} />
      <div>
        <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: "rgba(255,255,255,0.35)" }}>{label}</p>
        <p className="text-sm font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}
