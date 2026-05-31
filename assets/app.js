let DATA = null;
let sortKey = "wr";
let sortDir = -1;

const pct = (x) => (x * 100).toFixed(1) + "%";
const factionClass = (f) => ({ 蜀: "badge-shu", 魏: "badge-wei", 吴: "badge-wu", 群: "badge-qun" }[f] || "");

function heroCell(h) {
  const sp = h.special ? '<span class="badge badge-tag">异格</span>' : "";
  const amb = h.hasAmbush ? '<span class="badge badge-tag">伏击</span>' : "";
  return `<span class="hero-name">${h.name}</span><span class="hero-title">${h.title}</span>${sp}${amb}`;
}

function rowClass(h, mode) {
  if (mode === "ban" && h.br >= 0.55) return "row-ban-high";
  if (h.wr >= 0.55) return "row-win-high";
  if (h.wr < 0.45) return "row-win-low";
  return "";
}

function renderBars(containerId, items, valueKey, labelFn, maxVal) {
  const el = document.getElementById(containerId);
  const max = maxVal || Math.max(...items.map((i) => i[valueKey]));
  el.innerHTML = items
    .map((it) => {
      const v = it[valueKey];
      const cls = v >= 0.51 ? "green" : v < 0.49 ? "red" : "accent";
      return `<div class="bar-row">
        <div class="bar-label">${labelFn(it)}</div>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.max(4, (v / max) * 100)}%"></div></div>
        <div class="bar-val">${pct(v)}${it.n != null ? `<span style="color:var(--text-dim);font-weight:400"> · ${it.n}</span>` : ""}</div>
      </div>`;
    })
    .join("");
}

function renderRankTable(list, mode) {
  const tbody = document.querySelector("#rankTable tbody");
  tbody.innerHTML = list
    .map(
      (h) => `<tr class="${rowClass(h, mode)}">
      <td>${heroCell(h)}</td>
      <td><span class="badge ${factionClass(h.faction)}">${h.faction}</span></td>
      <td>${h.hp}/${h.score}</td>
      <td>${pct(h.wr)}</td>
      <td>${pct(h.pr)}</td>
      <td>${pct(h.br)}</td>
      <td>${h.skills.join(" / ")}</td>
    </tr>`
    )
    .join("");
}

function renderBlackhole() {
  const tbody = document.querySelector("#blackholeTable tbody");
  tbody.innerHTML = DATA.blackhole
    .map(
      (h) => `<tr class="row-win-low">
      <td>${heroCell(h)}</td>
      <td><span class="badge ${factionClass(h.faction)}">${h.faction}</span></td>
      <td>${pct(h.wr)}</td>
      <td>${pct(h.pr)}</td>
      <td>${h.skills.join(" / ")}</td>
    </tr>`
    )
    .join("");
}

function getFilteredAll() {
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  const fac = document.getElementById("factionFilter").value;
  return DATA.all.filter((h) => {
    if (fac && h.faction !== fac) return false;
    if (!q) return true;
    const blob = [h.name, h.title, h.skills.join(""), h.faction].join(" ").toLowerCase();
    return blob.includes(q);
  });
}

function renderAllTable() {
  let rows = getFilteredAll().map((h, i) => ({ ...h, idx: i + 1 }));
  rows.sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === "string") return sortDir * av.localeCompare(bv, "zh");
    return sortDir * (av - bv);
  });
  const tbody = document.querySelector("#allTable tbody");
  tbody.innerHTML = rows
    .map(
      (h, i) => `<tr class="${rowClass(h)}">
      <td>${i + 1}</td>
      <td>${heroCell(h)}</td>
      <td><span class="badge ${factionClass(h.faction)}">${h.faction}</span></td>
      <td>${h.hp}/${h.score}</td>
      <td>${pct(h.wr)}</td>
      <td>${pct(h.pr)}</td>
      <td>${pct(h.br)}</td>
      <td>${h.picks}</td>
      <td>${h.labels.map((l) => `<span class="badge badge-tag">${l}</span>`).join("")}${h.hasAmbush ? '<span class="badge badge-tag">伏击</span>' : ""}</td>
    </tr>`
    )
    .join("");
}

