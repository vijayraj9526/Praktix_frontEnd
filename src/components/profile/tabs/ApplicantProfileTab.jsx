import React, { useState, useEffect } from "react";
import { User, Mail, Phone, MapPin, Briefcase, Globe, Upload, AlertCircle, CheckCircle } from "lucide-react";
import { getApplicantProfile, createApplicantProfile, updateApplicantProfile, uploadApplicantCv } from "../../../api/services";
import { useAuth } from "../../../context/AuthContext";

const ACCENT = "#C51F5D";
const DEEP = "#141D26";

const STATUS_OPTIONS = ["student", "graduate", "professional", "researcher", "professor", "job_seeker"];
const EDUCATION_LEVELS = ["high_school", "bachelor", "master", "phd", "vocational", "other"];
const WORK_MODES = ["remote", "onsite", "hybrid", "flexible"];
const GERMAN_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2", "native"];

function Field({ label, icon: Icon, type = "text", value, onChange, disabled, options, placeholder }) {
  const cls = "w-full rounded-2xl py-3.5 text-sm font-semibold outline-none transition-all";
  const style = {
    background: "rgba(0,0,0,0.05)",
    paddingLeft: Icon ? "2.75rem" : "1.25rem",
    paddingRight: "1.25rem",
    color: DEEP,
    opacity: disabled ? 0.55 : 1,
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-wider ml-1" style={{ color: DEEP, opacity: 0.5 }}>{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: DEEP, opacity: 0.35 }} />}
        {options ? (
          <select value={value || ""} onChange={onChange} disabled={disabled} className={cls} style={style}>
            <option value="">— Select —</option>
            {options.map((o) => <option key={o} value={o} className="capitalize">{o.replace(/_/g, " ")}</option>)}
          </select>
        ) : (
          <input type={type} value={value || ""} onChange={onChange} disabled={disabled} placeholder={placeholder} className={cls} style={style} />
        )}
      </div>
    </div>
  );
}

function TagInput({ label, tags, onChange, disabled, placeholder }) {
  const [draft, setDraft] = useState("");

  function add() {
    const val = draft.trim();
    if (val && !tags.includes(val)) onChange([...tags, val]);
    setDraft("");
  }

  function remove(tag) {
    onChange(tags.filter((t) => t !== tag));
  }

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-wider ml-1" style={{ color: DEEP, opacity: 0.5 }}>{label}</label>
      <div className="rounded-2xl p-3 min-h-[46px] flex flex-wrap gap-1.5" style={{ background: "rgba(0,0,0,0.05)" }}>
        {tags.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: `${ACCENT}20`, color: ACCENT }}>
            {tag}
            {!disabled && <button onClick={() => remove(tag)} className="opacity-60 hover:opacity-100">✕</button>}
          </span>
        ))}
        {!disabled && (
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === ",") && (e.preventDefault(), add())}
            placeholder={placeholder || "Type and press Enter"}
            className="flex-1 min-w-24 bg-transparent text-sm outline-none"
            style={{ color: DEEP }}
          />
        )}
      </div>
    </div>
  );
}

