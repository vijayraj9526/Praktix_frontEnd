import React, { useLayoutEffect, useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  ChevronDown,
  GraduationCap,
  Rocket,
  Sparkles,
} from "lucide-react";
import { getProgramById } from "../api/services";
import { ApplyFlowModal, THEME, accent } from "./students-graduates";

const DARK_BG =
  "linear-gradient(180deg, #050B1F 0%, #071A3E 55%, #0B1220 100%)";
const iconProps = { strokeWidth: 2.4 };

function cn(...cls) {
  return cls.filter(Boolean).join(" ");
}

/* ── Small UI atoms ───────────────────────────────────────────────── */

function Pill({ children, style }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/15"
      style={{
        background: "linear-gradient(135deg, #0E2A66 0%, #163D8F 100%)",
        ...style,
      }}
    >
      {children}
    </span>
  );
}

function LevelBadge({ level }) {
  const map = {
    beginner: { label: "Beginner", color: "#34D399" },
    intermediate: { label: "Intermediate", color: "#F59E0B" },
    advanced: { label: "Advanced", color: THEME.pink },
  };
  const { label, color } = map[level?.toLowerCase()] || map.intermediate;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
      style={{ background: `${color}22`, color }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: color }}
      />
      {label}
    </span>
  );
}

function InfoTile({ label, value, index }) {
  const tints = [
    "linear-gradient(145deg, rgba(201,29,103,0.16) 0%, rgba(255,255,255,0.04) 100%)",
    "linear-gradient(145deg, rgba(34,211,238,0.14) 0%, rgba(255,255,255,0.03) 100%)",
    "linear-gradient(145deg, rgba(99,102,241,0.14) 0%, rgba(255,255,255,0.03) 100%)",
    "linear-gradient(145deg, rgba(245,158,11,0.14) 0%, rgba(255,255,255,0.03) 100%)",
    "linear-gradient(145deg, rgba(52,211,153,0.14) 0%, rgba(255,255,255,0.03) 100%)",
    "linear-gradient(145deg, rgba(167,139,250,0.14) 0%, rgba(255,255,255,0.03) 100%)",
  ];
  return (
    <div
      className="min-w-0 rounded-[18px] px-4 py-4 ring-1 ring-white/10 transition duration-300 hover:-translate-y-0.5"
      style={{ background: tints[index % tints.length] }}
    >
      <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/55">
        {label}
      </div>
      <div className="mt-2 text-sm font-extrabold leading-snug text-white">
        {value}
      </div>
    </div>
  );
}

