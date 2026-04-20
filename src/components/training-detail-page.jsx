import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Monitor, Clock, Calendar, Award, Users, ExternalLink, CheckCircle, AlertCircle } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { getTrainingBySlug, applyToTraining } from "../api/services";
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

function ApplyModal({ training, onClose, onSuccess }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [motivation, setMotivation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!user) {
    return (
      <ModalShell onClose={onClose} title="Sign in required">
        <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.6)" }}>
          You need to be logged in to apply.
        </p>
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
      await applyToTraining(training.slug, { motivation: motivation || undefined });
      onSuccess();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalShell onClose={onClose} title={`Apply — ${training.title}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "rgba(255,255,255,0.45)" }}>
            Motivation (optional)
          </label>
          <textarea
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            rows={5}
            placeholder="Why are you interested in this training?"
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

export default function TrainingDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: training, loading, error } = useApi(() => getTrainingBySlug(slug), [slug]);
  const [showApply, setShowApply] = useState(false);
  const [applied, setApplied] = useState(false);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: DEEP }}>
      <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: PINK, borderTopColor: "transparent" }} />
    </div>
  );
  if (error || !training) return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: DEEP }}>
      <p className="text-white text-lg mb-4">Training not found.</p>
      <button onClick={() => navigate("/training")} className="text-sm underline" style={{ color: PINK }}>Back to listings</button>
    </div>
  );

  const modeColor = { online: "#22D3EE", onsite: "#34D399", hybrid: "#A78BFA" };
  const skills = Array.isArray(training.skills_covered) ? training.skills_covered : (training.skills_covered ? JSON.parse(training.skills_covered) : []);
  const audience = Array.isArray(training.target_audience) ? training.target_audience : (training.target_audience ? JSON.parse(training.target_audience) : []);
  const start = training.start_date ? new Date(training.start_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;
  const end = training.end_date ? new Date(training.end_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;
  const deadline = training.application_deadline ? new Date(training.application_deadline).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NAVY} 40%, ${DEEP} 100%)` }}>
      <div className="max-w-5xl mx-auto px-6 pt-24 pb-4">
        <button onClick={() => navigate("/training")} className="flex items-center gap-2 text-sm hover:opacity-80 transition-opacity" style={{ color: "rgba(255,255,255,0.5)" }}>
          <ArrowLeft className="w-4 h-4" /> Back to Trainings
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-white mb-2">{training.title}</h1>
              {(training.provider || training.institution) && (
                <p className="text-lg font-semibold mb-4" style={{ color: "rgba(255,255,255,0.6)" }}>
                  {training.provider || training.institution}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {training.delivery_mode && <Badge color={modeColor[training.delivery_mode] || "#22D3EE"}><Monitor className="w-3 h-3" />{training.delivery_mode}</Badge>}
                {training.duration && <Badge color="#F59E0B"><Clock className="w-3 h-3" />{training.duration}</Badge>}
                {training.certificate_available && <Badge color="#F5D66B"><Award className="w-3 h-3" />Certificate</Badge>}
              </div>
            </div>

            {training.description && (
              <Section title="About This Training">
                <div className="prose prose-invert prose-sm max-w-none" style={{ color: "rgba(255,255,255,0.7)" }}
                  dangerouslySetInnerHTML={{ __html: training.description }} />
              </Section>
            )}

            {skills.length > 0 && (
              <Section title="Skills Covered">
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span key={s} className="px-3 py-1 rounded-full text-xs font-semibold" style={{ background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.7)" }}>{s}</span>
                  ))}
                </div>
              </Section>
            )}

            {audience.length > 0 && (
              <Section title="Target Audience">
                <ul className="space-y-1">
                  {audience.map((a) => (
                    <li key={a} className="flex items-center gap-2 text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: PINK }} />
                      {a}
                    </li>
                  ))}
                </ul>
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
              ) : training.application_mode === "external" && training.external_link ? (
                <a href={training.external_link} target="_blank" rel="noopener noreferrer"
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
                {training.price != null && <InfoRow icon={Clock} label="Price" value={`${training.currency || "EUR"} ${Number(training.price).toLocaleString()}`} />}
                {training.seats && <InfoRow icon={Users} label="Seats" value={training.seats} />}
                {start && <InfoRow icon={Calendar} label="Start date" value={start} />}
                {end && <InfoRow icon={Calendar} label="End date" value={end} />}
                {deadline && <InfoRow icon={Clock} label="Application deadline" value={deadline} />}
                {training.trainer && <InfoRow icon={Users} label="Trainer" value={training.trainer} />}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showApply && (
        <ApplyModal training={training} onClose={() => setShowApply(false)} onSuccess={() => { setShowApply(false); setApplied(true); }} />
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
