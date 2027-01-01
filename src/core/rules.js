import { isEntityTruthy, resolveStatus } from "./telemetry.js";

function parseStrictNumber(str) {
  const trimmed = String(str ?? "").trim();
  if (!trimmed) return NaN;
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(trimmed) ? Number(trimmed) : NaN;
}

export function readEntityDisplay(hass, entityId, options = {}) {
  const stateObj = entityId && hass?.states ? hass.states[entityId] : null;
  const attr = options.attribute ? String(options.attribute).trim() : "";
  const raw = stateObj
    ? (attr ? stateObj.attributes?.[attr] : stateObj.state)
    : undefined;
  const str = raw === undefined || raw === null ? "" : String(raw);
  const lower = str.toLowerCase();
  const isAvailable = Boolean(stateObj) && str !== "" && lower !== "unavailable" && lower !== "unknown";
  const numeric = isAvailable ? parseStrictNumber(str) : NaN;
  const hasNumeric = Number.isFinite(numeric);

  const unit = options.unit !== undefined && options.unit !== null && options.unit !== ""
    ? String(options.unit)
    : (!attr && stateObj?.attributes?.unit_of_measurement ? String(stateObj.attributes.unit_of_measurement) : "");

  const hasDecimals = options.decimals !== undefined && options.decimals !== null && options.decimals !== "" && Number.isFinite(Number(options.decimals));
  let formatted = "—";
  if (isAvailable) {
    if (hasNumeric) {
      const valStr = hasDecimals ? numeric.toFixed(Number(options.decimals)) : (Number.isInteger(numeric) ? String(numeric) : String(Math.round(numeric * 10) / 10));
      formatted = unit ? `${valStr}${unit === "%" || unit.startsWith("°") ? unit : ` ${unit}`}` : valStr;
    } else {
      formatted = unit ? `${str} ${unit}` : str;
    }
  }

  const friendlyName = stateObj?.attributes?.friendly_name || (entityId ? entityId.split(".").pop().replace(/_/g, " ") : "");
  const isTruthy = isAvailable
    ? (attr ? ["on", "true", "1", "yes", "active", "open", "playing", "running"].includes(lower) : isEntityTruthy(hass, entityId))
    : false;

  return {
    stateObj,
    raw: isAvailable ? str : "",
    numeric: hasNumeric ? numeric : null,
    hasNumeric,
    unit,
    formatted,
    friendlyName,
    isAvailable,
    isTruthy,
  };
}

/**
 * Accepta les dues claus històriques de regles visuals: `rules` (tile i panel)
 * i `status_rules` (status i panel). Retorna una còpia amb les dues claus
 * sincronitzades quan només n'hi ha una.
 */
export function withRuleAliases(config) {
  if (!config || typeof config !== "object") return config;
  const out = { ...config };
  if (Array.isArray(out.rules) && out.status_rules === undefined) out.status_rules = out.rules;
  if (Array.isArray(out.status_rules) && out.rules === undefined) out.rules = out.status_rules;
  return out;
}

export function evaluateRule(hass, rule, fallbackEntityId = null) {
  if (!rule || typeof rule !== "object") return false;
  const entityId = rule.entity || fallbackEntityId;
  if (!entityId) return false;

  const info = readEntityDisplay(hass, entityId, { attribute: rule.attribute });
  const op = String(rule.op || "eq").toLowerCase();

  if (op === "truthy") return info.isTruthy;
  if (op === "falsy") return info.isAvailable ? !info.isTruthy : true;
  if (!info.isAvailable) return false;

  const targetRaw = rule.value === undefined || rule.value === null ? "" : String(rule.value).trim();
  const targetNum = targetRaw !== "" ? parseStrictNumber(targetRaw) : NaN;
  const bothNum = info.hasNumeric && Number.isFinite(targetNum);

  switch (op) {
    case "eq":
      return bothNum ? info.numeric === targetNum : info.raw.toLowerCase() === targetRaw.toLowerCase();
    case "neq":
      return bothNum ? info.numeric !== targetNum : info.raw.toLowerCase() !== targetRaw.toLowerCase();
    case "gt":
      return bothNum && info.numeric > targetNum;
    case "gte":
      return bothNum && info.numeric >= targetNum;
    case "lt":
      return bothNum && info.numeric < targetNum;
    case "lte":
      return bothNum && info.numeric <= targetNum;
    case "contains":
      return targetRaw !== "" && info.raw.toLowerCase().includes(targetRaw.toLowerCase());
    default:
      return false;
  }
}