function Section({ title, eyebrow, children }) {
  return (
    <div className="mt-8">
      {eyebrow && (
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#C91D67]/15 px-3 py-1 text-xs font-semibold text-[#FFD2E3] ring-1 ring-[#C91D67]/25">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: THEME.pink }}
          />
          {eyebrow}
        </div>
      )}
      {title && (
        <h2 className="mb-4 text-xl font-semibold text-white sm:text-2xl">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}

function TagList({ items, color }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-full px-4 py-1.5 text-sm font-semibold ring-1"
          style={{
            background: `${color}18`,
            color,
            borderColor: `${color}35`,
          }}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function BulletList({ items }) {
  return (
    <ul className="space-y-2 text-sm text-white/80">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2">
          <span
            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ background: THEME.pink }}
          />
          <span>
            {typeof item === "object"
              ? item.name || item.title || JSON.stringify(item)
              : item}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Card({ children, className }) {
  return (
    <div
      className={cn(
        "rounded-[24px] p-6 ring-1 ring-white/10 shadow-[0_22px_70px_rgba(4,12,32,0.36)]",
        className,
      )}
      style={{
        background:
          "linear-gradient(180deg, rgba(15,29,61,0.96) 0%, rgba(9,21,46,0.94) 100%)",
      }}
    >
      {children}
    </div>
  );
}

function Tab({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ring-1 transition duration-300 hover:-translate-y-0.5",
        active
          ? "text-white ring-transparent"
          : "text-white/75 ring-white/10 hover:text-white",
      )}
      style={{
        background: active
          ? `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.78)} 100%)`
          : "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)",
        boxShadow: active ? "0 14px 32px rgba(201,29,103,0.26)" : "none",
      }}
    >
      {label}
      <ChevronDown
        className={cn(
          "h-4 w-4 transition-transform duration-200",
          active ? "rotate-180" : "",
        )}
        {...iconProps}
      />
    </button>
  );
}

function TrackCard({ track }) {
  const techs = Array.isArray(track.technologies)
    ? track.technologies.map((t) => (typeof t === "object" ? t.name : t))
    : [];
  return (
    <div
      className="rounded-[20px] p-5 ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:ring-[#C91D67]/25"
      style={{
        background:
          "linear-gradient(145deg, rgba(201,29,103,0.10) 0%, rgba(255,255,255,0.03) 100%)",
      }}
    >
      <div className="text-base font-semibold text-white">{track.title}</div>
      {track.description && (
        <p className="mt-2 text-sm leading-relaxed text-white/65">
          {track.description}
        </p>
      )}
      {techs.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {techs.map((t) => (
            <span
              key={t}
              className="rounded-full px-3 py-1 text-xs font-semibold text-white/80 ring-1 ring-white/10"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Skeleton ─────────────────────────────────────────────────────── */
function Skeleton() {
  return (
    <div className="min-h-screen animate-pulse" style={{ background: DARK_BG }}>
      <div className="h-[340px] bg-white/5" />
      <div className="mx-auto max-w-6xl px-5 pt-8 space-y-4">
        <div className="h-24 rounded-[24px] bg-white/5" />
        <div className="h-12 w-2/3 rounded-full bg-white/5" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 rounded-[18px] bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Main page ────────────────────────────────────────────────────── */
export default function ProgramDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [applyOpen, setApplyOpen] = useState(false);

  const handleApply = () => {
    if (!isAuthenticated) {
      navigate(
        `/portal?mode=register&role=student&redirect=${encodeURIComponent(location.pathname)}`,
      );
      return;
    }
    setApplyOpen(true);
  };

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [id]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const t = setTimeout(() => window.scrollTo(0, 0), 300);
    return () => clearTimeout(t);
  }, [id]);

  useEffect(() => {
    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setNotFound(false);

    getProgramById(Number(id))
      .then((data) => setProgram(data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton />;

  if (notFound || !program) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center"
        style={{ background: DARK_BG }}
      >
        <div className="text-6xl font-extrabold text-white/10">404</div>
        <h1 className="text-2xl font-semibold text-white">Program not found</h1>
        <p className="text-sm text-white/55">
          This program may not exist or hasn't been published yet.
        </p>
        <button
          type="button"
          onClick={() => navigate("/students-graduates")}
          className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
          style={{
            background: `linear-gradient(135deg, ${THEME.pink}, ${accent(0.78)})`,
          }}
        >
          <ArrowLeft className="h-4 w-4" {...iconProps} />
          Browse All Programs
        </button>
      </div>
    );
  }

  /* ── Derived values ─────────────────────────────────────────────── */
  const price = program.discount_price || program.base_price;
  const hasSkills = program.skills_covered?.length > 0;
  const hasTools = program.tools_technologies?.length > 0;
  const hasOutcomes = program.outcomes?.length > 0;
  const hasDeliverables = program.deliverables?.length > 0;
  const hasCareers = program.career_roles?.length > 0;
  const hasTracks = program.tracks?.length > 0;

  const infoItems = [
    { label: "Duration", value: program.duration || "3–4 Months" },
    { label: "Intakes", value: program.frequency || "4 Intakes / Year" },
    {
      label: "Format",
      value: program.delivery_mode
        ? `${program.delivery_mode.charAt(0).toUpperCase()}${program.delivery_mode.slice(1)} — Expert Led`
        : "Online — Expert Led",
    },
    {
      label: "Language",
      value:
        program.language === "en" ? "English" : program.language || "English",
    },
    ...(price
      ? [{ label: "Tuition", value: `€${parseFloat(price).toLocaleString()}` }]
      : []),
    ...(program.certification
      ? [{ label: "Certification", value: "Included" }]
      : []),
  ];

  const tabs = [
    { id: "overview", label: "Overview" },
    ...(hasSkills || hasTools
      ? [{ id: "skills", label: "Skills & Tools" }]
      : []),
    ...(hasTracks ? [{ id: "tracks", label: "Tracks" }] : []),
    ...(hasDeliverables ? [{ id: "deliverables", label: "Deliverables" }] : []),
    ...(hasCareers ? [{ id: "careers", label: "Career Paths" }] : []),
  ];

  /* ── Shape expected by ApplyFlowModal ───────────────────────────── */
  const applyProgram = {
    id: program.id,
    name: program.title,
    price: parseFloat(price || 0),
    includes: program.deliverables,
    deliverable: program.outcomes?.[0] || "",
    cover: program.hero_image_url || program.card_image_url || "",
    careers: program.career_roles,
    level: program.level,
    duration: program.duration || "3–4 Months",
    intakes: program.frequency || "4 Intakes / Year",
    ratingLabel: "Mentor Rating",
    rating: 4.8,
    description: program.short_description || "",
  };

  /* ── Render ─────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen" style={{ background: DARK_BG }}>
      {/* Ambient blobs */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div
          className="absolute -top-56 left-1/2 h-[520px] w-[980px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, rgba(197,31,93,0.22), rgba(36,52,71,0.18), rgba(20,29,38,0))",
          }}
        />
        <div
          className="absolute right-[-140px] top-[22%] h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, rgba(59,130,246,0.16), rgba(255,255,255,0))",
          }}
        />
      </div>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section style={{ background: "#F3E6D3", color: "#1F2937" }}>
        <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
          {/* Breadcrumb */}
          <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-black/45">
            <button
              type="button"
              onClick={() => navigate("/students-graduates")}
              className="hover:text-black/70 transition"
            >
              Programs
            </button>
            <span>/</span>
            <span className="text-black/70">
              {program.category?.name || "Program"}
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left col */}
            <div className="lg:col-span-7">
              {program.category?.name && (
                <span className="mb-3 inline-flex items-center rounded-md bg-white/90 px-3 py-1 text-xs font-bold tracking-wide text-black/80">
                  {program.category.name}
                </span>
              )}

              <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl">
                {program.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {program.level && <LevelBadge level={program.level} />}
                {program.certification && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400">
                    <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.4} />
                    Certified
                  </span>
                )}
                {program.real_project_included && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-bold text-blue-400">
                    <Rocket className="h-3.5 w-3.5" strokeWidth={2.4} />
                    Real Project
                  </span>
                )}
              </div>

              {program.short_description && (
                <p className="mt-5 max-w-3xl text-base leading-relaxed text-black/75 sm:text-lg">
                  {program.short_description}
                </p>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleApply}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_32px_rgba(201,29,103,0.30)] transition hover:brightness-105"
                  style={{
                    background: `linear-gradient(135deg, ${THEME.pink}, ${accent(0.78)})`,
                  }}
                >
                  Apply Now <ArrowRight className="h-4 w-4" {...iconProps} />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/students-graduates")}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-black/70 ring-1 ring-black/20 transition hover:ring-black/40"
                >
                  <ArrowLeft className="h-4 w-4" {...iconProps} /> All Programs
                </button>
              </div>
            </div>

            {/* Right col — image */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[18px] bg-black/10 ring-1 ring-black/10">
                <div className="relative h-[240px] w-full sm:h-[300px]">
                  {program.hero_image_url || program.card_image_url ? (
                    <img
                      src={program.hero_image_url || program.card_image_url}
                      alt={program.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0E2A66] to-[#163D8F]">
                      <div className="px-8 text-center">
                        <GraduationCap
                          className="mx-auto mb-3 h-16 w-16 text-white/20"
                          strokeWidth={1.5}
                        />
                        <div className="text-lg font-semibold text-white/40">
                          {program.category?.name}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Track pills */}
          {hasTracks && (
            <div className="mt-6 flex flex-wrap gap-2">
              {program.tracks.map((t) => (
                <Pill key={t.id || t.title}>{t.title}</Pill>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Info tiles + tabs ─────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 pt-8">
        {/* Info tiles */}
        <div
          className="rounded-[24px] p-6 ring-1 ring-white/12 backdrop-blur-xl shadow-[0_26px_70px_rgba(4,12,32,0.28)]"
          style={{
            background:
              "linear-gradient(135deg, rgba(16,36,76,0.78) 0%, rgba(12,27,58,0.88) 62%, rgba(10,22,46,0.92) 100%)",
          }}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {infoItems.map((item, i) => (
              <InfoTile
                key={item.label}
                label={item.label}
                value={item.value}
                index={i}
              />
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div
          className="mt-6 rounded-[28px] ring-1 ring-white/12 backdrop-blur-xl shadow-[0_24px_70px_rgba(4,12,32,0.28)]"
          style={{
            background:
              "linear-gradient(180deg, rgba(18,35,73,0.72) 0%, rgba(13,27,57,0.82) 100%)",
          }}
        >
          <div className="flex flex-wrap gap-3 p-4">
            {tabs.map((t) => (
              <Tab
                key={t.id}
                label={t.label}
                active={activeTab === t.id}
                onClick={() => setActiveTab(t.id)}
              />
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="mt-6 pb-16">
          {/* ── Overview ── */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {(program.full_description || program.short_description) && (
                <Card>
                  <p className="text-sm leading-relaxed text-white/80">
                    {program.full_description || program.short_description}
                  </p>
                </Card>
              )}

              {hasOutcomes && (
                <Section eyebrow="Outcomes" title="What you will achieve">
                  <Card>
                    <BulletList items={program.outcomes} />
                  </Card>
                </Section>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                {program.certification && (
                  <Card>
                    <BadgeCheck
                      className="mb-3 h-8 w-8"
                      style={{ color: "#34D399" }}
                      strokeWidth={2.2}
                    />
                    <div className="text-sm font-semibold text-white">
                      Certification Included
                    </div>
                    <p className="mt-1 text-xs text-white/55">
                      Receive a verified certificate upon completion
                    </p>
                  </Card>
                )}
                {program.real_project_included && (
                  <Card>
                    <Rocket
                      className="mb-3 h-8 w-8"
                      style={{ color: THEME.accent }}
                      strokeWidth={2.2}
                    />
                    <div className="text-sm font-semibold text-white">
                      Real Project
                    </div>
                    <p className="mt-1 text-xs text-white/55">
                      Work on a live industry simulation project
                    </p>
                  </Card>
                )}
                {program.portfolio_development && (
                  <Card>
                    <Sparkles
                      className="mb-3 h-8 w-8"
                      style={{ color: THEME.accent2 }}
                      strokeWidth={2.2}
                    />
                    <div className="text-sm font-semibold text-white">
                      Portfolio Development
                    </div>
                    <p className="mt-1 text-xs text-white/55">
                      Build portfolio assets you can show to employers
                    </p>
                  </Card>
                )}
              </div>
            </div>
          )}

          {/* ── Skills & Tools ── */}
          {activeTab === "skills" && (
            <div className="space-y-6">
              {hasSkills && (
                <Section eyebrow="Skills" title="Skills you will cover">
                  <TagList items={program.skills_covered} color={THEME.pink} />
                </Section>
              )}
              {hasTools && (
                <Section
                  eyebrow="Tools & Technologies"
                  title="What you will work with"
                >
                  <TagList
                    items={program.tools_technologies}
                    color={THEME.accent}
                  />
                </Section>
              )}
            </div>
          )}

          {/* ── Tracks ── */}
          {activeTab === "tracks" && hasTracks && (
            <Section
              eyebrow="Specialisation Tracks"
              title="Choose your focus area"
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {program.tracks.map((t) => (
                  <TrackCard key={t.id || t.title} track={t} />
                ))}
              </div>
            </Section>
          )}

          {/* ── Deliverables ── */}
          {activeTab === "deliverables" && hasDeliverables && (
            <Section eyebrow="What You'll Receive" title="Program deliverables">
              <Card>
                <BulletList items={program.deliverables} />
              </Card>
            </Section>
          )}

          {/* ── Career Paths ── */}
          {activeTab === "careers" && hasCareers && (
            <Section eyebrow="Career Outcomes" title="Roles you can pursue">
              <div className="flex flex-wrap gap-3">
                {program.career_roles.map((role) => (
                  <div
                    key={role}
                    className="flex items-center gap-2 rounded-[16px] px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/10"
                    style={{
                      background:
                        "linear-gradient(145deg, rgba(201,29,103,0.12) 0%, rgba(255,255,255,0.04) 100%)",
                    }}
                  >
                    <Briefcase
                      className="h-4 w-4"
                      style={{ color: THEME.pink }}
                      {...iconProps}
                    />
                    {role}
                  </div>
                ))}
              </div>
            </Section>
          )}
        </div>
      </section>

      {/* ── CTA banner ────────────────────────────────────────────── */}
      <section
        className="py-16"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,11,31,1), rgba(7,26,62,0.98) 60%, rgba(11,18,32,1))",
        }}
      >
        <div className="mx-auto max-w-3xl px-5 text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            Ready to start?
          </h2>
          <p className="mt-4 text-base text-white/65">
            Applications are open. New cohorts begin every three months.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-semibold text-white shadow-[0_18px_46px_rgba(201,29,103,0.38)] transition hover:brightness-105"
              style={{
                background: `linear-gradient(135deg, ${THEME.pink}, ${accent(0.78)})`,
              }}
            >
              Apply for this Program{" "}
              <ArrowRight className="h-5 w-5" {...iconProps} />
            </button>
          </div>
        </div>
      </section>

      {/* ── Apply modal ───────────────────────────────────────────── */}
      {applyOpen && (
        <ApplyFlowModal
          open={applyOpen}
          program={applyProgram}
          hidePreferredCategory
          hideSelectedProgram={false}
          onClose={() => setApplyOpen(false)}
        />
      )}
    </div>
  );
}
