import React, { useEffect, useMemo, useRef, useState } from "react";
import { useCurrency } from "../context/CurrencyContext";
import { COUNTRY_NAMES, COUNTRY_BY_NAME } from "../data/countries";
import PhoneDialInput from "./ui/PhoneDialInput";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FileCheck2,
  Flame,
  Globe2,
  GraduationCap,
  LineChart,
  MapPin,
  Shield,
  Lock,
  Sparkles,
  Star,
  Target,
  Zap,
  Laptop,
  PenTool,
  Megaphone,
  Handshake,
  ListChecks,
  Rocket,
  Wallet,
  Boxes,
  HeartPulse,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApi } from "../hooks/useApi";
import {
  getPrograms,
  getProgramCategories,
  getCmsPage,
  validateReferralCode,
  createCheckout,
} from "../api/services";
/* eslint-disable react-refresh/only-export-components, react-hooks/set-state-in-effect */

void motion;

export const THEME = {
  deep: "#0B1220",
  slate: "#1E2A3A",
  sand: "#E9E7DF",
  accent: "#22D3EE",
  accent2: "#A78BFA",
  accent3: "#34D399",
  accent4: "#F59E0B",
  pink: "#C91D67",
  star: "#F5D66B",
};

export const DARK_SECTION_BG =
  "linear-gradient(90deg, #050B1F 0%, #071A3E 100%)";
export const ACCENT_RGB = "201,29,103";
export const accent = (a) => `rgba(${ACCENT_RGB}, ${a})`;

const IMAGES = {
  heroMain:
    "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=80",
  germany: "/munich-08.webp",
};

export const CATEGORY_PRICES = {
  eng: 1400,
  business: 1200,
  health: 1300,
};

// Accent colors and icons for API-fetched programs (cycled by index within category)
const ACCENT_CYCLE = [
  THEME.accent,
  THEME.accent3,
  THEME.accent4,
  THEME.accent2,
];
const ICON_CYCLE = [
  Zap,
  LineChart,
  Boxes,
  Shield,
  Laptop,
  Globe2,
  Flame,
  Rocket,
  Compass,
  Target,
  Wallet,
  Megaphone,
  Handshake,
  ListChecks,
  PenTool,
  Briefcase,
  HeartPulse,
];
const COVER_FALLBACK =
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=60";

// Slug → CATEGORY_PRICES key mapping for API categories
const SLUG_PRICE_KEY = {
  "engineering-technology": "eng",
  "business-finance-consulting": "business",
  "digital-health-emerging-fields": "health",
};

// Country names derived from shared data (see src/data/countries.js)
const WORLD_COUNTRIES = COUNTRY_NAMES;

export const FALLBACK_CATEGORIES = [
  {
    key: "eng",
    label: "Engineering & Technology",
    kicker: "Production-grade technical execution with verified outputs",
    programs: [
      {
        name: "Software Engineering (Frontend / Backend / Full Stack)",
        description:
          "Build production-ready systems with APIs, databases, cloud deployment, and code review workflows.",
        level: "Advanced",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Industry Mentor Rating",
        rating: 4.9,
        includes: [
          "Real Client Project",
          "Portfolio Deployment",
          "Expert Evaluation",
        ],
        deliverable: "Live product build with documented engineering review",
        careers: [
          "Frontend Engineer",
          "Backend Engineer",
          "Full Stack Developer",
        ],
        icon: Zap,
        accent: THEME.accent,
        cover:
          "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Cloud & DevOps Engineering",
        description:
          "Design cloud infrastructure, CI/CD pipelines, containerized deployments, and monitoring systems.",
        level: "Advanced",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Industry Mentor Rating",
        rating: 4.8,
        includes: ["Deployed Cloud System", "DevOps Workflow Portfolio"],
        deliverable: "Operational cloud environment with CI/CD workflow",
        careers: [
          "Cloud Engineer",
          "DevOps Engineer",
          "Site Reliability Engineer",
        ],
        icon: LineChart,
        accent: THEME.accent3,
        cover:
          "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Digital Twin Engineering",
        description:
          "Build simulation-driven systems with IoT integration, predictive analysis, and optimization loops.",
        level: "Advanced",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Industry Mentor Rating",
        rating: 4.9,
        includes: [
          "Functional Digital Twin Prototype",
          "Executive Demo Presentation",
        ],
        deliverable: "Digital twin prototype connected to real system signals",
        careers: [
          "Digital Twin Engineer",
          "IoT Solutions Engineer",
          "Simulation Analyst",
        ],
        icon: Boxes,
        accent: THEME.accent4,
        cover:
          "https://images.unsplash.com/photo-1518773553398-650c184e0bb3?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Cybersecurity",
        description:
          "Apply vulnerability assessment, secure auth layers, encryption patterns, and baseline penetration workflows.",
        level: "Advanced",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Industry Mentor Rating",
        rating: 4.9,
        includes: ["Security Audit", "Hardened System Framework"],
        deliverable:
          "Security assessment report and hardened architecture baseline",
        careers: [
          "Cybersecurity Analyst",
          "Security Engineer",
          "SOC Associate",
        ],
        icon: Shield,
        accent: THEME.accent2,
        cover:
          "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Mobile App Development",
        description:
          "Develop and deploy cross-platform applications with API integration and performance optimization.",
        level: "Advanced",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Mentor Rating",
        rating: 4.8,
        includes: ["Functional Mobile Application", "Deployment Demo"],
        deliverable: "Production-ready mobile app with deployment pipeline",
        careers: ["Mobile Developer", "React Native Developer", "App Engineer"],
        icon: Laptop,
        accent: THEME.accent3,
        cover:
          "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Web Development Internship",
        description:
          "Ship responsive web experiences with backend integration, CMS workflows, and SEO fundamentals.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Professional Rating",
        rating: 4.7,
        includes: ["Live Website", "CMS Deployment"],
        deliverable: "Live website with cross-device validation and CMS setup",
        careers: ["Web Developer", "Frontend Developer", "CMS Specialist"],
        icon: Globe2,
        accent: THEME.accent,
        cover:
          "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "AI & Machine Learning Internship",
        description:
          "Train and deploy ML models, optimize inference performance, and ship applied AI solutions.",
        level: "Advanced",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "AI Expert Rating",
        rating: 4.9,
        includes: ["AI-Powered Application", "Model Performance Report"],
        deliverable: "AI-powered application with model performance report",
        careers: ["AI Engineer", "ML Engineer", "Data Scientist"],
        icon: Flame,
        accent: THEME.accent2,
        cover:
          "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Game Development Internship",
        description:
          "Create gameplay systems, tune physics and performance, and prototype interactive game experiences.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Industry Rating",
        rating: 4.7,
        includes: ["Playable Demo", "Game Prototype"],
        deliverable: "Playable game prototype with optimized mechanics",
        careers: [
          "Game Developer",
          "Gameplay Programmer",
          "Technical Designer",
        ],
        icon: Rocket,
        accent: THEME.accent4,
        cover:
          "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1400&q=60",
      },
    ],
  },
  {
    key: "business",
    label: "Business, Finance & Consulting",
    kicker: "Commercial problem solving with measurable strategic outcomes",
    programs: [
      {
        name: "Data Analysis & Business Intelligence",
        description:
          "Transform raw data into SQL models, executive dashboards, and predictive business insights.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Mentor Evaluation Score",
        rating: 4.9,
        includes: ["Interactive Dashboard", "Insight Report"],
        deliverable: "Decision-ready BI dashboard with insight narrative",
        careers: ["Data Analyst", "BI Analyst", "Reporting Specialist"],
        icon: LineChart,
        accent: THEME.accent,
        cover:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Digital Transformation",
        description:
          "Audit workflows, map efficiency gaps, and build practical transformation roadmaps for teams.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Mentor Evaluation Score",
        rating: 4.8,
        includes: ["Transformation Roadmap", "Executive Presentation"],
        deliverable:
          "Transformation plan with measurable implementation phases",
        careers: [
          "Transformation Analyst",
          "Business Operations Analyst",
          "Digital Strategy Associate",
        ],
        icon: Compass,
        accent: THEME.accent3,
        cover:
          "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Business Consulting",
        description:
          "Work on market analysis, growth strategy, customer segmentation, and executive recommendations.",
        level: "Advanced",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Consulting Rating",
        rating: 4.8,
        includes: ["Consulting Report", "Executive Presentation"],
        deliverable: "Client-ready growth strategy and executive presentation",
        careers: [
          "Business Analyst",
          "Consulting Associate",
          "Strategy Analyst",
        ],
        icon: Target,
        accent: THEME.accent4,
        cover:
          "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Finance & Financial Modeling",
        description:
          "Build forecasting models, budgeting scenarios, and investment analysis frameworks for decision making.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Financial Expert Rating",
        rating: 4.8,
        includes: ["Financial Model", "Analytical Report"],
        deliverable: "Comprehensive financial model with analytical report",
        careers: ["Financial Analyst", "FP&A Associate", "Investment Analyst"],
        icon: Wallet,
        accent: THEME.accent2,
        cover:
          "https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Digital Marketing",
        description:
          "Execute data-driven campaigns with A/B testing, funnel optimization, and conversion analytics.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Mentor Rating",
        rating: 4.8,
        includes: ["Performance Campaign Report"],
        deliverable:
          "Campaign optimization plan with measurable conversion outcomes",
        careers: [
          "Growth Analyst",
          "Marketing Associate",
          "Performance Specialist",
        ],
        icon: Megaphone,
        accent: THEME.accent3,
        cover:
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Business Development",
        description:
          "Map partnerships, model revenue opportunities, and define strategic market expansion plans.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Industry Rating",
        rating: 4.8,
        includes: ["Expansion Strategy Report"],
        deliverable: "Structured expansion model with partnership strategy",
        careers: [
          "Business Development Associate",
          "Partnership Analyst",
          "Growth Executive",
        ],
        icon: Handshake,
        accent: THEME.accent4,
        cover:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Supply Chain Management Internship",
        description:
          "Improve forecasting, inventory strategy, and bottleneck handling with operational analytics.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Industry Rating",
        rating: 4.7,
        includes: ["Operational Efficiency Report"],
        deliverable:
          "Supply chain optimization report with implementation priorities",
        careers: [
          "Supply Chain Analyst",
          "Operations Analyst",
          "Logistics Associate",
        ],
        icon: Boxes,
        accent: THEME.accent2,
        cover:
          "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Entrepreneurship & Startup Building",
        description:
          "Validate startup ideas, build MVP strategy, and structure investor-ready growth narratives.",
        level: "Advanced",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Innovation Mentor Rating",
        rating: 4.9,
        includes: ["Startup Prototype", "Investor Pitch Deck"],
        deliverable:
          "Startup concept package with MVP and investor pitch assets",
        careers: ["Founder Associate", "Venture Analyst", "Startup Operator"],
        icon: Rocket,
        accent: THEME.accent,
        cover:
          "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Project Management",
        description:
          "Plan milestones, manage risks, and execute stakeholder communication with delivery rigor.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Professional Rating",
        rating: 4.8,
        includes: ["Execution Plan", "Project Documentation"],
        deliverable: "Execution blueprint with documented governance model",
        careers: ["Project Coordinator", "PMO Analyst", "Project Manager"],
        icon: ListChecks,
        accent: THEME.accent3,
        cover:
          "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Sales & Marketing",
        description:
          "Design CRM-driven lead funnels, pitch structures, and repeatable revenue playbooks.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Industry Rating",
        rating: 4.7,
        includes: ["Sales Strategy Model"],
        deliverable: "Sales system model with lead-to-close framework",
        careers: [
          "Sales Analyst",
          "Revenue Associate",
          "Growth Operations Associate",
        ],
        icon: Briefcase,
        accent: THEME.accent4,
        cover:
          "https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Digital Economics",
        description:
          "Analyze digital ecosystems, platform economics, and market trends through structured research.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Research Rating",
        rating: 4.7,
        includes: ["Market Research Study"],
        deliverable:
          "Digital market study with forecast-backed recommendations",
        careers: [
          "Research Analyst",
          "Market Intelligence Analyst",
          "Economic Analyst",
        ],
        icon: Target,
        accent: THEME.accent2,
        cover:
          "https://images.unsplash.com/photo-1551135049-8a33b5883817?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "FinTech Engineering",
        description:
          "Combine financial logic with product architecture, dashboards, and risk simulation models.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Financial Tech Rating",
        rating: 4.8,
        includes: ["FinTech Prototype", "Financial Dashboard"],
        deliverable: "FinTech solution prototype with real metrics dashboard",
        careers: [
          "FinTech Analyst",
          "Financial Systems Associate",
          "Product Analyst",
        ],
        icon: Wallet,
        accent: THEME.accent,
        cover:
          "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "Content Writing Internship",
        description:
          "Produce SEO-optimized professional content using editorial workflows and conversion-focused messaging.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Editorial Rating",
        rating: 4.7,
        includes: ["Published Portfolio Collection"],
        deliverable:
          "Curated writing portfolio with search-ready content assets",
        careers: [
          "Content Writer",
          "SEO Content Specialist",
          "Editorial Associate",
        ],
        icon: PenTool,
        accent: THEME.accent3,
        cover:
          "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=60",
      },
    ],
  },
  {
    key: "health",
    label: "Digital Health & Emerging Fields",
    kicker: "Interdisciplinary internships for future-facing sectors",
    programs: [
      {
        name: "Digital Health Management Internship",
        description:
          "Improve workflows, metrics, and service quality in data-driven healthcare operations.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Expert Rating",
        rating: 4.8,
        includes: ["Health Management Dashboard"],
        deliverable:
          "Healthcare KPI dashboard with process optimization roadmap",
        careers: [
          "Health Operations Analyst",
          "Digital Health Associate",
          "Program Coordinator",
        ],
        icon: HeartPulse,
        accent: THEME.accent3,
        cover:
          "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1400&q=60",
      },
      {
        name: "UI/UX Product Design",
        description:
          "Turn research into wireframes, interactive prototypes, and validated interface systems.",
        level: "Professional",
        duration: "3-4 Months",
        intakes: "4 Intakes / Year",
        ratingLabel: "Expert Rating",
        rating: 4.8,
        includes: ["High-Fidelity Prototype", "Design Case Study"],
        deliverable: "Validated UI/UX case study with high-fidelity prototype",
        careers: [
          "UI/UX Designer",
          "Product Designer",
          "UX Research Associate",
        ],
        icon: PenTool,
        accent: THEME.accent,
        cover:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=60",
      },
    ],
  },
];