export function evaluateRules(hass, rules = [], fallbackEntityId = null) {
  if (!Array.isArray(rules) || !rules.length) {
    return { matched: false, rule: null, label: null, subtext: null, jp: null, icon: null, invert: false };
  }
  for (const rule of rules) {
    if (evaluateRule(hass, rule, fallbackEntityId)) {
      return {
        matched: true,
        rule,
        label: rule.label || null,
        subtext: rule.subtext || null,
        jp: rule.jp || null,
        icon: rule.icon || null,
        invert: Boolean(rule.invert),
      };
    }
  }
  return { matched: false, rule: null, label: null, subtext: null, jp: null, icon: null, invert: false };
}

export function evaluateAlertCondition(hass, config = {}, defaultEntityId = null) {
  const entityId = config.entity || defaultEntityId;
  const info = readEntityDisplay(hass, entityId, { attribute: config.attribute });

  if (config.invert_when_on && info.isTruthy) return true;
  if (info.hasNumeric) {
    if (config.alert_above !== undefined && config.alert_above !== "" && Number.isFinite(Number(config.alert_above))) {
      if (info.numeric >= Number(config.alert_above)) return true;
    }
    if (config.alert_below !== undefined && config.alert_below !== "" && Number.isFinite(Number(config.alert_below))) {
      if (info.numeric <= Number(config.alert_below)) return true;
    }
  }
  if (config.alert_state !== undefined && config.alert_state !== null && String(config.alert_state).trim() !== "") {
    if (info.isAvailable && info.raw.toLowerCase() === String(config.alert_state).trim().toLowerCase()) {
      return true;
    }
  }
  const rulesRes = evaluateRules(hass, config.rules || config.status_rules, entityId);
  if (rulesRes.matched && rulesRes.invert) return true;
  return false;
}

export function resolveGenericStatus(hass, config = {}) {
  const fallbackEntity = config.status_entity || config.entity || config.hero_entity || null;
  const rulesRes = evaluateRules(hass, config.status_rules || config.rules, fallbackEntity);
  const hasLegacyPcFields = Boolean(
    config.lock_entity || config.activity_entity || config.alert_entity || config.status_offline || config.status_locked,
  );

  if (rulesRes.matched) {
    const info = readEntityDisplay(hass, rulesRes.rule?.entity || fallbackEntity);
    return {
      online: info.isAvailable,
      locked: false,
      active: info.isTruthy,
      alertActive: rulesRes.invert,
      invert: rulesRes.invert,
      label: (rulesRes.label || info.raw || config.status_default || "STATUS").toUpperCase(),
      subtext: rulesRes.subtext || null,
      jp: rulesRes.jp || "",
      icon: rulesRes.icon || null,
      matchedRule: true,
    };
  }

  if (hasLegacyPcFields) {
    const legacy = resolveStatus(hass, config);
    return { ...legacy, invert: legacy.alertActive || !legacy.online, subtext: null, icon: null, matchedRule: false };
  }

  if (config.status_entity) {
    const info = readEntityDisplay(hass, config.status_entity);
    if (!info.isAvailable) {
      return {
        online: false,
        locked: false,
        active: false,
        alertActive: true,
        invert: false,
        label: (config.status_default || "OFFLINE").toUpperCase(),
        subtext: null,
        jp: "停止",
        icon: null,
        matchedRule: false,
      };
    }
    return {
      online: true,
      locked: false,
      active: info.isTruthy,
      alertActive: false,
      invert: false,
      label: info.raw.slice(0, 18).toUpperCase(),
      subtext: null,
      jp: info.isTruthy ? "稼働" : "監視",
      icon: null,
      matchedRule: false,
    };
  }

  return {
    online: true,
    locked: false,
    active: false,
    alertActive: false,
    invert: false,
    label: (config.status_default || config.status_nominal || "NOMINAL").toUpperCase(),
    subtext: null,
    jp: "稼働",
    icon: null,
    matchedRule: false,
  };
}
