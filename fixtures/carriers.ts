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
    id: "fictional-meadow-mutual",
    displayName: "Fictional Meadow Mutual - Sample",
    summary: "Sample carrier centered on a hybrid service experience.",
    serviceModels: ["hybrid"],
    sampleOnly: true,
  },
  {
    id: "fictional-lantern-mutual",
    displayName: "Fictional Lantern Mutual - Sample",
    summary: "Digital-first sample carrier for auto-policy comparisons.",
    serviceModels: ["digital"],
    sampleOnly: true,
  },
  {
    id: "fictional-foxglove-mutual",
    displayName: "Fictional Foxglove Mutual - Sample",
    summary: "Sample carrier with hybrid and local-agent service.",
    serviceModels: ["hybrid", "local-agent"],
    sampleOnly: true,
  },
  {
    id: "fictional-kettle-mutual",
    displayName: "Fictional Kettle Mutual - Sample",
    summary: "Local-agent-oriented sample carrier.",
    serviceModels: ["local-agent"],
    sampleOnly: true,
  },
  {
    id: "fictional-pinecone-mutual",
    displayName: "Fictional Pinecone Mutual - Sample",
    summary: "Sample carrier supporting digital and hybrid service.",
    serviceModels: ["digital", "hybrid"],
    sampleOnly: true,
  },
  {
    id: "fictional-trellis-mutual",
    displayName: "Fictional Trellis Mutual - Sample",
    summary: "Hybrid-service sample carrier for educational scenarios.",
    serviceModels: ["hybrid"],
    sampleOnly: true,
  },
  {
    id: "fictional-quarry-mutual",
    displayName: "Fictional Quarry Mutual - Sample",
    summary: "Multi-channel sample carrier for future scenario fixtures.",
    serviceModels: ["digital", "hybrid", "local-agent"],
    sampleOnly: true,
  },
]);
