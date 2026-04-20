import React, { useState } from "react";
import { Lock } from "lucide-react";
import { changePassword } from "../../../api/services";

const ACCENT = "#C51F5D";

function PasswordField({ label, value, onChange, placeholder, error }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-wider ml-1" style={{ color: "#243447", opacity: 0.5 }}>
        {label}
      </label>
      <div className="relative">
        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#243447", opacity: 0.35 }} />
        <input
          type="password"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-2xl py-3.5 pl-11 pr-5 text-sm font-semibold outline-none transition-all"
          style={{ background: "rgba(0,0,0,0.05)", color: "#141D26", border: error ? "1px solid #EF4444" : "none" }}
        />
      </div>
      {error && (
        <p className="text-xs font-semibold ml-1" style={{ color: "#EF4444" }}>{error}</p>
      )}
    </div>
  );
}

export default function PasswordTab() {
  const [form, setForm] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState(null);
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFlash(null);
    setErrors({});

    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: "Passwords do not match." });
      setSaving(false);
      return;
    }

    try {
      await changePassword(form);
      setFlash({ type: "success", msg: "Password changed successfully." });
      setForm({ current_password: "", password: "", password_confirmation: "" });
    } catch (err) {
      const apiErrors = err.response?.data?.errors || {};
      setErrors(apiErrors);
      setFlash({ type: "error", msg: err.response?.data?.message || "Failed to change password." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold" style={{ color: "#141D26" }}>Change Password</h2>
        <p className="text-sm mt-1" style={{ color: "#243447", opacity: 0.55 }}>Keep your account secure</p>
      </div>

      {flash && (
        <div
          className="mb-6 rounded-2xl px-5 py-3.5 text-sm font-semibold"
          style={{
            background: flash.type === "success" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
            color: flash.type === "success" ? "#10B981" : "#EF4444",
          }}
        >
          {flash.msg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-md space-y-5">
        <PasswordField
          label="Current Password"
          value={form.current_password}
          onChange={set("current_password")}
          placeholder="Enter current password"
          error={errors.current_password?.[0]}
        />
        <PasswordField
          label="New Password"
          value={form.password}
          onChange={set("password")}
          placeholder="At least 8 characters"
          error={errors.password?.[0]}
        />
        <PasswordField
          label="Confirm New Password"
          value={form.password_confirmation}
          onChange={set("password_confirmation")}
          placeholder="Repeat new password"
          error={errors.password_confirmation}
        />

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-2xl font-bold text-sm text-white transition-all disabled:opacity-60"
            style={{
              background: `linear-gradient(135deg, ${ACCENT} 0%, #A5164E 100%)`,
              boxShadow: `0 8px 24px rgba(197,31,93,0.25)`,
            }}
          >
            {saving ? "Updating Password…" : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
}
