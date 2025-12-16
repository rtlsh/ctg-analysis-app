export enum LesionLocation {
  UPPER = 'Upper (Cardia/Fundus/Upper Body)',
  MIDDLE = 'Middle (Mid Body/Angle)',
  LOWER = 'Lower (Antrum/Pylorus)'
}

export enum CancerStage {
  EARLY = 'Early Gastric Cancer (EGC)',
  ADVANCED = 'Advanced Gastric Cancer (AGC)'
}

export interface AnalysisResult {
  optimalPosition: string;        // 1순위
  secondaryPosition: string;      // 2순위
  leastAppropriatePosition: string; // 3순위 (가장 부적절)
  leastAppropriateReasoning: string; // 3순위 단점 및 근거
  reviewPriority: string[];
  rationale: string;              // 1순위 선정 근거
  distensionScoreNote: string;
}

export interface AnalysisState {
  loading: boolean;
  result: AnalysisResult | null;
  error: string | null;
}