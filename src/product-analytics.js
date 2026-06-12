const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const procedureCatalog = {
  Orthopedics: ["27447", "29881", "99214", "L1833", "E0114"],
  Cardiology: ["93306", "93000", "99215", "78452", "92928"],
  Radiology: ["70553", "72148", "74177", "77067", "76377"],
  "Primary Care": ["99213", "99214", "99396", "90471", "80053"],
  "DME Supplier": ["E0601", "L4361", "A4253", "K0001", "E1390"],
  Oncology: ["96413", "96365", "99215", "J9271", "J9312"],
  "Pain Management": ["62323", "64483", "99214", "J3301", "G0483"],
  Pediatrics: ["99392", "99213", "90460", "87880", "90686"]
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

export function formatCurrency(value) {
  return currency.format(value || 0);
}

export function number(value) {
  return new Intl.NumberFormat("en-US").format(value || 0);
}

function seeded(provider, index, shift = 0) {
  const raw = provider.id
    .split("")
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return ((raw * (index + 3) + shift * 31) % 97) / 97;
}

export function buildClaims(provider) {
  const codes = procedureCatalog[provider.specialty] || ["99213", "99214", "A9999", "E1399"];
  const riskReasons = [
    "Authorization mismatch",
    "Weak documentation",
    "Peer billing anomaly",
    "Duplicate service pattern",
    "High-complexity coding",
    "DME medical necessity review"
  ];

  return Array.from({ length: 9 }, (_, index) => {
    const riskSeed = seeded(provider, index, provider.scores.risk);
    const amountSeed = seeded(provider, index, provider.claimVolume);
    const risk = Math.min(99, Math.round(provider.scores.risk * 0.62 + riskSeed * 38));
    const billed = Math.round(provider.billing.avgBilledAmount * (0.65 + amountSeed * 1.25));
    const allowed = Math.round(billed * (0.52 + seeded(provider, index, 7) * 0.18));
    const issueIndex = Math.floor(riskSeed * riskReasons.length) % riskReasons.length;

    return {
      id: `${provider.id}-C${String(index + 1).padStart(3, "0")}`,
      date: `2026-${String(index + 1).padStart(2, "0")}-${String(8 + index).padStart(2, "0")}`,
      member: `M-${String(7200 + index * 17 + Math.round(riskSeed * 80)).padStart(5, "0")}`,
      procedure: codes[index % codes.length],
      billed,
      allowed,
      status: risk > 74 ? "Pre-pay review" : risk > 54 ? "Pend documentation" : "Process",
      auth: risk > 65 && index % 2 === 0 ? "Mismatch" : "Matched",
      documentation: risk > 70 ? "Weak support" : risk > 50 ? "Partial support" : "Supported",
      risk,
      reason: riskReasons[issueIndex]
    };
  }).sort((a, b) => b.risk - a.risk);
}

export function buildTrend(provider) {
  return months.map((month, index) => {
    const drift = index - 2.5;
    const volatility = seeded(provider, index, 11) - 0.5;
    const risk = Math.round(Math.max(5, Math.min(96, provider.scores.risk + drift * 3.2 + volatility * 10)));
    const denialRate = Math.max(0.01, provider.claims.denialRate + drift * 0.006 + volatility * 0.012);
    const upcoding = Math.max(0.005, provider.billing.upcodingRatio + drift * 0.009 + volatility * 0.014);
    const dme = Math.max(0, provider.billing.dmeBillingRatio + drift * 0.012 + volatility * 0.02);
    const audit = Math.max(0, provider.fwa.auditFindingRate + drift * 0.007 + volatility * 0.01);

    return {
      month,
      risk,
      denialRate,
      upcoding,
      dme,
      audit
    };
  });
}

export function buildPeerComparison(provider) {
  return [
    {
      label: "Billed amount",
      provider: provider.billing.avgBilledAmount,
      peer: provider.billing.peerAvgBilledAmount,
      format: "currency"
    },
    {
      label: "High-cost procedures",
      provider: provider.billing.highCostProcedureUsage,
      peer: provider.billing.peerHighCostProcedureUsage,
      format: "percent"
    },
    {
      label: "High-complexity codes",
      provider: provider.billing.highComplexityCodeUsage,
      peer: provider.billing.peerHighComplexityCodeUsage,
      format: "percent"
    },
    {
      label: "DME billing",
      provider: provider.billing.dmeBillingRatio,
      peer: provider.billing.peerDmeBillingRatio,
      format: "percent"
    },
    {
      label: "Readmission",
      provider: provider.outcomes.readmissionRate,
      peer: provider.outcomes.peerReadmissionRate,
      format: "percent"
    },
    {
      label: "Complication",
      provider: provider.outcomes.complicationRate,
      peer: provider.outcomes.peerComplicationRate,
      format: "percent"
    }
  ];
}

export function buildNetwork(provider) {
  const risk = provider.scores.risk;
  const nodes = [
    { id: "provider", label: provider.name, type: "Provider", x: 50, y: 50, size: 22 },
    { id: "lab", label: "Lab cluster", type: "Lab", x: 23, y: 28, size: 12 + provider.graph.sharedMembersWithLab / 8 },
    { id: "pharmacy", label: "Pharmacy cluster", type: "Pharmacy", x: 76, y: 28, size: 12 + provider.graph.sharedMembersWithPharmacy / 9 },
    { id: "dme", label: "DME supplier", type: "DME", x: 82, y: 72, size: 12 + provider.graph.sharedMembersWithDmeSupplier / 10 },
    { id: "members", label: "Member cohort", type: "Members", x: 28, y: 72, size: 15 + risk / 8 },
    { id: "address", label: "Shared address", type: "Address", x: 50, y: 18, size: 10 + provider.graph.sharedAddressSignals * 2 }
  ];

  const edges = [
    { from: "provider", to: "lab", weight: provider.graph.sharedMembersWithLab },
    { from: "provider", to: "pharmacy", weight: provider.graph.sharedMembersWithPharmacy },
    { from: "provider", to: "dme", weight: provider.graph.sharedMembersWithDmeSupplier },
    { from: "provider", to: "members", weight: provider.graph.repeatedHighValueClaimClusters },
    { from: "provider", to: "address", weight: provider.graph.sharedAddressSignals * 10 }
  ];

  return { nodes, edges };
}

export function createCase(provider, type = "Audit review") {
  const priority = provider.scores.risk >= 75 ? "Critical" : provider.scores.risk >= 55 ? "High" : "Medium";
  return {
    id: `CASE-${Date.now().toString().slice(-6)}`,
    providerId: provider.id,
    providerName: provider.name,
    type,
    priority,
    owner: priority === "Critical" ? "SIU triage" : "Provider audit",
    status: "Open",
    recoveryEstimate: provider.financialImpact.recoverableAmount,
    createdAt: new Date().toISOString().slice(0, 10),
    note: provider.findings[0]?.label || "Provider selected for review."
  };
}

export function csvEscape(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(rows, columns) {
  return [
    columns.map((column) => csvEscape(column.label)).join(","),
    ...rows.map((row) => columns.map((column) => csvEscape(column.value(row))).join(","))
  ].join("\n");
}

export function downloadText(filename, text, mime = "text/plain") {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((item) => item.trim());

  return lines.slice(1).map((line) => {
    const cells = line.split(",").map((item) => item.trim());
    return Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ""]));
  });
}

