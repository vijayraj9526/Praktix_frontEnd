import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    ArrowRight,
    Briefcase,
    Building2,
    Coins,
    CheckCircle2,
    CircleDollarSign,
    ChevronLeft,
    ChevronRight,
    Clock3,
    FileSpreadsheet,
    Globe2,
    Link as LinkIcon,
    MapPin,
    Phone,
    ReceiptText,
    Upload,
    UserRound,
    CheckCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { submitExpert } from "../api/services";
import { COUNTRIES, COUNTRY_NAMES, COUNTRY_BY_NAME } from "../data/countries";

// ─── THEME ────────────────────────────────────────────────────────────────────
const THEME = {
    deep: "#0B1220",
    sand: "#E9E7DF",
    pink: "#C91D67",
};

// ─── STEPS (auth step removed) ────────────────────────────────────────────────
const STEPS = [
    { key: "basic",     label: "Basic Info" },
    { key: "expert",    label: "Expert Profile" },
    // { key: "pricing",   label: "Pricing & Monetization" },
    { key: "alignment", label: "Alignment & Compliance" },
    { key: "review",    label: "Review & Submit" },
];

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const CURRENCIES = [
    "EUR", "USD", "GBP", "AED", "EGP", "SAR",
    "Custom currency (manual approval)",
];

const PRICING_MODELS = [
    "Fixed price per program",
    "Price per participant",
    "Hourly rate",
    "Price per cohort",
    "Corporate flat rate",
    "Revenue share model (for institutional partnerships)",
];

const DELIVERY_TYPES = ["Live", "Hybrid", "Recorded"];

const EXPERTISE_OPTIONS = [
    "Software Development", "AI & Machine Learning", "Data Science",
    "Cloud & DevOps", "Cybersecurity", "Digital Transformation",
    "Product Management", "UX/UI", "Business & Consulting",
    "Finance & FinTech", "Healthcare & Digital Health", "Marketing & Growth",
    "Entrepreneurship", "Supply Chain", "Project Management", "Other (Specify)",
];

const ENGAGEMENT_OPTIONS = [
    "Internship Supervision", "1-to-1 Mentorship", "Workshops & Masterclasses",
    "AI Training Programs", "Curriculum Co-Design", "Advisory Board",
    "Research Supervision",
];

// Country name list for the select dropdown (derived from shared data)
const COUNTRY_LIST = COUNTRY_NAMES;

// Derived from shared countries data (src/data/countries.js)
const COUNTRY_PHONE_CODES = Object.fromEntries(
    COUNTRIES.map((c) => [c.name, c.dial])
);

const LINKEDIN_PARTIAL_PREFIXES = [
    "h","ht","htt","http","https","http:","https:","http:/","https:/",
    "http://","https://","http://w","https://w","http://ww","https://ww",
    "http://www","https://www","http://www.","https://www.",
    "http://l","https://l","http://li","https://li","http://lin","https://lin",
    "http://link","https://link","http://linkedin","https://linkedin",
    "http://linkedin.","https://linkedin.","http://linkedin.c","https://linkedin.c",
    "http://linkedin.co","https://linkedin.co","http://linkedin.com","https://linkedin.com",
    "http://linkedin.com/","https://linkedin.com/",
    "http://www.linkedin.com","https://www.linkedin.com",
    "http://www.linkedin.com/","https://www.linkedin.com/",
];

// ─── UTILS ────────────────────────────────────────────────────────────────────
function cn(...classes) { return classes.filter(Boolean).join(" "); }

function isBlank(v) {
    if (typeof v === "string") return !v.trim();
    if (Array.isArray(v)) return v.length === 0;
    return !v;
}

function sanitizePhoneInput(value) {
    const cleaned = value.replace(/[^\d+\s()-]/g, "");
    const plusStripped = cleaned.replace(/\+/g, "");
    return cleaned.startsWith("+") ? `+${plusStripped}` : plusStripped;
}

function sanitizeDigits(value) { return value.replace(/\D/g, ""); }

function isOnlyCountryCode(phone, country) {
    const code = COUNTRY_PHONE_CODES[country];
    if (!code) return !phone.trim();
    return phone.trim() === code || phone.trim() === `${code}`.trim();
}

function isAllowedLinkedInInput(value) {
    const normalized = value.trim().toLowerCase();
    if (LINKEDIN_PARTIAL_PREFIXES.includes(normalized)) return true;
    if ("linkedin.com".startsWith(normalized)) return true;
    if ("www.linkedin.com".startsWith(normalized)) return true;
    return /^(https?:\/\/)?(www\.)?linkedin\.com\/.+/i.test(value.trim());
}

function isValidLinkedInUrl(value) {
    return /^(https?:\/\/)?(www\.)?linkedin\.com\/.+/i.test(value.trim());
}

// ─── STYLE ATOMS ──────────────────────────────────────────────────────────────
const inputClass =
    "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-[#9CA3AF] placeholder:italic focus:border-black/10 focus:ring-0";

const textareaClass =
    "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-[#9CA3AF] placeholder:italic focus:border-black/10 focus:ring-0";

// ─── PRIMITIVE COMPONENTS ─────────────────────────────────────────────────────
function Field({ label, required, hint, children, className = "", error = false, errorMessage = "This field is required." }) {
    return (
        <label className={cn("block", className)}>
            <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold" style={{ color: "#111827" }}>
          {label}{required && <span style={{ color: THEME.pink }}> *</span>}
        </span>
                {hint && <span className="text-xs" style={{ color: "rgba(17,24,39,0.7)" }}>{hint}</span>}
            </div>
            {children}
            {error && <p className="mt-1 text-xs font-medium text-[#C91D67]">{errorMessage}</p>}
        </label>
    );
}

