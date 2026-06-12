import { scoringConfig } from "../data/providers.js";

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));
const pct = (value) => `${Math.round(value * 1000) / 10}%`;
const multiple = (value, peer) => (peer > 0 ? value / peer : value > 0 ? 9 : 1);
const normalizeRisk = (value, highPoint) => clamp((value / highPoint) * 100);
const inverseScore = (riskValue, highPoint) => 100 - normalizeRisk(riskValue, highPoint);
const average = (items) => items.reduce((sum, item) => sum + item, 0) / items.length;

function weightedScore(parts) {
  const totalWeight = parts.reduce((sum, part) => sum + part.weight, 0);
  return clamp(parts.reduce((sum, part) => sum + part.score * part.weight, 0) / totalWeight);
}

export const defaultWeights = {
  blend: {
    performance: 0.62,
    riskControl: 0.38
  },
  performance: {
    claims: 1.35,
    documentation: 1.3,
    outcomes: 1.45,
    memberExperience: 0.75,
    billingEfficiency: 0.8
  },
  risk: {
    billingAnomaly: 1.5,
    upcoding: 1.4,
    duplicateClaims: 1.15,
    authorizationMismatch: 1.25,
    weakDocumentation: 1.25,
    auditHistory: 1.35,
    graphRisk: 1.45,
    fwaSignals: 1.6
  }
};

function mergeWeights(overrides = {}) {
  return {
    blend: { ...defaultWeights.blend, ...(overrides.blend || {}) },
    performance: { ...defaultWeights.performance, ...(overrides.performance || {}) },
    risk: { ...defaultWeights.risk, ...(overrides.risk || {}) }
  };
}

function scoreClaimsQuality(provider) {
  const c = provider.claims;
  const score = weightedScore([
    { score: inverseScore(c.denialRate, 0.22), weight: 2 },
    { score: inverseScore(c.rejectionRate, 0.14), weight: 1.4 },
    { score: inverseScore(c.duplicateClaimRate, 0.08), weight: 1.7 },
    { score: inverseScore(c.missingInfoRate, 0.25), weight: 1.4 },
    { score: inverseScore(c.authorizationMismatchRate, 0.3), weight: 2 },
    { score: inverseScore(c.codingErrorRate, 0.18), weight: 1.5 }
  ]);

  return {
    score,
    metrics: [
      ["Claim denial rate", pct(c.denialRate)],
      ["Claim rejection rate", pct(c.rejectionRate)],
      ["Duplicate claim rate", pct(c.duplicateClaimRate)],
      ["Missing information rate", pct(c.missingInfoRate)],
      ["Authorization mismatch rate", pct(c.authorizationMismatchRate)],
      ["Coding error rate", pct(c.codingErrorRate)]
    ]
  };
}

function scoreBillingIntegrity(provider) {
  const b = provider.billing;
  const billedMultiple = multiple(b.avgBilledAmount, b.peerAvgBilledAmount);
  const highCostMultiple = multiple(b.highCostProcedureUsage, b.peerHighCostProcedureUsage);
  const highComplexityMultiple = multiple(b.highComplexityCodeUsage, b.peerHighComplexityCodeUsage);
  const dmeMultiple = multiple(b.dmeBillingRatio, b.peerDmeBillingRatio);

  const score = weightedScore([
    { score: inverseScore(Math.max(0, billedMultiple - 1), 1), weight: 2 },
    { score: inverseScore(Math.max(0, highCostMultiple - 1), 1.4), weight: 1.3 },
    { score: inverseScore(b.upcodingRatio, 0.35), weight: 2 },
    { score: inverseScore(Math.max(0, highComplexityMultiple - 1), 1.4), weight: 1.4 },
    { score: inverseScore(Math.max(0, b.serviceVolumeGrowth90d), 0.45), weight: 1.2 },
    { score: inverseScore(Math.max(0, dmeMultiple - 1), 4), weight: 1.5 }
  ]);

  return {
    score,
    metrics: [
      ["Avg billed vs peer", `${billedMultiple.toFixed(1)}x`],
      ["High-cost procedure usage", `${highCostMultiple.toFixed(1)}x peer`],
      ["Upcoding ratio", pct(b.upcodingRatio)],
      ["High-complexity code usage", `${highComplexityMultiple.toFixed(1)}x peer`],
      ["90-day service volume growth", pct(b.serviceVolumeGrowth90d)],
      ["DME billing vs peer", `${dmeMultiple.toFixed(1)}x`]
    ],
    anomalies: { billedMultiple, highCostMultiple, highComplexityMultiple, dmeMultiple }
  };
}

