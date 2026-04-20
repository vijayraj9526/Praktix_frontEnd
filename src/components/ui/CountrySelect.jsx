import React from "react";
import { COUNTRY_NAMES } from "../../data/countries";

/**
 * CountrySelect — a native <select> populated from the shared countries list.
 *
 * Props:
 *   value       {string}
 *   onChange    {fn}     called with the selected country name string
 *   placeholder {string} default: "Select country"
 *   className   {string}
 *   style       {object}
 *   required    {boolean}
 *   disabled    {boolean}
 */
export default function CountrySelect({
  value = "",
  onChange,
  placeholder = "Select country",
  className = "",
  style,
  required = false,
  disabled = false,
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      required={required}
      disabled={disabled}
      className={className}
      style={style}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {COUNTRY_NAMES.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
}