const iconStrongProps = { strokeWidth: 2.4 };

function slugify(text = "") {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Keep backwards-compatible export
export const categories = FALLBACK_CATEGORIES;

export function buildProgramSlug(categoryKey, programName) {
  return `${categoryKey}-${slugify(programName)}`;
}

// Maps known program slug keywords to the specific-page route identifier
function _specificPageId(program) {
  const s = (program?.slug || program?.name || "").toLowerCase().replace(/_/g, "-");
  if (s.includes("software") || s.includes("frontend") || s.includes("backend")) return "software-engineering";
  if (s.includes("cloud") || s.includes("devops")) return "cloud-devops";
  if (s.includes("digital-twin") || s.includes("twin")) return "digital-twin";
  if (s.includes("cyber")) return "cybersecurity";
  if (s.includes("mobile")) return "mobile-app";
  if (s.includes("web")) return "web-dev";
  if (s.includes("game")) return "game-dev";
  if (s.includes("machine-learning") || (s.includes("ai") && s.includes("learning"))) return "ai-ml";
  return null;
}

export function getProgramDetailsPath(program) {
  // API program with ID → use numeric ID route (no slugs)
  if (program?.id) {
    const pageId = _specificPageId(program);
    if (pageId) return `/students-graduates/program/${program.id}/${pageId}`;
    return `/students-graduates/program/${program.id}`;
  }
  // FALLBACK programs (no API id) → keep slug-based route as last resort
  const categoryKey = program?.categoryKey || "eng";
  return `/students-graduates/program/${buildProgramSlug(categoryKey, program?.name || "")}`;
}

export function getAllProgramsWithMeta() {
  return FALLBACK_CATEGORIES.flatMap((cat) =>
    cat.programs.map((program) => ({
      ...program,
      categoryKey: cat.key,
      categoryLabel: cat.label,
      price: CATEGORY_PRICES[cat.key],
      slug: buildProgramSlug(cat.key, program.name),
    })),
  );
}

export function getProgramBySlug(programSlug) {
  return (
    getAllProgramsWithMeta().find((program) => program.slug === programSlug) ||
    null
  );
}

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function clampStyle(lines) {
  return {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: lines,
    overflow: "hidden",
  };
}

function useInViewOnce(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setInView(true);
            obs.disconnect();
            break;
          }
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, inView };
}

function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}

function AnimatedNumber({ value, suffix, durationMs = 900 }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const start = performance.now();
    const from = 0;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(from + (value - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, durationMs, reduce]);

  return (
    <span>
      {(reduce ? value : n).toLocaleString()}
      {suffix}
    </span>
  );
}

