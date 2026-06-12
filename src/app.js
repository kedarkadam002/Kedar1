import { providers, scoringConfig } from "../data/providers.js";
import { defaultWeights, engineMeta, scorePortfolio, summarizePortfolio } from "./scoring-engine.js";
import {
  buildClaims,
  buildNetwork,
  buildPeerComparison,
  buildTrend,
  createCase,
  downloadText,
  formatCurrency,
  number,
  parseCsv,
  providerFromFlatRow,
  toCsv
} from "./product-analytics.js";

const storageKeys = {
  weights: "payerEngine.weights.v2",
  cases: "payerEngine.cases.v2"
};

const state = {
  providers: [...providers],
  scored: [],
  selectedId: null,
  activeTab: "overview",
  cases: loadJson(storageKeys.cases, []),
  weights: loadJson(storageKeys.weights, defaultWeights),
  filters: {
    search: "",
    category: "All",
    specialty: "All",
    region: "All"
  }
};

const els = {
  kpis: document.querySelector("#kpis"),
  providerList: document.querySelector("#providerList"),
  profile: document.querySelector("#providerProfile"),
  categoryFilter: document.querySelector("#categoryFilter"),
  specialtyFilter: document.querySelector("#specialtyFilter"),
  regionFilter: document.querySelector("#regionFilter"),
  searchInput: document.querySelector("#searchInput"),
  categoryMatrix: document.querySelector("#categoryMatrix"),
  meta: document.querySelector("#engineMeta"),
  tabBar: document.querySelector("#tabBar"),
  uploadButton: document.querySelector("#uploadButton"),
  exportQueueButton: document.querySelector("#exportQueueButton"),
  createCaseButton: document.querySelector("#createCaseButton"),
  dataUpload: document.querySelector("#dataUpload"),
  toast: document.querySelector("#toast")
};

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function unique(values) {
  return ["All", ...Array.from(new Set(values.filter(Boolean))).sort()];
}

function option(value) {
  return `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`;
}

function pct(value) {
  return `${Math.round(value * 1000) / 10}%`;
}

function recompute() {
  state.scored = scorePortfolio(state.providers, state.weights);
}

function selectedProvider() {
  return state.scored.find((provider) => provider.id === state.selectedId) || state.scored[0] || null;
}

function setupFilters() {
  els.categoryFilter.innerHTML = ["All", ...scoringConfig.categories.map((item) => item.label)].map(option).join("");
  refreshFilterOptions();

  els.categoryFilter.addEventListener("change", (event) => {
    state.filters.category = event.target.value;
    render();
  });
  els.specialtyFilter.addEventListener("change", (event) => {
    state.filters.specialty = event.target.value;
    render();
  });
  els.regionFilter.addEventListener("change", (event) => {
    state.filters.region = event.target.value;
    render();
  });
  els.searchInput.addEventListener("input", (event) => {
    state.filters.search = event.target.value.toLowerCase().trim();
    render();
  });
}

function refreshFilterOptions() {
  const specialty = state.filters.specialty;
  const region = state.filters.region;
  els.specialtyFilter.innerHTML = unique(state.scored.map((provider) => provider.specialty)).map(option).join("");
  els.regionFilter.innerHTML = unique(state.scored.map((provider) => provider.region)).map(option).join("");
  els.specialtyFilter.value = [...els.specialtyFilter.options].some((item) => item.value === specialty) ? specialty : "All";
  els.regionFilter.value = [...els.regionFilter.options].some((item) => item.value === region) ? region : "All";
  state.filters.specialty = els.specialtyFilter.value;
  state.filters.region = els.regionFilter.value;
}

function setupActions() {
  els.tabBar.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-tab]");
    if (!button) return;
    state.activeTab = button.dataset.tab;
    render();
  });

  els.uploadButton.addEventListener("click", () => els.dataUpload.click());
  els.exportQueueButton.addEventListener("click", exportAuditQueue);
  els.createCaseButton.addEventListener("click", () => addCaseForSelected());
  els.dataUpload.addEventListener("change", handleUpload);
}

function filteredProviders() {
  return state.scored.filter((provider) => {
    const searchText = [provider.id, provider.name, provider.npi, provider.specialty, provider.region, provider.providerType]
      .join(" ")
      .toLowerCase();
    return (
      (!state.filters.search || searchText.includes(state.filters.search)) &&
      (state.filters.category === "All" || provider.scores.category === state.filters.category) &&
      (state.filters.specialty === "All" || provider.specialty === state.filters.specialty) &&
      (state.filters.region === "All" || provider.region === state.filters.region)
    );
  });
}

