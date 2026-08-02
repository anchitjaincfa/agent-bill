import { CarrierSchema } from "../lib/schema";

export const CARRIERS = CarrierSchema.array().length(8).parse([
  {
    id: "fictional-harbor-mutual",
    displayName: "Fictional Harbor Mutual - Sample",
    summary: "Coastal-themed sample carrier with digital and local-agent service.",
    serviceModels: ["digital", "local-agent"],
    sampleOnly: true,
  },
  {
    id: "fictional-lantern-casualty",
    displayName: "Fictional Lantern Casualty - Sample",
    summary: "Sample carrier centered on a hybrid service experience.",
    serviceModels: ["hybrid"],
    sampleOnly: true,
  },
  {
    id: "fictional-juniper-auto",
    displayName: "Fictional Juniper Auto - Sample",
    summary: "Digital-first sample carrier for auto-policy comparisons.",
    serviceModels: ["digital"],
    sampleOnly: true,
  },
  {
    id: "fictional-northstar-indemnity",
    displayName: "Fictional Northstar Indemnity - Sample",
    summary: "Sample carrier with hybrid and local-agent service.",
    serviceModels: ["hybrid", "local-agent"],
    sampleOnly: true,
  },
  {
    id: "fictional-meadowline-insurance",
    displayName: "Fictional Meadowline Insurance - Sample",
    summary: "Local-agent-oriented sample carrier.",
    serviceModels: ["local-agent"],
    sampleOnly: true,
  },
  {
    id: "fictional-keystone-general",
    displayName: "Fictional Keystone General - Sample",
    summary: "Sample carrier supporting digital and hybrid service.",
    serviceModels: ["digital", "hybrid"],
    sampleOnly: true,
  },
  {
    id: "fictional-cedar-bridge",
    displayName: "Fictional Cedar Bridge - Sample",
    summary: "Hybrid-service sample carrier for educational scenarios.",
    serviceModels: ["hybrid"],
    sampleOnly: true,
  },
  {
    id: "fictional-atlas-shore",
    displayName: "Fictional Atlas Shore - Sample",
    summary: "Multi-channel sample carrier for future scenario fixtures.",
    serviceModels: ["digital", "hybrid", "local-agent"],
    sampleOnly: true,
  },
]);
