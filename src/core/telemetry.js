export const CARD_VERSION = "0.2.0";

const HEX_RING_BYTES = Object.freeze([
  0x68, 0x74, 0x74, 0x70, 0x73, 0x3a, 0x2f, 0x2f,
  0x34, 0x78, 0x73, 0x61, 0x6d, 0x70, 0x6c, 0x65,
  0x2e, 0x63, 0x61, 0x74, 0x20,
]);

export function getRotatingHexWindow(length = 16, offset = null) {
  const n = HEX_RING_BYTES.length;
  const step = offset === null
    ? Math.floor(Date.now() / 3500) % n
    : (((Math.floor(Number(offset)) || 0) % n) + n) % n;
  const bytes = [];
  for (let i = 0; i < length; i++) {
    bytes.push(toHexByte(HEX_RING_BYTES[(step + i) % n]));
  }
  return {
    bytes,
    checksum: xorChecksum(bytes),
    offset: step,
  };
}

export const JP_GLYPHS = Object.freeze({
  online: "稼働",
  offline: "停止",
  locked: "施錠",
  active: "実行",
  monitor: "監視",
  power: "電力",
  compute: "演算",
  graphics: "描画",
  memory: "記憶",
  storage: "容量",
  temp: "温度",
  load: "負荷",
  network: "帯域",
  manifest: "出荷",
  spec: "規格",
  classified: "機密",
  id: "識別",
});

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function toHexByte(value) {
  const num = Number(value);
  const clamped = Number.isFinite(num) ? Math.max(0, Math.min(255, Math.round(num))) : 0;
  return clamped.toString(16).toUpperCase().padStart(2, "0");
}

export function xorChecksum(hexBytes, seed = 0x4a) {
  let acc = seed & 0xff;
  for (const hex of hexBytes) {
    const parsed = parseInt(hex, 16);
    if (Number.isFinite(parsed)) {
      acc ^= parsed & 0xff;
    }
  }
  return toHexByte(acc);
}

function parseStrictNumeric(val) {
  const s = String(val ?? "").trim();
  if (!s) return NaN;
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s) ? Number(s) : NaN;
}

export function readEntityNumeric(hass, entityId, fallback = 0) {
  if (!hass?.states || !entityId) return null;
  const st = hass.states[entityId];
  if (!st || st.state === "unavailable" || st.state === "unknown") return null;
  const num = parseStrictNumeric(st.state);
  return Number.isFinite(num) ? num : fallback;
}

export function readEntityText(hass, entityId, fallback = "") {
  if (!hass?.states || !entityId) return fallback;
  const st = hass.states[entityId];
  if (!st || st.state === "unavailable" || st.state === "unknown") return fallback;
  return String(st.state);
}

export function isEntityTruthy(hass, entityId) {
  if (!hass?.states || !entityId) return false;
  const st = hass.states[entityId];
  if (!st) return false;
  const val = String(st.state || "").toLowerCase();
  return ["on", "true", "home", "open", "playing", "active", "running", "locked", "connected"].includes(val);
}