function statusClass(category) {
  if (category === "Preferred provider") return "preferred";
  if (category === "Standard provider") return "standard";
  if (category === "Watchlist provider") return "watchlist";
  return "high-risk";
}

function riskTone(score) {
  if (score >= 75) return "danger";
  if (score >= 55) return "warning";
  if (score >= 35) return "steady";
  return "good";
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.setTimeout(() => els.toast.classList.remove("show"), 2600);
}

function renderKpis(scored) {
  const summary = scored.length
    ? summarizePortfolio(scored)
    : { total: 0, avgPerformance: 0, avgRisk: 0, auditQueue: 0, leakageWatch: 0 };
  const leakage = scored.reduce((sum, provider) => sum + provider.financialImpact.potentialLeakage, 0);
  const recoverable = scored.reduce((sum, provider) => sum + provider.financialImpact.recoverableAmount, 0);

  els.kpis.innerHTML = [
    {
      label: "Providers scored",
      value: summary.total,
      detail: "Current filtered portfolio"
    },
    {
      label: "Avg performance",
      value: summary.avgPerformance,
      detail: "Operational and clinical score"
    },
    {
      label: "Avg risk",
      value: summary.avgRisk,
      detail: "FWA and leakage exposure"
    },
    {
      label: "Potential leakage",
      value: formatCurrency(leakage),
      detail: "Estimated at-risk dollars"
    },
    {
      label: "Recoverable",
      value: formatCurrency(recoverable),
      detail: "Audit recovery estimate"
    }
  ]
    .map(
      (item) => `
        <article class="kpi">
          <span>${item.label}</span>
          <strong>${item.value}</strong>
          <small>${item.detail}</small>
        </article>
      `
    )
    .join("");
}

function renderCategoryMatrix(scored) {
  const summary = scored.length ? summarizePortfolio(scored) : { byCategory: [] };
  els.categoryMatrix.innerHTML = scoringConfig.categories
    .map((category) => {
      const item = summary.byCategory.find((row) => row.category === category.label);
      const count = item?.count ?? 0;
      return `
        <article class="category ${statusClass(category.label)}">
          <div>
            <span>${category.min}-${category.max}</span>
            <strong>${category.label}</strong>
          </div>
          <b>${count}</b>
        </article>
      `;
    })
    .join("");
}

function renderProviderList(scored) {
  if (!scored.length) {
    els.providerList.innerHTML = `<div class="empty">No providers match the current filters.</div>`;
    state.selectedId = null;
    renderProfile(null);
    return;
  }

  if (!state.selectedId || !scored.some((provider) => provider.id === state.selectedId)) {
    state.selectedId = scored[0].id;
  }

  els.providerList.innerHTML = scored
    .map(
      (provider) => `
        <button class="provider-row ${provider.id === state.selectedId ? "active" : ""}" data-id="${escapeHtml(provider.id)}">
          <span class="row-main">
            <strong>${escapeHtml(provider.name)}</strong>
            <small>${escapeHtml(provider.id)} - ${escapeHtml(provider.specialty)} - ${escapeHtml(provider.region)}</small>
          </span>
          <span class="risk-pill ${riskTone(provider.scores.risk)}">Risk ${provider.scores.risk}</span>
        </button>
      `
    )
    .join("");

  els.providerList.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedId = button.dataset.id;
      render();
    });
  });
}

function renderTabs() {
  els.tabBar.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === state.activeTab);
  });
}

function scoreGauge(label, value, tone, helper) {
  return `
    <div class="score-block">
      <div class="score-label">
        <span>${label}</span>
        <strong>${value}</strong>
      </div>
      <div class="meter">
        <i class="${tone}" style="width: ${value}%"></i>
      </div>
      <small>${helper}</small>
    </div>
  `;
}

function renderPillar(title, pillar, mode = "score") {
  const value = Math.round(mode === "risk" ? pillar.riskScore : pillar.score);
  return `
    <article class="pillar">
      <header>
        <span title="${escapeHtml(title)}">${escapeHtml(title)}</span>
        <strong>${value}</strong>
      </header>
      <div class="meter thin">
        <i class="${mode === "risk" ? riskTone(value) : "good"}" style="width: ${value}%"></i>
      </div>
      <dl>
        ${pillar.metrics.map(([key, val]) => `<div><dt title="${escapeHtml(key)}">${escapeHtml(key)}</dt><dd>${escapeHtml(val)}</dd></div>`).join("")}
      </dl>
    </article>
  `;
}