function Input({ icon: Icon, iconColor = "#22D3EE", error = false, ...props }) {
    return (
        <div className="relative">
            {Icon && (
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
          <Icon className="h-4 w-4" style={{ color: iconColor }} />
        </span>
            )}
            <input
                {...props}
                className={cn(inputClass, Icon ? "pl-11" : "", error && "expert-field-error")}
            />
        </div>
    );
}

function SelectField({ options, value, error = false, onChange, ...props }) {
    return (
        <select
            {...props}
            value={value}
            onChange={onChange}
            className={cn(inputClass, error && "expert-field-error")}
            style={{ color: value ? "#000000" : "#9CA3AF", fontWeight: 500 }}
        >
            {options.map((o) => (
                <option key={o} value={o}>{o || "Select"}</option>
            ))}
        </select>
    );
}

function CountrySelect({ options, value, icon: Icon, iconColor = "#F59E0B", error = false, onChange }) {
    return (
        <div className="relative">
            {Icon && (
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
          <Icon className="h-4 w-4" style={{ color: iconColor }} />
        </span>
            )}
            <select
                value={value}
                onChange={onChange}
                className={cn(inputClass, "pl-11 pr-9", error && "expert-field-error")}
                style={{ color: value ? "#000000" : "#9CA3AF", fontWeight: 500 }}
            >
                <option value="">Select country</option>
                {options.map((country) => (
                    <option key={country} value={country}>{country}</option>
                ))}
            </select>
        </div>
    );
}

function MultiSelect({ options, selected, onToggle, error = false }) {
    return (
        <div
            className="rounded-[32px] bg-white/40 p-5 ring-1"
            style={{ borderColor: error ? "rgba(201,29,103,0.55)" : "rgba(141,180,255,0.9)" }}
        >
            <div className="flex flex-wrap gap-2">
                {options.map((o) => {
                    const active = selected.includes(o);
                    return (
                        <button
                            key={o}
                            type="button"
                            onClick={() => onToggle(o)}
                            className="rounded-full px-4 py-2 text-left text-[16px] font-semibold ring-1 transition"
                            style={{
                                background: active ? "rgba(201,29,103,0.14)" : "rgba(11,18,32,0.03)",
                                color: active ? "#A52666" : "rgba(11,18,32,0.70)",
                                borderColor: "rgba(141,180,255,0.9)",
                            }}
                        >
                            {o}
                        </button>
                    );
                })}
            </div>
            <p className="mt-3 text-sm text-[#0B1220]/55">Select one or more.</p>
            {error && <p className="mt-1 text-xs font-medium text-[#C91D67]">This field is required.</p>}
        </div>
    );
}