export default function ApplicantProfileTab() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState(null);
  const [cvFile, setCvFile] = useState(null);
  const [cvUploading, setCvUploading] = useState(false);
  const [form, setForm] = useState({
    full_name: "", email: "", phone: "", country: "", city: "", nationality: "",
    date_of_birth: "", current_status: "", current_role: "", institution: "",
    department: "", education_level: "", years_experience: "", industry: "",
    skills: [], languages: [], linkedin_url: "", portfolio_url: "", github_url: "",
    interested_in: [], preferred_country: "", preferred_work_mode: "", preferred_industry: "",
  });

  useEffect(() => {
    getApplicantProfile()
      .then((p) => { setProfile(p); setForm(toForm(p)); })
      .catch(() => {
        // No profile yet — pre-fill from user account
        setForm((f) => ({ ...f, full_name: user?.first_name ? `${user.first_name} ${user.last_name || ""}`.trim() : "", email: user?.email || "" }));
      })
      .finally(() => setLoading(false));
  }, []);

  function toForm(p) {
    return {
      full_name: p.full_name || "", email: p.email || "", phone: p.phone || "",
      country: p.country || "", city: p.city || "", nationality: p.nationality || "",
      date_of_birth: p.date_of_birth || "", current_status: p.current_status || "",
      current_role: p.current_role || "", institution: p.institution || "",
      department: p.department || "", education_level: p.education_level || "",
      years_experience: p.years_experience ?? "", industry: p.industry || "",
      skills: Array.isArray(p.skills) ? p.skills : (p.skills ? JSON.parse(p.skills) : []),
      languages: Array.isArray(p.languages) ? p.languages : (p.languages ? JSON.parse(p.languages) : []),
      linkedin_url: p.linkedin_url || "", portfolio_url: p.portfolio_url || "", github_url: p.github_url || "",
      interested_in: Array.isArray(p.interested_in) ? p.interested_in : (p.interested_in ? JSON.parse(p.interested_in) : []),
      preferred_country: p.preferred_country || "", preferred_work_mode: p.preferred_work_mode || "",
      preferred_industry: p.preferred_industry || "",
    };
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFlash(null);
    try {
      const payload = { ...form };
      if (profile) {
        const updated = await updateApplicantProfile(payload);
        setProfile(updated);
      } else {
        const created = await createApplicantProfile(payload);
        setProfile(created);
      }
      setEditing(false);
      setFlash({ type: "success", msg: "Profile saved." });
    } catch (err) {
      setFlash({ type: "error", msg: err?.response?.data?.message || "Failed to save." });
    } finally {
      setSaving(false);
      setTimeout(() => setFlash(null), 4000);
    }
  }

  async function handleCvUpload() {
    if (!cvFile) return;
    setCvUploading(true);
    try {
      const fd = new FormData();
      fd.append("cv_file", cvFile);
      const res = await uploadApplicantCv(fd);
      setProfile((p) => ({ ...p, cv_file: res.cv_file }));
      setCvFile(null);
      setFlash({ type: "success", msg: "CV uploaded." });
    } catch (err) {
      setFlash({ type: "error", msg: err?.response?.data?.message || "Upload failed." });
    } finally {
      setCvUploading(false);
      setTimeout(() => setFlash(null), 4000);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: ACCENT, borderTopColor: "transparent" }} />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold" style={{ color: DEEP }}>Applicant Profile</h2>
          <p className="text-sm mt-0.5" style={{ color: "rgba(20,29,38,0.5)" }}>
            {profile ? "Your talent profile used for job, training and Ausbildung applications." : "Complete your profile to apply for opportunities."}
          </p>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)} className="px-4 py-2 rounded-xl text-sm font-bold text-white" style={{ background: ACCENT }}>
            {profile ? "Edit" : "Create Profile"}
          </button>
        )}
      </div>

      {flash && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold ${flash.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
          {flash.type === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {flash.msg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Personal */}
        <Section title="Personal Information">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Full Name *" icon={User} value={form.full_name} onChange={set("full_name")} disabled={!editing} />
            <Field label="Email *" icon={Mail} value={form.email} onChange={set("email")} disabled={!editing} />
            <Field label="Phone" icon={Phone} value={form.phone} onChange={set("phone")} disabled={!editing} />
            <Field label="Date of Birth" type="date" value={form.date_of_birth} onChange={set("date_of_birth")} disabled={!editing} />
            <Field label="Country" icon={MapPin} value={form.country} onChange={set("country")} disabled={!editing} />
            <Field label="City" value={form.city} onChange={set("city")} disabled={!editing} />
            <Field label="Nationality" icon={Globe} value={form.nationality} onChange={set("nationality")} disabled={!editing} />
          </div>
        </Section>

        {/* Professional */}
        <Section title="Professional Status">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Current Status" options={STATUS_OPTIONS} value={form.current_status} onChange={set("current_status")} disabled={!editing} />
            <Field label="Current Role / Title" icon={Briefcase} value={form.current_role} onChange={set("current_role")} disabled={!editing} />
            <Field label="Institution / Company" value={form.institution} onChange={set("institution")} disabled={!editing} />
            <Field label="Department / Faculty" value={form.department} onChange={set("department")} disabled={!editing} />
            <Field label="Education Level" options={EDUCATION_LEVELS} value={form.education_level} onChange={set("education_level")} disabled={!editing} />
            <Field label="Years of Experience" type="number" value={form.years_experience} onChange={set("years_experience")} disabled={!editing} />
            <Field label="Industry" value={form.industry} onChange={set("industry")} disabled={!editing} />
          </div>
        </Section>

        {/* Skills */}
        <Section title="Skills & Languages">
          <div className="space-y-4">
            <TagInput label="Skills" tags={form.skills} onChange={(v) => setForm((f) => ({ ...f, skills: v }))} disabled={!editing} placeholder="e.g. Python, React…" />
            <TagInput label="Languages" tags={form.languages} onChange={(v) => setForm((f) => ({ ...f, languages: v }))} disabled={!editing} placeholder="e.g. German B2, English C1…" />
          </div>
        </Section>

        {/* Links */}
        <Section title="Links">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="LinkedIn" icon={Globe} value={form.linkedin_url} onChange={set("linkedin_url")} disabled={!editing} placeholder="https://linkedin.com/in/…" />
            <Field label="Portfolio" icon={Globe} value={form.portfolio_url} onChange={set("portfolio_url")} disabled={!editing} placeholder="https://…" />
            <Field label="GitHub" icon={Globe} value={form.github_url} onChange={set("github_url")} disabled={!editing} placeholder="https://github.com/…" />
          </div>
        </Section>

        {/* Preferences */}
        <Section title="Preferences">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Preferred Country" value={form.preferred_country} onChange={set("preferred_country")} disabled={!editing} />
            <Field label="Preferred Work Mode" options={WORK_MODES} value={form.preferred_work_mode} onChange={set("preferred_work_mode")} disabled={!editing} />
            <Field label="Preferred Industry" value={form.preferred_industry} onChange={set("preferred_industry")} disabled={!editing} />
          </div>
          <div className="mt-4">
            <TagInput label="Interested In" tags={form.interested_in} onChange={(v) => setForm((f) => ({ ...f, interested_in: v }))} disabled={!editing} placeholder="e.g. Internship, Ausbildung…" />
          </div>
        </Section>

        {editing && (
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60" style={{ background: ACCENT }}>
              {saving ? "Saving…" : "Save Profile"}
            </button>
            <button type="button" onClick={() => { setEditing(false); if (profile) setForm(toForm(profile)); }} className="px-6 py-2.5 rounded-xl text-sm font-semibold" style={{ color: DEEP, background: "rgba(0,0,0,0.06)" }}>
              Cancel
            </button>
          </div>
        )}
      </form>

      {/* CV upload */}
      {profile && (
        <Section title="CV / Resume">
          <div className="flex items-center gap-4 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer px-4 py-2.5 rounded-xl text-sm font-semibold" style={{ background: "rgba(0,0,0,0.05)", color: DEEP }}>
              <Upload className="w-4 h-4" />
              {cvFile ? cvFile.name : "Choose file (PDF, max 5 MB)"}
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setCvFile(e.target.files[0])} />
            </label>
            {cvFile && (
              <button onClick={handleCvUpload} disabled={cvUploading} className="px-4 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60" style={{ background: ACCENT }}>
                {cvUploading ? "Uploading…" : "Upload"}
              </button>
            )}
            {profile.cv_file && !cvFile && (
              <span className="text-sm" style={{ color: "rgba(20,29,38,0.5)" }}>
                CV on file ✓
              </span>
            )}
          </div>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="rounded-2xl p-6 space-y-4" style={{ background: "rgba(0,0,0,0.03)", border: "1px solid rgba(0,0,0,0.06)" }}>
      <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: DEEP, opacity: 0.5 }}>{title}</h3>
      {children}
    </div>
  );
}