function scoreDocumentation(provider) {
  const d = provider.documentation;
  const positive = average([
    d.medicalRecordAvailability,
    d.documentSupportScore,
    d.diagnosisProcedureMatch,
    d.medicalNecessityScore
  ]);
  const negativePenalty = average([
    normalizeRisk(d.missingClinicalNoteRate, 0.35),
    normalizeRisk(d.unsupportedProcedureRate, 0.28)
  ]);
  const score = clamp(positive * 100 - negativePenalty * 0.35);

  return {
    score,
    metrics: [
      ["Medical record availability", pct(d.medicalRecordAvailability)],
      ["Document support score", pct(d.documentSupportScore)],
      ["Diagnosis-procedure match", pct(d.diagnosisProcedureMatch)],
      ["Missing clinical note rate", pct(d.missingClinicalNoteRate)],
      ["Unsupported procedure rate", pct(d.unsupportedProcedureRate)],
      ["Medical necessity score", pct(d.medicalNecessityScore)]
    ]
  };
}

function scoreFraudWasteAbuse(provider) {
  const f = provider.fwa;
  const riskScore = weightedScore([
    { score: normalizeRisk(f.phantomBillingSignal, 0.4), weight: 1.8 },
    { score: normalizeRisk(f.duplicateServicePattern, 0.5), weight: 1.5 },
    { score: normalizeRisk(f.auditFindingRate, 0.4), weight: 1.7 },
    { score: normalizeRisk(f.priorFraudFlag, 0.4), weight: 2 },
    { score: normalizeRisk(f.relationshipRisk, 0.8), weight: 1.3 },
    { score: normalizeRisk(f.suspiciousReferralNetwork, 0.75), weight: 1.4 },
    { score: normalizeRisk(f.highRiskSupplierConnection, 0.9), weight: 1.4 }
  ]);

  return {
    score: 100 - riskScore,
    riskScore,
    metrics: [
      ["Phantom billing signal", pct(f.phantomBillingSignal)],
      ["Duplicate service pattern", pct(f.duplicateServicePattern)],
      ["Audit finding rate", pct(f.auditFindingRate)],
      ["Prior fraud flag strength", pct(f.priorFraudFlag)],
      ["Relationship risk", pct(f.relationshipRisk)],
      ["Suspicious referral network", pct(f.suspiciousReferralNetwork)],
      ["High-risk supplier connection", pct(f.highRiskSupplierConnection)]
    ]
  };
}

function scoreCareOutcomes(provider) {
  const o = provider.outcomes;
  const readmissionMultiple = multiple(o.readmissionRate, o.peerReadmissionRate);
  const complicationMultiple = multiple(o.complicationRate, o.peerComplicationRate);
  const score = weightedScore([
    { score: inverseScore(Math.max(0, readmissionMultiple - 1), 0.9), weight: 1.4 },
    { score: inverseScore(Math.max(0, complicationMultiple - 1), 0.9), weight: 1.4 },
    { score: o.followUpAdherence * 100, weight: 1.4 },
    { score: inverseScore(o.memberComplaintRate, 0.1), weight: 1.2 },
    { score: o.patientSatisfaction * 100, weight: 1.3 },
    { score: o.treatmentOutcomeIndex * 100, weight: 1.5 }
  ]);

  return {
    score,
    metrics: [
      ["Readmission rate vs peer", `${readmissionMultiple.toFixed(1)}x`],
      ["Complication rate vs peer", `${complicationMultiple.toFixed(1)}x`],
      ["Follow-up adherence", pct(o.followUpAdherence)],
      ["Member complaint rate", pct(o.memberComplaintRate)],
      ["Patient satisfaction", pct(o.patientSatisfaction)],
      ["Treatment outcome index", pct(o.treatmentOutcomeIndex)]
    ],
    anomalies: { readmissionMultiple, complicationMultiple }
  };
}

