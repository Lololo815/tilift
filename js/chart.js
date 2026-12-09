// Graphiques SVG légers : courbe (une série) et colonnes (une série).
// Une couleur de série, grille fine, survol avec réticule et info-bulle, clavier, et tableau des valeurs.
import { esc, fmtNum, fmtShort } from "./ui.js";

const W = 340, H = 178, PL = 34, PR = 44, PT = 14, PB = 26;
function ticks(min, max) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min, raw = span / 3, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) || raw;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const out = []; for (let v = lo; v <= hi + step / 2; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
}

let uid = 0;
// pts : [{ x: "AAAA-MM-JJ", y: nombre, t: "texte en plus" }], triés par date.
export function lineChart(pts, opt = {}) {
  if (!pts.length) return `<p class="empty">Pas encore de données.</p>`;
  const unit = opt.unit || "";
  const ys = pts.map(p => p.y), tk = ticks(Math.min(...ys), Math.max(...ys));
  const y0 = tk[0], y1 = tk[tk.length - 1];
  const n = pts.length;
  const X = i => (n === 1 ? (PL + W - PR) / 2 : PL + (i * (W - PL - PR)) / (n - 1));
  const Y = v => PT + (1 - (v - y0) / (y1 - y0 || 1)) * (H - PT - PB);
  const id = "ch" + (++uid);
  let g = tk.map(v => `<line class="gr" x1="${PL}" x2="${W - PR + 8}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="lb" x="${PL - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${fmtNum(v)}</text>`).join("");
  const line = pts.map((p, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p.y).toFixed(1)).join(" ");
  const area = n > 1 ? line + ` L${X(n - 1).toFixed(1)} ${Y(y0).toFixed(1)} L${X(0).toFixed(1)} ${Y(y0).toFixed(1)} Z` : "";
  const xl = [0, n - 1].filter((v, i, a) => a.indexOf(v) === i).map(i => `<text class="lb" x="${X(i).toFixed(1)}" y="${H - 6}" text-anchor="${n === 1 ? "middle" : i === 0 ? "start" : "end"}">${esc(fmtShort(pts[i].x))}</text>`).join("");
  const last = pts[n - 1];
  const endLbl = `<text class="lbv" x="${(X(n - 1) + 8).toFixed(1)}" y="${(Y(last.y) + 4).toFixed(1)}">${fmtNum(last.y)}${unit ? " " + esc(unit) : ""}</text>`;
  const dots = pts.map((p, i) => `<circle class="pt" data-i="${i}" cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="4"/>`).join("");
  const data = esc(JSON.stringify(pts.map((p, i) => ({ x: X(i), y: Y(p.y), v: p.y, d: p.x, t: p.t || "" }))));
  const table = `<details class="tv"><summary>Voir les valeurs</summary><div class="ovx"><table class="table"><thead><tr><th>Date</th><th>${esc(opt.label || "Valeur")}</th>${pts.some(p => p.t) ? "<th>Détail</th>" : ""}</tr></thead><tbody>${pts.slice().reverse().map(p => `<tr><td>${esc(fmtShort(p.x))}</td><td class="num">${fmtNum(p.y)} ${esc(unit)}</td>${pts.some(q => q.t) ? `<td>${esc(p.t || "")}</td>` : ""}</tr>`).join("")}</tbody></table></div></details>`;
  return `<figure class="chart" id="${id}" tabindex="0" data-kind="line" data-unit="${esc(unit)}" data-pts="${data}" aria-label="${esc(opt.aria || "Graphique")} : dernière valeur ${fmtNum(last.y)} ${esc(unit)}, le ${esc(fmtShort(last.x))}. Flèches gauche et droite pour parcourir.">
<svg viewBox="0 0 ${W} ${H}" role="img" aria-hidden="true">${g}${area ? `<path class="ar" d="${area}"/>` : ""}<path class="ln" d="${line}"/><line class="cross" x1="0" x2="0" y1="${PT}" y2="${H - PB}" visibility="hidden"/>${dots}${endLbl}${xl}</svg></figure>${table}`;
}