function renderFindings(provider) {
  if (!provider.findings.length) {
    return `<div class="empty">No rule thresholds breached. Continue routine monitoring.</div>`;
  }

  return provider.findings
    .slice(0, 7)
    .map(
      (finding) => `
        <article class="finding ${finding.severity}">
          <b>${escapeHtml(finding.label)}</b>
          <span>${escapeHtml(finding.detail)}</span>
          <small>${escapeHtml(finding.action)}</small>
        </article>
      `
    )
    .join("");
}

function renderOverview(provider) {
  return `
    <section class="score-grid">
      ${scoreGauge("Performance score", provider.scores.performance, "good", "Claims quality, documentation, outcomes, experience, and efficiency.")}
      ${scoreGauge("Risk score", provider.scores.risk, riskTone(provider.scores.risk), "Billing anomaly, FWA, weak documentation, audit, and graph signals.")}
      ${scoreGauge("Classification score", provider.scores.blended, statusClass(provider.scores.category), "Blended payer action score used for provider category.")}
    </section>

    <section class="decision-panel">
      <div>
        <span>Recommended payer action</span>
        <strong>${escapeHtml(provider.recommendation)}</strong>
      </div>
      <p>${escapeHtml(provider.payerAction)}</p>
    </section>

    <section class="detail-grid">
      <article class="peer-card">
        <span>Peer group</span>
        <strong>${escapeHtml(provider.peerGroup)}</strong>
        <small>Comparison uses specialty, region, provider type, patient complexity, volume, and service category.</small>
      </article>
      <article class="peer-card">
        <span>Claim volume</span>
        <strong>${number(provider.claimVolume)}</strong>
        <small>Scoring should be recalibrated for low-volume providers in production.</small>
      </article>
    </section>

    <section class="detail-grid finance-grid">
      ${financeCard("Annual billed", provider.financialImpact.annualBilled, "Provider billed amount across current volume.")}
      ${financeCard("Potential leakage", provider.financialImpact.potentialLeakage, "Estimated payment leakage from risk and anomaly factors.")}
      ${financeCard("Recoverable", provider.financialImpact.recoverableAmount, "Expected audit recovery opportunity.")}
      ${financeCard("Pre-pay avoidance", provider.financialImpact.prepayAvoidance, "Estimated avoidable payment through pre-payment controls.")}
    </section>

    <section>
      <div class="section-title">
        <h3>Top reasons</h3>
        <span>Rules + anomaly detection + graph signals</span>
      </div>
      <div class="findings">${renderFindings(provider)}</div>
    </section>

    <section>
      <div class="section-title">
        <h3>Scoring pillars</h3>
        <span>Explainable components behind the final category</span>
      </div>
      <div class="pillar-grid">
        ${renderPillar("Claims quality", provider.pillars.claims)}
        ${renderPillar("Billing integrity", provider.pillars.billing)}
        ${renderPillar("Documentation and medical necessity", provider.pillars.documentation)}
        ${renderPillar("Fraud, waste, and abuse", provider.pillars.fwa, "risk")}
        ${renderPillar("Care quality and outcomes", provider.pillars.outcomes)}
        ${renderPillar("Graph relationship risk", provider.pillars.graph, "risk")}
      </div>
    </section>
  `;
}

function financeCard(label, value, detail) {
  return `
    <article class="peer-card">
      <span>${label}</span>
      <strong>${formatCurrency(value)}</strong>
      <small>${detail}</small>
    </article>
  `;
}

