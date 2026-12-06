// Form + dialog helpers used by the panels.
import { h } from "./util.js";

/** Show a modal dialog. buttons: [{label, value, primary}] → resolves with value (null on cancel). */
export function dialog(title, body, buttons = [{ label: "Cancel", value: null }, { label: "OK", value: true, primary: true }]) {
  return new Promise((resolve) => {
    const dlg = h("dialog.dlg");
    const form = h("form", { method: "dialog" });
    const foot = h("div.dlg-foot");
    for (const b of buttons) {
      const btn = h(`button${b.primary ? ".primary" : ""}`, { type: "button" }, b.label);
      btn.addEventListener("click", () => {
        dlg.close();
        resolve(b.value);
      });
      foot.append(btn);
    }
    form.append(h("h3", {}, title), body, foot);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const p = buttons.find((b) => b.primary);
      dlg.close();
      resolve(p ? p.value : true);
    });
    dlg.append(form);
    dlg.addEventListener("cancel", () => resolve(null));
    dlg.addEventListener("close", () => setTimeout(() => dlg.remove(), 0));
    document.body.append(dlg);
    dlg.showModal();
    body.querySelector("input,textarea,select")?.focus();
  });
}

// ----- field builders (return a <label class="fld">) -----
export function field(label, input, wide = false) {
  return h(`label.fld${wide ? ".wide" : ""}`, {}, h("span", {}, label), input);
}

export function numInput(value, onChange, { step = 0.5, min, max } = {}) {
  const i = h("input", { type: "number", step: String(step), value: value ?? "" });
  if (min !== undefined) i.min = String(min);
  if (max !== undefined) i.max = String(max);
  i.addEventListener("change", () => onChange(i.value === "" ? undefined : parseFloat(i.value)));
  return i;
}

export function textInput(value, onChange, { placeholder = "", list, live = false } = {}) {
  const i = h("input", { type: "text", value: value ?? "", placeholder });
  if (list) i.setAttribute("list", list);
  i.addEventListener(live ? "input" : "change", () => onChange(i.value));
  return i;
}

export function textArea(value, onChange, { rows = 4, placeholder = "", cls = "" } = {}) {
  const t = h(`textarea${cls ? "." + cls : ""}`, { rows: String(rows), placeholder });
  t.value = value ?? "";
  t.addEventListener("input", () => onChange(t.value));
  return t;
}

export function selectInput(value, options, onChange) {
  const s = h("select");
  for (const o of options) {
    const [v, l] = Array.isArray(o) ? o : [o, o];
    const opt = h("option", { value: v }, l);
    if (String(v) === String(value ?? "")) opt.selected = true;
    s.append(opt);
  }
  s.addEventListener("change", () => onChange(s.value));
  return s;
}

export function checkInput(value, onChange) {
  const c = h("input", { type: "checkbox" });
  c.checked = !!value;
  c.addEventListener("change", () => onChange(c.checked));
  return c;
}

export function rangeInput(value, min, max, step, onChange) {
  const out = h("output", {}, String(value));
  const r = h("input", { type: "range", min: String(min), max: String(max), step: String(step), value: String(value) });
  r.addEventListener("input", () => {
    out.textContent = r.value;
    onChange(parseFloat(r.value));
  });
  return h("div.range", {}, r, out);
}

export function colorInput(value, onChange) {
  const txt = h("input", { type: "text", value: value ?? "", placeholder: "none / #hex / css" });
  const pick = h("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(value || "") ? value : "#000000" });
  pick.addEventListener("input", () => {
    txt.value = pick.value;
    onChange(pick.value);
  });
  txt.addEventListener("change", () => onChange(txt.value.trim() || undefined));
  return h("div.color", {}, pick, txt);
}

export const btn = (label, onClick, cls = "", title = "") => h(`button${cls ? "." + cls : ""}`, { type: "button", onclick: onClick, title }, label);
export const group = (title, ...kids) => h("div.group", {}, title ? h("div.group-title", {}, title) : null, ...kids);
export const row = (...kids) => h("div.row", {}, ...kids);
