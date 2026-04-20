import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Clock, Calendar, GraduationCap, Mail, ExternalLink, CheckCircle, AlertCircle } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { getAusbildungBySlug, applyToAusbildung } from "../api/services";
import { useAuth } from "../context/AuthContext";

const DEEP = "#0B1220";
const NAVY = "#071A3E";
const PINK = "#C91D67";

function Badge({ children, color = "#34D399" }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
      style={{ background: `${color}18`, color }}>
      {children}
    </span>
  );
}

function ApplyModal({ ausbildung, onClose, onSuccess }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [motivation, setMotivation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!user) {
    return (
      <ModalShell onClose={onClose} title="Sign in required">
        <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.6)" }}>You need to be logged in to apply.</p>
        <button onClick={() => navigate("/login")} className="w-full py-3 rounded-xl font-bold text-white" style={{ background: PINK }}>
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
      await applyToAusbildung(ausbildung.slug, { motivation: motivation || undefined });
      onSuccess();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalShell onClose={onClose} title={`Apply — ${ausbildung.title}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "rgba(255,255,255,0.45)" }}>
            Motivation (optional)
          </label>
          <textarea
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            rows={5}
            placeholder="Why do you want this Ausbildung?"
            className="w-full rounded-xl px-4 py-3 text-sm text-white resize-none outline-none"
            style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
          />
        </div>
        {error && (
          <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-xl" style={{ background: "rgba(239,68,68,0.1)", color: "#F87171" }}>
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}
        <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl font-bold text-white disabled:opacity-60" style={{ background: PINK }}>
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

export default function AusbildungDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: item, loading, error } = useApi(() => getAusbildungBySlug(slug), [slug]);
  const [showApply, setShowApply] = useState(false);
  const [applied, setApplied] = useState(false);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: DEEP }}>
      <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: PINK, borderTopColor: "transparent" }} />
    </div>
  );
  if (error || !item) return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: DEEP }}>
      <p className="text-white text-lg mb-4">Program not found.</p>
      <button onClick={() => navigate("/ausbildung")} className="text-sm underline" style={{ color: PINK }}>Back to listings</button>
    </div>
  );

  const start = item.start_date ? new Date(item.start_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;
  const deadline = item.application_deadline ? new Date(item.application_deadline).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NAVY} 40%, ${DEEP} 100%)` }}>
      <div className="max-w-5xl mx-auto px-6 pt-24 pb-4">
        <button onClick={() => navigate("/ausbildung")} className="flex items-center gap-2 text-sm hover:opacity-80 transition-opacity" style={{ color: "rgba(255,255,255,0.5)" }}>
          <ArrowLeft className="w-4 h-4" /> Back to Ausbildung
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-white mb-2">{item.title}</h1>
              {item.company_name && (
                <p className="text-lg font-semibold mb-4" style={{ color: "rgba(255,255,255,0.6)" }}>{item.company_name}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {item.field && <Badge color="#34D399">{item.field}</Badge>}
                {item.specialization && <Badge color="#22D3EE">{item.specialization}</Badge>}
                {item.location && <Badge color="#A78BFA"><MapPin className="w-3 h-3" />{item.location}</Badge>}
                {item.country && <Badge color="#F59E0B">{item.country}</Badge>}
                {item.language_requirement && <Badge color="#F97316">{item.language_requirement}</Badge>}
                {item.duration_months && <Badge color="#F5D66B"><Clock className="w-3 h-3" />{item.duration_months} months</Badge>}
              </div>
            </div>

            {item.description && (
              <Section title="About This Program">
                <div className="prose prose-invert prose-sm max-w-none" style={{ color: "rgba(255,255,255,0.7)" }}
                  dangerouslySetInnerHTML={{ __html: item.description }} />
              </Section>
            )}

            {item.education_requirement && (
              <Section title="Education Requirements">
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>{item.education_requirement}</p>
              </Section>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <div className="rounded-2xl p-6 space-y-4" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              {applied ? (
                <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: "#34D399" }}>
                  <CheckCircle className="w-5 h-5" /> Application submitted!
                </div>
              ) : item.application_mode === "external" && item.external_link ? (
                <a href={item.external_link} target="_blank" rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-white"
                  style={{ background: PINK }}>
                  Apply Externally <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <button onClick={() => setShowApply(true)} className="w-full py-3 rounded-xl font-bold text-white" style={{ background: PINK }}>
                  Apply Now
                </button>
              )}

              <div className="space-y-3 pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                {item.salary_range && <InfoRow icon={GraduationCap} label="Training salary" value={`${item.salary_range} ${item.currency || "EUR"}`} />}
                {start && <InfoRow icon={Calendar} label="Start date" value={start} />}
                {deadline && <InfoRow icon={Clock} label="Application deadline" value={deadline} />}
                {item.contact_email && <InfoRow icon={Mail} label="Contact" value={item.contact_email} />}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showApply && (
        <ApplyModal ausbildung={item} onClose={() => setShowApply(false)} onSuccess={() => { setShowApply(false); setApplied(true); }} />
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