function graphRisk(provider) {
  const g = provider.graph;
  return weightedScore([
    { score: normalizeRisk(g.sharedMembersWithLab, 55), weight: 1 },
    { score: normalizeRisk(g.sharedMembersWithPharmacy, 60), weight: 1.1 },
    { score: normalizeRisk(g.sharedMembersWithDmeSupplier, 90), weight: 1.4 },
    { score: normalizeRisk(g.sharedAddressSignals, 6), weight: 1.2 },
    { score: normalizeRisk(g.repeatedHighValueClaimClusters, 30), weight: 1.5 }
  ]);
}

function ruleFindings(provider, pillarScores) {
  const t = scoringConfig.thresholds;
  const findings = [];
  const add = (severity, label, detail, action) => findings.push({ severity, label, detail, action });

  if (provider.claims.duplicateClaimRate > t.duplicateClaimRate) {
    add("high", "Duplicate claim rate exceeds policy threshold", `${pct(provider.claims.duplicateClaimRate)} duplicate claim rate.`, "Route duplicate patterns to claims operations for validation.");
  }
  if (provider.claims.authorizationMismatchRate > t.authorizationMismatchRate) {
    add("high", "Authorization mismatch is elevated", `${pct(provider.claims.authorizationMismatchRate)} of claims show authorization mismatch.`, "Require additional pre-payment authorization checks.");
  }
  if (provider.claims.missingInfoRate > t.missingInfoRate) {
    add("medium", "Missing information rate is high", `${pct(provider.claims.missingInfoRate)} missing information rate.`, "Assign provider education on required claim fields.");
  }
  if (provider.billing.upcodingRatio > t.upcodingRatio) {
    add("high", "Upcoding pattern requires review", `${pct(provider.billing.upcodingRatio)} upcoding ratio.`, "Sample high-complexity claims for coding audit.");
  }
  if (pillarScores.billing.anomalies.dmeMultiple > t.dmePeerMultiple) {
    add("high", "DME billing is abnormal against peer group", `${pillarScores.billing.anomalies.dmeMultiple.toFixed(1)}x peer DME billing ratio.`, "Review DME supplier relationships and medical necessity evidence.");
  }
  if (pillarScores.billing.anomalies.billedMultiple > t.billedPeerMultiple) {
    add("medium", "Average billed amount is above peers", `${pillarScores.billing.anomalies.billedMultiple.toFixed(1)}x peer average billed amount.`, "Monitor allowed-vs-paid leakage and fee schedule adherence.");
  }
  if (provider.documentation.documentSupportScore < t.weakDocumentSupport) {
    add("high", "Medical documentation support is weak", `${pct(provider.documentation.documentSupportScore)} document support score.`, "Request records for high-value claims before payment.");
  }
  if (provider.documentation.unsupportedProcedureRate > t.unsupportedProcedureRate) {
    add("high", "Unsupported procedures exceed threshold", `${pct(provider.documentation.unsupportedProcedureRate)} unsupported procedure rate.`, "Add medical necessity review for sampled procedures.");
  }
  if (provider.fwa.auditFindingRate > t.auditFindingRate) {
    add("high", "Audit findings are elevated", `${pct(provider.fwa.auditFindingRate)} audit finding rate.`, "Prioritize provider for audit recovery review.");
  }
  if (pillarScores.graphRisk / 100 > t.graphRisk) {
    add("high", "Graph relationship risk is elevated", `${Math.round(pillarScores.graphRisk)} / 100 graph collusion risk score.`, "Escalate network pattern to SIU triage.");
  }
  if (provider.outcomes.memberComplaintRate > t.complaintRate) {
    add("medium", "Member complaint rate is high", `${pct(provider.outcomes.memberComplaintRate)} member complaint rate.`, "Combine quality review with member services feedback.");
  }
  if (pillarScores.outcomes.anomalies.readmissionMultiple > t.readmissionPeerMultiple) {
    add("medium", "Readmission rate is above peer range", `${pillarScores.outcomes.anomalies.readmissionMultiple.toFixed(1)}x peer readmission rate.`, "Review care coordination and discharge follow-up patterns.");
  }

  return findings;
}

