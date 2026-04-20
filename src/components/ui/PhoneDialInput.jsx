import React, { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { COUNTRIES, countryFlag } from "../../data/countries";

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

/**
 * PhoneDialInput
 *
 * Props:
 *   dialCode      {string}   e.g. "+49"
 *   onDialChange  {fn}       called with the new dial code string
 *   phoneNumber   {string}   the number part (without dial code)
 *   onPhoneChange {fn}       called with new number string
 *   dark          {boolean}  use dark-background styles (default: false)
 *   className     {string}   extra class on the wrapper
 */
export default function PhoneDialInput({
  dialCode = "",
  onDialChange,
  phoneNumber = "",
  onPhoneChange,
  dark = false,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const filtered = search
    ? COUNTRIES.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.dial.includes(search),
      )
    : COUNTRIES;

  const selected = COUNTRIES.find((c) => c.dial === dialCode) ?? null;

  const ringCls = dark
    ? "ring-white/20 hover:ring-white/35 bg-white/10 text-white"
    : "ring-[#0B1220]/10 hover:ring-[#0B1220]/20 bg-white/60 text-[#0B1220]";

  const inputCls = dark
    ? "bg-white/10 text-white placeholder:text-white/40 ring-white/20 hover:ring-white/35 focus:ring-white/50"
    : "bg-white/60 text-[#0B1220] placeholder:text-[#0B1220]/40 ring-[#0B1220]/10 hover:ring-[#0B1220]/20 focus:ring-[rgba(34,211,238,0.35)]";

  return (
    <div className={cx("flex gap-2", className)}>
      {/* Dial code picker */}
      <div className="relative shrink-0" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={cx(
            "flex items-center gap-1.5 rounded-2xl px-3 py-3 text-sm ring-1 transition min-w-[96px]",
            ringCls,
          )}
        >
          <span className="text-base leading-none">
            {selected ? countryFlag(selected.code) : "🌍"}
          </span>
          <span className="font-semibold">{dialCode || "+?"}</span>
          <ChevronRight
            className="h-3 w-3 rotate-90 opacity-40"
            strokeWidth={2.4}
          />
        </button>

        {open && (
          <div className="absolute left-0 z-50 mt-1 w-64 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-[#0B1220]/10">
            <div className="p-2">
              <input
                autoFocus
                type="text"
                placeholder="Search country or code…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-sm text-[#0B1220] outline-none ring-1 ring-[#0B1220]/15 focus:ring-[rgba(34,211,238,0.35)]"
              />
            </div>
            <div className="max-h-52 overflow-y-auto">
              {filtered.length === 0 && (
                <p className="px-3 py-2 text-sm text-[#0B1220]/50">
                  No results
                </p>
              )}
              {filtered.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    onDialChange?.(c.dial);
                    setOpen(false);
                    setSearch("");
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm transition hover:bg-[#F3F4F6]"
                >
                  <span className="text-base leading-none">
                    {countryFlag(c.code)}
                  </span>
                  <span className="flex-1 text-left text-[#0B1220]">
                    {c.name}
                  </span>
                  <span className="font-mono text-xs text-[#0B1220]/50">
                    {c.dial}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Number input */}
      <input
        type="tel"
        inputMode="tel"
        placeholder="Phone number"
        value={phoneNumber}
        onChange={(e) => onPhoneChange?.(e.target.value)}
        className={cx(
          "min-w-0 flex-1 rounded-2xl px-4 py-3 text-sm outline-none ring-1 transition",
          inputCls,
        )}
      />
    </div>
  );
}