function renderClaims(provider) {
  const claims = buildClaims(provider);
  return `
    <section>
      <div class="section-title">
        <h3>Claim-level drilldown</h3>
        <span>Claims driving risk score and review action</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Claim</th>
              <th>Date</th>
              <th>Procedure</th>
              <th>Billed</th>
              <th>Allowed</th>
              <th>Auth</th>
              <th>Documentation</th>
              <th>Risk</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${claims
              .map(
                (claim) => `
                  <tr>
                    <td><strong>${escapeHtml(claim.id)}</strong><small>${escapeHtml(claim.member)}</small></td>
                    <td>${escapeHtml(claim.date)}</td>
                    <td>${escapeHtml(claim.procedure)}</td>
                    <td>${formatCurrency(claim.billed)}</td>
                    <td>${formatCurrency(claim.allowed)}</td>
                    <td>${escapeHtml(claim.auth)}</td>
                    <td>${escapeHtml(claim.documentation)}</td>
                    <td><span class="risk-pill ${riskTone(claim.risk)}">${claim.risk}</span></td>
                    <td>${escapeHtml(claim.status)}<small>${escapeHtml(claim.reason)}</small></td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="inline-actions">
        <button class="action-button" type="button" data-action="export-claims">Export claims CSV</button>
      </div>
    </section>
  `;
}

function renderTrends(provider) {
  const trend = buildTrend(provider);
  const peers = buildPeerComparison(provider);
  return `
    <section>
      <div class="section-title">
        <h3>Risk trend</h3>
        <span>Six-month movement across risk drivers</span>
      </div>
      <div class="chart-grid">
        ${lineCard("Risk score", trend, "risk", 100, "")}
        ${lineCard("Denial rate", trend, "denialRate", 0.3, "%")}
        ${lineCard("Upcoding", trend, "upcoding", 0.4, "%")}
        ${lineCard("DME billing", trend, "dme", 1, "%")}
      </div>
    </section>

    <section>
      <div class="section-title">
        <h3>Peer comparison</h3>
        <span>Provider compared with specialty and region peers</span>
      </div>
      <div class="comparison-list">
        ${peers.map((row) => comparisonRow(row)).join("")}
      </div>
    </section>
  `;
}

function lineCard(title, rows, key, max, suffix) {
  const points = rows
    .map((row, index) => {
      const raw = row[key];
      const value = suffix === "%" ? raw * 100 : raw;
      const capped = Math.min(max, raw);
      const x = (index / (rows.length - 1)) * 100;
      const y = 100 - (capped / max) * 84 - 8;
      return `${x},${y}`;
    })
    .join(" ");
  const last = rows.at(-1)[key];
  const display = suffix === "%" ? pct(last) : Math.round(last);
  return `
    <article class="chart-card">
      <header><span>${title}</span><strong>${display}</strong></header>
      <svg class="line-chart" viewBox="0 0 100 100" role="img" aria-label="${title} trend">
        <polyline points="${points}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></polyline>
      </svg>
      <div class="spark-labels">${rows.map((row) => `<span>${row.month}</span>`).join("")}</div>
    </article>
  `;
}

function comparisonRow(row) {
  const max = Math.max(row.provider, row.peer, 0.001);
  const providerWidth = Math.max(3, (row.provider / max) * 100);
  const peerWidth = Math.max(3, (row.peer / max) * 100);
  const fmt = row.format === "currency" ? formatCurrency : (value) => pct(value);
  return `
    <article class="comparison-row">
      <div>
        <strong>${escapeHtml(row.label)}</strong>
        <small>Provider ${fmt(row.provider)} / Peer ${fmt(row.peer)}</small>
      </div>
      <div class="bar-pair">
        <span><i style="width:${providerWidth}%"></i></span>
        <span><i class="peer" style="width:${peerWidth}%"></i></span>
      </div>
    </article>
  `;
}

function renderNetwork(provider) {
  const network = buildNetwork(provider);
  const nodeById = Object.fromEntries(network.nodes.map((node) => [node.id, node]));
  return `
    <section>
      <div class="section-title">
        <h3>Graph network</h3>
        <span>Provider-member-lab-pharmacy-DME relationship signals</span>
      </div>
      <div class="network-layout">
        <svg class="network-map" viewBox="0 0 100 100" role="img" aria-label="Provider relationship network">
          ${network.edges
            .map((edge) => {
              const from = nodeById[edge.from];
              const to = nodeById[edge.to];
              const width = Math.max(1.5, Math.min(8, edge.weight / 8));
              return `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke-width="${width}"></line>`;
            })
            .join("")}
          ${network.nodes
            .map(
              (node) => `
                <g>
                  <circle cx="${node.x}" cy="${node.y}" r="${node.size / 3}"></circle>
                  <text x="${node.x}" y="${node.y + node.size / 3 + 4}" text-anchor="middle">${escapeHtml(node.type)}</text>
                </g>
              `
            )
            .join("")}
        </svg>
        <div class="network-list">
          ${network.nodes
            .map(
              (node) => `
                <article class="peer-card">
                  <span>${escapeHtml(node.type)}</span>
                  <strong>${escapeHtml(node.label)}</strong>
                  <small>Relative node size reflects relationship intensity.</small>
                </article>
              `
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function renderCases(provider) {
  const providerCases = state.cases.filter((item) => !provider || item.providerId === provider.id);
  return `
    <section>
      <div class="section-title">
        <h3>Case workflow</h3>
        <span>Audit, education, SIU, and recovery tracking</span>
      </div>
      <div class="inline-actions">
        <button class="action-button primary" type="button" data-action="create-case">Create case for selected provider</button>
        <button class="action-button" type="button" data-action="export-cases">Export cases CSV</button>
      </div>
      <div class="case-board">
        ${providerCases.length ? providerCases.map((item) => caseCard(item)).join("") : `<div class="empty">No cases for this provider yet.</div>`}
      </div>
    </section>
  `;
}

function caseCard(item) {
  return `
    <article class="case-card">
      <header>
        <strong>${escapeHtml(item.id)}</strong>
        <span class="risk-pill ${item.priority === "Critical" ? "danger" : "warning"}">${escapeHtml(item.priority)}</span>
      </header>
      <p>${escapeHtml(item.providerName)}</p>
      <dl>
        <div><dt>Type</dt><dd>${escapeHtml(item.type)}</dd></div>
        <div><dt>Owner</dt><dd>${escapeHtml(item.owner)}</dd></div>
        <div><dt>Status</dt><dd>${escapeHtml(item.status)}</dd></div>
        <div><dt>Recovery</dt><dd>${formatCurrency(item.recoveryEstimate)}</dd></div>
      </dl>
      <small>${escapeHtml(item.note)}</small>
    </article>
  `;
}

function renderSettings() {
  return `
    <section>
      <div class="section-title">
        <h3>Scoring settings</h3>
        <span>Adjust model weights and recalculate provider categories</span>
      </div>
      <div class="settings-grid">
        ${weightGroup("Final classification blend", "blend", state.weights.blend)}
        ${weightGroup("Performance score weights", "performance", state.weights.performance)}
        ${weightGroup("Risk score weights", "risk", state.weights.risk)}
      </div>
      <div class="upload-panel">
        <article class="peer-card">
          <span>Data upload</span>
          <strong>JSON provider array or flat CSV</strong>
          <small>CSV supports columns such as id, name, specialty, region, claimVolume, denialRate, upcodingRatio, documentSupportScore, auditFindingRate, and graph fields.</small>
          <div class="inline-actions">
            <button class="action-button primary" type="button" data-action="upload">Upload provider data</button>
            <button class="action-button" type="button" data-action="reset-data">Reset sample data</button>
          </div>
        </article>
      </div>
    </section>
  `;
}

function weightGroup(title, group, values) {
  return `
    <article class="settings-card">
      <h4>${title}</h4>
      ${Object.entries(values)
        .map(
          ([key, value]) => `
            <label>
              <span>${labelize(key)}</span>
              <input type="range" min="0.1" max="3" step="0.05" value="${value}" data-weight-group="${group}" data-weight-key="${key}" />
              <b>${Number(value).toFixed(2)}</b>
            </label>
          `
        )
        .join("")}
    </article>
  `;
}

function labelize(key) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

function renderProfile(provider) {
  if (!provider) {
    els.profile.innerHTML = `<div class="empty">Select a provider to inspect the score explanation.</div>`;
    return;
  }

  const bodyByTab = {
    overview: () => renderOverview(provider),
    claims: () => renderClaims(provider),
    trends: () => renderTrends(provider),
    network: () => renderNetwork(provider),
    cases: () => renderCases(provider),
    settings: () => renderSettings(provider)
  };

  els.profile.innerHTML = `
    <section class="profile-head">
      <div>
        <span class="eyebrow">${escapeHtml(provider.id)}</span>
        <h2>${escapeHtml(provider.name)}</h2>
        <p>${escapeHtml(provider.specialty)} - ${escapeHtml(provider.region)} - ${escapeHtml(provider.providerType)}</p>
      </div>
      <span class="category-badge ${statusClass(provider.scores.category)}">${escapeHtml(provider.scores.category)}</span>
    </section>
    ${bodyByTab[state.activeTab]?.() || renderOverview(provider)}
  `;

  bindDynamicActions(provider);
}

function bindDynamicActions(provider) {
  els.profile.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.action;
      if (action === "create-case") addCaseForSelected();
      if (action === "export-claims") exportClaims(provider);
      if (action === "export-cases") exportCases();
      if (action === "upload") els.dataUpload.click();
      if (action === "reset-data") resetData();
    });
  });

  els.profile.querySelectorAll("input[type='range'][data-weight-group]").forEach((input) => {
    input.addEventListener("input", () => {
      const group = input.dataset.weightGroup;
      const key = input.dataset.weightKey;
      state.weights[group][key] = Number(input.value);
      input.nextElementSibling.textContent = Number(input.value).toFixed(2);
      saveJson(storageKeys.weights, state.weights);
      recompute();
      render();
    });
  });
}

