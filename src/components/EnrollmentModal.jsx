import React, { useState } from "react";
import { X, ChevronRight, Loader } from "lucide-react";
import { createEnrollment } from "../api/services";
import PhoneDialInput from "./ui/PhoneDialInput";
import CountrySelect from "./ui/CountrySelect";
import { COUNTRY_BY_NAME } from "../data/countries";

const ACCENT = "#C51F5D";

const FIELD = ({ label, error, children }) => (
  <div>
    <label className="block text-xs font-bold mb-1" style={{ color: "#243447", opacity: 0.7 }}>
      {label}
    </label>
    {children}
    {error && <p className="text-xs mt-1" style={{ color: ACCENT }}>{error}</p>}
  </div>
);

const inputCls =
  "w-full rounded-xl px-3 py-2.5 text-sm border focus:outline-none transition";
const inputStyle = {
  background: "rgba(36,52,71,0.04)",
  border: "1.5px solid rgba(36,52,71,0.12)",
  color: "#141D26",
};

export default function EnrollmentModal({ program, onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    full_name: "",
    dialCode: "",
    phone: "",
    country: "",
    persona: "",
    academic_year: "",
    specialization: "",
    track: "",
    motivation: "",
    linkedin: "",
    start_timeline: "",
    payment_plan: "",
  });

  function set(field, value) {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: "" }));
  }

  function validateStep1() {
    const e = {};
    if (!form.full_name.trim()) e.full_name = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.country.trim()) e.country = "Required";
    if (!form.persona) e.persona = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validateStep2() {
    const e = {};
    if (!form.start_timeline.trim()) e.start_timeline = "Required";
    if (!form.payment_plan) e.payment_plan = "Required";
    if (form.motivation && form.motivation.length > 0 && form.motivation.length < 50)
      e.motivation = "At least 50 characters if provided";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validateStep2()) return;
    setSubmitting(true);
    setServerError("");
    try {
      const { dialCode, ...rest } = form;
      const payload = {
        ...rest,
        phone: dialCode && form.phone ? `${dialCode} ${form.phone}` : form.phone,
        program_id: program.id,
      };
      const result = await createEnrollment(payload);
      onSuccess?.(result);
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setErrors(data.errors);
      else setServerError(data?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[28px] shadow-2xl"
        style={{ background: "#fff" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 rounded-t-[28px]"
          style={{ background: "#fff", borderBottom: "1px solid rgba(36,52,71,0.08)" }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-0.5" style={{ color: ACCENT }}>
              Enrollment Application
            </p>
            <h3 className="text-base font-extrabold" style={{ color: "#141D26" }}>
              {program?.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center transition hover:bg-gray-100"
          >
            <X size={16} style={{ color: "#243447" }} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 px-6 pt-4 pb-2">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                style={{
                  background: step >= s ? ACCENT : "rgba(36,52,71,0.08)",
                  color: step >= s ? "#fff" : "rgba(36,52,71,0.4)",
                }}
              >
                {s}
              </div>
              <span className="text-xs font-semibold" style={{ color: step === s ? "#141D26" : "rgba(36,52,71,0.4)" }}>
                {s === 1 ? "Your Info" : "Program Details"}
              </span>
              {s < 2 && <ChevronRight size={12} style={{ color: "rgba(36,52,71,0.25)" }} />}
            </div>
          ))}
        </div>

        <div className="px-6 pb-6 space-y-4 pt-2">
          {step === 1 && (
            <>
              <FIELD label="Full Name *" error={errors.full_name}>
                <input className={inputCls} style={inputStyle} value={form.full_name}
                  onChange={(e) => set("full_name", e.target.value)} placeholder="Your full name" />
              </FIELD>

              <div className="grid grid-cols-2 gap-3">
                <FIELD label="Phone *" error={errors.phone}>
                  <PhoneDialInput
                    dialCode={form.dialCode}
                    onDialChange={(d) => set("dialCode", d)}
                    phoneNumber={form.phone}
                    onPhoneChange={(v) => set("phone", v)}
                  />
                </FIELD>
                <FIELD label="Country *" error={errors.country}>
                  <CountrySelect
                    value={form.country}
                    onChange={(v) => {
                      const meta = COUNTRY_BY_NAME[v];
                      set("country", v);
                      if (meta && !form.dialCode) set("dialCode", meta.dial);
                    }}
                    className={inputCls}
                    style={inputStyle}
                  />
                </FIELD>
              </div>

              <FIELD label="I am a *" error={errors.persona}>
                <select className={inputCls} style={inputStyle} value={form.persona}
                  onChange={(e) => set("persona", e.target.value)}>
                  <option value="">Select…</option>
                  <option value="student">Student</option>
                  <option value="graduate">Graduate</option>
                  <option value="career-switcher">Career Switcher</option>
                </select>
              </FIELD>

              <div className="grid grid-cols-2 gap-3">
                <FIELD label="Academic Year" error={errors.academic_year}>
                  <input className={inputCls} style={inputStyle} value={form.academic_year}
                    onChange={(e) => set("academic_year", e.target.value)} placeholder="e.g. 3rd year" />
                </FIELD>
                <FIELD label="Specialization" error={errors.specialization}>
                  <input className={inputCls} style={inputStyle} value={form.specialization}
                    onChange={(e) => set("specialization", e.target.value)} placeholder="e.g. Computer Science" />
                </FIELD>
              </div>

              <FIELD label="LinkedIn Profile" error={errors.linkedin}>
                <input className={inputCls} style={inputStyle} value={form.linkedin}
                  onChange={(e) => set("linkedin", e.target.value)} placeholder="https://linkedin.com/in/..." />
              </FIELD>
            </>
          )}

          {step === 2 && (
            <>
              <FIELD label="Preferred Track" error={errors.track}>
                <input className={inputCls} style={inputStyle} value={form.track}
                  onChange={(e) => set("track", e.target.value)} placeholder="e.g. Frontend Engineering" />
              </FIELD>

              <FIELD label="When do you want to start? *" error={errors.start_timeline}>
                <select className={inputCls} style={inputStyle} value={form.start_timeline}
                  onChange={(e) => set("start_timeline", e.target.value)}>
                  <option value="">Select…</option>
                  <option value="immediately">Immediately</option>
                  <option value="1-month">Within 1 month</option>
                  <option value="3-months">Within 3 months</option>
                  <option value="6-months">Within 6 months</option>
                  <option value="flexible">Flexible</option>
                </select>
              </FIELD>

              <FIELD label="Payment Plan *" error={errors.payment_plan}>
                <div className="space-y-2">
                  {[
                    { value: "full", label: "Full Payment", desc: "Pay once upfront" },
                    { value: "two_installments", label: "2 Installments", desc: "Split into 2 payments" },
                    { value: "three_installments", label: "3 Installments", desc: "Split into 3 payments" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition"
                      style={{
                        border: form.payment_plan === opt.value
                          ? `1.5px solid ${ACCENT}`
                          : "1.5px solid rgba(36,52,71,0.1)",
                        background: form.payment_plan === opt.value ? `${ACCENT}08` : "transparent",
                      }}
                    >
                      <input type="radio" name="payment_plan" value={opt.value}
                        checked={form.payment_plan === opt.value}
                        onChange={() => set("payment_plan", opt.value)}
                        className="accent-[#C51F5D]" />
                      <div>
                        <p className="text-sm font-bold" style={{ color: "#141D26" }}>{opt.label}</p>
                        <p className="text-xs" style={{ color: "rgba(36,52,71,0.5)" }}>{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </FIELD>

              <FIELD label={`Motivation (optional, min 50 chars)`} error={errors.motivation}>
                <textarea className={inputCls} style={inputStyle} rows={4} value={form.motivation}
                  onChange={(e) => set("motivation", e.target.value)}
                  placeholder="Why do you want to join this program?" />
                <p className="text-[11px] mt-0.5" style={{ color: "rgba(36,52,71,0.4)" }}>
                  {form.motivation.length} chars
                </p>
              </FIELD>

              {serverError && (
                <p className="text-sm font-semibold text-center py-2 px-4 rounded-xl"
                  style={{ background: `${ACCENT}10`, color: ACCENT }}>
                  {serverError}
                </p>
              )}
            </>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            {step === 2 && (
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 rounded-2xl text-sm font-bold transition"
                style={{ background: "rgba(36,52,71,0.06)", color: "#243447" }}
              >
                Back
              </button>
            )}
            <button
              onClick={() => {
                if (step === 1 && validateStep1()) setStep(2);
                else if (step === 2) handleSubmit();
              }}
              disabled={submitting}
              className="flex-1 py-3 rounded-2xl text-sm font-bold text-white transition flex items-center justify-center gap-2"
              style={{ background: submitting ? "rgba(197,31,93,0.5)" : ACCENT }}
            >
              {submitting ? (
                <Loader size={16} className="animate-spin" />
              ) : step === 1 ? (
                "Continue"
              ) : (
                "Submit Application"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
