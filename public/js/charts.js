// Small dependency-free SVG chart builders. Every chart also exposes a textual label so screen
// readers get the same information as sighted users.
const NS = "http://www.w3.org/2000/svg";

function s(tag, attrs = {}, ...children) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    node.setAttribute(k, String(v));
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    if (child instanceof Node) node.appendChild(child);
    else node.appendChild(document.createTextNode(String(child)));
  }
  return node;
}

export function svgRoot(attrs = {}, ...children) {
  const node = s("svg", { xmlns: NS, ...attrs }, ...children);
  return node;
}

export function radialGauge({ value = 0, size = 156, stroke = 13, color = "var(--primary)", track = "var(--line)", label = "", sublabel = "" }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  const r = 54;
  const c = 2 * Math.PI * r;
  const dash = (safe / 100) * c;
  const aria = `${label ? label + ": " : ""}${Math.round(safe)}%`;
  const svg = s(
    "svg",
    { viewBox: "0 0 140 140", width: size, height: size, role: "img", "aria-label": aria, class: "gauge" },
    s("circle", { cx: 70, cy: 70, r, fill: "none", stroke: track, "stroke-width": stroke }),
    s("circle", {
      cx: 70,
      cy: 70,
      r,
      fill: "none",
      stroke: color,
      "stroke-width": stroke,
      "stroke-linecap": "round",
      "stroke-dasharray": `${dash.toFixed(2)} ${(c - dash).toFixed(2)}`,
      transform: "rotate(-90 70 70)",
    }),
    s(
      "text",
      { x: 70, y: label ? 66 : 70, "text-anchor": "middle", "dominant-baseline": "central", class: "gauge-value" },
      `${Math.round(safe)}%`,
    ),
    label
      ? s("text", { x: 70, y: 92, "text-anchor": "middle", class: "gauge-label" }, label)
      : null,
    sublabel ? s("title", {}, `${sublabel}`) : null,
  );
  return svg;
}