// cols : [{ x: "libellé", d: "AAAA-MM-JJ", y: nombre }]
export function colChart(cols, opt = {}) {
  if (!cols.length) return `<p class="empty">Pas encore de données.</p>`;
  const max = Math.max(1, ...cols.map(c => c.y));
  const tk = ticks(0, max).filter(v => v >= 0);
  const top = tk[tk.length - 1];
  const n = cols.length, band = (W - PL - 10) / n, bw = Math.min(24, band * 0.6);
  const Y = v => PT + (1 - v / (top || 1)) * (H - PT - PB);
  const id = "ch" + (++uid);
  let g = tk.map(v => `<line class="gr" x1="${PL}" x2="${W - 10}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="lb" x="${PL - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${fmtNum(v)}</text>`).join("");
  const r = 4;
  const bars = cols.map((c, i) => {
    const x = PL + i * band + (band - bw) / 2, y = Y(c.y), b = Y(0), h = b - y;
    if (h <= 0) return `<rect class="col" data-i="${i}" x="${x.toFixed(1)}" y="${(b - 1).toFixed(1)}" width="${bw.toFixed(1)}" height="1" opacity=".35"/>`;
    const rr = Math.min(r, h, bw / 2);
    return `<path class="col" data-i="${i}" d="M${x.toFixed(1)} ${b.toFixed(1)} V${(y + rr).toFixed(1)} Q${x.toFixed(1)} ${y.toFixed(1)} ${(x + rr).toFixed(1)} ${y.toFixed(1)} H${(x + bw - rr).toFixed(1)} Q${(x + bw).toFixed(1)} ${y.toFixed(1)} ${(x + bw).toFixed(1)} ${(y + rr).toFixed(1)} V${b.toFixed(1)} Z"/>`;
  }).join("");
  const lastI = n - 1, lx = PL + lastI * band + band / 2;
  const capLbl = `<text class="lbv" x="${lx.toFixed(1)}" y="${(Y(cols[lastI].y) - 6).toFixed(1)}" text-anchor="middle">${fmtNum(cols[lastI].y)}</text>`;
  const xl = [0, Math.floor((n - 1) / 2), n - 1].filter((v, i, a) => a.indexOf(v) === i).map(i => `<text class="lb" x="${(PL + i * band + band / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(cols[i].x)}</text>`).join("");
  const data = esc(JSON.stringify(cols.map((c, i) => ({ x: PL + i * band + band / 2, y: Y(c.y), v: c.y, d: c.d || "", t: c.x }))));
  const table = `<details class="tv"><summary>Voir les valeurs</summary><div class="ovx"><table class="table"><thead><tr><th>${esc(opt.xLabel || "Période")}</th><th>${esc(opt.label || "Valeur")}</th></tr></thead><tbody>${cols.slice().reverse().map(c => `<tr><td>${esc(c.long || c.x)}</td><td class="num">${fmtNum(c.y)}</td></tr>`).join("")}</tbody></table></div></details>`;
  return `<figure class="chart" id="${id}" tabindex="0" data-kind="col" data-unit="${esc(opt.unit || "")}" data-pts="${data}" aria-label="${esc(opt.aria || "Graphique en colonnes")}. Flèches gauche et droite pour parcourir.">
<svg viewBox="0 0 ${W} ${H}" role="img" aria-hidden="true">${g}${bars}${capLbl}${xl}</svg></figure>${table}`;
}

// Survol, toucher et clavier : réticule (courbes) ou colonne mise en avant, info-bulle.
export function mountCharts(root) {
  root.querySelectorAll("figure.chart").forEach(fig => {
    const svg = fig.querySelector("svg");
    let pts; try { pts = JSON.parse(fig.dataset.pts); } catch (e) { return; }
    const unit = fig.dataset.unit, kind = fig.dataset.kind;
    const tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; fig.appendChild(tip);
    const cross = svg.querySelector(".cross");
    let cur = -1;
    const show = i => {
      cur = i; const p = pts[i]; if (!p) return;
      const rect = svg.getBoundingClientRect(), k = rect.width / W;
      svg.querySelectorAll(".pt, .col").forEach(m => m.classList.toggle("on", +m.dataset.i === i));
      if (cross) { cross.setAttribute("x1", p.x); cross.setAttribute("x2", p.x); cross.setAttribute("visibility", "visible"); }
      tip.textContent = "";
      const b = document.createElement("b"); b.textContent = fmtNum(p.v) + (unit ? " " + unit : ""); tip.appendChild(b);
      const s = document.createElement("span"); s.textContent = (p.d ? fmtShort(p.d) : p.t) + (p.d && p.t ? " · " + p.t : ""); tip.appendChild(s);
      tip.hidden = false;
      const x = Math.max(60, Math.min(rect.width - 60, p.x * k));
      tip.style.left = x + "px"; tip.style.top = Math.max(18, p.y * k - 10) + "px";
    };
    const hide = () => { cur = -1; tip.hidden = true; if (cross) cross.setAttribute("visibility", "hidden"); svg.querySelectorAll(".on").forEach(m => m.classList.remove("on")); };
    const nearest = ev => {
      const rect = svg.getBoundingClientRect(), x = ((ev.clientX - rect.left) / rect.width) * W;
      let bi = 0, bd = Infinity; pts.forEach((p, i) => { const d = Math.abs(p.x - x); if (d < bd) { bd = d; bi = i; } });
      return bi;
    };
    svg.addEventListener("pointermove", ev => show(nearest(ev)));
    svg.addEventListener("pointerdown", ev => show(nearest(ev)));
    svg.addEventListener("pointerleave", ev => { if (ev.pointerType === "mouse") hide(); });
    fig.addEventListener("keydown", ev => {
      if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { ev.preventDefault(); show(Math.max(0, Math.min(pts.length - 1, (cur < 0 ? pts.length - 1 : cur + (ev.key === "ArrowRight" ? 1 : -1))))); }
      if (ev.key === "Escape") hide();
    });
    fig.addEventListener("focus", () => show(pts.length - 1));
    fig.addEventListener("blur", hide);
    void kind;
  });
}