function FileBox({ label, note, fileName, onChange, accept, error = false }) {
    return (
        <label
            className="block rounded-3xl bg-white/40 p-4 ring-1 cursor-pointer"
            style={{ borderColor: error ? "rgba(201,29,103,0.55)" : "rgba(141,180,255,0.9)" }}
        >
            <input type="file" className="hidden" accept={accept} onChange={(e) => onChange(e.target.files?.[0] || null)} />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/70 ring-1 ring-[#8DB4FF]">
            <Upload className="h-5 w-5 text-[#34D399]" />
          </span>
                    <div className="min-w-0 flex-1">
                        <p className="text-base font-semibold text-[#1A2230]">{label}</p>
                        <p className="break-words text-sm text-[#0B1220]/55">{fileName || note}</p>
                    </div>
                </div>
                <span className="inline-flex self-start rounded-full bg-white/60 px-4 py-1.5 text-sm font-semibold text-[#0B1220]/70 ring-1 ring-[#8DB4FF] sm:shrink-0">
          {fileName ? "Change" : "Choose"}
        </span>
            </div>
        </label>
    );
}

function CheckRow({ checked, onChange, label, error = false }) {
    return (
        <label
            className={cn(
                "mb-3 flex items-center gap-3 rounded-2xl bg-white/55 px-4 py-3 ring-1 cursor-pointer",
                error ? "ring-[#C91D67]/55" : "ring-[#8DB4FF]"
            )}
        >
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#C91D67]"
            />
            <span className="text-sm text-[#1A2230]/80">{label}</span>
        </label>
    );
}

// ─── FORM WIZARD ──────────────────────────────────────────────────────────────
function FormWizard({ authUser }) {
    const [step, setStep] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [applicationId, setApplicationId] = useState(null);
    const [showStepError, setShowStepError] = useState(false);
    const [serverErrors, setServerErrors] = useState({});
    const [accessError, setAccessError] = useState(null); // null | 'not_expert' | 'not_logged_in'
    const formTopRef = useRef(null);

    const [basic, setBasic] = useState({
        fullName: authUser?.name || "",
        phone: "",
        country: "",
        orgName: authUser?.company || "",
        position: "",
        linkedin: "",
        website: ""
    });

    const [expert, setExpert] = useState({
        expertise: [],
        expertiseOther: "",
        years: "",
        roleType: "",
        roleTypeOther: "",
        availability: "",
        engagement: [],
        delivery: [],
        hasMaterial: "",
        projectsDesc: "",
        portfolio: "",
        collaborationModel: "",
    });

    const [pricing, setPricing] = useState({
        defaultCurrency: "",
        customCurrency: "",
        pricingModels: [],
        durationWeeks: "",
        totalHours: "",
        hoursPerSession: "",
        numberOfSessions: "",
        deliveryType: "",
        earlyBirdDiscount: false,
        installmentEnabled: false,
        separateCorporatePricing: false,
        certificationFeeSeparate: false,
        groupDiscountEnabled: false,
        vatMode: "",
        vatNumber: "",
        taxRegistrationCountry: ""
    });

    const [alignment, setAlignment] = useState({
        why: "",
        impact: "",
        confirm: false,
        contact: false,
        consent: false,
    });

    const [uploads, setUploads] = useState({ photo: null, cv: null });

    // ── Validation ───────────────────────────────────────────────────────────────
    const canContinue = useMemo(() => {
        if (step === 0) {
            return Boolean(
                basic.fullName && basic.phone && basic.country &&
                basic.orgName && basic.position && basic.linkedin &&
                isValidLinkedInUrl(basic.linkedin)
            );
        }
        if (step === 1) {
            const expertiseOtherValid =
                !expert.expertise.includes("Other (Specify)") || Boolean(expert.expertiseOther.trim());
            const roleTypeOtherValid =
                expert.roleType !== "Other" || Boolean(expert.roleTypeOther.trim());
            return Boolean(
                expert.expertise.length && expertiseOtherValid && expert.years &&
                expert.roleType && roleTypeOtherValid && expert.availability &&
                expert.engagement.length && expert.delivery.length &&
                expert.hasMaterial && expert.projectsDesc &&
                expert.collaborationModel && uploads.photo
            );
        }
        /* [PRICING COMMENTED OUT]
        if (step === 2) {
            const currencyValid =
                pricing.defaultCurrency &&
                (pricing.defaultCurrency !== "Custom currency (manual approval)" ||
                    pricing.customCurrency.trim().length > 0);
            return Boolean(
                currencyValid && pricing.pricingModels.length > 0 &&
                pricing.durationWeeks && pricing.totalHours &&
                pricing.hoursPerSession && pricing.numberOfSessions &&
                pricing.deliveryType && pricing.vatMode && pricing.taxRegistrationCountry
            );
        }
        */
        if (step === 2) { // Formerly step 3
            return Boolean(alignment.confirm && alignment.contact && alignment.consent);
        }
        return true;
    }, [step, basic, expert, pricing, alignment, uploads]);

    const fieldErrors = useMemo(() => {
        if (!showStepError) return {};
        const e = {};
        if (step === 0) {
            e.fullName = isBlank(basic.fullName);
            e.phone    = isBlank(basic.phone);
            e.country  = isBlank(basic.country);
            e.orgName  = isBlank(basic.orgName);
            e.position = isBlank(basic.position);
            e.linkedin = isBlank(basic.linkedin) || !isValidLinkedInUrl(basic.linkedin);
        }
        if (step === 1) {
            e.expertise          = isBlank(expert.expertise);
            e.expertiseOther     = expert.expertise.includes("Other (Specify)") && isBlank(expert.expertiseOther);
            e.years              = isBlank(expert.years);
            e.roleType           = isBlank(expert.roleType);
            e.roleTypeOther      = expert.roleType === "Other" && isBlank(expert.roleTypeOther);
            e.availability       = isBlank(expert.availability);
            e.engagement         = isBlank(expert.engagement);
            e.delivery           = isBlank(expert.delivery);
            e.hasMaterial        = isBlank(expert.hasMaterial);
            e.projectsDesc       = isBlank(expert.projectsDesc);
            e.collaborationModel = isBlank(expert.collaborationModel);
            e.photo              = !uploads.photo;
        }
        /* [PRICING COMMENTED OUT]
        if (step === 2) {
            if (pricing.defaultCurrency === "Custom currency (manual approval)")
                e.customCurrency = isBlank(pricing.customCurrency);
            e.pricingModels          = isBlank(pricing.pricingModels);
            e.durationWeeks          = isBlank(pricing.durationWeeks);
            e.totalHours             = isBlank(pricing.totalHours);
            e.hoursPerSession        = isBlank(pricing.hoursPerSession);
            e.numberOfSessions       = isBlank(pricing.numberOfSessions);
            e.deliveryType           = isBlank(pricing.deliveryType);
            e.taxRegistrationCountry = isBlank(pricing.taxRegistrationCountry);
        }
        */
        if (step === 2) { // Formerly step 3
            e.confirm = !alignment.confirm;
            e.contact = !alignment.contact;
            e.consent = !alignment.consent;
        }
        return e;
    }, [showStepError, step, basic, expert, pricing, alignment, uploads]);

    // ── Navigation ───────────────────────────────────────────────────────────────
    function next() {
        if (!canContinue) { setShowStepError(true); return; }
        setShowStepError(false);
        setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }

    function back() {
        setShowStepError(false);
        setStep((s) => Math.max(s - 1, 0));
    }

    // ── API Submit ────────────────────────────────────────────────────────────────
    async function submit() {
        if (!canContinue) { setShowStepError(true); return; }
        setLoading(true);
        setServerErrors({});

        const formData = new FormData();
        formData.append("applicantType", "Industry Expert / University Professor");

        Object.keys(basic).forEach((k) => formData.append(`basic[${k}]`, basic[k]));

        Object.keys(expert).forEach((k) => {
            if (Array.isArray(expert[k])) {
                expert[k].forEach((v, i) => formData.append(`expert[${k}][${i}]`, v));
            } else {
                formData.append(`expert[${k}]`, expert[k]);
            }
        });

        /* [PRICING COMMENTED OUT]
        Object.keys(pricing).forEach((k) => {
            if (Array.isArray(pricing[k])) {
                pricing[k].forEach((v, i) => formData.append(`pricing[${k}][${i}]`, v));
            } else {
                formData.append(
                    `pricing[${k}]`,
                    pricing[k] === true ? "1" : pricing[k] === false ? "0" : pricing[k]
                );
            }
        });
        */

        formData.append("alignment[why]",     alignment.why);
        formData.append("alignment[impact]",  alignment.impact);
        formData.append("alignment[confirm]", alignment.confirm ? "1" : "0");
        formData.append("alignment[contact]", alignment.contact ? "1" : "0");
        formData.append("alignment[consent]", alignment.consent ? "1" : "0");

        if (uploads.photo) formData.append("profile_image", uploads.photo);
        if (uploads.cv)    formData.append("cv_file", uploads.cv);

        try {
            const response = await submitExpert(formData);
            if (response.application_id) {
                setSubmitted(true);
                setApplicationId(response.application_id);
            }
        } catch (error) {
            console.error(error);
            const status = error.response?.status;
            if (status === 401) {
                setAccessError('not_logged_in');
            } else if (status === 403) {
                setAccessError('not_expert');
            } else if (error.response?.data?.errors) {
                setServerErrors(error.response.data.errors);
            } else {
                // Surface the message/error fields from 500 or unexpected responses
                const msg = error.response?.data?.message
                    || error.response?.data?.error
                    || null;
                setServerErrors({ _general: msg });
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (typeof window === "undefined" || window.innerWidth >= 640) return;
        formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [step]);

    // ── Success screen ────────────────────────────────────────────────────────────
    if (submitted) {
        return (
            <div className="py-20 text-center">
                <div className="flex justify-center mb-6">
                    <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                </div>
                <h2 className="text-3xl font-bold text-[#0B1220] mb-4">Application Received!</h2>
                <p className="text-[#0B1220]/70 mb-8 max-w-md mx-auto">
                    Thank you for applying to the Expert Network. Your application ID is{" "}
                    <span className="font-bold">#{applicationId}</span>. Our team will review your profile
                    and get back to you within 3–5 business days.
                </p>
                <Link to="/experts/dashboard" className="font-bold text-[#C91D67] hover:underline">
                    Go to Expert Dashboard
                </Link>
            </div>
        );
    }

    // ── Form render ───────────────────────────────────────────────────────────────
    return (
        <div ref={formTopRef} className="rounded-[36px] bg-[#F3F3F1] p-6 ring-1 ring-black/5 sm:p-8">
            <h1 className="text-3xl font-semibold text-[#0B1220] sm:text-4xl">
                Expert Account Registration
            </h1>
            <p className="mt-2 text-sm text-[#0B1220]/65">
                Industry Expert / University Professor application form.
            </p>

            {/* Step pills */}
            <div className="mt-6 flex flex-wrap gap-2">
                {STEPS.map((s, idx) => {
                    const active = idx === step;
                    const done   = idx < step;
                    const locked = idx > step;
                    return (
                        <button
                            key={s.key}
                            type="button"
                            disabled={locked}
                            onClick={() => {
                                if (locked) { setShowStepError(true); return; }
                                setShowStepError(false);
                                setStep(idx);
                            }}
                            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition disabled:cursor-not-allowed"
                            style={{
                                background: active
                                    ? "linear-gradient(135deg, #C91D67 0%, #D84F92 100%)"
                                    : done ? "rgba(52,211,153,0.12)" : "rgba(11,18,32,0.03)",
                                color: active ? "white" : done ? "#24B67A" : "rgba(11,18,32,0.55)",
                                borderColor: "rgba(141,180,255,0.9)",
                                opacity: locked ? 0.6 : 1,
                            }}
                        >
                            <CheckCircle2 className="h-4 w-4" />
                            {s.label}
                        </button>
                    );
                })}
            </div>

            {/* Access error banners */}
            {accessError === 'not_logged_in' && (
                <div className="mt-4 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-300 text-sm text-amber-800">
                    <strong>You are not logged in.</strong> Please{" "}
                    <a href="/login" className="underline font-semibold">sign in</a>{" "}or{" "}
                    <a href="/register" className="underline font-semibold">create an account</a>{" "}
                    to submit your expert application.
                </div>
            )}
            {accessError === 'not_expert' && (
                <div className="mt-4 rounded-2xl bg-red-50 p-4 ring-1 ring-red-200 text-sm text-red-700">
                    <strong>Access denied.</strong> Your account is not registered as an Expert account.
                    Please{" "}
                    <a href="/register" className="underline font-semibold">register a new Expert account</a>{" "}
                    or contact support if you believe this is an error.
                </div>
            )}

            {/* Server validation error banner */}
            {Object.keys(serverErrors).length > 0 && (
                <div className="mt-4 rounded-2xl bg-red-50 p-4 ring-1 ring-red-200 text-sm text-red-700">
                    <strong className="block mb-2">Submission failed. Please fix the following:</strong>
                    {serverErrors._general !== undefined ? (
                        <p>{serverErrors._general || "An unexpected error occurred. Please try again or contact support."}</p>
                    ) : (
                        <ul className="list-disc list-inside space-y-1">
                            {Object.entries(serverErrors).map(([field, messages]) => {
                                const label = field
                                    .replace(/^(basic|expert|alignment|pricing)\[?\.?/, "")
                                    .replace(/\].*$/, "")
                                    .replace(/_/g, " ")
                                    .replace(/([a-z])([A-Z])/g, "$1 $2")
                                    .toLowerCase()
                                    .replace(/^\w/, (c) => c.toUpperCase());
                                const msgs = Array.isArray(messages) ? messages : [messages];
                                return msgs.map((msg, i) => (
                                    <li key={`${field}-${i}`}>
                                        <span className="font-semibold">{label}:</span> {msg}
                                    </li>
                                ));
                            })}
                        </ul>
                    )}
                </div>
            )}

            <div className="mt-7">

                {/* ── Step 0: Basic Info ── */}
                {step === 0 && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field label="Full Name" required error={fieldErrors.fullName}>
                            <Input error={fieldErrors.fullName} icon={UserRound} iconColor="#A78BFA"
                                   placeholder="ex: John Doe" value={basic.fullName}
                                   onChange={(e) => setBasic({ ...basic, fullName: e.target.value })} />
                        </Field>

                        <Field label="Phone Number" required error={fieldErrors.phone}>
                            <Input error={fieldErrors.phone} type="tel" inputMode="tel"
                                   icon={Phone} iconColor="#34D399" placeholder="ex: +49 151 23456789"
                                   value={basic.phone}
                                   onChange={(e) => setBasic({ ...basic, phone: sanitizePhoneInput(e.target.value) })} />
                        </Field>

                        <Field label="Country of Residence" required error={fieldErrors.country}>
                            <CountrySelect
                                error={fieldErrors.country} icon={MapPin} iconColor="#F59E0B"
                                value={basic.country} options={COUNTRY_LIST}
                                onChange={(e) => {
                                    const country = e.target.value;
                                    const phoneCode = COUNTRY_PHONE_CODES[country];
                                    setBasic((prev) => ({
                                        ...prev,
                                        country,
                                        phone:
                                            !prev.phone.trim() || isOnlyCountryCode(prev.phone, prev.country)
                                                ? (phoneCode ? `${phoneCode} ` : "")
                                                : prev.phone,
                                    }));
                                }}
                            />
                        </Field>

                        <Field label="Organization Name" required error={fieldErrors.orgName}>
                            <Input error={fieldErrors.orgName} icon={Building2} iconColor="#22D3EE"
                                   placeholder="ex: Berlin Tech University" value={basic.orgName}
                                   onChange={(e) => setBasic({ ...basic, orgName: e.target.value })} />
                        </Field>

                        <Field label="Current Position / Title" required error={fieldErrors.position}>
                            <Input error={fieldErrors.position} icon={Briefcase} iconColor="#34D399"
                                   placeholder="ex: Senior Data Scientist" value={basic.position}
                                   onChange={(e) => setBasic({ ...basic, position: e.target.value })} />
                        </Field>

                        <Field label="LinkedIn Profile URL" required error={fieldErrors.linkedin}
                               errorMessage="Enter a valid LinkedIn URL.">
                            <Input error={fieldErrors.linkedin} type="url" spellCheck={false}
                                   icon={LinkIcon} iconColor="#A78BFA"
                                   placeholder="ex: https://linkedin.com/in/johndoe"
                                   value={basic.linkedin}
                                   onChange={(e) => {
                                       if (!isAllowedLinkedInInput(e.target.value)) return;
                                       setBasic({ ...basic, linkedin: e.target.value });
                                   }} />
                        </Field>

                        <Field label="Company / University Website">
                            <Input type="url" spellCheck={false} icon={Globe2} iconColor="#F59E0B"
                                   placeholder="ex: https://example.org" value={basic.website}
                                   onChange={(e) => setBasic({ ...basic, website: e.target.value })} />
                        </Field>
                    </div>
                )}

                {/* ── Step 1: Expert Profile ── */}
                {step === 1 && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field label="Primary area of expertise" required hint="Multi-select"
                               className="sm:col-span-2" error={fieldErrors.expertise}>
                            <MultiSelect error={fieldErrors.expertise} options={EXPERTISE_OPTIONS}
                                         selected={expert.expertise}
                                         onToggle={(v) => setExpert((p) => ({
                                             ...p,
                                             expertise: p.expertise.includes(v)
                                                 ? p.expertise.filter((x) => x !== v)
                                                 : [...p.expertise, v],
                                         }))} />
                        </Field>

                        {expert.expertise.includes("Other (Specify)") && (
                            <Field label="Other expertise (please specify)" required
                                   className="sm:col-span-2" error={fieldErrors.expertiseOther}>
                                <Input error={fieldErrors.expertiseOther} icon={Briefcase} iconColor="#A78BFA"
                                       placeholder="ex: Quantum Computing" value={expert.expertiseOther}
                                       onChange={(e) => setExpert({ ...expert, expertiseOther: e.target.value })} />
                            </Field>
                        )}

                        <Field label="Years of professional experience" required error={fieldErrors.years}>
                            <SelectField error={fieldErrors.years} value={expert.years}
                                         onChange={(e) => setExpert({ ...expert, years: e.target.value })}
                                         options={["", "3-5", "5-10", "10-15", "15+"]} />
                        </Field>

                        <Field label="Role type" required error={fieldErrors.roleType}>
                            <SelectField error={fieldErrors.roleType} value={expert.roleType}
                                         onChange={(e) => setExpert({ ...expert, roleType: e.target.value })}
                                         options={["", "Industry Professional", "University Professor", "Consultant", "Executive", "Founder", "Other"]} />
                        </Field>

                        {expert.roleType === "Other" && (
                            <Field label="Other role type (please specify)" required error={fieldErrors.roleTypeOther}>
                                <Input error={fieldErrors.roleTypeOther} icon={Briefcase} iconColor="#A78BFA"
                                       placeholder="ex: Research Architect" value={expert.roleTypeOther}
                                       onChange={(e) => setExpert({ ...expert, roleTypeOther: e.target.value })} />
                            </Field>
                        )}

                        <Field label="Weekly availability (hours)" required error={fieldErrors.availability}>
                            <SelectField error={fieldErrors.availability} value={expert.availability}
                                         onChange={(e) => setExpert({ ...expert, availability: e.target.value })}
                                         options={["", "2-4 Hours", "4-8 Hours", "8-12 Hours", "12+ Hours"]} />
                        </Field>

                        <Field label="Preferred engagement type" required hint="Multi-select"
                               className="sm:col-span-2" error={fieldErrors.engagement}>
                            <MultiSelect error={fieldErrors.engagement} options={ENGAGEMENT_OPTIONS}
                                         selected={expert.engagement}
                                         onToggle={(v) => setExpert((p) => ({
                                             ...p,
                                             engagement: p.engagement.includes(v)
                                                 ? p.engagement.filter((x) => x !== v)
                                                 : [...p.engagement, v],
                                         }))} />
                        </Field>

                        <Field label="Delivery preference" required hint="Multi-select"
                               className="sm:col-span-2" error={fieldErrors.delivery}>
                            <MultiSelect error={fieldErrors.delivery}
                                         options={["Online", "Hybrid", "Onsite (Europe)", "Onsite (MENA)"]}
                                         selected={expert.delivery}
                                         onToggle={(v) => setExpert((p) => ({
                                             ...p,
                                             delivery: p.delivery.includes(v)
                                                 ? p.delivery.filter((x) => x !== v)
                                                 : [...p.delivery, v],
                                         }))} />
                        </Field>

                        <Field label="Do you have existing training material?" required error={fieldErrors.hasMaterial}>
                            <SelectField error={fieldErrors.hasMaterial} value={expert.hasMaterial}
                                         onChange={(e) => setExpert({ ...expert, hasMaterial: e.target.value })}
                                         options={["", "Yes", "No", "Partially"]} />
                        </Field>

                        <Field label="Key projects (short description)" required
                               className="sm:col-span-2" error={fieldErrors.projectsDesc}>
              <textarea rows={4} value={expert.projectsDesc}
                        onChange={(e) => {
                            const v = e.target.value;
                            setExpert({ ...expert, projectsDesc: v.length > 300 ? v.slice(0, 300) : v });
                        }}
                        maxLength={300}
                        placeholder="Short description of key projects"
                        className={cn(textareaClass, fieldErrors.projectsDesc && "expert-field-error")} />
                            <p className="mt-1 text-xs text-[#0B1220]/60">{expert.projectsDesc.length} / 300 characters</p>
                        </Field>

                        <Field label="Portfolio / personal website URL">
                            <Input type="url" spellCheck={false} icon={Globe2} iconColor="#34D399"
                                   placeholder="https://..." value={expert.portfolio}
                                   onChange={(e) => setExpert({ ...expert, portfolio: e.target.value })} />
                        </Field>

                        <Field label="Preferred collaboration model" required error={fieldErrors.collaborationModel}>
                            <SelectField error={fieldErrors.collaborationModel} value={expert.collaborationModel}
                                         onChange={(e) => setExpert({ ...expert, collaborationModel: e.target.value })}
                                         options={["", "Per Program", "Per Hour"]} />
                        </Field>

                        <Field label="Uploads" required className="sm:col-span-2"
                               error={fieldErrors.photo} errorMessage="Professional photo is required.">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <FileBox error={fieldErrors.photo} label="Upload Professional Photo"
                                         note="Required — JPG, PNG, GIF · Max 5MB" fileName={uploads.photo?.name}
                                         accept="image/jpeg,image/png,image/gif,.jpg,.jpeg,.png,.gif"
                                         onChange={(file) => setUploads({ ...uploads, photo: file })} />
                                <FileBox label="Upload CV (PDF / DOC)" note="Optional — PDF, DOC, DOCX · Max 10MB"
                                         accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                         fileName={uploads.cv?.name}
                                         onChange={(file) => setUploads({ ...uploads, cv: file })} />
                            </div>
                        </Field>
                    </div>
                )}

                {/* ── Step 2: Pricing & Monetization (COMMENTED OUT) ── */}
                {/* 
                {step === 2 && (
                    <div className="space-y-5">
                        <div className="rounded-3xl bg-white/60 p-4 ring-1 ring-black/10">
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0B1220]">
                                <CircleDollarSign className="h-4 w-4 text-[#22D3EE]" />
                                Default Currency
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field label="Currency" required>
                                    <SelectField value={pricing.defaultCurrency}
                                                 onChange={(e) => setPricing({ ...pricing, defaultCurrency: e.target.value })}
                                                 options={["", ...CURRENCIES]} />
                                </Field>
                                {pricing.defaultCurrency === "Custom currency (manual approval)" && (
                                    <Field label="Custom Currency Code" required error={fieldErrors.customCurrency}>
                                        <Input error={fieldErrors.customCurrency} icon={Coins} iconColor="#A78BFA"
                                               placeholder="ex: JOD" value={pricing.customCurrency}
                                               onChange={(e) => setPricing({ ...pricing, customCurrency: e.target.value })} />
                                    </Field>
                                )}
                            </div>
                        </div>

                        <div className="rounded-3xl bg-white/60 p-4 ring-1 ring-black/10">
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0B1220]">
                                <FileSpreadsheet className="h-4 w-4 text-[#F59E0B]" />
                                Pricing Model Options
                            </div>
                            <MultiSelect error={fieldErrors.pricingModels} options={PRICING_MODELS}
                                         selected={pricing.pricingModels}
                                         onToggle={(v) => setPricing((p) => ({
                                             ...p,
                                             pricingModels: p.pricingModels.includes(v)
                                                 ? p.pricingModels.filter((x) => x !== v)
                                                 : [...p.pricingModels, v],
                                         }))} />
                        </div>

                        <div className="rounded-3xl bg-white/60 p-4 ring-1 ring-black/10">
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0B1220]">
                                <Clock3 className="h-4 w-4 text-[#34D399]" />
                                Duration Definition
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                                {[
                                    { key: "durationWeeks",    label: "Duration (weeks)", placeholder: "e.g. 8"  },
                                    { key: "totalHours",       label: "Total hours",      placeholder: "e.g. 40" },
                                    { key: "hoursPerSession",  label: "Hours / session",  placeholder: "e.g. 2"  },
                                    { key: "numberOfSessions", label: "No. of sessions",  placeholder: "e.g. 20" },
                                ].map(({ key, label, placeholder }) => (
                                    <Field key={key} label={label} required error={fieldErrors[key]}>
                                        <Input error={fieldErrors[key]} inputMode="numeric" icon={Clock3} iconColor="#34D399"
                                               placeholder={placeholder} value={pricing[key]}
                                               onChange={(e) => setPricing({ ...pricing, [key]: sanitizeDigits(e.target.value) })} />
                                    </Field>
                                ))}
                                <Field label="Delivery type" required error={fieldErrors.deliveryType}>
                                    <SelectField error={fieldErrors.deliveryType} value={pricing.deliveryType}
                                                 onChange={(e) => setPricing({ ...pricing, deliveryType: e.target.value })}
                                                 options={["", ...DELIVERY_TYPES]} />
                                </Field>
                            </div>
                        </div>

                        <div className="rounded-3xl bg-white/60 p-4 ring-1 ring-black/10">
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0B1220]">
                                <Briefcase className="h-4 w-4 text-[#A78BFA]" />
                                Advanced Pricing Options
                            </div>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {[
                                    { key: "earlyBirdDiscount",        label: "Early bird discount" },
                                    { key: "installmentEnabled",       label: "Installment payment enabled" },
                                    { key: "separateCorporatePricing", label: "Corporate pricing separate from public pricing" },
                                    { key: "certificationFeeSeparate", label: "Certification fee included or separate" },
                                    { key: "groupDiscountEnabled",     label: "Group discount enabled" },
                                ].map(({ key, label }) => (
                                    <CheckRow key={key} checked={pricing[key]}
                                              onChange={(v) => setPricing({ ...pricing, [key]: v })} label={label} />
                                ))}
                            </div>
                        </div>

                        <div className="rounded-3xl bg-white/60 p-4 ring-1 ring-black/10">
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0B1220]">
                                <ReceiptText className="h-4 w-4 text-[#22D3EE]" />
                                Tax Handling
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field label="VAT handling" required>
                                    <SelectField value={pricing.vatMode}
                                                 onChange={(e) => setPricing({ ...pricing, vatMode: e.target.value })}
                                                 options={["", "VAT included in price", "VAT excluded"]} />
                                </Field>
                                <Field label="VAT number (optional)">
                                    <Input icon={ReceiptText} iconColor="#22D3EE" placeholder="Optional VAT number"
                                           value={pricing.vatNumber}
                                           onChange={(e) => setPricing({ ...pricing, vatNumber: e.target.value })} />
                                </Field>
                                <Field label="Country of tax registration" required error={fieldErrors.taxRegistrationCountry}>
                                    <Input error={fieldErrors.taxRegistrationCountry} icon={MapPin} iconColor="#F59E0B"
                                           placeholder="Country" value={pricing.taxRegistrationCountry}
                                           onChange={(e) => setPricing({ ...pricing, taxRegistrationCountry: e.target.value })} />
                                </Field>
                            </div>
                        </div>
                    </div>
                )}
                */}

                {/* ── Step 3: Alignment ── */}
                {step === 2 && (
                    <div className="space-y-4">
                        <Field label="Why do you want to collaborate with Praktix?">
              <textarea rows={4} value={alignment.why}
                        onChange={(e) => setAlignment({ ...alignment, why: e.target.value })}
                        placeholder="Explain motivation and collaboration goals."
                        className={textareaClass} />
                        </Field>
                        <Field label="What impact do you want to create?">
              <textarea rows={4} value={alignment.impact}
                        onChange={(e) => setAlignment({ ...alignment, impact: e.target.value })}
                        placeholder="Describe the impact you want to achieve (outcomes)."
                        className={textareaClass} />
                        </Field>
                        <div className={cn(
                            "rounded-3xl bg-white/60 p-4 ring-1",
                            fieldErrors.confirm || fieldErrors.contact || fieldErrors.consent
                                ? "ring-[#C91D67]/50" : "ring-black/10"
                        )}>
                            <CheckRow error={fieldErrors.confirm} checked={alignment.confirm}
                                      onChange={(v) => setAlignment({ ...alignment, confirm: v })}
                                      label="I confirm the information provided is accurate. *" />
                            <CheckRow error={fieldErrors.contact} checked={alignment.contact}
                                      onChange={(v) => setAlignment({ ...alignment, contact: v })}
                                      label="I agree to be contacted regarding partnership opportunities. *" />
                            <CheckRow error={fieldErrors.consent} checked={alignment.consent}
                                      onChange={(v) => setAlignment({ ...alignment, consent: v })}
                                      label="I consent to data processing in accordance with the privacy policy. *" />
                        </div>
                    </div>
                )}

                {/* ── Step 4: Review ── */}
                {step === 3 && (
                    <div className="rounded-3xl bg-white/60 p-6 ring-1 ring-black/10 space-y-2 text-sm text-[#0B1220]/80">
                        <p><strong>Name:</strong> {basic.fullName || "--"}</p>
                        <p><strong>Organization:</strong> {basic.orgName || "--"} — {basic.position || "--"}</p>
                        <p><strong>Country:</strong> {basic.country || "--"}</p>
                        <p><strong>LinkedIn:</strong> {basic.linkedin || "--"}</p>
                        <p><strong>Expertise:</strong> {expert.expertise.join(", ") || "--"}</p>
                        <p><strong>Role:</strong> {expert.roleType || "--"} · {expert.years || "--"} yrs exp</p>
                        <p><strong>Engagement:</strong> {expert.engagement.join(", ") || "--"}</p>
                        <p><strong>Delivery:</strong> {expert.delivery.join(", ") || "--"}</p>
                        <p><strong>Collaboration:</strong> {expert.collaborationModel || "--"}</p>
                        {/* [PRICING COMMENTED OUT]
                        <p><strong>Currency:</strong> {pricing.defaultCurrency || "--"}</p>
                        <p><strong>Pricing Models:</strong> {pricing.pricingModels.join(", ") || "--"}</p>
                        <p><strong>Duration:</strong> {pricing.durationWeeks || "--"} weeks / {pricing.totalHours || "--"} hrs total</p>
                        <p><strong>Delivery Type:</strong> {pricing.deliveryType || "--"}</p>
                        <p><strong>Tax:</strong> {pricing.vatMode || "--"} · {pricing.taxRegistrationCountry || "--"}</p>
                        */}
                        <p><strong>Photo:</strong> {uploads.photo ? uploads.photo.name : "None"}</p>
                        <p><strong>CV:</strong> {uploads.cv ? uploads.cv.name : "None"}</p>
                        <div className="rounded-2xl bg-[#0B1220]/5 p-4 mt-4">
                            <span className="font-bold">Almost there!</span> Please review your details. By
                            submitting, you become part of our active expert candidate pool.
                        </div>
                    </div>
                )}
            </div>

            {/* ── Navigation bar ── */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <a href="/experts/value-proposition"
                   className="text-sm font-semibold text-[#0B1220]/70 hover:text-[#0B1220]">
                    Back to value proposition
                </a>
                <div className="flex items-center gap-2">
                    <button type="button" onClick={back} disabled={step === 0 || loading}
                            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ring-1 disabled:opacity-40"
                            style={{ borderColor: "rgba(141,180,255,0.9)", color: "rgba(11,18,32,0.75)" }}>
                        <ChevronLeft className="h-4 w-4" />
                        Back
                    </button>

                    {step < STEPS.length - 1 ? (
                        <button type="button" onClick={next} disabled={loading}
                                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
                                style={{ background: "linear-gradient(135deg, #C91D67 0%, #D84F92 100%)" }}>
                            Continue
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    ) : (
                        <button type="button" onClick={submit} disabled={loading}
                                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white disabled:opacity-45"
                                style={{ background: "linear-gradient(135deg, #C91D67 0%, #D84F92 100%)" }}>
                            {loading ? "Submitting…" : "Submit Application"}
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─── PAGE SHELL ───────────────────────────────────────────────────────────────
export default function ExpertsRegisterPage() {
    const navigate = useNavigate();
    const authData = JSON.parse(localStorage.getItem("app_auth") || "null");
    const isLoggedIn = !!authData?.user;
    const userRole   = authData?.user?.role || authData?.user?.roles?.[0]?.name;
    const isExpert   = userRole === "expert";

    useEffect(() => {
        if (!isLoggedIn) {
            // Not logged in → send to portal with redirect back here after auth
            navigate("/portal?mode=register&redirect=/experts/register&role=expert");
            return;
        }
        if (!isExpert) {
            // Logged in as a non-expert (e.g. student) → send to student portal
            navigate("/portal");
        }
    }, [isLoggedIn, isExpert, navigate]);

    // Render nothing while redirecting
    if (!isLoggedIn || !isExpert) return null;

    return (
        <div
            className="expert-register-page min-h-screen px-4 py-8 sm:px-6"
            style={{ background: THEME.sand }}
        >
            <div className="mx-auto max-w-7xl">
                <FormWizard authUser={authData.user} />
            </div>

            <style>{`
        .expert-register-page input:not([type="file"]):not([type="checkbox"]),
        .expert-register-page textarea,
        .expert-register-page select {
          color: #000000 !important;
          -webkit-text-fill-color: #000000 !important;
          opacity: 1 !important;
          caret-color: #000000 !important;
        }
        .expert-register-page input:not([type="file"]):not([type="checkbox"]) {
          width: 100%;
          padding: 10px;
          margin: 8px 0;
          border: 2px solid #ccc;
          border-radius: 6px;
          font-size: 14px;
          background-color: #fdfdfd;
          transition: all 0.3s ease;
        }
        .expert-register-page input.pl-11 {
          padding-left: 44px !important;
        }
        .expert-register-page input::placeholder,
        .expert-register-page textarea::placeholder {
          color: #b8c0cc !important;
          font-style: normal;
          opacity: 1 !important;
        }
        .expert-register-page input:not([type="file"]):not([type="checkbox"]):focus {
          border-color: #4a90e2;
          background-color: #eef6ff;
          outline: none;
          box-shadow: 0 0 6px rgba(74, 144, 226, 0.4);
        }
        .expert-register-page .expert-field-error {
          border-color: #c91d67 !important;
          box-shadow: 0 0 0 1px rgba(201, 29, 103, 0.2) !important;
        }
        .expert-register-page .expert-field-error:focus {
          border-color: #c91d67 !important;
          background-color: #fff7fb !important;
          box-shadow: 0 0 0 3px rgba(201, 29, 103, 0.18) !important;
        }
        .expert-register-page input:-webkit-autofill,
        .expert-register-page input:-webkit-autofill:hover,
        .expert-register-page input:-webkit-autofill:focus {
          -webkit-text-fill-color: #000000 !important;
          box-shadow: 0 0 0px 1000px #ffffff inset !important;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>
        </div>
    );
}