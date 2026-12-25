export function fireEvent(node, type, detail = {}) {
  const event = new CustomEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: false,
    detail,
  });
  node.dispatchEvent(event);
}

export function executeHaAction(node, hass, actionConfig, defaultEntityId = null) {
  if (!actionConfig || actionConfig.action === "none") return;

  if (actionConfig.confirmation?.text) {
    if (typeof window !== "undefined" && typeof window.confirm === "function") {
      if (!window.confirm(actionConfig.confirmation.text)) return;
    }
  }

  switch (actionConfig.action) {
    case "navigate": {
      const path = actionConfig.navigation_path;
      if (!path || typeof window === "undefined") return;
      if (path.startsWith("#")) {
        window.location.hash = path;
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      } else {
        window.history.pushState(null, "", path);
        fireEvent(window, "location-changed", { replace: false });
      }
      break;
    }
    case "url": {
      if (actionConfig.url_path && typeof window !== "undefined") {
        window.open(actionConfig.url_path, "_blank", "noopener");
      }
      break;
    }
    case "more-info": {
      const entityId = actionConfig.entity || defaultEntityId;
      if (entityId) {
        fireEvent(node, "hass-more-info", { entityId });
      }
      break;
    }
    case "toggle": {
      const entityId = actionConfig.entity || defaultEntityId;
      if (entityId && hass?.callService) {
        const domain = entityId.split(".")[0];
        const svcDomain = ["light", "switch", "fan", "input_boolean", "cover", "lock", "climate", "media_player"].includes(domain)
          ? domain
          : "homeassistant";
        hass.callService(svcDomain, "toggle", { entity_id: entityId });
      }
      break;
    }
    case "perform-action":
    case "call-service": {
      const fullAction = actionConfig.perform_action || actionConfig.service;
      if (fullAction && hass?.callService) {
        const [domain, service] = fullAction.split(".");
        if (domain && service) {
          const data = { ...(actionConfig.data || actionConfig.service_data || {}) };
          hass.callService(domain, service, data, actionConfig.target);
        }
      }
      break;
    }
    default:
      break;
  }
}

export function bindTapAndHold(element, { onTap, onHold, holdMs = 500 }) {
  let timer = null;
  let held = false;
  let startX = 0;
  let startY = 0;
  let moved = false;

  const clear = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const onPointerDown = (ev) => {
    if (ev.button !== undefined && ev.button !== 0) return;
    held = false;
    moved = false;
    startX = ev.clientX || 0;
    startY = ev.clientY || 0;
    clear();
    if (onHold) {
      timer = setTimeout(() => {
        held = true;
        timer = null;
        onHold();
      }, holdMs);
    }
  };

  const onPointerMove = (ev) => {
    if (Math.abs((ev.clientX || 0) - startX) > 10 || Math.abs((ev.clientY || 0) - startY) > 10) {
      moved = true;
      clear();
    }
  };

  const onPointerUp = () => {
    clear();
    if (!held && !moved && onTap) {
      onTap();
    }
  };

  const onContextMenu = (ev) => {
    if (onHold) ev.preventDefault();
  };

  element.addEventListener("pointerdown", onPointerDown);
  element.addEventListener("pointermove", onPointerMove);
  element.addEventListener("pointerup", onPointerUp);
  element.addEventListener("pointercancel", clear);
  element.addEventListener("pointerleave", clear);
  element.addEventListener("contextmenu", onContextMenu);

  return () => {
    clear();
    element.removeEventListener("pointerdown", onPointerDown);
    element.removeEventListener("pointermove", onPointerMove);
    element.removeEventListener("pointerup", onPointerUp);
    element.removeEventListener("pointercancel", clear);
    element.removeEventListener("pointerleave", clear);
    element.removeEventListener("contextmenu", onContextMenu);
  };
}