async function handleUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const text = await file.text();

  try {
    const rows = file.name.toLowerCase().endsWith(".json") ? JSON.parse(text) : parseCsv(text).map(providerFromFlatRow);
    if (!Array.isArray(rows) || !rows.length) throw new Error("No providers found.");
    state.providers = rows;
    state.selectedId = null;
    recompute();
    refreshFilterOptions();
    render();
    toast(`Loaded ${rows.length} providers from ${file.name}.`);
  } catch (error) {
    toast(`Upload failed: ${error.message}`);
  } finally {
    event.target.value = "";
  }
}

function resetData() {
  state.providers = [...providers];
  state.selectedId = null;
  recompute();
  refreshFilterOptions();
  render();
  toast("Sample data restored.");
}

function addCaseForSelected() {
  const provider = selectedProvider();
  if (!provider) return;
  const newCase = createCase(provider);
  state.cases = [newCase, ...state.cases];
  saveJson(storageKeys.cases, state.cases);
  state.activeTab = "cases";
  render();
  toast(`Created ${newCase.id}.`);
}

function exportAuditQueue() {
  const queue = state.scored.filter((provider) => provider.scores.risk >= 55 || provider.scores.category === "High-risk provider");
  const csv = toCsv(queue, [
    { label: "Provider ID", value: (row) => row.id },
    { label: "Provider", value: (row) => row.name },
    { label: "Specialty", value: (row) => row.specialty },
    { label: "Region", value: (row) => row.region },
    { label: "Category", value: (row) => row.scores.category },
    { label: "Performance", value: (row) => row.scores.performance },
    { label: "Risk", value: (row) => row.scores.risk },
    { label: "Potential Leakage", value: (row) => row.financialImpact.potentialLeakage },
    { label: "Recommendation", value: (row) => row.recommendation }
  ]);
  downloadText("audit-queue.csv", csv, "text/csv");
  toast("Audit queue exported.");
}

