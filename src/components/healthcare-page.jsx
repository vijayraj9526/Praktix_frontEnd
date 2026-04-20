import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HeartPulse, CheckCircle, ArrowRight, Globe, GraduationCap,
  BookOpen, Users, Star, ChevronDown, ChevronUp, Award, Building2, Stethoscope
} from "lucide-react";
import { useApi } from "../hooks/useApi";
import { getCmsPage } from "../api/services";

const DEEP = "#0B1220";
const NAVY = "#071A3E";
const PINK = "#C91D67";
const TEAL = "#0D9488";
const GOLD = "#F5D66B";

// ─── Static data ────────────────────────────────────────────────────────────

const PATHWAYS = [
  {
    icon: Stethoscope,
    title: "Anerkennung (Recognition)",
    subtitle: "German License Recognition",
    color: TEAL,
    steps: [
      "Credential evaluation by German authority",
      "Language proficiency exam (B2/C1)",
      "Supervised practice period (Berufserlaubnis)",
      "Full German license granted",
    ],
  },
  {
    icon: BookOpen,
    title: "Ausbildung",
    subtitle: "Vocational Training in Healthcare",
    color: "#A78BFA",
    steps: [
      "Placement with German hospital or clinic",
      "3-year dual study + work program",
      "Salary from day one",
      "Permanent employment pathway",
    ],
  },
  {
    icon: GraduationCap,
    title: "Language + Integration",
    subtitle: "Prepare Before You Arrive",
    color: GOLD,
    steps: [
      "Intensive German language courses (A1 → B2)",
      "German healthcare terminology module",
      "Cultural integration coaching",
      "Application documentation support",
    ],
  },
  {
    icon: Building2,
    title: "Direct Placement",
    subtitle: "For Qualified Professionals",
    color: "#34D399",
    steps: [
      "Profile matching to partner hospitals",
      "Interview preparation",
      "Relocation & visa support",
      "Integration program on arrival",
    ],
  },
];

const GERMAN_LEVELS = [
  { level: "A1–A2", label: "Beginner", desc: "Start your German journey — we offer full language preparation." },
  { level: "B1", label: "Intermediate", desc: "Ready for structured integration + technical module." },
  { level: "B2", label: "Upper-Intermediate", desc: "Eligible for supervised practice (Berufserlaubnis)." },
  { level: "C1", label: "Advanced", desc: "Ready for full recognition and direct placement." },
];