function num(row, key, fallback) {
  const value = Number(row[key]);
  return Number.isFinite(value) ? value : fallback;
}

export function providerFromFlatRow(row) {
  const specialty = row.specialty || row.Specialty || "Primary Care";
  const region = row.region || row.Region || "Unknown";
  const avgBilled = num(row, "avgBilledAmount", 300);
  const peerBilled = num(row, "peerAvgBilledAmount", avgBilled * 0.85);

  return {
    id: row.id || row.providerId || `P-${Math.floor(Math.random() * 9000 + 1000)}`,
    name: row.name || row.providerName || "Uploaded Provider",
    specialty,
    region,
    providerType: row.providerType || "Provider",
    patientComplexity: row.patientComplexity || "Medium",
    serviceCategory: row.serviceCategory || specialty,
    claimVolume: num(row, "claimVolume", 500),
    claims: {
      denialRate: num(row, "denialRate", 0.07),
      rejectionRate: num(row, "rejectionRate", 0.04),
      duplicateClaimRate: num(row, "duplicateClaimRate", 0.02),
      missingInfoRate: num(row, "missingInfoRate", 0.06),
      authorizationMismatchRate: num(row, "authorizationMismatchRate", 0.07),
      codingErrorRate: num(row, "codingErrorRate", 0.05)
    },
    billing: {
      avgBilledAmount: avgBilled,
      peerAvgBilledAmount: peerBilled,
      highCostProcedureUsage: num(row, "highCostProcedureUsage", 0.16),
      peerHighCostProcedureUsage: num(row, "peerHighCostProcedureUsage", 0.14),
      upcodingRatio: num(row, "upcodingRatio", 0.08),
      highComplexityCodeUsage: num(row, "highComplexityCodeUsage", 0.14),
      peerHighComplexityCodeUsage: num(row, "peerHighComplexityCodeUsage", 0.12),
      serviceVolumeGrowth90d: num(row, "serviceVolumeGrowth90d", 0.05),
      dmeBillingRatio: num(row, "dmeBillingRatio", 0.02),
      peerDmeBillingRatio: num(row, "peerDmeBillingRatio", 0.015)
    },
    documentation: {
      medicalRecordAvailability: num(row, "medicalRecordAvailability", 0.9),
      documentSupportScore: num(row, "documentSupportScore", 0.86),
      diagnosisProcedureMatch: num(row, "diagnosisProcedureMatch", 0.86),
      missingClinicalNoteRate: num(row, "missingClinicalNoteRate", 0.06),
      unsupportedProcedureRate: num(row, "unsupportedProcedureRate", 0.05),
      medicalNecessityScore: num(row, "medicalNecessityScore", 0.84)
    },
    fwa: {
      phantomBillingSignal: num(row, "phantomBillingSignal", 0.04),
      duplicateServicePattern: num(row, "duplicateServicePattern", 0.06),
      auditFindingRate: num(row, "auditFindingRate", 0.04),
      priorFraudFlag: num(row, "priorFraudFlag", 0),
      relationshipRisk: num(row, "relationshipRisk", 0.08),
      suspiciousReferralNetwork: num(row, "suspiciousReferralNetwork", 0.06),
      highRiskSupplierConnection: num(row, "highRiskSupplierConnection", 0.05)
    },
    outcomes: {
      readmissionRate: num(row, "readmissionRate", 0.05),
      peerReadmissionRate: num(row, "peerReadmissionRate", 0.05),
      complicationRate: num(row, "complicationRate", 0.03),
      peerComplicationRate: num(row, "peerComplicationRate", 0.03),
      followUpAdherence: num(row, "followUpAdherence", 0.82),
      memberComplaintRate: num(row, "memberComplaintRate", 0.02),
      patientSatisfaction: num(row, "patientSatisfaction", 0.85),
      treatmentOutcomeIndex: num(row, "treatmentOutcomeIndex", 0.82)
    },
    graph: {
      sharedMembersWithLab: num(row, "sharedMembersWithLab", 6),
      sharedMembersWithPharmacy: num(row, "sharedMembersWithPharmacy", 6),
      sharedMembersWithDmeSupplier: num(row, "sharedMembersWithDmeSupplier", 2),
      sharedAddressSignals: num(row, "sharedAddressSignals", 0),
      repeatedHighValueClaimClusters: num(row, "repeatedHighValueClaimClusters", 1)
    }
  };
}
