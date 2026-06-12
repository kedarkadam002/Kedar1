export const providers = [
  {
    id: "P-2048",
    name: "Lone Star Orthopedics",
    specialty: "Orthopedics",
    region: "Texas",
    providerType: "Specialist Group",
    patientComplexity: "High",
    serviceCategory: "Surgery + DME",
    claimVolume: 1180,
    claims: {
      denialRate: 0.14,
      rejectionRate: 0.08,
      duplicateClaimRate: 0.052,
      missingInfoRate: 0.16,
      authorizationMismatchRate: 0.21,
      codingErrorRate: 0.12
    },
    billing: {
      avgBilledAmount: 2450,
      peerAvgBilledAmount: 1540,
      highCostProcedureUsage: 0.34,
      peerHighCostProcedureUsage: 0.18,
      upcodingRatio: 0.27,
      highComplexityCodeUsage: 0.41,
      peerHighComplexityCodeUsage: 0.19,
      serviceVolumeGrowth90d: 0.26,
      dmeBillingRatio: 0.46,
      peerDmeBillingRatio: 0.10
    },
    documentation: {
      medicalRecordAvailability: 0.72,
      documentSupportScore: 0.58,
      diagnosisProcedureMatch: 0.69,
      missingClinicalNoteRate: 0.18,
      unsupportedProcedureRate: 0.18,
      medicalNecessityScore: 0.55
    },
    fwa: {
      phantomBillingSignal: 0.18,
      duplicateServicePattern: 0.36,
      auditFindingRate: 0.24,
      priorFraudFlag: 0.1,
      relationshipRisk: 0.64,
      suspiciousReferralNetwork: 0.61,
      highRiskSupplierConnection: 0.72
    },
    outcomes: {
      readmissionRate: 0.09,
      peerReadmissionRate: 0.065,
      complicationRate: 0.08,
      peerComplicationRate: 0.052,
      followUpAdherence: 0.67,
      memberComplaintRate: 0.061,
      patientSatisfaction: 0.72,
      treatmentOutcomeIndex: 0.69
    },
    graph: {
      sharedMembersWithLab: 47,
      sharedMembersWithPharmacy: 39,
      sharedMembersWithDmeSupplier: 66,
      sharedAddressSignals: 3,
      repeatedHighValueClaimClusters: 18
    }
  },
  {
    id: "P-1107",
    name: "Clearwater Cardiology",
    specialty: "Cardiology",
    region: "Florida",
    providerType: "Specialist Group",
    patientComplexity: "High",
    serviceCategory: "Cardiac Care",
    claimVolume: 920,
    claims: {
      denialRate: 0.058,
      rejectionRate: 0.031,
      duplicateClaimRate: 0.011,
      missingInfoRate: 0.047,
      authorizationMismatchRate: 0.052,
      codingErrorRate: 0.042
    },
    billing: {
      avgBilledAmount: 1820,
      peerAvgBilledAmount: 1760,
      highCostProcedureUsage: 0.21,
      peerHighCostProcedureUsage: 0.19,
      upcodingRatio: 0.08,
      highComplexityCodeUsage: 0.18,
      peerHighComplexityCodeUsage: 0.17,
      serviceVolumeGrowth90d: 0.05,
      dmeBillingRatio: 0.02,
      peerDmeBillingRatio: 0.025
    },
    documentation: {
      medicalRecordAvailability: 0.93,
      documentSupportScore: 0.9,
      diagnosisProcedureMatch: 0.91,
      missingClinicalNoteRate: 0.035,
      unsupportedProcedureRate: 0.031,
      medicalNecessityScore: 0.88
    },
    fwa: {
      phantomBillingSignal: 0.02,
      duplicateServicePattern: 0.04,
      auditFindingRate: 0.02,
      priorFraudFlag: 0,
      relationshipRisk: 0.08,
      suspiciousReferralNetwork: 0.06,
      highRiskSupplierConnection: 0.05
    },
    outcomes: {
      readmissionRate: 0.061,
      peerReadmissionRate: 0.069,
      complicationRate: 0.044,
      peerComplicationRate: 0.051,
      followUpAdherence: 0.88,
      memberComplaintRate: 0.018,
      patientSatisfaction: 0.91,
      treatmentOutcomeIndex: 0.87
    },
    graph: {
      sharedMembersWithLab: 12,
      sharedMembersWithPharmacy: 9,
      sharedMembersWithDmeSupplier: 1,
      sharedAddressSignals: 0,
      repeatedHighValueClaimClusters: 2
    }
  },
  {
    id: "P-3321",
    name: "Metro Imaging Partners",
    specialty: "Radiology",
    region: "New York",
    providerType: "Imaging Center",
    patientComplexity: "Medium",
    serviceCategory: "Diagnostic Imaging",
    claimVolume: 1680,
    claims: {
      denialRate: 0.086,
      rejectionRate: 0.046,
      duplicateClaimRate: 0.025,
      missingInfoRate: 0.072,
      authorizationMismatchRate: 0.13,
      codingErrorRate: 0.064
    },
    billing: {
      avgBilledAmount: 780,
      peerAvgBilledAmount: 620,
      highCostProcedureUsage: 0.29,
      peerHighCostProcedureUsage: 0.18,
      upcodingRatio: 0.16,
      highComplexityCodeUsage: 0.23,
      peerHighComplexityCodeUsage: 0.15,
      serviceVolumeGrowth90d: 0.18,
      dmeBillingRatio: 0,
      peerDmeBillingRatio: 0.005
    },
    documentation: {
      medicalRecordAvailability: 0.83,
      documentSupportScore: 0.76,
      diagnosisProcedureMatch: 0.81,
      missingClinicalNoteRate: 0.089,
      unsupportedProcedureRate: 0.079,
      medicalNecessityScore: 0.74
    },
    fwa: {
      phantomBillingSignal: 0.07,
      duplicateServicePattern: 0.18,
      auditFindingRate: 0.09,
      priorFraudFlag: 0,
      relationshipRisk: 0.21,
      suspiciousReferralNetwork: 0.18,
      highRiskSupplierConnection: 0.11
    },
    outcomes: {
      readmissionRate: 0.025,
      peerReadmissionRate: 0.022,
      complicationRate: 0.015,
      peerComplicationRate: 0.013,
      followUpAdherence: 0.77,
      memberComplaintRate: 0.031,
      patientSatisfaction: 0.82,
      treatmentOutcomeIndex: 0.79
    },
    graph: {
      sharedMembersWithLab: 18,
      sharedMembersWithPharmacy: 7,
      sharedMembersWithDmeSupplier: 0,
      sharedAddressSignals: 1,
      repeatedHighValueClaimClusters: 7
    }
  },
  {
    id: "P-4480",
    name: "Prairie Family Clinic",
    specialty: "Primary Care",
    region: "Iowa",
    providerType: "Rural Clinic",
    patientComplexity: "Medium",
    serviceCategory: "Primary Care",
    claimVolume: 740,
    claims: {
      denialRate: 0.041,
      rejectionRate: 0.024,
      duplicateClaimRate: 0.008,
      missingInfoRate: 0.039,
      authorizationMismatchRate: 0.027,
      codingErrorRate: 0.031
    },
    billing: {
      avgBilledAmount: 155,
      peerAvgBilledAmount: 162,
      highCostProcedureUsage: 0.035,
      peerHighCostProcedureUsage: 0.041,
      upcodingRatio: 0.035,
      highComplexityCodeUsage: 0.05,
      peerHighComplexityCodeUsage: 0.058,
      serviceVolumeGrowth90d: 0.021,
      dmeBillingRatio: 0.008,
      peerDmeBillingRatio: 0.01
    },
    documentation: {
      medicalRecordAvailability: 0.96,
      documentSupportScore: 0.94,
      diagnosisProcedureMatch: 0.93,
      missingClinicalNoteRate: 0.019,
      unsupportedProcedureRate: 0.018,
      medicalNecessityScore: 0.91
    },
    fwa: {
      phantomBillingSignal: 0.01,
      duplicateServicePattern: 0.02,
      auditFindingRate: 0.01,
      priorFraudFlag: 0,
      relationshipRisk: 0.04,
      suspiciousReferralNetwork: 0.03,
      highRiskSupplierConnection: 0.02
    },
    outcomes: {
      readmissionRate: 0.047,
      peerReadmissionRate: 0.055,
      complicationRate: 0.024,
      peerComplicationRate: 0.032,
      followUpAdherence: 0.91,
      memberComplaintRate: 0.014,
      patientSatisfaction: 0.94,
      treatmentOutcomeIndex: 0.9
    },
    graph: {
      sharedMembersWithLab: 6,
      sharedMembersWithPharmacy: 5,
      sharedMembersWithDmeSupplier: 0,
      sharedAddressSignals: 0,
      repeatedHighValueClaimClusters: 1
    }
  },
  {
    id: "P-5802",
    name: "Harbor DME Supply",
    specialty: "DME Supplier",
    region: "California",
    providerType: "Supplier",
    patientComplexity: "Low",
    serviceCategory: "Durable Medical Equipment",
    claimVolume: 2140,
    claims: {
      denialRate: 0.18,
      rejectionRate: 0.11,
      duplicateClaimRate: 0.071,
      missingInfoRate: 0.22,
      authorizationMismatchRate: 0.28,
      codingErrorRate: 0.15
    },
    billing: {
      avgBilledAmount: 1290,
      peerAvgBilledAmount: 690,
      highCostProcedureUsage: 0.38,
      peerHighCostProcedureUsage: 0.2,
      upcodingRatio: 0.31,
      highComplexityCodeUsage: 0.29,
      peerHighComplexityCodeUsage: 0.12,
      serviceVolumeGrowth90d: 0.42,
      dmeBillingRatio: 0.97,
      peerDmeBillingRatio: 0.82
    },
    documentation: {
      medicalRecordAvailability: 0.64,
      documentSupportScore: 0.49,
      diagnosisProcedureMatch: 0.58,
      missingClinicalNoteRate: 0.31,
      unsupportedProcedureRate: 0.23,
      medicalNecessityScore: 0.46
    },
    fwa: {
      phantomBillingSignal: 0.34,
      duplicateServicePattern: 0.48,
      auditFindingRate: 0.35,
      priorFraudFlag: 0.4,
      relationshipRisk: 0.71,
      suspiciousReferralNetwork: 0.69,
      highRiskSupplierConnection: 0.87
    },
    outcomes: {
      readmissionRate: 0.02,
      peerReadmissionRate: 0.02,
      complicationRate: 0.01,
      peerComplicationRate: 0.012,
      followUpAdherence: 0.54,
      memberComplaintRate: 0.092,
      patientSatisfaction: 0.61,
      treatmentOutcomeIndex: 0.6
    },
    graph: {
      sharedMembersWithLab: 28,
      sharedMembersWithPharmacy: 52,
      sharedMembersWithDmeSupplier: 93,
      sharedAddressSignals: 6,
      repeatedHighValueClaimClusters: 31
    }
  },
  {
    id: "P-7774",
    name: "Canyon Oncology Center",
    specialty: "Oncology",
    region: "Arizona",
    providerType: "Specialty Center",
    patientComplexity: "Very High",
    serviceCategory: "Oncology",
    claimVolume: 1260,
    claims: {
      denialRate: 0.079,
      rejectionRate: 0.04,
      duplicateClaimRate: 0.014,
      missingInfoRate: 0.056,
      authorizationMismatchRate: 0.061,
      codingErrorRate: 0.047
    },
    billing: {
      avgBilledAmount: 4860,
      peerAvgBilledAmount: 4750,
      highCostProcedureUsage: 0.57,
      peerHighCostProcedureUsage: 0.54,
      upcodingRatio: 0.09,
      highComplexityCodeUsage: 0.33,
      peerHighComplexityCodeUsage: 0.32,
      serviceVolumeGrowth90d: 0.07,
      dmeBillingRatio: 0.015,
      peerDmeBillingRatio: 0.012
    },
    documentation: {
      medicalRecordAvailability: 0.91,
      documentSupportScore: 0.88,
      diagnosisProcedureMatch: 0.9,
      missingClinicalNoteRate: 0.041,
      unsupportedProcedureRate: 0.04,
      medicalNecessityScore: 0.87
    },
    fwa: {
      phantomBillingSignal: 0.04,
      duplicateServicePattern: 0.06,
      auditFindingRate: 0.03,
      priorFraudFlag: 0,
      relationshipRisk: 0.12,
      suspiciousReferralNetwork: 0.1,
      highRiskSupplierConnection: 0.08
    },
    outcomes: {
      readmissionRate: 0.105,
      peerReadmissionRate: 0.112,
      complicationRate: 0.076,
      peerComplicationRate: 0.082,
      followUpAdherence: 0.86,
      memberComplaintRate: 0.025,
      patientSatisfaction: 0.88,
      treatmentOutcomeIndex: 0.84
    },
    graph: {
      sharedMembersWithLab: 33,
      sharedMembersWithPharmacy: 21,
      sharedMembersWithDmeSupplier: 2,
      sharedAddressSignals: 0,
      repeatedHighValueClaimClusters: 5
    }
  },
  {
    id: "P-9103",
    name: "Summit Pain Management",
    specialty: "Pain Management",
    region: "Nevada",
    providerType: "Specialist Group",
    patientComplexity: "High",
    serviceCategory: "Interventional Pain",
    claimVolume: 1030,
    claims: {
      denialRate: 0.12,
      rejectionRate: 0.063,
      duplicateClaimRate: 0.039,
      missingInfoRate: 0.12,
      authorizationMismatchRate: 0.16,
      codingErrorRate: 0.1
    },
    billing: {
      avgBilledAmount: 1420,
      peerAvgBilledAmount: 920,
      highCostProcedureUsage: 0.42,
      peerHighCostProcedureUsage: 0.24,
      upcodingRatio: 0.22,
      highComplexityCodeUsage: 0.36,
      peerHighComplexityCodeUsage: 0.18,
      serviceVolumeGrowth90d: 0.21,
      dmeBillingRatio: 0.11,
      peerDmeBillingRatio: 0.035
    },
    documentation: {
      medicalRecordAvailability: 0.77,
      documentSupportScore: 0.63,
      diagnosisProcedureMatch: 0.66,
      missingClinicalNoteRate: 0.15,
      unsupportedProcedureRate: 0.15,
      medicalNecessityScore: 0.59
    },
    fwa: {
      phantomBillingSignal: 0.12,
      duplicateServicePattern: 0.28,
      auditFindingRate: 0.18,
      priorFraudFlag: 0,
      relationshipRisk: 0.42,
      suspiciousReferralNetwork: 0.47,
      highRiskSupplierConnection: 0.38
    },
    outcomes: {
      readmissionRate: 0.067,
      peerReadmissionRate: 0.055,
      complicationRate: 0.052,
      peerComplicationRate: 0.039,
      followUpAdherence: 0.69,
      memberComplaintRate: 0.052,
      patientSatisfaction: 0.74,
      treatmentOutcomeIndex: 0.68
    },
    graph: {
      sharedMembersWithLab: 24,
      sharedMembersWithPharmacy: 44,
      sharedMembersWithDmeSupplier: 19,
      sharedAddressSignals: 2,
      repeatedHighValueClaimClusters: 16
    }
  },
  {
    id: "P-1266",
    name: "Northwind Pediatrics",
    specialty: "Pediatrics",
    region: "Minnesota",
    providerType: "Clinic",
    patientComplexity: "Low",
    serviceCategory: "Primary Care",
    claimVolume: 820,
    claims: {
      denialRate: 0.036,
      rejectionRate: 0.019,
      duplicateClaimRate: 0.006,
      missingInfoRate: 0.032,
      authorizationMismatchRate: 0.022,
      codingErrorRate: 0.024
    },
    billing: {
      avgBilledAmount: 128,
      peerAvgBilledAmount: 133,
      highCostProcedureUsage: 0.018,
      peerHighCostProcedureUsage: 0.021,
      upcodingRatio: 0.025,
      highComplexityCodeUsage: 0.037,
      peerHighComplexityCodeUsage: 0.04,
      serviceVolumeGrowth90d: 0.018,
      dmeBillingRatio: 0.003,
      peerDmeBillingRatio: 0.004
    },
    documentation: {
      medicalRecordAvailability: 0.97,
      documentSupportScore: 0.95,
      diagnosisProcedureMatch: 0.96,
      missingClinicalNoteRate: 0.012,
      unsupportedProcedureRate: 0.01,
      medicalNecessityScore: 0.94
    },
    fwa: {
      phantomBillingSignal: 0.005,
      duplicateServicePattern: 0.015,
      auditFindingRate: 0.008,
      priorFraudFlag: 0,
      relationshipRisk: 0.025,
      suspiciousReferralNetwork: 0.02,
      highRiskSupplierConnection: 0.01
    },
    outcomes: {
      readmissionRate: 0.018,
      peerReadmissionRate: 0.022,
      complicationRate: 0.011,
      peerComplicationRate: 0.015,
      followUpAdherence: 0.93,
      memberComplaintRate: 0.011,
      patientSatisfaction: 0.95,
      treatmentOutcomeIndex: 0.92
    },
    graph: {
      sharedMembersWithLab: 5,
      sharedMembersWithPharmacy: 4,
      sharedMembersWithDmeSupplier: 0,
      sharedAddressSignals: 0,
      repeatedHighValueClaimClusters: 0
    }
  }
];

export const scoringConfig = {
  categories: [
    {
      label: "Preferred provider",
      min: 80,
      max: 100,
      action: "Faster claims processing, preferred network consideration, and lower audit intensity."
    },
    {
      label: "Standard provider",
      min: 60,
      max: 79,
      action: "Normal claims processing, routine monitoring, and standard education cadence."
    },
    {
      label: "Watchlist provider",
      min: 40,
      max: 59,
      action: "Additional documentation checks, provider education, and closer monitoring."
    },
    {
      label: "High-risk provider",
      min: 0,
      max: 39,
      action: "Pre-payment review, audit queue placement, and SIU escalation when evidence supports it."
    }
  ],
  thresholds: {
    duplicateClaimRate: 0.035,
    authorizationMismatchRate: 0.12,
    missingInfoRate: 0.12,
    upcodingRatio: 0.18,
    dmePeerMultiple: 3,
    billedPeerMultiple: 1.35,
    weakDocumentSupport: 0.68,
    unsupportedProcedureRate: 0.12,
    auditFindingRate: 0.15,
    graphRisk: 0.55,
    complaintRate: 0.05,
    readmissionPeerMultiple: 1.25
  }
};
