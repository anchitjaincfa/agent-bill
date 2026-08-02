export type PriorityWeight = 0 | 1 | 3;

export interface FictionalOffer {
  id: string;
  fictionalCarrier: string;
  planName: string;
  monthlyPremium: number;
  annualDeductible: number;
  coverageScore: number;
  features: readonly string[];
}

export interface CoverageComparisonRow {
  id: string;
  label: string;
  left: string;
  right: string;
  leftNote?: string;
  rightNote?: string;
}

export interface ScoreFactor {
  id: string;
  label: string;
  score: number;
  maxScore: number;
  weight: number;
  explanation: string;
}

export interface PriorityValue {
  id: string;
  label: string;
  description: string;
  weight: PriorityWeight;
}
