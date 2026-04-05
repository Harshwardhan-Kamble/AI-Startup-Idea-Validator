export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface IdeaReport {
  problemSummary: string;
  customerPersona: string;
  marketOverview: string;
  competitorList: string[];
  suggestedTechStack: string[];
  riskLevel: RiskLevel;
  profitabilityScore: number;
}

export interface Idea {
  id: number;
  title: string;
  description: string;
  report?: IdeaReport;
  createdAt: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface IdeaSubmission {
  title: string;
  description: string;
}