function setupSort() {
  document.querySelectorAll("#allTable th[data-key]").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.dataset.key;
      if (sortKey === key) sortDir *= -1;
      else {
        sortKey = key;
        sortDir = key === "name" || key === "faction" ? 1 : -1;
      }
      document.querySelectorAll("#allTable th[data-key]").forEach((x) => x.classList.remove("sorted-asc", "sorted-desc"));
      th.classList.add(sortDir > 0 ? "sorted-asc" : "sorted-desc");
      renderAllTable();
    });
  });
  document.querySelector('#allTable th[data-key="wr"]').classList.add("sorted-desc");
}

function setupTabs() {
  const tabs = document.getElementById("rankTabs");
  tabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn) return;
    tabs.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");
    const tab = btn.dataset.tab;
    let list;
    if (tab === "win") list = DATA.topWin;
    else if (tab === "ban") list = DATA.topBan;
    else if (tab === "pick") list = [...DATA.all].sort((a, b) => b.pr - a.pr).slice(0, 10);
    else list = DATA.botWin;
    renderRankTable(list, tab === "ban" ? "ban" : "win");
  });
}

function setupTheme() {
  const btn = document.getElementById("themeBtn");
  const saved = localStorage.getItem("theme");
  if (saved === "light") {
    document.documentElement.classList.add("light");
    btn.textContent = "深色";
  }
  btn.addEventListener("click", () => {
    document.documentElement.classList.toggle("light");
    const light = document.documentElement.classList.contains("light");
    btn.textContent = light ? "深色" : "浅色";
    localStorage.setItem("theme", light ? "light" : "dark");
  });
}

function renderPage() {
  const m = DATA.meta;
  document.getElementById("metaLine").textContent =
    `样本约 ${m.sampleMatches.toLocaleString()} 局 · 累计选取 ${m.totalPicks.toLocaleString()} · 有效分析 ${m.valid} 将`;

  document.getElementById("summaryBox").innerHTML = `<p><strong>核心结论：</strong>蜀国综合最强、群雄偏弱；「触发型 + 伏击」是强度天花板；3 分中端将整体最弱；贾诩/郭淮/曹真/黄忠为高出场低胜率体验黑洞；郝昭/刘琦/程普等为必 ban 怪。</p>`;

  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card"><div class="stat-value">${m.total}</div><div class="stat-label">武将总数</div></div>
    <div class="stat-card"><div class="stat-value">${m.valid}</div><div class="stat-label">有效样本(≥150场)</div></div>
    <div class="stat-card"><div class="stat-value">${(m.totalPicks / 1000).toFixed(1)}K</div><div class="stat-label">累计选取</div></div>
    <div class="stat-card"><div class="stat-value orange">${(m.totalBans / 1000).toFixed(1)}K</div><div class="stat-label">累计禁用</div></div>
    <div class="stat-card"><div class="stat-value green">${DATA.faction[0].faction}</div><div class="stat-label">最强势力</div></div>`;

  renderBars("factionBars", DATA.faction, "wr", (f) => `${f.faction} · ${f.count}将`);
  renderBars("scoreBars", DATA.byScore, "wr", (s) => `${s.k} 分`);
  renderBars("mechBars", DATA.byMech, "wr", (s) => s.k);
  renderBars("labelBars", DATA.byLabel, "wr", (s) => `${s.k}型 · ${s.n}将`);
  renderBars("qibingBars", DATA.byQ, "wr", (s) => `${s.k} 张奇兵`);

  renderRankTable(DATA.topWin, "win");
  renderBlackhole();
  renderAllTable();
}

async function init() {
  setupTheme();
  const res = await fetch("data.json");
  DATA = await res.json();
  setupTabs();
  setupSort();
  document.getElementById("searchInput").addEventListener("input", renderAllTable);
  document.getElementById("factionFilter").addEventListener("change", renderAllTable);
  renderPage();
}

init().catch((err) => {
  document.body.innerHTML = `<div style="padding:40px;font-family:sans-serif"><h2>加载失败</h2><p>${err.message}</p></div>`;
});