function FAQ({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-3">
      {items.map((faq, i) => (
        <div key={i} className="rounded-2xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="w-full flex items-center justify-between px-6 py-4 text-left"
            style={{ background: open === i ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)" }}
          >
            <span className="text-sm font-semibold text-white pr-4">{faq.q}</span>
            {open === i ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: PINK }} /> : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "rgba(255,255,255,0.35)" }} />}
          </button>
          {open === i && (
            <div className="px-6 pb-5 text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.6)", background: "rgba(255,255,255,0.04)" }}>
              {faq.a}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const STATIC_FAQS = [
  { q: "Do I need to speak German to apply?", a: "No. We accept candidates at all German levels and support you through A1 to B2/C1 preparation as part of the program. Language training is included in the pathway for early-stage candidates." },
  { q: "Is my medical qualification from my home country accepted in Germany?", a: "Germany has a structured recognition process (Anerkennung) for foreign healthcare professionals. We guide you through the full process — from document evaluation to the supervised practice period (Berufserlaubnis) — until you receive your full German license." },
  { q: "How long does the full pathway to Germany take?", a: "Typically 12–24 months depending on your starting German level and current qualification status. Candidates with B2 German and a recognized qualification can be placed in 3–6 months." },
  { q: "Is there a fee for candidates?", a: "The candidate pathway is largely funded by our partner hospitals who pay placement fees. Some language courses may have a nominal cost. We'll be transparent about all costs upfront." },
  { q: "What healthcare roles do you place?", a: "Nurses (Gesundheits- und Krankenpfleger), elder care workers (Altenpfleger), doctors (currently in select pathways), pharmacists, physiotherapists, and medical laboratory technicians." },
];

export default function HealthcarePage() {
  const navigate = useNavigate();
  const { data: cmsPage } = useApi(() => getCmsPage("healthcare"));

  const faqs = useMemo(() => {
    const faqSection = cmsPage?.sections?.find((s) => s.key === "faq");
    if (faqSection?.blocks?.length) {
      return faqSection.blocks.map((b) => ({ q: b.title, a: b.description }));
    }
    return STATIC_FAQS;
  }, [cmsPage]);

  const hero = useMemo(() => {
    const heroSection = cmsPage?.sections?.find((s) => s.key === "hero");
    return heroSection ?? null;
  }, [cmsPage]);

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${NAVY} 40%, ${DEEP} 100%)` }}>

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <div className="relative pt-24 pb-20 px-6 overflow-hidden" style={{ background: "linear-gradient(135deg, #050B1F 0%, #0B2230 100%)" }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[140px] opacity-10" style={{ background: TEAL }} />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[120px] opacity-8" style={{ background: PINK }} />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-6"
            style={{ background: `${TEAL}18`, color: "#2DD4BF", border: `1px solid ${TEAL}30` }}>
            <HeartPulse className="w-4 h-4" /> {hero?.subtitle ?? "Healthcare Pathways to Germany"}
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            {hero?.title ?? <>Your Career in<br /><span style={{ color: "#2DD4BF" }}>German Healthcare</span></>}
          </h1>

          <p className="text-xl max-w-2xl mx-auto leading-relaxed mb-10" style={{ color: "rgba(255,255,255,0.6)" }}>
            {hero?.description ?? "We connect qualified healthcare professionals from around the world with German hospitals, clinics, and care facilities — and guide you through every step of recognition, language, and integration."}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/portal")}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-base"
              style={{ background: TEAL }}
            >
              Start My Application <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => document.getElementById("pathways")?.scrollIntoView({ behavior: "smooth" })}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-base"
              style={{ background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.75)", border: "1px solid rgba(255,255,255,0.12)" }}
            >
              View pathways <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="relative mt-16 max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { value: "50K+", label: "Healthcare jobs in Germany" },
            { value: "12–24", label: "Months avg. pathway" },
            { value: "B2", label: "Min German for placement" },
            { value: "100%", label: "Dedicated support" },
          ].map((s) => (
            <div key={s.label} className="text-center rounded-2xl py-5 px-3" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <p className="text-2xl font-black text-white">{s.value}</p>
              <p className="text-xs mt-1 font-semibold" style={{ color: "rgba(255,255,255,0.45)" }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Who is this for ───────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <SectionLabel>Who We Help</SectionLabel>
        <h2 className="text-3xl font-black text-white mb-3">For Healthcare Professionals</h2>
        <p className="text-base mb-10 max-w-2xl" style={{ color: "rgba(255,255,255,0.55)" }}>
          Whether you're a nurse, doctor, physiotherapist, or care worker — if you want to build a career in Germany, we have a structured pathway for you.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { role: "Nurses (RN / EN)", icon: "🏥", desc: "Pflegefachkraft — most in-demand role in Germany." },
            { role: "Elder Care Workers", icon: "💛", desc: "Altenpfleger — excellent opportunities across Germany." },
            { role: "Doctors", icon: "⚕️", desc: "Select recognition pathways for select specializations." },
            { role: "Physiotherapists", icon: "🦾", desc: "High demand in rehab and orthopaedic clinics." },
            { role: "Medical Lab Technicians", icon: "🔬", desc: "MTLA recognition support available." },
            { role: "Pharmacists", icon: "💊", desc: "Recognition support for EU and non-EU qualifications." },
          ].map((r) => (
            <div key={r.role} className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="text-3xl mb-3">{r.icon}</div>
              <h3 className="font-bold text-white mb-1">{r.role}</h3>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── German Level Track ────────────────────────────────────────── */}
      <section className="px-6 py-14" style={{ background: "rgba(13,148,136,0.04)" }}>
        <div className="max-w-5xl mx-auto">
          <SectionLabel>Language Level</SectionLabel>
          <h2 className="text-3xl font-black text-white mb-3">Where Are You in German?</h2>
          <p className="text-base mb-10 max-w-2xl" style={{ color: "rgba(255,255,255,0.55)" }}>
            We support candidates from zero German to C1. Your entry point determines your pathway timeline.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {GERMAN_LEVELS.map((g, i) => (
              <div key={g.level} className="rounded-2xl p-5 relative" style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${i < 2 ? TEAL + "30" : TEAL + "60"}` }}>
                <span className="inline-block px-3 py-1 rounded-full text-xs font-black mb-3" style={{ background: `${TEAL}20`, color: "#2DD4BF" }}>{g.level}</span>
                <p className="font-bold text-white mb-1">{g.label}</p>
                <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>{g.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pathways ──────────────────────────────────────────────────── */}
      <section id="pathways" className="max-w-5xl mx-auto px-6 py-16">
        <SectionLabel>Pathways</SectionLabel>
        <h2 className="text-3xl font-black text-white mb-3">Four Pathways to Germany</h2>
        <p className="text-base mb-10 max-w-2xl" style={{ color: "rgba(255,255,255,0.55)" }}>
          Depending on your qualifications and language level, we'll assign you to the right track.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PATHWAYS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${p.color}25` }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${p.color}15` }}>
                    <Icon className="w-5 h-5" style={{ color: p.color }} />
                  </div>
                  <div>
                    <p className="font-bold text-white text-base">{p.title}</p>
                    <p className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>{p.subtitle}</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {p.steps.map((step) => (
                    <li key={step} className="flex items-start gap-2 text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
                      <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: p.color }} />
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Jobs & Ausbildung CTA ─────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <CtaCard
            icon={HeartPulse}
            color={TEAL}
            title="Healthcare Jobs in Germany"
            desc="Browse open positions at German hospitals, clinics, and care facilities."
            buttonLabel="Browse Jobs"
            onClick={() => navigate("/jobs")}
          />
          <CtaCard
            icon={GraduationCap}
            color="#A78BFA"
            title="Ausbildung Programs"
            desc="Dual vocational training in healthcare — earn while you learn in Germany."
            buttonLabel="Browse Ausbildung"
            onClick={() => navigate("/ausbildung")}
          />
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-6 py-16">
        <SectionLabel>FAQ</SectionLabel>
        <h2 className="text-3xl font-black text-white mb-8">Common Questions</h2>
        <FAQ items={faqs} />
      </section>

      {/* ── Final CTA ─────────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="rounded-3xl p-12 text-center relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0B2230 0%, #0D1F30 100%)", border: "1px solid rgba(13,148,136,0.2)" }}>
          <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at center, ${TEAL}12 0%, transparent 70%)` }} />
          <HeartPulse className="w-12 h-12 mx-auto mb-4" style={{ color: "#2DD4BF" }} />
          <h2 className="text-3xl font-black text-white mb-3">Ready to start your journey?</h2>
          <p className="text-base mb-8 max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.55)" }}>
            Create your profile and our healthcare team will reach out within 48 hours to discuss your pathway.
          </p>
          <button
            onClick={() => navigate("/portal")}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-base"
            style={{ background: TEAL }}
          >
            Apply Now <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-3" style={{ background: `${PINK}18`, color: PINK }}>
      {children}
    </span>
  );
}

function CtaCard({ icon: Icon, color, title, desc, buttonLabel, onClick }) {
  return (
    <div className="rounded-2xl p-6 flex flex-col gap-4" style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${color}20` }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div>
        <h3 className="font-bold text-white mb-1">{title}</h3>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>{desc}</p>
      </div>
      <button
        onClick={onClick}
        className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
        style={{ background: color }}
      >
        {buttonLabel} <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
