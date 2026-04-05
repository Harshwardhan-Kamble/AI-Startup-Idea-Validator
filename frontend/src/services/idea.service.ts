import { Idea, IdeaSubmission, IdeaReport } from '../types';
import { api } from '../lib/api';

const MOCK_IDEAS: Idea[] = [
  {
    id: 1,
    title: 'EcoFresh - Sustainable Grocery Delivery',
    description: 'A platform that connects local organic farmers with urban consumers through a zero-waste delivery system using electric vehicles and reusable packaging.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
    status: 'completed',
    report: {
      problemSummary: 'Urban consumers lack easy access to truly sustainable, zero-waste organic produce from local sources.',
      customerPersona: 'Eco-conscious urban professionals aged 25-45 who value sustainability and are willing to pay a premium for convenience and ethics.',
      marketOverview: 'The global organic food market is growing at 10% CAGR, with the sustainable packaging segment expected to reach $400B by 2030.',
      competitorList: ['HelloFresh', 'Thrive Market', 'Misfits Market', 'Local Farmers Markets'],
      suggestedTechStack: ['React Native', 'Node.js', 'PostgreSQL', 'AWS IoT for Fleet Tracking', 'Stripe'],
      riskLevel: 'Medium',
      profitabilityScore: 78
    }
  },
  {
    id: 2,
    title: 'AI-Powered Resume Optimizer',
    description: 'A tool that uses large language models to tailor resumes for specific job descriptions, increasing the chances of passing Applicant Tracking Systems (ATS).',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days ago
    status: 'completed',
    report: {
      problemSummary: 'Job seekers struggle to customize resumes for every application, leading to low response rates due to ATS filtering.',
      customerPersona: 'Active job seekers, career changers, and recent graduates in competitive industries like Tech and Finance.',
      marketOverview: 'The HR tech market is valued at $23B, with AI-driven recruitment tools being the fastest-growing segment.',
      competitorList: ['Jobscan', 'Rezi', 'VMock', 'ChatGPT (Manual tailoring)'],
      suggestedTechStack: ['Next.js', 'FastAPI', 'OpenAI API', 'Supabase', 'Vercel'],
      riskLevel: 'Low',
      profitabilityScore: 85
    }
  }
];

export const ideaService = {
  getIdeas: async (): Promise<Idea[]> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
      return MOCK_IDEAS;
    }
    const response = await api.get('/ideas');
    return response.data;
  },

  getIdeaById: async (id: number): Promise<Idea> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
      const idea = MOCK_IDEAS.find((i) => i.id === id);
      if (!idea) throw new Error('Idea not found');
      return idea;
    }
    const response = await api.get(`/ideas/${id}`);
    return response.data;
  },

  saveIdea: async (submission: IdeaSubmission): Promise<Idea> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
      const newIdea: Idea = {
        id: Math.floor(Math.random() * 1000) + 100,
        title: submission.title,
        description: submission.description,
        createdAt: new Date().toISOString(),
        status: 'pending',
      };
      return newIdea;
    }
    const response = await api.post('/ideas', submission);
    return response.data;
  },

  updateIdeaReport: async (id: number, data: any): Promise<Idea> => {
    const response = await api.patch(`/ideas/${id}`, data);
    return response.data;
  },

  deleteIdea: async (id: number): Promise<void> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
      return;
    }
    await api.delete(`/ideas/${id}`);
  },
};