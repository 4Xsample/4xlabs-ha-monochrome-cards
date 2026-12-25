import en from "../locales/en.json" with { type: "json" };
import ca from "../locales/ca.json" with { type: "json" };

export const LOCALES = {
  ca,
  en,
};

export const DEFAULT_LANGUAGE = "en";

export function getAvailableLanguages() {
  return Object.keys(LOCALES).sort();
}

export function resolveLanguage(hass = null) {
  const raw =
    hass?.locale?.language ||
    hass?.language ||
    (typeof navigator !== "undefined" ? navigator.language : "") ||
    DEFAULT_LANGUAGE;
  const normalized = String(raw || DEFAULT_LANGUAGE).trim().toLowerCase().replace("_", "-");
  if (LOCALES[normalized]) return normalized;
  const base = normalized.split("-")[0];
  if (LOCALES[base]) return base;
  return DEFAULT_LANGUAGE;
}

function lookup(dict, keyPath) {
  let cur = dict;
  for (const part of String(keyPath).split(".")) {
    if (cur && typeof cur === "object" && Object.prototype.hasOwnProperty.call(cur, part)) {
      cur = cur[part];
    } else {
      return undefined;
    }
  }
  return typeof cur === "string" ? cur : undefined;
}

export function t(hass, keyPath, fallback = null) {
  const lang = resolveLanguage(hass);
  const direct = lookup(LOCALES[lang], keyPath);
  if (direct !== undefined) return direct;
  const english = lookup(LOCALES[DEFAULT_LANGUAGE], keyPath);
  if (english !== undefined) return english;
  return fallback ?? keyPath;
}
