import React, { useState } from "react";
import { User, Mail, Phone, Globe, Building2 } from "lucide-react";
import { updateProfile } from "../../../api/services";
import { useAuth } from "../../../context/AuthContext";

const ACCENT = "#C51F5D";

function Field({ label, icon: Icon, value, onChange, disabled, type = "text", readOnly }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-wider ml-1" style={{ color: "#243447", opacity: 0.5 }}>
        {label}
      </label>
      <div className="relative">
        {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#243447", opacity: 0.35 }} />}
        <input
          type={type}
          value={value || ""}
          onChange={onChange}
          disabled={disabled || readOnly}
          className="w-full rounded-2xl py-3.5 text-sm font-semibold outline-none transition-all"
          style={{
            background: "rgba(0,0,0,0.05)",
            paddingLeft: Icon ? "2.75rem" : "1.25rem",
            paddingRight: "1.25rem",
            color: "#141D26",
            opacity: disabled || readOnly ? 0.55 : 1,
          }}
        />
      </div>
    </div>
  );
}

export default function PersonalInfoTab() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: user?.phone || "",
    company: user?.company || "",
    language_preference: user?.language_preference || "en",
  });
  const [flash, setFlash] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFlash(null);
    try {
      await updateProfile(form);
      await refreshUser();
      setEditing(false);
      setFlash({ type: "success", msg: "Profile updated successfully." });
    } catch (err) {
      setFlash({ type: "error", msg: err.response?.data?.message || "Failed to save changes." });
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setForm({
      first_name: user?.first_name || "",
      last_name: user?.last_name || "",
      phone: user?.phone || "",
      company: user?.company || "",
      language_preference: user?.language_preference || "en",
    });
    setEditing(false);
    setFlash(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: "#141D26" }}>Personal Information</h2>
          <p className="text-sm mt-1" style={{ color: "#243447", opacity: 0.55 }}>Manage your account details</p>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="px-6 py-2.5 rounded-xl font-bold text-sm border-2 transition-all hover:brightness-105"
            style={{ borderColor: "rgba(36,52,71,0.15)", color: "#243447" }}
          >
            Edit Profile
          </button>
        )}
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

      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="First Name" icon={User} value={editing ? form.first_name : user?.first_name} onChange={set("first_name")} disabled={!editing} />
          <Field label="Last Name"  icon={User} value={editing ? form.last_name  : user?.last_name}  onChange={set("last_name")}  disabled={!editing} />
          <Field label="Email Address" icon={Mail} value={user?.email} readOnly />
          <Field label="Phone Number"  icon={Phone} value={editing ? form.phone : user?.phone}   onChange={set("phone")}   disabled={!editing} />
          <Field label="Company / Organisation" icon={Building2} value={editing ? form.company : user?.company} onChange={set("company")} disabled={!editing} />
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider ml-1" style={{ color: "#243447", opacity: 0.5 }}>
              Language Preference
            </label>
            <div className="relative">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#243447", opacity: 0.35 }} />
              <select
                value={editing ? form.language_preference : user?.language_preference}
                onChange={set("language_preference")}
                disabled={!editing}
                className="w-full rounded-2xl py-3.5 pl-11 pr-5 text-sm font-semibold outline-none appearance-none transition-all"
                style={{ background: "rgba(0,0,0,0.05)", color: "#141D26", opacity: !editing ? 0.55 : 1 }}
              >
                <option value="en">English</option>
                <option value="de">Deutsch</option>
              </select>
            </div>
          </div>
        </div>

        {editing && (
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-3 rounded-2xl font-bold text-sm border-2 transition-all"
              style={{ borderColor: "rgba(36,52,71,0.15)", color: "#243447" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 rounded-2xl font-bold text-sm text-white transition-all disabled:opacity-60"
              style={{
                background: `linear-gradient(135deg, ${ACCENT} 0%, #A5164E 100%)`,
                boxShadow: `0 8px 24px rgba(197,31,93,0.28)`,
              }}
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