function classifyProvider(performanceScore, riskScore, weights) {
  const blendTotal = weights.blend.performance + weights.blend.riskControl;
  const blendedScore = clamp(
    (performanceScore * weights.blend.performance + (100 - riskScore) * weights.blend.riskControl) / blendTotal
  );
  const categoryScore = Math.round(blendedScore);
  const category = scoringConfig.categories.find((item) => categoryScore >= item.min && categoryScore <= item.max);
  return {
    blendedScore,
    category: category?.label ?? "Unclassified",
    payerAction: category?.action ?? "Review scoring configuration."
  };
}

function recommendation(category, riskScore, findings) {
  const highFindings = findings.filter((item) => item.severity === "high").length;
  if (riskScore >= 75 || category === "High-risk provider") {
    return "Pre-payment review + focused audit + SIU triage when case evidence is confirmed.";
  }
  if (highFindings >= 2 || riskScore >= 55 || category === "Watchlist provider") {
    return "Enhanced documentation checks + provider education + monthly monitoring.";
  }
  if (category === "Preferred provider") {
    return "Preferred network consideration + lower audit intensity + expedited clean-claim handling.";
  }
  return "Normal claims processing + routine monitoring.";
}

function financialImpact(provider, riskScore, billingPillar, findings) {
  const annualBilled = provider.billing.avgBilledAmount * provider.claimVolume;
  const anomalyLift = Math.max(0, billingPillar.anomalies.billedMultiple - 1);
  const highRiskRate = clamp(riskScore + anomalyLift * 20, 0, 100) / 100;
  const highRiskPaidAmount = annualBilled * highRiskRate;
  const potentialLeakage = highRiskPaidAmount * (0.08 + provider.billing.upcodingRatio * 0.22 + provider.fwa.auditFindingRate * 0.18);
  const recoverableAmount = potentialLeakage * (0.32 + Math.min(findings.length, 8) * 0.035);
  const prepayAvoidance = potentialLeakage * 0.42;

  return {
    annualBilled: Math.round(annualBilled),
    highRiskPaidAmount: Math.round(highRiskPaidAmount),
    potentialLeakage: Math.round(potentialLeakage),
    recoverableAmount: Math.round(recoverableAmount),
    prepayAvoidance: Math.round(prepayAvoidance)
  };
}

