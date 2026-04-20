import { createContext, useContext, useEffect, useState } from "react";
import { detectCurrency, getCurrencyRates } from "../api/services";

const DEFAULT = { code: "EUR", symbol: "€", name: "Euro", rate: 1.0 };

const CurrencyContext = createContext({
  currency: DEFAULT,
  allCurrencies: [],
  setCurrency: () => {},
  convert: (eurAmount) => eurAmount,
  format: (eurAmount) => `€${eurAmount}`,
});

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(DEFAULT);
  const [allCurrencies, setAllCurrencies] = useState([]);

  useEffect(() => {
    // Auto-detect currency from user IP
    detectCurrency()
      .then((data) =>
        setCurrencyState({
          code: data.currency_code,
          symbol: data.currency_symbol,
          name: data.currency_name,
          rate: data.rate_from_eur,
        })
      )
      .catch(() => {});

    // Fetch all available currencies for the switcher
    getCurrencyRates()
      .then((rates) => setAllCurrencies(rates))
      .catch(() => {});
  }, []);

  /** Manually switch currency (used by CurrencySwitcher) */
  const setCurrency = (curr) => setCurrencyState(curr);

  /** Convert a EUR amount to the current display currency */
  const convert = (eurAmount) => {
    if (eurAmount == null) return null;
    return parseFloat(eurAmount) * currency.rate;
  };

  /** Format a EUR amount as a localised currency string */
  const format = (eurAmount) => {
    const converted = convert(eurAmount);
    if (converted === null) return null;
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency.code,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(converted);
    } catch {
      return `${currency.symbol}${Math.round(converted).toLocaleString()}`;
    }
  };

  return (
    <CurrencyContext.Provider value={{ currency, allCurrencies, setCurrency, convert, format }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyContext);