/** Trend line for scores (0–100). points: [{ value, label, title }] */
export function lineChart({ points, height = 210, color = "var(--primary)", ariaLabel = "منحنى تطور الدرجات" }) {
  const W = 620;
  const H = 220;
  const pad = { top: 18, right: 18, bottom: 34, left: 42 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const ys = (v) => pad.top + plotH * (1 - Math.max(0, Math.min(100, v)) / 100);
  const xs = (i, n) => (n <= 1 ? pad.left + plotW / 2 : pad.left + (plotW * i) / (n - 1));
  const summary = points.map((p) => `${p.label}: ${Math.round(p.value)}%`).join("، ");

  const grid = [0, 25, 50, 75, 100].map((tick) =>
    s(
      "g",
      {},
      s("line", { x1: pad.left, x2: W - pad.right, y1: ys(tick), y2: ys(tick), stroke: "var(--line)", "stroke-width": 1, "stroke-dasharray": tick === 0 ? null : "3 5" }),
      s("text", { x: pad.left - 9, y: ys(tick) + 4, "text-anchor": "end", class: "chart-axis" }, `${tick}`),
    ),
  );

  let linePath = "";
  points.forEach((p, i) => {
    const x = xs(i, points.length);
    const y = ys(p.value);
    linePath += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
  });
  const areaPath = points.length
    ? `${linePath}L${xs(points.length - 1, points.length).toFixed(1)} ${ys(0)} L${xs(0, points.length).toFixed(1)} ${ys(0)} Z`
    : "";

  // Show at most 6 x labels, always including first and last.
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  const dots = points.map((p, i) => {
    const showLabel = i === 0 || i === points.length - 1 || i % labelEvery === 0;
    const x = xs(i, points.length);
    const y = ys(p.value);
    return s(
      "g",
      {},
      s("circle", { cx: x, cy: y, r: 4.2, fill: "#fffdf9", stroke: color, "stroke-width": 2.4 }),
      s("circle", { cx: x, cy: y, r: 1.4, fill: color }),
      showLabel ? s("text", { x, y: H - 10, "text-anchor": "middle", class: "chart-axis" }, p.short ?? p.label) : null,
      s("title", {}, p.title ?? `${p.label}: ${Math.round(p.value)}%`),
    );
  });

  return s(
    "svg",
    {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": `${ariaLabel}. ${summary}`,
      class: "chart-svg",
      preserveAspectRatio: "xMidYMid meet",
    },
    grid,
    areaPath ? s("path", { d: areaPath, fill: color, opacity: 0.08 }) : null,
    linePath ? s("path", { d: linePath.trim(), fill: "none", stroke: color, "stroke-width": 2.6, "stroke-linejoin": "round", "stroke-linecap": "round" }) : null,
    dots,
  );
}

/** Simple vertical bar chart. items: [{ label, value, title, highlight }] */
export function barChart({ items, color = "var(--primary)", ariaLabel = "مخطط الأعمدة" }) {
  const W = 420;
  const H = 190;
  const pad = { top: 20, right: 10, bottom: 30, left: 10 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const max = Math.max(1, ...items.map((i) => Number(i.value) || 0));
  const slot = plotW / Math.max(1, items.length);
  const barW = Math.min(30, slot * 0.5);
  const summary = items.map((i) => `${i.label}: ${i.value}`).join("، ");
  const baseY = pad.top + plotH;

  const bars = items.map((item, index) => {
    const value = Number(item.value) || 0;
    const hgt = value > 0 ? Math.max(4, (value / max) * plotH) : 2;
    const x = pad.left + slot * index + (slot - barW) / 2;
    const y = baseY - hgt;
    return s(
      "g",
      {},
      s("rect", {
        x,
        y,
        width: barW,
        height: hgt,
        rx: 6,
        fill: value > 0 ? (item.highlight ? "var(--accent)" : color) : "var(--line)",
        opacity: value > 0 ? 0.92 : 0.7,
      }),
      value > 0 ? s("text", { x: x + barW / 2, y: y - 6, "text-anchor": "middle", class: "chart-value" }, String(value)) : null,
      s("text", { x: x + barW / 2, y: H - 9, "text-anchor": "middle", class: "chart-axis" }, item.label),
      s("title", {}, item.title ?? `${item.label}: ${value}`),
    );
  });

  return s(
    "svg",
    { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${ariaLabel}. ${summary}`, class: "chart-svg", preserveAspectRatio: "xMidYMid meet" },
    s("line", { x1: pad.left, x2: W - pad.right, y1: baseY, y2: baseY, stroke: "var(--line-strong)", "stroke-width": 1 }),
    bars,
  );
}

/** Compact mastery bars by subject. items: [{ label, value, color }] */
export function subjectBars({ items, ariaLabel = "الإتقان حسب المادة" }) {
  const W = 440;
  const rowH = 38;
  const H = items.length * rowH + 10;
  const barX = 14;
  const barW = 236;
  const summary = items.map((i) => `${i.label}: ${Math.round(i.value)}%`).join("، ");
  const rows = items.map((item, index) => {
    const y = index * rowH + 8;
    const value = Math.max(0, Math.min(100, Number(item.value) || 0));
    return s(
      "g",
      {},
      s("text", { x: W - 8, y: y + 20, "text-anchor": "end", class: "chart-label" }, item.label),
      s("rect", { x: barX, y: y + 9, width: barW, height: 12, rx: 6, fill: "var(--surface-2)", stroke: "var(--line)" }),
      s("rect", { x: barX, y: y + 9, width: Math.max(3, (value / 100) * barW), height: 12, rx: 6, fill: item.color || "var(--primary)" }),
      s("text", { x: barX + barW + 8, y: y + 20, "text-anchor": "start", class: "chart-axis" }, `${Math.round(value)}%`),
      s("title", {}, `${item.label}: ${Math.round(value)}%`),
    );
  });
  return s(
    "svg",
    { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${ariaLabel}. ${summary}`, class: "chart-svg", preserveAspectRatio: "xMidYMid meet" },
    rows,
  );
}