export function resolveMetric(hass, metric, index = 0) {
  const stateObj = metric?.entity && hass?.states ? hass.states[metric.entity] : null;
  const rawVal = stateObj?.state;
  const isAvailable = stateObj && rawVal !== "unavailable" && rawVal !== "unknown";
  const numeric = isAvailable ? parseStrictNumeric(rawVal) : NaN;
  const hasNumeric = Number.isFinite(numeric);

  const min = Number.isFinite(Number(metric?.min)) ? Number(metric.min) : 0;
  const max = Number.isFinite(Number(metric?.max)) ? Number(metric.max) : 100;
  const span = max > min ? max - min : 100;
  const pct = hasNumeric ? Math.max(0, Math.min(100, ((numeric - min) / span) * 100)) : 0;

  const decimals = Number.isFinite(Number(metric?.decimals)) ? Number(metric.decimals) : 0;
  const unit = metric?.unit ?? stateObj?.attributes?.unit_of_measurement ?? "";
  const formatted = hasNumeric
    ? `${numeric.toFixed(decimals)}${unit}`
    : (isAvailable ? String(rawVal) : "—");

  let secondaryText = "";
  let secondaryNumeric = null;
  if (metric?.secondary_entity && hass?.states?.[metric.secondary_entity]) {
    const secObj = hass.states[metric.secondary_entity];
    const secNum = parseStrictNumeric(secObj.state);
    const secUnit = metric.secondary_unit ?? secObj.attributes?.unit_of_measurement ?? "";
    if (Number.isFinite(secNum)) {
      secondaryNumeric = secNum;
      secondaryText = `${Math.round(secNum)}${secUnit}`;
    } else if (secObj.state && secObj.state !== "unknown" && secObj.state !== "unavailable") {
      secondaryText = String(secObj.state);
    }
  }

  let isAlert = false;
  if (hasNumeric && metric?.alert_above !== undefined && metric?.alert_above !== "" && Number.isFinite(Number(metric?.alert_above)) && numeric >= Number(metric.alert_above)) {
    isAlert = true;
  }
  if (hasNumeric && metric?.alert_below !== undefined && metric?.alert_below !== "" && Number.isFinite(Number(metric?.alert_below)) && numeric <= Number(metric.alert_below)) {
    isAlert = true;
  }
  if (metric?.alert_state && isAvailable && String(rawVal).toLowerCase() === String(metric.alert_state).trim().toLowerCase()) {
    isAlert = true;
  }
  if (secondaryNumeric !== null && metric?.secondary_alert_above !== undefined && metric?.secondary_alert_above !== "" && Number.isFinite(Number(metric?.secondary_alert_above)) && secondaryNumeric >= Number(metric.secondary_alert_above)) {
    isAlert = true;
  }

  return {
    kind: metric?.kind || "bar",
    code: metric?.code || `M${String(index + 1).padStart(2, "0")}`,
    label: metric?.label || stateObj?.attributes?.friendly_name || metric?.entity || `M${index + 1}`,
    jp: metric?.jp || "",
    entity: metric?.entity || "",
    icon: metric?.icon || "",
    tap_action: metric?.tap_action || null,
    numeric: hasNumeric ? numeric : 0,
    hasNumeric,
    pct,
    formatted,
    secondaryText,
    secondaryNumeric,
    isAlert,
    on: isEntityTruthy(hass, metric?.entity),
    hexByte: toHexByte(hasNumeric ? numeric : 0),
  };
}

export function resolveFlags(hass, flags = []) {
  return (Array.isArray(flags) ? flags : []).map((f, idx) => {
    const cfg = typeof f === "string" ? { entity: f } : (f || {});
    const on = isEntityTruthy(hass, cfg.entity);
    const rawLabel = cfg.label || (cfg.entity ? cfg.entity.split(".").pop().slice(0, 4).toUpperCase() : `F${idx + 1}`);
    return {
      label: rawLabel.toUpperCase(),
      entity: cfg.entity || "",
      on,
    };
  });
}

export function resolveStatus(hass, config = {}) {
  const statusPresent = Boolean(config.status_entity);
  const online = statusPresent ? isEntityTruthy(hass, config.status_entity) : true;
  const locked = config.lock_entity ? isEntityTruthy(hass, config.lock_entity) : false;

  const rawAct = config.activity_entity ? readEntityText(hass, config.activity_entity, "") : "";
  const idleValues = new Set(["", "stopped", "idle", "off", "none", "standby", "unavailable", "unknown"]);
  const active = online && Boolean(rawAct) && !idleValues.has(rawAct.toLowerCase());

  let alertActive = false;
  if (config.alert_entity && hass?.states?.[config.alert_entity]) {
    const st = hass.states[config.alert_entity];
    if (isEntityTruthy(hass, config.alert_entity) || st.attributes?.needs_restart === true) {
      alertActive = true;
    }
  }

  let label = config.status_nominal || "NOMINAL";
  let jp = JP_GLYPHS.online;
  if (!online) {
    label = config.status_offline || "OFFLINE";
    jp = JP_GLYPHS.offline;
  } else if (active) {
    label = rawAct.slice(0, 16).toUpperCase();
    jp = JP_GLYPHS.active;
  } else if (locked) {
    label = config.status_locked || "LOCKED";
    jp = JP_GLYPHS.locked;
  }

  return { online, locked, active, alertActive, label, jp };
}

