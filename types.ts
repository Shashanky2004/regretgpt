export interface SimulationOption {
  name: string;
  regret_index: number;
  risk_level: 'Low' | 'Medium' | 'High';
  financial_outlook: string;
  emotional_impact: string;
  lifestyle_impact: string;
  short_term: string;
  medium_term: string;
  long_term: string;
}

export interface RecommendedOption {
  name: string;
  summary: string;
  why: string;
  caveats: string;
}

export interface SimulationResponse {
  recommended_option: RecommendedOption;
  options: SimulationOption[];
}

export interface QuestionnaireItem {
  id: string;
  question: string;
  answer: string;
}

export interface SimulationFormData {
  decisionType: string;
  situation: string;
  options: string;
  timeHorizon: string;
  riskTolerance: string;
  clarifyingQuestions: QuestionnaireItem[];
}

export interface SavedSimulation {
  id: string;
  timestamp: number;
  formData: SimulationFormData;
  result: SimulationResponse;
}

export enum DecisionType {
  Career = 'Career',
  Education = 'Education',
  Startup = 'Startup / Business',
  Health = 'Health & Habits',
  Relationships = 'Relationships',
  Finance = 'Finance',
}

export enum TimeHorizon {
  Short = '6-12 months',
  Medium = '1-3 years',
  Long = '3-5 years',
  VeryLong = '5+ years',
}

export enum RiskTolerance {
  VeryLow = 'Very Low',
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  VeryHigh = 'Very High',
}