/* -------------------- Motion System -------------------- */
const EASE = [0.16, 1, 0.3, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 16, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const POWER_ICON_SHELL = {
  background:
    "linear-gradient(145deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.07) 100%)",
  border: "1px solid rgba(255,255,255,0.22)",
  boxShadow:
    "0 10px 24px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.20)",
};

function IconBadge({ color, children }) {
  return (
    <span
      className="inline-flex h-10 w-10 items-center justify-center rounded-2xl ring-1"
      style={POWER_ICON_SHELL}
    >
      <span style={{ color }}>{children}</span>
    </span>
  );
}

function Pill({ label }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
      style={{
        background: "rgba(255,255,255,0.08)",
        color: "rgba(255,255,255,0.84)",
        border: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      {label}
    </span>
  );
}

function scrollToSection(hash) {
  const id = hash.replace("#", "");
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    // Replace state instead of push so back button skips the hash entry
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
  }
}

function GradientButton({ children, onClick, href, variant = "primary" }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const primary =
    "text-white shadow-[0_12px_30px_rgba(34,211,238,0.18)] hover:translate-y-[-1px] active:translate-y-[0px]";
  const secondary =
    "bg-transparent text-white ring-1 ring-white/20 hover:bg-white/5";
  const stylePrimary = {
    background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.82)} 55%, ${accent(0.6)} 120%)`,
  };
  const isHash = href && href.startsWith("#");
  const Comp = isHash ? "button" : href ? "a" : "button";
  const props = !isHash && href ? { href } : { type: "button" };
  return (
    <Comp
      {...props}
      onClick={
        isHash
          ? (e) => {
              e.preventDefault();
              scrollToSection(href);
              onClick?.();
            }
          : onClick
      }
      className={cx(base, variant === "primary" ? primary : secondary)}
      style={variant === "primary" ? stylePrimary : undefined}
    >
      {children}
      <ArrowRight className="h-4 w-4" {...iconStrongProps} />
    </Comp>
  );
}

function SectionHeader({ eyebrow, title, accentText, subtitle, dark }) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.35 }}
      className={cx(
        "mx-auto max-w-5xl",
        dark ? "text-white" : "text-[#0B1220]",
      )}
    >
      {eyebrow ? (
        <motion.div
          variants={fadeUp}
          className={cx(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-widest",
            dark
              ? "bg-white/10 text-white/80 ring-1 ring-white/10"
              : "bg-[#0B1220]/5 text-[#0B1220]/70 ring-1 ring-[#0B1220]/10",
          )}
        >
          <Sparkles
            className="h-4 w-4"
            style={{ color: THEME.accent }}
            {...iconStrongProps}
          />
          <span>{eyebrow}</span>
        </motion.div>
      ) : null}

      <motion.h2
        variants={fadeUp}
        className={cx(
          eyebrow
            ? "mt-5 text-balance text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl"
            : "mt-0 text-balance text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl",
          dark ? "text-white" : "text-[#0B1220]",
        )}
      >
        {title}{" "}
        {accentText ? (
          <span style={{ color: THEME.pink }}>{accentText}</span>
        ) : null}
      </motion.h2>

      {subtitle ? (
        <motion.p
          variants={fadeUp}
          className={cx(
            "mt-3 max-w-4xl text-balance text-base sm:text-lg",
            dark ? "text-white/70" : "text-[#0B1220]/70",
          )}
        >
          {subtitle}
        </motion.p>
      ) : null}
    </motion.div>
  );
}

/* -------------------- Background FX -------------------- */
function BackgroundFX() {
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      {/* Mesh */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          background:
            "radial-gradient(1200px circle at 12% 12%, rgba(255,255,255,0.09), transparent 55%), radial-gradient(1000px circle at 85% 20%, rgba(233,231,223,0.06), transparent 58%), radial-gradient(900px circle at 60% 88%, rgba(255,255,255,0.06), transparent 60%)",
        }}
      />
      {/* Grid */}
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(233,231,223,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(233,231,223,0.12) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage:
            "radial-gradient(900px circle at 30% 20%, rgba(0,0,0,1), transparent 70%)",
        }}
      />
      {/* Aurora streak */}
      <div className="absolute inset-0 opacity-55">
        <div className="aurora-streak" />
      </div>

      {/* Blobs */}
      <motion.div
        className="absolute -left-28 top-24 h-96 w-96 rounded-full blur-3xl"
        animate={reduce ? {} : { y: [0, 22, 0], x: [0, 12, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        style={{ background: "rgba(34,211,238,0.10)" }}
      />
      <motion.div
        className="absolute -right-28 bottom-10 h-96 w-96 rounded-full blur-3xl"
        animate={reduce ? {} : { y: [0, -20, 0], x: [0, -14, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        style={{ background: "rgba(167,139,250,0.10)" }}
      />
      <motion.div
        className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        animate={
          reduce ? {} : { scale: [1, 1.08, 1], opacity: [0.22, 0.35, 0.22] }
        }
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background: `radial-gradient(circle, ${accent(0.18)} 0%, transparent 60%)`,
        }}
      />
    </div>
  );
}

/* -------------------- Hero -------------------- */
function HeroVisual() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-full max-w-[600px] min-h-[300px] overflow-hidden sm:min-h-[380px]">
      <div
        className="absolute inset-0 rounded-[48px] ring-1 ring-white/10"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 100%)",
        }}
      />

      {/* Orbit system */}
      <div className="absolute left-1/2 top-5 grid -translate-x-1/2 place-items-center sm:left-auto sm:right-10 sm:top-10 sm:translate-x-0">
        <motion.div
          className="relative grid h-[210px] w-[210px] place-items-center rounded-full sm:h-[250px] sm:w-[250px]"
          animate={reduce ? {} : undefined}
          transition={reduce ? undefined : undefined}
          style={{
            background:
              "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.16), transparent 58%), radial-gradient(circle at 70% 70%, rgba(233,231,223,0.10), transparent 55%), rgba(255,255,255,0.06)",
            boxShadow: "0 30px 80px rgba(0,0,0,0.38)",
          }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              border: "8px solid rgba(233,231,223,0.75)",
              opacity: 0.9,
              transform: "scale(0.92)",
            }}
          />
          <div
            className="absolute inset-0 rounded-full"
            style={{
              border: `6px solid ${accent(0.55)}`,
              opacity: 0.9,
              transform: "scale(1.02)",
            }}
          />

          {/* Orbiting dots */}
          <motion.div
            className="absolute inset-0"
            animate={reduce ? {} : { rotate: -360 }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background: i % 2 === 0 ? THEME.accent : THEME.accent2,
                  opacity: 0.55,
                  transform: `rotate(${i * 60}deg) translateX(98px)`,
                  boxShadow: "0 0 0 8px rgba(255,255,255,0.04)",
                }}
              />
            ))}
          </motion.div>

          <div
            className="relative h-[154px] w-[154px] overflow-hidden rounded-full ring-1 ring-white/15 sm:h-[185px] sm:w-[185px]"
            style={{
              background:
                "radial-gradient(circle at 30% 30%, rgba(233,231,223,0.22), rgba(11,18,32,0.82))",
            }}
          >
            <img
              src={IMAGES.heroMain}
              alt="Hero visual"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
          </div>
        </motion.div>
      </div>

      {/* Floating chips */}
      <div className="absolute left-6 top-10 hidden space-y-3 sm:left-10 sm:top-12 sm:block">
        <FloatingChip
          icon={Zap}
          title="Real client brief"
          desc="Industry project scope"
          color={THEME.accent}
        />
        <FloatingChip
          icon={ClipboardCheck}
          title="Weekly reviews"
          desc="Mentor feedback loop"
          color={THEME.accent3}
        />
        <FloatingChip
          icon={FileCheck2}
          title="Portfolio output"
          desc="Deliverable-ready"
          color={THEME.accent4}
        />
      </div>

      {/* Bottom glow */}
      <div
        className="pointer-events-none absolute -bottom-16 left-1/2 h-40 w-[520px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background: `radial-gradient(circle, ${accent(0.18)} 0%, transparent 70%)`,
        }}
      />
    </div>
  );
}

function FloatingChip({ icon, title, desc, color }) {
  const Icon = icon;
  return (
    <motion.div
      initial={{ opacity: 0, x: -14, y: 6, filter: "blur(6px)" }}
      animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.75, ease: EASE }}
      whileHover={{ y: -3, scale: 1.02 }}
      className="w-[250px] rounded-[28px] bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur"
      style={{ boxShadow: "0 18px 70px rgba(0,0,0,0.30)" }}
    >
      <div className="flex items-start gap-3">
        <IconBadge color={color}>
          <Icon className="h-4 w-4" {...iconStrongProps} />
        </IconBadge>
        <div>
          <div className="text-sm font-semibold text-white">{title}</div>
          <div className="mt-1 text-xs text-white/65">{desc}</div>
        </div>
      </div>
    </motion.div>
  );
}

/* -------------------- Cards / UI -------------------- */
function StarRow({ rating }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const stars = Array.from({ length: 5 }).map((_, i) => {
    const filled = i < full;
    const isHalf = i === full && half;
    return (
      <span
        key={i}
        className={cx(
          "inline-flex",
          filled || isHalf ? "opacity-100" : "opacity-25",
        )}
      >
        <Star
          className="h-4 w-4"
          style={{
            color: THEME.star,
            fill: filled ? THEME.star : "transparent",
          }}
          strokeWidth={2.2}
        />
      </span>
    );
  });
  return <div className="flex items-center gap-1">{stars}</div>;
}

function LevelPill({ level, color }) {
  return (
    <div
      className="inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold ring-1"
      style={{
        background: "rgba(255,255,255,0.08)",
        borderColor: "rgba(255,255,255,0.12)",
      }}
    >
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ background: color }}
      />
      <span className="text-white/85">{level}</span>
    </div>
  );
}

function SoftGlass({ children, className, style }) {
  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-[40px] ring-1 ring-white/10",
        className,
      )}
      style={{
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)",
        boxShadow: "0 28px 110px rgba(0,0,0,0.38)",
        ...style,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.18), transparent 55%)",
        }}
      />
      {children}
    </div>
  );
}

/* -------------------- Program Modal -------------------- */
function ProgramModal({ open, program, onClose, onApply }) {
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && program ? (
        <motion.div
          className="fixed inset-0 z-[80] overflow-y-auto px-3 py-3 sm:grid sm:place-items-center sm:px-4 sm:py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          aria-modal="true"
          role="dialog"
        >
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ background: "rgba(0,0,0,0.62)" }}
            onClick={onClose}
          />

          <motion.div
            className="relative w-full max-w-3xl overflow-hidden rounded-[32px] ring-1 ring-white/10 sm:rounded-[44px]"
            initial={{ y: 18, opacity: 0, scale: 0.985 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.45, ease: EASE }}
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.05) 100%)",
              boxShadow: "0 40px 140px rgba(0,0,0,0.55)",
              backdropFilter: "blur(14px)",
              maxHeight: "calc(100dvh - 24px)",
            }}
          >
            {/* Cover */}
            <div className="relative h-[220px]">
              <img
                src={program.cover}
                alt={`${program.name} cover`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute left-5 top-5 flex items-center gap-3">
                <IconBadge color={program.accent}>
                  <program.icon className="h-4.5 w-4.5" {...iconStrongProps} />
                </IconBadge>
                <LevelPill level={program.level} color={program.accent} />
              </div>

              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-white/15 text-white/85 hover:bg-white/10"
                aria-label="Close"
              >
                <X className="h-5 w-5" {...iconStrongProps} />
              </button>

              <div className="absolute bottom-5 left-5 right-5">
                <div className="text-xl font-semibold text-white">
                  {program.name}
                </div>
                <div className="mt-2 text-sm text-white/70">
                  {program.description}
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="max-h-[calc(100dvh-308px)] overflow-y-auto p-4 pb-6 sm:max-h-[calc(92vh-292px)] sm:p-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-3xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white/65">
                    <Calendar
                      className="h-4 w-4"
                      style={{ color: program.accent }}
                      {...iconStrongProps}
                    />
                    <span>Duration</span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-white">
                    {program.duration}
                  </div>
                </div>
                <div className="rounded-3xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white/65">
                    <GraduationCap
                      className="h-4 w-4"
                      style={{ color: program.accent }}
                      {...iconStrongProps}
                    />
                    <span>Intakes</span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-white">
                    {program.intakes}
                  </div>
                </div>
                <div className="rounded-3xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="text-xs font-semibold text-white/65">
                    {program.ratingLabel}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <StarRow rating={program.rating} />
                    <span className="text-sm font-semibold text-white">
                      {program.rating.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
                <div className="text-xs font-semibold tracking-widest text-white/55">
                  DELIVERABLE
                </div>
                <div className="mt-2 text-sm font-semibold text-white">
                  {program.deliverable}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
                  <div className="text-xs font-semibold tracking-widest text-white/55">
                    INCLUDES
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {program.includes.map((i, idx) => (
                      <span
                        key={i}
                        className="rounded-full px-3 py-1 text-xs font-semibold ring-1"
                        style={{
                          ...(idx % 2 === 0
                            ? {
                                background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.74)} 100%)`,
                                color: "rgba(255,255,255,0.96)",
                                borderColor: "rgba(255,255,255,0.14)",
                              }
                            : {
                                background:
                                  "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.07) 100%)",
                                color: "rgba(255,255,255,0.85)",
                                borderColor: "rgba(255,255,255,0.16)",
                              }),
                        }}
                      >
                        {i}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
                  <div className="text-xs font-semibold tracking-widest text-white/55">
                    CAREER PATHS
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {program.careers.map((c) => (
                      <span
                        key={c}
                        className="rounded-full px-3 py-1 text-xs font-semibold ring-1"
                        style={{
                          background: "rgba(255,255,255,0.04)",
                          color: "rgba(255,255,255,0.82)",
                          borderColor: "rgba(255,255,255,0.10)",
                        }}
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 bg-[#0B1220]/88 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur sm:bg-transparent sm:px-7 sm:py-5 sm:pb-5">
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white/85 ring-1 ring-white/15 transition hover:bg-white/5"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => onApply?.(program)}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition hover:brightness-105"
                  style={{
                    background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.74)} 100%)`,
                  }}
                >
                  Apply for this program{" "}
                  <ArrowRight className="h-4 w-4" {...iconStrongProps} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* -------------------- Program Card (New) -------------------- */
function ProgramCard({ program, index = 0, onOpen }) {
  const Icon = program.icon;
  const displayPrice = Number(program.price || 0);
  const { format: formatPrice, currency } = useCurrency();
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.65,
        ease: EASE,
        delay: Math.min(index * 0.03, 0.18),
      }}
      whileHover={{ y: -8, scale: 1.015 }}
      className="group relative w-[min(360px,calc(100vw-3rem))] md:w-[420px] shrink-0 overflow-hidden rounded-[34px] ring-1"
      style={{
        borderColor: "rgba(255,255,255,0.10)",
        background: "rgba(255,255,255,0.04)",
        boxShadow: "0 22px 90px rgba(0,0,0,0.40)",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Gradient top rail */}
      <div
        className="absolute inset-x-0 top-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, ${program.accent} 0%, rgba(255,255,255,0.0) 80%)`,
          opacity: 0.95,
        }}
      />

      {/* Cover as stage */}
      <div className="relative h-[290px] overflow-hidden">
        <img
          src={program.cover}
          alt={`${program.name} cover`}
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
          style={{ objectPosition: program.coverPosition || "center" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

        {/* Header badges */}
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <IconBadge color={program.accent}>
            <Icon className="h-4.5 w-4.5" {...iconStrongProps} />
          </IconBadge>
          <LevelPill level={program.level} color={program.accent} />
        </div>

        {/* Rating */}
        <div className="absolute right-4 top-4 rounded-2xl bg-black/25 px-3 py-2 ring-1 ring-white/10 backdrop-blur">
          <div className="text-[11px] font-semibold text-white/65">
            {program.ratingLabel}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <StarRow rating={program.rating} />
            <span className="text-sm font-semibold text-white">
              {program.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Title overlay */}
        <div className="absolute bottom-4 left-4 right-4">
          <div
            className="text-lg font-semibold text-white"
            style={clampStyle(2)}
          >
            {program.name}
          </div>
          <div className="mt-2 text-sm text-white/70" style={clampStyle(2)}>
            {program.description}
          </div>
        </div>

        {/* Shine */}
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="card-shine" />
        </div>
      </div>

      {/* Body */}
      <div className="relative p-5">
        <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <div className="text-xs font-semibold tracking-widest text-white/55">
            PROGRAM FEE
          </div>
          <div className="mt-1 text-base font-semibold text-white">
            {formatPrice(displayPrice) || `EUR ${displayPrice.toFixed(2)}`}
            {currency.code !== "EUR" && (
              <span className="ml-1 text-xs text-white/40">
                ≈ EUR {displayPrice.toFixed(0)}
              </span>
            )}
          </div>
          <div className="mt-1 text-xs text-white/65">
            Click learn more to view full program data.
          </div>
        </div>

        <button
          type="button"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white transition-all hover:brightness-105"
          style={{
            background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.74)} 100%)`,
          }}
          onClick={() => onOpen?.(program)}
        >
          Learn More
          <ChevronRight className="h-4 w-4" {...iconStrongProps} />
        </button>
      </div>
    </motion.div>
  );
}

function ApplyFlowModal({
  categories = FALLBACK_CATEGORIES,
  open,
  program,
  onClose,
  hidePreferredCategory = false,
  hideSelectedProgram = false,
}) {
  useLockBodyScroll(open);
  const selected = program || categories[0].programs[0];
  const inferredPreferredCategory =
    selected.categoryLabel ||
    categories.find((category) =>
      category.programs.some((item) => item.name === selected.name),
    )?.label ||
    "";
  const { format: formatMoney } = useCurrency();
  const [step, setStep] = useState(0);
  const [method, setMethod] = useState("");
  const [tuitionCode, setTuitionCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [validatingPromo, setValidatingPromo] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [referralData, setReferralData] = useState(null);
  const [paymentPlan, setPaymentPlan] = useState("full");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [payError, setPayError] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    country: "",
    dialCode: "",
    phone: "",
    persona: "",
    academicYear: "",
    specialization: "",
    preferredCategory: hidePreferredCategory ? inferredPreferredCategory : "",
    startTimeline: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setStep(0);
    setMethod("");
    setErrors({});
    setTuitionCode("");
    setPromoApplied(false);
    setValidatingPromo(false);
    setPromoError("");
    setReferralData(null);
    setPaymentPlan("full");
    setPaymentSuccess(false);
    setPaySubmitting(false);
    setPayError("");
    setForm({
      fullName: "",
      email: "",
      country: "",
      persona: "",
      academicYear: "",
      specialization: "",
      preferredCategory: hidePreferredCategory ? inferredPreferredCategory : "",
      startTimeline: "",
    });
  }, [hidePreferredCategory, inferredPreferredCategory, open, selected?.name]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!paymentSuccess) return;
    const timer = setTimeout(() => {
      window.location.href = "/";
    }, 3000);
    return () => clearTimeout(timer);
  }, [paymentSuccess]);

  if (!open || !selected) return null;

  const price = Number(selected.price || CATEGORY_PRICES.eng);
  const vat = Number((price * 0.19).toFixed(2));
  const total = Number((price + vat).toFixed(2));

  const baseDiscount = promoApplied
    ? Math.min(118, Number((total * 0.08).toFixed(2)))
    : 0;
  let referralDiscount = 0;
  if (referralData) {
    if (referralData.type === "percentage") {
      referralDiscount = Number(
        (total * (referralData.discount_percentage / 100)).toFixed(2),
      );
    } else {
      referralDiscount = Number(referralData.discount_amount);
    }
  }

  const earlyBenefit =
    promoApplied && referralData
      ? referralDiscount
      : promoApplied
        ? baseDiscount
        : 0;
  const discountedTotal = Number(Math.max(0, total - earlyBenefit).toFixed(2));
  const paymentPlans = [
    {
      id: "full",
      label: "Full Amount",
      amount: discountedTotal,
      oldAmount: total,
      accent: true,
    },
    {
      id: "two",
      label: "2 Installments",
      amount: Number((discountedTotal * 1.02).toFixed(2)),
      oldAmount: Number((total * 1.06).toFixed(2)),
    },
    {
      id: "three",
      label: "3 Installments",
      amount: Number((discountedTotal * 1.05).toFixed(2)),
      oldAmount: Number((total * 1.09).toFixed(2)),
    },
  ];
  const selectedPlan =
    paymentPlans.find((p) => p.id === paymentPlan) || paymentPlans[0];
  const installmentPlanFee = Number(
    Math.max(0, selectedPlan.amount - discountedTotal).toFixed(2),
  );
  const twoFirstPayment = Number((paymentPlans[1].amount * 0.55).toFixed(2));
  const twoSecondPayment = Number(
    (paymentPlans[1].amount - twoFirstPayment).toFixed(2),
  );
  const threeFirstPayment = Number((paymentPlans[2].amount * 0.36).toFixed(2));
  const threeRemaining = Number(
    (paymentPlans[2].amount - threeFirstPayment).toFixed(2),
  );
  const threeSecondPayment = Number((threeRemaining / 2).toFixed(2));
  const threeThirdPayment = Number(
    (paymentPlans[2].amount - threeFirstPayment - threeSecondPayment).toFixed(
      2,
    ),
  );
  const payToday =
    paymentPlan === "full"
      ? selectedPlan.amount
      : paymentPlan === "two"
        ? twoFirstPayment
        : threeFirstPayment;
  const validateForm = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required.";
    if (!form.email.trim()) e.email = "Email is required.";
    if (!form.persona) e.persona = "Please select an option.";
    if (form.persona !== "Graduate" && !form.academicYear)
      e.academicYear = "Please select an option.";
    if (!hidePreferredCategory && !form.preferredCategory)
      e.preferredCategory = "Please select an option.";
    if (!form.startTimeline) e.startTimeline = "Please select an option.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (step === 0 && !validateForm()) return;
    setStep((p) => Math.min(p + 1, 2));
  };

  const back = () => setStep((p) => Math.max(p - 1, 0));
  const paymentMethodValid = !!method;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[90] overflow-y-auto bg-[#0B1220]/70 p-0 backdrop-blur-sm sm:p-6"
      >
        <div className="mx-auto h-[100dvh] w-full max-w-3xl overflow-hidden rounded-none bg-[#F3F4F6] ring-1 ring-[#0B1220]/10 sm:mt-0 sm:h-auto sm:max-h-[95vh] sm:rounded-[28px]">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#0B1220]/10 bg-[#F3F4F6] px-4 py-4 sm:px-6 sm:py-5">
            <div>
              <div className="text-xs font-semibold tracking-widest text-[#0B1220]/55">
                APPLICATION FLOW
              </div>
              <div className="mt-1 text-base font-semibold text-[#0B1220] sm:text-xl">
                Apply for {selected.name}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-[#0B1220]/10 transition hover:bg-[#E5E7EB]"
            >
              <X className="h-5 w-5 text-[#0B1220]" {...iconStrongProps} />
            </button>
          </div>

          <div className="max-h-[calc(100dvh-84px)] overflow-y-auto px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:max-h-[calc(95vh-84px)] sm:px-6 sm:py-6">
            <div className="mb-6 grid grid-cols-3 gap-2">
              {["Form", "Review", "Payment"].map((label, idx) => {
                const active = idx === step;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => (idx <= step ? setStep(idx) : null)}
                    className={cx(
                      "rounded-full px-3 py-2 text-xs font-semibold ring-1 transition",
                      active
                        ? "text-white ring-transparent"
                        : "text-[#0B1220]/70 ring-[#0B1220]/10",
                    )}
                    style={
                      active
                        ? {
                            background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.72)} 100%)`,
                          }
                        : { background: "white" }
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {step === 0 ? (
              <div className="space-y-4">
                <div>
                  <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                    Full Name <span style={{ color: THEME.pink }}>*</span>
                  </div>
                  <Input
                    icon={BadgeCheck}
                    iconColor={THEME.accent2}
                    placeholder="Your full name"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, fullName: e.target.value }))
                    }
                  />
                  {errors.fullName ? (
                    <p className="mt-2 text-xs text-rose-600">
                      {errors.fullName}
                    </p>
                  ) : null}
                </div>
                <div>
                  <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                    Email <span style={{ color: THEME.pink }}>*</span>
                  </div>
                  <Input
                    icon={BadgeCheck}
                    iconColor={THEME.accent}
                    type="email"
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                  />
                  {errors.email ? (
                    <p className="mt-2 text-xs text-rose-600">{errors.email}</p>
                  ) : null}
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                      Country
                    </div>
                    <Select
                      icon={MapPin}
                      iconColor={THEME.accent4}
                      value={form.country}
                      onChange={(v) => {
                        const meta = COUNTRY_BY_NAME[v];
                        setForm((p) => ({
                          ...p,
                          country: v,
                          dialCode: meta?.dial ?? p.dialCode,
                        }));
                      }}
                      placeholder="Select country"
                      options={WORLD_COUNTRIES}
                    />
                    {errors.country ? (
                      <p className="mt-2 text-xs text-rose-600">
                        {errors.country}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                      Are You?
                    </div>
                    <Select
                      icon={GraduationCap}
                      iconColor={THEME.accent3}
                      value={form.persona}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          persona: v,
                          academicYear:
                            v === "Graduate" ? "Graduate" : p.academicYear,
                        }))
                      }
                      placeholder="Select"
                      options={["University Student", "Graduate"]}
                    />
                    {errors.persona ? (
                      <p className="mt-2 text-xs text-rose-600">
                        {errors.persona}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div>
                  <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                    Phone Number
                  </div>
                  <PhoneDialInput
                    dialCode={form.dialCode}
                    onDialChange={(dial) => setForm((p) => ({ ...p, dialCode: dial }))}
                    phoneNumber={form.phone}
                    onPhoneChange={(val) => setForm((p) => ({ ...p, phone: val }))}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                      Current Academic Year
                    </div>
                    <Select
                      icon={Calendar}
                      iconColor={THEME.accent}
                      value={form.academicYear}
                      onChange={(v) =>
                        setForm((p) => ({ ...p, academicYear: v }))
                      }
                      placeholder="Select"
                      options={["1st", "2nd", "3rd", "Final Year"]}
                      disabled={form.persona === "Graduate"}
                    />
                    {form.persona !== "Graduate" && errors.academicYear ? (
                      <p className="mt-2 text-xs text-rose-600">
                        {errors.academicYear}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                      Field of Study / Specialization
                    </div>
                    <Input
                      icon={Sparkles}
                      iconColor={THEME.accent2}
                      placeholder="e.g., Software Engineering"
                      value={form.specialization}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          specialization: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
                <div
                  className={cx(
                    "grid grid-cols-1 gap-4",
                    hidePreferredCategory ? "" : "sm:grid-cols-2",
                  )}
                >
                  {!hidePreferredCategory ? (
                    <div>
                      <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                        Preferred Internship Category
                      </div>
                      <Select
                        icon={Briefcase}
                        iconColor={THEME.accent4}
                        value={form.preferredCategory}
                        onChange={(v) =>
                          setForm((p) => ({ ...p, preferredCategory: v }))
                        }
                        placeholder="Select"
                        options={[
                          "Engineering & Technology",
                          "Business, Finance & Consulting",
                          "Digital Health & Emerging Fields",
                        ]}
                      />
                      {errors.preferredCategory ? (
                        <p className="mt-2 text-xs text-rose-600">
                          {errors.preferredCategory}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                  <div>
                    <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                      Preferred Start Timeline
                    </div>
                    <Select
                      icon={Calendar}
                      iconColor={THEME.accent}
                      value={form.startTimeline}
                      onChange={(v) =>
                        setForm((p) => ({ ...p, startTimeline: v }))
                      }
                      placeholder="Select"
                      options={["ASAP", "Within 1 Month", "Within 2-3 Months"]}
                    />
                    {errors.startTimeline ? (
                      <p className="mt-2 text-xs text-rose-600">
                        {errors.startTimeline}
                      </p>
                    ) : null}
                  </div>
                </div>
                {!hideSelectedProgram ? (
                  <div>
                    <div className="mb-2 text-sm font-semibold text-[#0B1220]">
                      Selected Program
                    </div>
                    <Input
                      icon={Sparkles}
                      iconColor={THEME.pink}
                      value={selected.name}
                      readOnly
                    />
                  </div>
                ) : null}
              </div>
            ) : null}

            {step === 1 ? (
              <div className="space-y-4">
                <div className="rounded-[22px] bg-white p-5 ring-1 ring-[#0B1220]/10">
                  <div className="text-lg font-semibold text-[#0B1220]">
                    Review Application
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-[#0B1220]/80">
                    <div>
                      <span className="font-semibold">Name:</span>{" "}
                      {form.fullName}
                    </div>
                    <div>
                      <span className="font-semibold">Country:</span>{" "}
                      {form.country}
                    </div>
                    <div>
                      <span className="font-semibold">Are You?:</span>{" "}
                      {form.persona}
                    </div>
                    <div>
                      <span className="font-semibold">Academic Year:</span>{" "}
                      {form.academicYear}
                    </div>
                    <div>
                      <span className="font-semibold">Specialization:</span>{" "}
                      {form.specialization || "-"}
                    </div>
                    <div>
                      <span className="font-semibold">Preferred Category:</span>{" "}
                      {form.preferredCategory}
                    </div>
                    <div>
                      <span className="font-semibold">Start Timeline:</span>{" "}
                      {form.startTimeline}
                    </div>
                    <div>
                      <span className="font-semibold">Program:</span>{" "}
                      {selected.name}
                    </div>
                  </div>
                </div>
                <div className="rounded-[22px] bg-white p-5 ring-1 ring-[#0B1220]/10">
                  <div className="text-sm font-semibold tracking-widest text-[#0B1220]/55">
                    INCLUDES
                  </div>
                  <div className="mt-3 space-y-2">
                    {selected.includes.map((x) => (
                      <div
                        key={x}
                        className="flex items-start gap-3 text-sm text-[#0B1220]/75"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4"
                          style={{ color: THEME.accent3 }}
                          {...iconStrongProps}
                        />
                        <span>{x}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between text-sm">
                  <div className="text-[#0B1220]/70">
                    Application{" "}
                    <span className="font-semibold text-[#0B1220]">
                      &gt; Payment
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-2 font-semibold text-[#0B1220]">
                    <Lock className="h-4 w-4" {...iconStrongProps} />
                    Secure Checkout
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <div className="space-y-4">
                    <div className="text-2xl font-semibold text-[#0B1220]">
                      Course Details
                    </div>
                    <div className="rounded-[18px] bg-[#E9EFEC] p-4 ring-1 ring-[#0B1220]/10">
                      <div className="flex gap-4">
                        <img
                          src={selected.cover || IMAGES.heroMain}
                          alt={selected.name}
                          className="h-20 w-20 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <div className="text-lg font-semibold text-[#0B1220]">
                            {selected.name}
                          </div>
                          <div className="mt-2 text-sm text-[#0B1220]/70">
                            Starts:{" "}
                            <span className="font-semibold">
                              March 12, 2026
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-[1fr_auto] gap-3">
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={tuitionCode}
                          onChange={(e) => setTuitionCode(e.target.value)}
                          placeholder="Tuition Assistance Code"
                          className="w-full rounded-none border border-[#0B1220]/20 bg-white px-4 py-3 text-base text-[#0B1220] outline-none"
                        />
                        {promoError && (
                          <p className="text-xs text-rose-600">{promoError}</p>
                        )}
                        {promoApplied && referralData && (
                          <p className="text-xs text-emerald-600">
                            Promo applied: -
                            {referralData.type === "percentage"
                              ? `${referralData.discount_percentage}%`
                              : `$${referralData.discount_amount}`}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={validatingPromo}
                        onClick={async () => {
                          setPromoError("");
                          setReferralData(null);
                          if (!tuitionCode.trim()) {
                            setPromoApplied(false);
                            return;
                          }
                          setValidatingPromo(true);
                          try {
                            const res = await validateReferralCode({
                              code: tuitionCode,
                              program_id: selected?.id || null,
                            });
                            if (res.valid) {
                              setReferralData(res);
                              setPromoApplied(true);
                            }
                          } catch (e) {
                            setPromoError(
                              e.response?.data?.message ||
                                "Invalid or expired code.",
                            );
                            setPromoApplied(false);
                          } finally {
                            setValidatingPromo(false);
                          }
                        }}
                        className="h-[50px] min-w-[130px] border border-[#0B1220]/35 bg-white px-6 py-[13px] text-sm font-semibold uppercase text-[#0B1220] transition hover:bg-[#F3F4F6] disabled:opacity-50"
                      >
                        {validatingPromo ? "..." : "Apply"}
                      </button>
                    </div>

                    <div className="text-2xl font-semibold text-[#0B1220]">
                      Payment Plan
                    </div>
                    <div className="space-y-3">
                      {paymentPlans.map((plan) => {
                        const active = paymentPlan === plan.id;
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => setPaymentPlan(plan.id)}
                            className={cx(
                              "w-full rounded-xl border px-4 py-4 text-left transition",
                              active
                                ? "border-[#B11F3A] bg-white"
                                : "border-[#0B1220]/15 bg-white/80 hover:bg-white",
                            )}
                          >
                            <div className="flex items-center justify-between gap-4">
                              <div className="inline-flex items-center gap-3">
                                <span
                                  className={cx(
                                    "inline-flex h-6 w-6 items-center justify-center rounded-full border",
                                    active
                                      ? "border-[#B11F3A]"
                                      : "border-[#0B1220]/25",
                                  )}
                                >
                                  {active ? (
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#B11F3A]" />
                                  ) : null}
                                </span>
                                <span className="text-base font-semibold text-[#0B1220]">
                                  {plan.label}
                                </span>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-semibold text-[#0B1220]">
                                  {formatMoney(plan.amount)}
                                </div>
                                <div className="text-sm text-[#0B1220]/45 line-through">
                                  {formatMoney(plan.oldAmount)}
                                </div>
                              </div>
                            </div>

                            {active && plan.id === "two" ? (
                              <div className="mt-3 border-t border-[#0B1220]/10 pt-3 text-sm text-[#0B1220]/75">
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold">
                                    1st Payment - due immediately
                                  </span>
                                  <span>{formatMoney(twoFirstPayment)}</span>
                                </div>
                                <div className="mt-1 flex items-center justify-between">
                                  <span>2nd Payment - due April 6, 2026</span>
                                  <span>{formatMoney(twoSecondPayment)}</span>
                                </div>
                                <div className="mt-3">
                                  Subsequent payments will be auto-charged to
                                  the credit card on file.
                                </div>
                              </div>
                            ) : null}

                            {active && plan.id === "three" ? (
                              <div className="mt-3 border-t border-[#0B1220]/10 pt-3 text-sm text-[#0B1220]/75">
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold">
                                    1st Payment - due immediately
                                  </span>
                                  <span>{formatMoney(threeFirstPayment)}</span>
                                </div>
                                <div className="mt-1 flex items-center justify-between">
                                  <span>2nd Payment - due March 27, 2026</span>
                                  <span>{formatMoney(threeSecondPayment)}</span>
                                </div>
                                <div className="mt-1 flex items-center justify-between">
                                  <span>3rd Payment - due April 11, 2026</span>
                                  <span>{formatMoney(threeThirdPayment)}</span>
                                </div>
                                <div className="mt-3">
                                  Subsequent payments will be auto-charged to
                                  the credit card on file.
                                </div>
                              </div>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="text-2xl font-semibold text-[#0B1220]">
                      Payment Details
                    </div>
                    <div className="rounded-[18px] bg-white p-5 ring-1 ring-[#0B1220]/10">
                      <div className="space-y-3 text-base text-[#0B1220]/80">
                        <div className="flex items-center justify-between">
                          <span>Course Fee</span>
                          <span className="font-semibold text-[#0B1220]">
                            {formatMoney(total)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-emerald-700">
                          <span>Early Registration Benefit</span>
                          <span>
                            {promoApplied
                              ? `-${formatMoney(earlyBenefit)}`
                              : formatMoney(0)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Installment Plan Fee</span>
                          <span className="font-semibold text-[#0B1220]">
                            {formatMoney(installmentPlanFee)}
                          </span>
                        </div>
                        <div className="border-t border-[#0B1220]/12 pt-3">
                          <div className="flex items-center justify-between text-xl font-semibold text-[#0B1220]">
                            <span>Total Amount</span>
                            <span>{formatMoney(selectedPlan.amount)}</span>
                          </div>
                        </div>
                        <div className="border-t border-[#0B1220]/12 pt-3">
                          <div className="flex items-center justify-between text-xl font-semibold text-[#0B1220]">
                            <span>Pay Today</span>
                            <span>{formatMoney(payToday)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[22px] bg-white p-6 ring-1 ring-[#0B1220]/10">
                      <div className="text-lg font-semibold text-[#0B1220]">
                        Payment Method
                      </div>
                      <div className="mt-3 space-y-3">
                        {["Stripe", "PayPal"].map((m) => {
                          const active = method === m;
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setMethod(m)}
                              className={cx(
                                "w-full rounded-2xl border px-4 py-4 text-left transition",
                                active
                                  ? "border-blue-500 bg-blue-50 shadow-[0_8px_24px_rgba(59,130,246,0.12)]"
                                  : "border-[#0B1220]/15 bg-white hover:bg-[#F8FAFC]",
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={cx(
                                    "inline-flex h-5 w-5 rounded-full border",
                                    active
                                      ? "border-blue-500"
                                      : "border-[#0B1220]/30",
                                  )}
                                >
                                  {active ? (
                                    <span className="m-auto h-2.5 w-2.5 rounded-full bg-blue-500" />
                                  ) : null}
                                </span>
                                <div>
                                  <div className="text-base font-semibold text-[#0B1220]">
                                    {m === "Stripe"
                                      ? "Secure payment with Stripe"
                                      : "Pay with PayPal"}
                                  </div>
                                  <div className="text-xs text-[#0B1220]/60">
                                    Card checkout | 19% VAT included
                                  </div>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {method === "Stripe" ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {["visa", "mastercard", "amex"].map((brand) => (
                            <PaymentBrandBadge key={brand} brand={brand} />
                          ))}
                        </div>
                      ) : null}

                      <button
                        type="button"
                        disabled={!paymentMethodValid || paySubmitting}
                        onClick={async () => {
                          setPayError("");
                          setPaySubmitting(true);
                          try {
                            const { redirect_url } = await createCheckout({
                              program_id: selected?.id,
                              payment_method: method.toLowerCase(),
                              payment_plan: paymentPlan,
                              referral_code_id:
                                referralData?.referral_code_id ?? null,
                              billing_name: form.fullName,
                              billing_email: form.email,
                              billing_country: form.country || null,
                              // EUR amounts — Stripe/PayPal charge in EUR
                              subtotal_eur: total,
                              discount_eur: earlyBenefit,
                              total_eur: discountedTotal,
                              application_data: {
                                persona: form.persona,
                                academic_year: form.academicYear,
                                specialization: form.specialization,
                                preferred_category: form.preferredCategory,
                                start_timeline: form.startTimeline,
                                phone: form.dialCode && form.phone ? `${form.dialCode} ${form.phone}` : null,
                              },
                            });
                            window.location.href = redirect_url;
                          } catch (err) {
                            setPayError(
                              err?.response?.data?.message ||
                                "Payment failed. Please try again.",
                            );
                            setPaySubmitting(false);
                          }
                        }}
                        className={cx(
                          "mt-4 w-full rounded-full px-6 py-3 text-sm font-semibold text-white transition",
                          paymentMethodValid && !paySubmitting
                            ? "bg-[#0B1220] hover:opacity-95"
                            : "cursor-not-allowed bg-[#0B1220]/35",
                        )}
                      >
                        {paySubmitting
                          ? "Redirecting to payment…"
                          : "Submit and Pay"}
                      </button>
                      {payError ? (
                        <p className="mt-3 text-sm text-red-600">{payError}</p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={step === 0 ? onClose : back}
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0B1220] ring-1 ring-[#0B1220]/12 transition hover:bg-[#E5E7EB]"
              >
                {step === 0 ? "Cancel" : "Back"}
              </button>
              {step !== 2 ? (
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
                  style={{
                    background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.74)} 90%)`,
                  }}
                >
                  {step === 1 ? "Continue to Payment" : "Continue"}
                  <ChevronRight className="h-4 w-4" {...iconStrongProps} />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/* -------------------- Split Panels (Problem) -------------------- */
function SplitCard({ title, bullets, icon, tone }) {
  const isPink = tone === "light";
  const isBlue = tone === "dark";

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.65, ease: EASE }}
      className={cx(
        "relative overflow-hidden rounded-[40px] p-7 ring-1",
        isPink || isBlue ? "text-white" : "text-[#0B1220]",
      )}
      style={{
        background: isPink
          ? "linear-gradient(135deg, #C91D67 0%, #B3175A 100%)"
          : isBlue
            ? "linear-gradient(135deg, #061A3B 0%, #0A2A4F 100%)"
            : "rgba(255,255,255,0.55)",
        borderColor:
          isPink || isBlue ? "rgba(255,255,255,0.12)" : "rgba(11,18,32,0.10)",
        boxShadow: "0 22px 80px rgba(0,0,0,0.18)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          background:
            "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.22), transparent 60%)",
        }}
      />

      <div className="flex items-center gap-3">
        <div
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{
            background:
              isPink || isBlue
                ? "rgba(255,255,255,0.12)"
                : "rgba(11,18,32,0.05)",
            border:
              isPink || isBlue
                ? "1px solid rgba(255,255,255,0.18)"
                : "1px solid rgba(11,18,32,0.10)",
          }}
        >
          <span
            style={{
              color: isPink || isBlue ? "rgba(255,255,255,0.95)" : THEME.accent,
            }}
          >
            {icon}
          </span>
        </div>

        <div>
          <div
            className={cx(
              "mt-1 text-lg font-semibold",
              isPink || isBlue ? "text-white" : "text-[#0B1220]",
            )}
          >
            {title}
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {bullets.map((b) => (
          <div key={b} className="flex items-start gap-3">
            <span
              className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full ring-1"
              style={{
                background: "rgba(255,255,255,0.08)",
                borderColor: "rgba(255,255,255,0.10)",
              }}
            >
              <span className="h-2 w-2 rounded-full bg-white/90" />
            </span>
            <div
              className={cx(
                "text-sm",
                isPink || isBlue ? "text-white/85" : "text-[#0B1220]/75",
              )}
            >
              {b}
            </div>
          </div>
        ))}
      </div>

      <div
        className="pointer-events-none absolute -bottom-28 -right-28 h-80 w-80 rounded-full blur-3xl"
        style={{
          background: isPink
            ? "rgba(255,255,255,0.08)"
            : "rgba(255,255,255,0.10)",
        }}
      />
    </motion.div>
  );
}

/* -------------------- Timeline (Upgraded) -------------------- */
const FALLBACK_TIMELINE_STEPS = [
  {
    title: "Apply & Assessment",
    desc: "Readiness screening and capability assessment.",
    icon: ClipboardCheck,
    color: THEME.accent,
  },
  {
    title: "Track Placement",
    desc: "Placement into the best-fit internship category.",
    icon: Compass,
    color: THEME.accent2,
  },
  {
    title: "Real Project Execution",
    desc: "Real project delivery under expert supervision.",
    icon: Briefcase,
    color: THEME.accent3,
  },
  {
    title: "Final Evaluation & Portfolio Delivery",
    desc: "Documented evaluation and portfolio-ready outputs.",
    icon: FileCheck2,
    color: THEME.accent4,
  },
];

function Timeline({ steps = FALLBACK_TIMELINE_STEPS }) {
  return (
    <div className="relative">
      <div className="hidden sm:block">
        <div className="absolute left-1/2 top-6 h-[2px] w-[92%] -translate-x-1/2 rounded-full bg-[#0B1220]/10" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.65, ease: EASE, delay: i * 0.05 }}
              className="relative overflow-hidden rounded-[36px] bg-white/55 p-6 ring-1 ring-[#0B1220]/10"
              style={{ boxShadow: "0 18px 60px rgba(0,0,0,0.10)" }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <IconBadge color={s.color}>
                    <Icon className="h-5 w-5" {...iconStrongProps} />
                  </IconBadge>
                  <div>
                    <div className="text-xs font-semibold tracking-widest text-[#0B1220]/55">
                      STEP {i + 1}
                    </div>
                    <div className="mt-1 text-base font-semibold text-[#0B1220]">
                      {s.title}
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block">
                  <div
                    className="h-12 w-1 rounded-full"
                    style={{ background: s.color, opacity: 0.6 }}
                  />
                </div>
              </div>

              <div className="mt-3 text-sm text-[#0B1220]/70">{s.desc}</div>

              <div
                className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full blur-3xl"
                style={{ background: "rgba(11,18,32,0.06)" }}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------- Impact Panel (Upgraded) -------------------- */
const FALLBACK_IMPACT_STATS = [
  {
    label: "Interns Trained",
    value: 1200,
    suffix: "+",
    hint: "Structured internship execution",
    icon: GraduationCap,
    color: THEME.accent,
  },
  {
    label: "Built Job-Ready Portfolios",
    value: 87,
    suffix: "%",
    hint: "Portfolio-ready professional outputs",
    icon: FileCheck2,
    color: THEME.accent4,
  },
  {
    label: "Secured Career Opportunities",
    value: 72,
    suffix: "%",
    hint: "Within 6 months of completion",
    icon: Briefcase,
    color: THEME.accent3,
  },
  {
    label: "European Mentors & Professors",
    value: 40,
    suffix: "+",
    hint: "Active practitioners and academic experts",
    icon: BadgeCheck,
    color: THEME.accent2,
  },
];

function ImpactPanel({
  inView,
  animateNumbers = true,
  stats = FALLBACK_IMPACT_STATS,
}) {
  const proofs = [
    {
      title: "Real performance",
      desc: "Real scopes, constraints, and stakeholder expectations.",
      icon: Building2,
      color: THEME.accent,
    },
    {
      title: "Real outcomes",
      desc: "Documented performance + improvement loops.",
      icon: ClipboardCheck,
      color: THEME.accent3,
    },
    {
      title: "Verified impact",
      desc: "Portfolio-ready outputs that hiring teams can validate.",
      icon: FileCheck2,
      color: THEME.accent4,
    },
  ];

  return (
    <div className="mt-6 sm:mt-8">
      <SoftGlass>
        <div className="relative p-6 sm:p-8">
          {/* Stats */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {stats.map((s, idx) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={
                    inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }
                  }
                  transition={{ duration: 0.55, ease: EASE, delay: idx * 0.06 }}
                  whileHover={{ scale: 1.01 }}
                  className="rounded-[28px] bg-white/5 p-5 ring-1 ring-white/10"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 text-xs font-semibold tracking-widest text-white/60">
                        <IconBadge color={s.color}>
                          <Icon className="h-4 w-4" {...iconStrongProps} />
                        </IconBadge>
                        <span>{s.label.toUpperCase()}</span>
                      </div>

                      <div className="mt-3 text-4xl font-semibold text-white">
                        {animateNumbers ? (
                          inView ? (
                            <AnimatedNumber value={s.value} suffix={s.suffix} />
                          ) : (
                            <span>0</span>
                          )
                        ) : (
                          <span>
                            {s.value.toLocaleString()}
                            {s.suffix}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-sm text-white/70">{s.hint}</div>
                    </div>

                    <div className="hidden sm:block">
                      <div
                        className="h-12 w-1 rounded-full"
                        style={{ background: s.color, opacity: 0.65 }}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Proofs */}
          <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-3">
            {proofs.map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={
                    inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }
                  }
                  transition={{
                    duration: 0.55,
                    ease: EASE,
                    delay: 0.18 + i * 0.07,
                  }}
                  className="rounded-[28px] bg-white/5 px-5 py-4 ring-1 ring-white/10"
                >
                  <div className="flex items-center gap-3">
                    <IconBadge color={p.color}>
                      <Icon className="h-4 w-4" {...iconStrongProps} />
                    </IconBadge>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white">
                        {p.title}
                      </div>
                      <div className="mt-1 text-xs text-white/65">{p.desc}</div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </SoftGlass>
    </div>
  );
}

/* -------------------- Germany Section Cards -------------------- */
function DayCard({ day, title, icon, color }) {
  const Icon = icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="rounded-[28px] bg-white/55 p-5 ring-1 ring-[#0B1220]/10"
      style={{ boxShadow: "0 18px 60px rgba(0,0,0,0.10)" }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs font-semibold tracking-widest text-[#0B1220]/60">
          {day.toUpperCase()}
        </div>
        <IconBadge color={color}>
          <Icon className="h-4 w-4" {...iconStrongProps} />
        </IconBadge>
      </div>
      <div className="mt-2 text-sm font-semibold text-[#0B1220]">{title}</div>
    </motion.div>
  );
}

/* -------------------- Form Components -------------------- */
const fieldV = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

function Field({ label, required, hint, children }) {
  return (
    <motion.label variants={fieldV} className="group block">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold text-[#0B1220]">
          {label}{" "}
          {required ? <span style={{ color: THEME.pink }}>*</span> : null}
        </div>
        {hint ? <div className="text-xs text-[#0B1220]/55">{hint}</div> : null}
      </div>

      <div className="relative">
        {children}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-200 group-focus-within:opacity-100"
          style={{
            boxShadow:
              "0 0 0 4px rgba(34,211,238,0.18), 0 20px 60px rgba(34,211,238,0.14)",
          }}
        />
      </div>
    </motion.label>
  );
}

// PhoneDialInput is imported from ./ui/PhoneDialInput

function Input({ icon, iconColor = THEME.accent, className, ...props }) {
  const Icon = icon;
  const hasIcon = !!Icon;
  return (
    <div className="relative">
      {hasIcon ? (
        <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
          <Icon
            className="h-4 w-4"
            style={{ color: iconColor }}
            {...iconStrongProps}
          />
        </div>
      ) : null}
      <input
        {...props}
        className={cx(
          "w-full rounded-2xl px-4 py-3 text-sm outline-none ring-1 transition",
          "bg-white/60 text-[#0B1220] placeholder:text-[#0B1220]/40",
          "ring-[#0B1220]/10 hover:ring-[#0B1220]/20 focus:ring-2 focus:ring-[rgba(34,211,238,0.35)]",
          hasIcon ? "pl-11" : "",
          className,
        )}
      />
    </div>
  );
}

function PaymentBrandLogo({ brand }) {
  if (brand === "visa") {
    return (
      <svg
        viewBox="0 0 64 24"
        aria-label="Visa"
        className="h-5 w-auto"
        role="img"
      >
        <rect width="64" height="24" rx="12" fill="#FFFFFF" />
        <text
          x="32"
          y="15.5"
          textAnchor="middle"
          fontSize="12"
          fontWeight="900"
          letterSpacing="-0.6"
          fill="#1434CB"
          fontStyle="italic"
          fontFamily="Arial, sans-serif"
        >
          VISA
        </text>
      </svg>
    );
  }

  if (brand === "mastercard") {
    return (
      <svg
        viewBox="0 0 72 24"
        aria-label="Mastercard"
        className="h-5 w-auto"
        role="img"
      >
        <rect width="72" height="24" rx="12" fill="#FFFFFF" />
        <circle cx="28" cy="12" r="7" fill="#EB001B" />
        <circle cx="38" cy="12" r="7" fill="#F79E1B" />
        <path
          d="M33 6.8C34.5 8.1 35.4 9.9 35.4 12C35.4 14.1 34.5 15.9 33 17.2C31.5 15.9 30.6 14.1 30.6 12C30.6 9.9 31.5 8.1 33 6.8Z"
          fill="#FF5F00"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 88 24"
      aria-label="American Express"
      className="h-5 w-auto"
      role="img"
    >
      <rect width="88" height="24" rx="5" fill="#006FCF" />
      <rect x="2" y="2" width="84" height="20" rx="4" fill="#2E77BC" />
      <text
        x="44"
        y="15"
        textAnchor="middle"
        fontSize="8.4"
        fontWeight="700"
        fill="#FFFFFF"
        fontFamily="Arial, sans-serif"
      >
        AMERICAN EXPRESS
      </text>
    </svg>
  );
}

function PaymentBrandBadge({ brand }) {
  return (
    <span className="inline-flex items-center rounded-xl border border-[#0B1220]/10 bg-white px-2.5 py-1.5 shadow-[0_6px_18px_rgba(11,18,32,0.08)]">
      <PaymentBrandLogo brand={brand} />
    </span>
  );
}

function Textarea(props) {
  return (
    <textarea
      {...props}
      className={cx(
        "w-full rounded-2xl px-4 py-3 text-sm outline-none ring-1 transition",
        "bg-white/60 text-[#0B1220] placeholder:text-[#0B1220]/40",
        "ring-[#0B1220]/10 hover:ring-[#0B1220]/20 focus:ring-2 focus:ring-[rgba(34,211,238,0.35)]",
      )}
      rows={4}
    />
  );
}

function Select({
  value,
  onChange,
  options,
  icon,
  iconColor = THEME.accent,
  placeholder = "Select",
  disabled = false,
}) {
  const Icon = icon;
  const hasIcon = !!Icon;
  return (
    <div className="relative">
      {hasIcon ? (
        <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
          <Icon
            className="h-4 w-4"
            style={{ color: iconColor }}
            {...iconStrongProps}
          />
        </div>
      ) : null}

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={cx(
          "w-full appearance-none rounded-2xl px-4 py-3 pr-10 text-sm outline-none ring-1 transition",
          "bg-white/60 text-[#0B1220]",
          "ring-[#0B1220]/10 hover:ring-[#0B1220]/20 focus:ring-2 focus:ring-[rgba(34,211,238,0.35)]",
          hasIcon ? "pl-11" : "",
          disabled ? "cursor-not-allowed opacity-55" : "",
        )}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>

      <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#0B1220]/55">
        <ChevronRight className="h-4 w-4 rotate-90" {...iconStrongProps} />
      </div>
    </div>
  );
}

function FilePicker({ onFile }) {
  return (
    <div className="relative">
      <input
        id="cv"
        type="file"
        className="hidden"
        onChange={(e) => onFile?.(e.target.files?.[0] || null)}
      />
      <label
        htmlFor="cv"
        className="group relative flex cursor-pointer items-center justify-between rounded-2xl bg-white/60 px-4 py-4 ring-1 ring-[#0B1220]/10 transition hover:ring-[#0B1220]/20"
      >
        <div className="flex items-center gap-3">
          <IconBadge color={THEME.accent3}>
            <FileCheck2 className="h-4 w-4" {...iconStrongProps} />
          </IconBadge>
          <div>
            <div className="text-sm font-semibold text-[#0B1220]">
              Upload your CV
            </div>
            <div className="text-xs text-[#0B1220]/55">
              PDF preferred — optional
            </div>
          </div>
        </div>

        <span
          className="rounded-full px-3 py-1 text-xs font-semibold ring-1"
          style={{
            background: "rgba(11,18,32,0.06)",
            borderColor: "rgba(11,18,32,0.10)",
            color: "rgba(11,18,32,0.70)",
          }}
        >
          Choose file
        </span>

        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <div className="card-shine" />
        </div>
      </label>
    </div>
  );
}

function Bullet({ icon, text, color }) {
  const Icon = icon;
  return (
    <div className="flex items-start gap-3">
      <IconBadge color={color}>
        <Icon className="h-4 w-4" {...iconStrongProps} />
      </IconBadge>
      <div className="text-sm text-[#0B1220]/75">{text}</div>
    </div>
  );
}

/* -------------------- Main Page -------------------- */
export default function StudentsGraduatesLanding() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeCat, setActiveCat] = useState(FALLBACK_CATEGORIES[0].key);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [questionForm, setQuestionForm] = useState({
    fullName: "",
    email: "",
    program: "",
    message: "",
  });

  // Fetch CMS data for the students-graduates page
  const { data: cmsStudents } = useApi(() => getCmsPage("students-graduates"));

  const heroContent = useMemo(() => {
    const section = cmsStudents?.sections?.find((s) => s.key === "hero");
    if (!section) return null;
    return {
      title: section.title || null,
      subtitle: section.description || null,
    };
  }, [cmsStudents]);

  // Problem split-card texts from CMS
  const problemCards = useMemo(() => {
    const section = cmsStudents?.sections?.find((s) => s.key === "problem");
    if (!section?.blocks?.length) return null;
    return section.blocks.map((b) => ({
      title: b.title,
      bullets: (b.description || "").split("\n").filter(Boolean),
      tone: b.extra?.tone || "light",
    }));
  }, [cmsStudents]);

  // Timeline steps from CMS
  const cmsTimelineSteps = useMemo(() => {
    const section = cmsStudents?.sections?.find((s) => s.key === "timeline");
    if (!section?.blocks?.length) return null;
    const ICON_MAP = {
      "clipboard-check": ClipboardCheck,
      compass: Compass,
      briefcase: Briefcase,
      "file-check": FileCheck2,
    };
    const COLOR_CYCLE = [
      THEME.accent,
      THEME.accent2,
      THEME.accent3,
      THEME.accent4,
    ];
    return section.blocks.map((b, i) => ({
      title: b.title,
      desc: b.description || "",
      icon: ICON_MAP[b.extra?.icon] || ClipboardCheck,
      color: COLOR_CYCLE[i % COLOR_CYCLE.length],
    }));
  }, [cmsStudents]);

  // Impact stats from CMS
  const cmsImpactStats = useMemo(() => {
    const section = cmsStudents?.sections?.find((s) => s.key === "impact");
    if (!section?.blocks?.length) return null;
    const ICON_CYCLE_LOCAL = [GraduationCap, FileCheck2, Briefcase, BadgeCheck];
    const COLOR_CYCLE = [
      THEME.accent,
      THEME.accent4,
      THEME.accent3,
      THEME.accent2,
    ];
    return section.blocks.map((b, i) => ({
      label: b.title,
      value: parseInt(b.extra?.value || "0", 10),
      suffix: b.extra?.suffix || "",
      hint: b.description || "",
      icon: ICON_CYCLE_LOCAL[i % ICON_CYCLE_LOCAL.length],
      color: COLOR_CYCLE[i % COLOR_CYCLE.length],
    }));
  }, [cmsStudents]);

  // Fetch programs & categories from API
  const { data: apiCats } = useApi(() =>
    getProgramCategories({ type: "internship" }),
  );
  const { data: apiPrograms } = useApi(() =>
    getPrograms({ type: "internship" }),
  );

  const displayCategories = useMemo(() => {
    if (!apiCats?.length || !apiPrograms?.length) return FALLBACK_CATEGORIES;
    return apiCats
      .map((cat, _catIdx) => {
        const progs = apiPrograms
          .filter((p) => p.category_id === cat.id)
          .map((p, pIdx) => ({
            id: p.id,
            slug: p.slug,
            name: p.title,
            description: p.short_description || "",
            level: p.level || "Professional",
            duration: p.duration || "3-4 Months",
            intakes: p.frequency || "4 Intakes / Year",
            ratingLabel: "Mentor Rating",
            rating: 4.8,
            includes: Array.isArray(p.outcomes) ? p.outcomes : [],
            deliverable: Array.isArray(p.deliverables)
              ? p.deliverables[0] || ""
              : p.deliverables || "",
            careers: Array.isArray(p.career_roles) ? p.career_roles : [],
            icon: ICON_CYCLE[pIdx % ICON_CYCLE.length],
            accent: ACCENT_CYCLE[pIdx % ACCENT_CYCLE.length],
            cover: p.card_image_url || COVER_FALLBACK,
            price:
              p.base_price || CATEGORY_PRICES[SLUG_PRICE_KEY[cat.slug]] || 1400,
          }));
        return {
          key: cat.slug,
          label: cat.name,
          kicker: cat.description || "",
          programs: progs,
        };
      })
      .filter((c) => c.programs.length > 0);
  }, [apiCats, apiPrograms]);

  const cat = useMemo(
    () =>
      displayCategories.find((c) => c.key === activeCat) ||
      displayCategories[0] ||
      FALLBACK_CATEGORIES[0],
    [activeCat, displayCategories],
  );
  const { ref: impactRef, inView: impactInView } = useInViewOnce(0.25);
  const animateImpactNumbers = true;

  const sliderRef = useRef(null);
  const scrollSlider = (dir) => {
    const el = sliderRef.current;
    if (!el) return;
    const dx = dir === "left" ? -420 : 420;
    el.scrollBy({ left: dx, behavior: "smooth" });
  };

  // Subtle scroll-based hero parallax
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  const submitQuestions = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitted(false);
    setSubmitting(false);
    setSubmitted(true);
    setQuestionForm({ fullName: ", email: ", program: ", message: " });
  };

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{
        background: THEME.deep,
        color: "white",
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple Color Emoji, Segoe UI Emoji",
      }}
    >
      <BackgroundFX />

      {/* HERO */}
      <section
        id="overview"
        className="relative"
        style={{ background: DARK_SECTION_BG }}
      >
        <div
          ref={heroRef}
          className="relative mx-auto max-w-7xl px-5 pt-6 pb-14 lg:pt-10 lg:pb-20"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <motion.div variants={stagger} initial="hidden" animate="show">
              <motion.h1
                variants={fadeUp}
                className="mt-2 text-balance text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl"
              >
                {heroContent?.title || (
                  <>
                    Build Experience. <br /> Launch Your Career With Proof.
                  </>
                )}
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="mt-5 max-w-xl text-balance text-base text-white/70 sm:text-lg"
              >
                {heroContent?.subtitle ||
                  "Real internships, guided by European experts and university mentors. Turn theory into market-ready skills through hands-on projects."}
              </motion.p>

              <motion.div
                variants={fadeUp}
                className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <GradientButton href="#programs">Apply Now</GradientButton>
                <GradientButton href="#programs" variant="secondary">
                  Explore Programs
                </GradientButton>
              </motion.div>

              <motion.div
                variants={fadeUp}
                className="mt-6 flex flex-wrap gap-2"
              >
                <Pill label="Real Projects" />
                <Pill label="Industry Mentorship" />
                <Pill label="Portfolio-Ready Outcomes" />
                <Pill label="3-4 Month Programs" />
              </motion.div>
            </motion.div>

            <motion.div
              style={{ y: heroY }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: EASE }}
            >
              <HeroVisual />
            </motion.div>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section
        className="relative"
        style={{ background: THEME.sand, color: THEME.deep }}
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-20">
          <SectionHeader
            title="The Gap Between Study and Employment"
            subtitle="Universities teach knowledge. The market demands capability. Our internships convert academic knowledge into measurable professional execution."
          />

          <div className="relative mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <SplitCard
              title={problemCards?.[0]?.title || "University classroom"}
              icon={<GraduationCap className="h-5 w-5" {...iconStrongProps} />}
              bullets={
                problemCards?.[0]?.bullets || [
                  "Theory-heavy learning",
                  "Limited exposure to real delivery",
                  "Few performance signals",
                ]
              }
              tone={problemCards?.[0]?.tone || "light"}
            />
            <SplitCard
              title={problemCards?.[1]?.title || "Real company office"}
              icon={<Briefcase className="h-5 w-5" {...iconStrongProps} />}
              bullets={
                problemCards?.[1]?.bullets || [
                  "Execution under constraints",
                  "Output + iteration",
                  "Clear ownership & accountability",
                ]
              }
              tone={problemCards?.[1]?.tone || "dark"}
            />
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section
        id="impact"
        className="relative"
        style={{ background: DARK_SECTION_BG }}
      >
        <div ref={impactRef} className="mx-auto max-w-7xl px-5 py-14 sm:py-20">
          <SectionHeader title="Impact & Numbers" subtitle={null} dark />
          <ImpactPanel
            inView={impactInView}
            animateNumbers={animateImpactNumbers}
            stats={cmsImpactStats || FALLBACK_IMPACT_STATS}
          />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        className="relative"
        style={{
          background:
            "linear-gradient(180deg, rgba(233,231,223,1) 0%, rgba(233,231,223,0.85) 100%)",
          color: THEME.deep,
        }}
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-20">
          <SectionHeader title="How Our Internships Work" subtitle={null} />
          <div className="mt-10">
            <Timeline steps={cmsTimelineSteps || FALLBACK_TIMELINE_STEPS} />
          </div>
        </div>
      </section>

      {/* PROGRAMS */}
      <section
        id="programs"
        className="relative"
        style={{ background: DARK_SECTION_BG }}
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-20">
          <div className="flex flex-col gap-5">
            {/* Tabs */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {displayCategories.map((c) => {
                  const active = c.key === activeCat;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => {
                        setActiveCat(c.key);
                        sliderRef.current?.scrollTo({
                          left: 0,
                          behavior: "smooth",
                        });
                      }}
                      className={cx(
                        "relative rounded-full px-4 py-2 text-sm font-semibold ring-1 transition",
                        active
                          ? "text-white ring-white/15"
                          : "text-white/70 hover:bg-white/5 ring-white/10",
                      )}
                      style={
                        active
                          ? {
                              background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.74)} 75%)`,
                            }
                          : undefined
                      }
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected category */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="text-xl font-semibold text-white">
                  {cat.label}
                </div>
                <div className="mt-1 text-sm text-white/65">{cat.kicker}</div>
              </div>
            </div>

            {/* Slider */}
            <div className="relative overflow-visible">
              <motion.button
                type="button"
                onClick={() => scrollSlider("left")}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.98 }}
                className="absolute -left-6 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full ring-1 transition lg:inline-flex"
                style={{
                  background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.65)} 90%)`,
                  borderColor: "rgba(255,255,255,0.14)",
                  boxShadow: `0 14px 35px ${accent(0.22)}`,
                }}
                aria-label="Scroll left"
              >
                <ChevronLeft
                  className="h-5 w-5 text-white"
                  {...iconStrongProps}
                />
              </motion.button>

              <motion.button
                type="button"
                onClick={() => scrollSlider("right")}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.98 }}
                className="absolute -right-6 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full ring-1 transition lg:inline-flex"
                style={{
                  background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.65)} 90%)`,
                  borderColor: "rgba(255,255,255,0.14)",
                  boxShadow: `0 14px 35px ${accent(0.22)}`,
                }}
                aria-label="Scroll right"
              >
                <ChevronRight
                  className="h-5 w-5 text-white"
                  {...iconStrongProps}
                />
              </motion.button>

              <div
                ref={sliderRef}
                className="no-scrollbar flex gap-5 overflow-x-auto pb-2"
                style={{ scrollSnapType: "x mandatory" }}
              >
                {cat.programs.map((p, idx) => (
                  <div key={p.name} style={{ scrollSnapAlign: "start" }}>
                    <ProgramCard
                      program={{
                        ...p,
                        categoryKey: cat.key,
                        categoryLabel: cat.label,
                        price:
                          p.price ??
                          CATEGORY_PRICES[SLUG_PRICE_KEY[cat.key]] ??
                          CATEGORY_PRICES[cat.key] ??
                          1400,
                      }}
                      index={idx}
                      onOpen={(selectedProgram) => {
                        const targetPath =
                          getProgramDetailsPath(selectedProgram);
                        window.scrollTo(0, 0);
                        navigate(targetPath);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GERMANY */}
      <section
        id="international"
        className="relative"
        style={{ background: THEME.sand, color: THEME.deep }}
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-20">
          <SectionHeader
            title="Outstanding Teams Get Invited to Germany"
            subtitle="Top-performing teams receive an exclusive 4-day professional visit to Germany."
          />

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <motion.div
                initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.75, ease: EASE }}
                className="rounded-[40px] bg-white/55 p-7 ring-1 ring-[#0B1220]/10 backdrop-blur"
                style={{ boxShadow: "0 22px 80px rgba(0,0,0,0.10)" }}
              >
                <div className="flex items-center gap-3">
                  <IconBadge color={THEME.accent2}>
                    <Globe2 className="h-5 w-5" {...iconStrongProps} />
                  </IconBadge>
                  <div>
                    <div className="text-xs font-semibold tracking-widest text-[#0B1220]/60">
                      EXPERIENCE
                    </div>
                    <div className="mt-1 text-lg font-semibold">
                      Exposure. Network. Global positioning.
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DayCard
                    day="Day 1"
                    title="Final Project Presentation"
                    icon={FileCheck2}
                    color={THEME.accent}
                  />
                  <DayCard
                    day="Day 2"
                    title="Advanced Industry Workshop"
                    icon={Sparkles}
                    color={THEME.accent2}
                  />
                  <DayCard
                    day="Day 3"
                    title="Partner Company Tours"
                    icon={Building2}
                    color={THEME.accent3}
                  />
                  <DayCard
                    day="Day 4"
                    title="Munich Cultural Experience"
                    icon={MapPin}
                    color={THEME.accent4}
                  />
                </div>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-[#0B1220]/70">
                    Learn how to qualify and what partners expect from
                    top-performing teams.
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection("#apply")}
                    className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.78)} 80%)`,
                    }}
                  >
                    Learn About International Opportunities{" "}
                    <ArrowRight className="h-4 w-4" {...iconStrongProps} />
                  </button>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.75, ease: EASE, delay: 0.06 }}
                className="relative h-full overflow-hidden rounded-[40px] ring-1 ring-[#0B1220]/10"
                style={{ boxShadow: "0 22px 80px rgba(0,0,0,0.12)" }}
              >
                <img
                  src={IMAGES.germany}
                  alt="Germany visit"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                <div
                  className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full blur-3xl"
                  style={{ background: "rgba(255,255,255,0.10)" }}
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* APPLY / QUESTIONS FORM */}
      <section
        id="apply"
        className="relative"
        style={{ background: THEME.sand, color: THEME.deep }}
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-20">
          <SectionHeader
            title="Have Questions About Programs?"
            subtitle="Share your question and we will help you choose the right internship track."
          />

          <motion.div
            initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="mx-auto mt-8 max-w-3xl rounded-[34px] bg-white/60 p-6 ring-1 ring-[#0B1220]/10 backdrop-blur sm:p-8"
            style={{ boxShadow: "0 22px 80px rgba(0,0,0,0.12)" }}
          >
            <form
              onSubmit={submitQuestions}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <label className="grid gap-2">
                <span className="text-xs font-semibold tracking-widest text-[#0B1220]/65">
                  FULL NAME
                </span>
                <input
                  value={questionForm.fullName}
                  onChange={(e) =>
                    setQuestionForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                  className="w-full rounded-2xl bg-white/80 px-4 py-3 text-sm text-[#0B1220] outline-none ring-1 ring-[#0B1220]/10 transition focus:ring-2 focus:ring-[rgba(201,29,103,0.28)]"
                  placeholder="Your name"
                  required
                />
              </label>

              <label className="grid gap-2">
                <span className="text-xs font-semibold tracking-widest text-[#0B1220]/65">
                  EMAIL
                </span>
                <input
                  type="email"
                  value={questionForm.email}
                  onChange={(e) =>
                    setQuestionForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="w-full rounded-2xl bg-white/80 px-4 py-3 text-sm text-[#0B1220] outline-none ring-1 ring-[#0B1220]/10 transition focus:ring-2 focus:ring-[rgba(201,29,103,0.28)]"
                  placeholder="name@email.com"
                  required
                />
              </label>

              <label className="grid gap-2 sm:col-span-2">
                <span className="text-xs font-semibold tracking-widest text-[#0B1220]/65">
                  PROGRAM OF INTEREST
                </span>
                <input
                  value={questionForm.program}
                  onChange={(e) =>
                    setQuestionForm((p) => ({ ...p, program: e.target.value }))
                  }
                  className="w-full rounded-2xl bg-white/80 px-4 py-3 text-sm text-[#0B1220] outline-none ring-1 ring-[#0B1220]/10 transition focus:ring-2 focus:ring-[rgba(201,29,103,0.28)]"
                  placeholder="Example: AI & Machine Learning Internship"
                />
              </label>

              <label className="grid gap-2 sm:col-span-2">
                <span className="text-xs font-semibold tracking-widest text-[#0B1220]/65">
                  YOUR QUESTION
                </span>
                <textarea
                  rows={4}
                  value={questionForm.message}
                  onChange={(e) =>
                    setQuestionForm((p) => ({ ...p, message: e.target.value }))
                  }
                  className="w-full resize-none rounded-2xl bg-white/80 px-4 py-3 text-sm text-[#0B1220] outline-none ring-1 ring-[#0B1220]/10 transition focus:ring-2 focus:ring-[rgba(201,29,103,0.28)]"
                  placeholder="Tell us what you want to know about the programs."
                  required
                />
              </label>

              <div className="sm:col-span-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#0B1220]/60">
                  We usually reply within 24-48 hours.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:brightness-105 disabled:opacity-70"
                  style={{
                    background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.78)} 80%)`,
                  }}
                >
                  {submitting ? "Sending..." : "Send Question"}{" "}
                  <ArrowRight className="h-4 w-4" {...iconStrongProps} />
                </button>
              </div>
            </form>

            {submitted ? (
              <div className="mt-4 rounded-2xl bg-emerald-500/15 px-4 py-3 text-sm font-medium text-emerald-900 ring-1 ring-emerald-600/20">
                Thanks. Your question was submitted successfully.
              </div>
            ) : null}
          </motion.div>
        </div>
      </section>

      {/* Sticky Apply Button */}
      <button
        type="button"
        onClick={() => scrollToSection("#apply")}
        className="fixed bottom-6 right-6 z-50 hidden items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(0,0,0,0.35)] sm:inline-flex"
        style={{
          background: `linear-gradient(135deg, ${THEME.pink} 0%, ${accent(0.74)} 90%)`,
        }}
      >
        <Briefcase className="h-4 w-4" {...iconStrongProps} /> Apply Now
      </button>

      {/* Modal */}
      <style>{css}</style>
    </div>
  );
}

export { ApplyFlowModal };

/** ---- CSS (Upgraded) ---- */
const css = `
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.no-scrollbar::-webkit-scrollbar { display: none; }

/* Aurora streak */
.aurora-streak{
  position:absolute;
  inset:-25% -15%;
  background: linear-gradient(120deg, transparent 0%, rgba(233,231,223,0.05) 18%, rgba(255,255,255,0.12) 34%, transparent 56%);
  transform: translateX(-30%) rotate(-10deg);
  filter: blur(2px);
  animation: auroraMove 8.2s ease-in-out infinite;
  opacity: 0.38;
}
@keyframes auroraMove{
  0%{ transform: translateX(-38%) rotate(-10deg); }
  50%{ transform: translateX(30%) rotate(-10deg); }
  100%{ transform: translateX(-38%) rotate(-10deg); }
}

/* Card shine */
.card-shine{
  position:absolute;
  inset:-30% -30%;
  background: linear-gradient(120deg, transparent 0%, rgba(255,255,255,0.05) 32%, rgba(255,255,255,0.12) 44%, transparent 62%);
  transform: translateX(-30%) rotate(-10deg);
  filter: blur(1px);
  animation: shineMove 6.2s ease-in-out infinite;
  opacity: 0.38;
}
@keyframes shineMove{
  0%{ transform: translateX(-38%) rotate(-10deg); }
  50%{ transform: translateX(34%) rotate(-10deg); }
  100%{ transform: translateX(-38%) rotate(-10deg); }
}

/* Include pill shimmer */
.include-pill{ position: relative; overflow: hidden; transition: transform 220ms ease, filter 220ms ease; }
.include-pill:hover{ transform: translateY(-1px); filter: brightness(1.04); }

.include-pill::after{
  content: ""
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, transparent 0%, rgba(255,255,255,0.22) 46%, transparent 72%);
  transform: translateX(-120%);
  animation: includeShine 3.0s ease-in-out infinite;
  pointer-events: none;
}
@keyframes includeShine{
  0%, 62%, 100%{ transform: translateX(-120%); }
  78%{ transform: translateX(120%); }
}
`;