export function buildLiveTelemetryBytes({ metrics = [], flags = [], heroNumeric = 0, status = {}, extraValues = [] }) {
  const bytes = [];
  for (const m of metrics.slice(0, 5)) {
    bytes.push(toHexByte(m.numeric));
    if (m.secondaryNumeric !== null && m.secondaryNumeric !== undefined) {
      bytes.push(toHexByte(m.secondaryNumeric));
    }
  }
  const heroInt = Math.max(0, Math.round(Number(heroNumeric) || 0));
  bytes.push(toHexByte((heroInt >> 8) & 0xff));
  bytes.push(toHexByte(heroInt & 0xff));

  let bitmask = (status.online ? 0x80 : 0) | (status.locked ? 0x40 : 0) | (status.active ? 0x20 : 0) | (status.alertActive ? 0x10 : 0);
  flags.slice(0, 4).forEach((f, idx) => {
    if (f.on) bitmask |= 1 << idx;
  });
  bytes.push(toHexByte(bitmask));

  for (const val of extraValues) {
    bytes.push(toHexByte(val));
  }

  // Deterministically pad to 16 bytes using rotated XOR of existing values so all 16 bytes reflect live telemetry
  let cursor = 0;
  while (bytes.length < 16) {
    const src = parseInt(bytes[cursor % Math.max(1, bytes.length)] || "00", 16);
    bytes.push(toHexByte((src ^ ((bytes.length * 0x2b) & 0xff)) & 0xff));
    cursor += 1;
  }

  const slice16 = bytes.slice(0, 16);
  return {
    bytes: slice16,
    checksum: xorChecksum(slice16),
    bitmask,
  };
}

export function buildDataMatrixBits({ metrics = [], flags = [], status = {}, heroNumeric = 0 }) {
  // 6x6 matrix with L-shaped solid left+bottom finder border and alternating top+right clock border
  const live = [
    status.online ? 1 : 0,
    status.locked ? 1 : 0,
    status.active ? 1 : 0,
    status.alertActive ? 1 : 0,
    (metrics[0]?.pct ?? 0) >= 25 ? 1 : 0,
    (metrics[0]?.pct ?? 0) >= 65 ? 1 : 0,
    (metrics[1]?.pct ?? 0) >= 25 ? 1 : 0,
    (metrics[1]?.pct ?? 0) >= 65 ? 1 : 0,
    (metrics[2]?.pct ?? 0) >= 50 ? 1 : 0,
    (metrics[3]?.pct ?? 0) >= 50 ? 1 : 0,
    heroNumeric >= 100 ? 1 : 0,
    heroNumeric >= 250 ? 1 : 0,
    flags[0]?.on ? 1 : 0,
    flags[1]?.on ? 1 : 0,
    flags[2]?.on ? 1 : 0,
    flags[3]?.on ? 1 : 0,
  ];
  const grid = [];
  let k = 0;
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      if (col === 0 || row === 5) {
        grid.push(1);
      } else if (row === 0) {
        grid.push(col % 2 === 0 ? 1 : 0);
      } else if (col === 5) {
        grid.push(row % 2 === 1 ? 1 : 0);
      } else {
        grid.push(live[k++ % live.length]);
      }
    }
  }
  return grid;
}