function exportClaims(provider) {
  const csv = toCsv(buildClaims(provider), [
    { label: "Claim ID", value: (row) => row.id },
    { label: "Date", value: (row) => row.date },
    { label: "Member", value: (row) => row.member },
    { label: "Procedure", value: (row) => row.procedure },
    { label: "Billed", value: (row) => row.billed },
    { label: "Allowed", value: (row) => row.allowed },
    { label: "Auth", value: (row) => row.auth },
    { label: "Documentation", value: (row) => row.documentation },
    { label: "Risk", value: (row) => row.risk },
    { label: "Reason", value: (row) => row.reason },
    { label: "Action", value: (row) => row.status }
  ]);
  downloadText(`${provider.id}-claims.csv`, csv, "text/csv");
  toast("Claim drilldown exported.");
}

function exportCases() {
  const csv = toCsv(state.cases, [
    { label: "Case ID", value: (row) => row.id },
    { label: "Provider ID", value: (row) => row.providerId },
    { label: "Provider", value: (row) => row.providerName },
    { label: "Type", value: (row) => row.type },
    { label: "Priority", value: (row) => row.priority },
    { label: "Owner", value: (row) => row.owner },
    { label: "Status", value: (row) => row.status },
    { label: "Recovery Estimate", value: (row) => row.recoveryEstimate },
    { label: "Created", value: (row) => row.createdAt },
    { label: "Note", value: (row) => row.note }
  ]);
  downloadText("provider-cases.csv", csv, "text/csv");
  toast("Cases exported.");
}

function renderMeta() {
  els.meta.innerHTML = `
    <strong>Engine ${engineMeta.version}</strong>
    <span>${escapeHtml(engineMeta.modelType)}</span>
    <small>${escapeHtml(engineMeta.caveat)}</small>
  `;
}

function render() {
  recompute();
  const scored = filteredProviders();
  renderTabs();
  renderKpis(scored);
  renderCategoryMatrix(scored);
  renderProviderList(scored);
  renderProfile(scored.find((provider) => provider.id === state.selectedId) ?? null);
  renderMeta();
}

setupFilters();
setupActions();
recompute();
render();