export function scoreProvider(provider, weightOverrides = {}) {
  const weights = mergeWeights(weightOverrides);
  const claims = scoreClaimsQuality(provider);
  const billing = scoreBillingIntegrity(provider);
  const documentation = scoreDocumentation(provider);
  const fwa = scoreFraudWasteAbuse(provider);
  const outcomes = scoreCareOutcomes(provider);
  const graph = graphRisk(provider);

  const pillarScores = {
    claims,
    billing,
    documentation,
    fwa,
    outcomes,
    graphRisk: graph
  };

  const performanceScore = weightedScore([
    { score: claims.score, weight: weights.performance.claims },
    { score: documentation.score, weight: weights.performance.documentation },
    { score: outcomes.score, weight: weights.performance.outcomes },
    { score: 100 - normalizeRisk(provider.outcomes.memberComplaintRate, 0.1), weight: weights.performance.memberExperience },
    { score: billing.score, weight: weights.performance.billingEfficiency }
  ]);

  const riskScore = weightedScore([
    { score: 100 - billing.score, weight: weights.risk.billingAnomaly },
    { score: normalizeRisk(provider.billing.upcodingRatio, 0.35), weight: weights.risk.upcoding },
    { score: normalizeRisk(provider.claims.duplicateClaimRate, 0.08), weight: weights.risk.duplicateClaims },
    { score: normalizeRisk(provider.claims.authorizationMismatchRate, 0.3), weight: weights.risk.authorizationMismatch },
    { score: 100 - documentation.score, weight: weights.risk.weakDocumentation },
    { score: normalizeRisk(provider.fwa.auditFindingRate, 0.4), weight: weights.risk.auditHistory },
    { score: graph, weight: weights.risk.graphRisk },
    { score: fwa.riskScore, weight: weights.risk.fwaSignals }
  ]);

  const classification = classifyProvider(performanceScore, riskScore, weights);
  const findings = ruleFindings(provider, pillarScores).sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.severity] - order[b.severity];
  });

  return {
    ...provider,
    scores: {
      performance: Math.round(performanceScore),
      risk: Math.round(riskScore),
      blended: Math.round(classification.blendedScore),
      category: classification.category
    },
    payerAction: classification.payerAction,
    recommendation: recommendation(classification.category, riskScore, findings),
    financialImpact: financialImpact(provider, riskScore, billing, findings),
    peerGroup: [
      provider.specialty,
      provider.region,
      provider.providerType,
      provider.patientComplexity,
      provider.serviceCategory
    ].join(" / "),
    pillars: {
      claims,
      billing,
      documentation,
      fwa,
      outcomes,
      graph: {
        score: graph,
        riskScore: graph,
        metrics: [
          ["Shared members with lab", provider.graph.sharedMembersWithLab],
          ["Shared members with pharmacy", provider.graph.sharedMembersWithPharmacy],
          ["Shared members with DME supplier", provider.graph.sharedMembersWithDmeSupplier],
          ["Shared address signals", provider.graph.sharedAddressSignals],
          ["Repeated high-value claim clusters", provider.graph.repeatedHighValueClaimClusters]
        ]
      }
    },
    findings
  };
}

export function scorePortfolio(providers, weightOverrides = {}) {
  return providers.map((provider) => scoreProvider(provider, weightOverrides)).sort((a, b) => b.scores.risk - a.scores.risk);
}

export function summarizePortfolio(scoredProviders) {
  const total = scoredProviders.length;
  const byCategory = scoringConfig.categories.map((category) => ({
    category: category.label,
    count: scoredProviders.filter((provider) => provider.scores.category === category.label).length
  }));
  const avgPerformance = Math.round(average(scoredProviders.map((provider) => provider.scores.performance)));
  const avgRisk = Math.round(average(scoredProviders.map((provider) => provider.scores.risk)));
  const auditQueue = scoredProviders.filter((provider) => provider.scores.risk >= 55 || provider.scores.category.includes("risk")).length;
  const leakageWatch = scoredProviders.filter((provider) => provider.findings.some((finding) => /billed|DME|Upcoding|payment/i.test(finding.label))).length;

  return { total, byCategory, avgPerformance, avgRisk, auditQueue, leakageWatch };
}

export const engineMeta = {
  version: "0.2.0",
  modelType: "Rules + configurable weighted scoring + peer anomaly heuristics + graph and leakage estimates",
  caveat: "This product prototype uses synthetic sample data and explainable heuristics. Production use requires payer-specific data validation, governance, calibration, and legal/compliance review."
};
