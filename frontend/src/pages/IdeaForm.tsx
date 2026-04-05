import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Rocket, Send, ArrowLeft, Loader2, Sparkles, CheckCircle, AlertTriangle } from 'lucide-react';
import { ideaService } from '../services/idea.service';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';

const SYSTEM_PROMPT = `You are a startup consultant. Analyze the user's idea and provide a VALIDATION REPORT.
Your response MUST be a VALID JSON OBJECT ONLY. 
Do NOT include markdown blocks, text before/after the JSON, or any conversational filler.

STRICT JSON SCHEMA:
{
  "problemSummary": "string",
  "customerPersona": "string",
  "marketOverview": "string",
  "competitorList": ["string"],
  "suggestedTechStack": ["string"],
  "riskLevel": "Low" | "Medium" | "High",
  "profitabilityScore": number (0-100)
}

Output ONLY the raw JSON content.`;

const IdeaForm: React.FC = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentIdeaIdRef = useRef<number | null>(null);

  // Helper to extract text from message (handles AI SDK v6 format)
  const getMessageText = (message: any): string => {
    // Try parts first (AI SDK v6 format)
    const parts = message.parts || [];
    if (parts.length > 0) {
      const textParts = parts
        .filter((part: any) => part.type === 'text')
        .map((part: any) => part.text || '')
        .join('');
      if (textParts) return textParts;
    }
    
    // Fallback to content (older format)
    if (message.content && typeof message.content === 'string') {
      return message.content;
    }
    
    // If content is an array of parts
    if (Array.isArray(message.content)) {
      return message.content
        .filter((part: any) => part.type === 'text')
        .map((part: any) => part.text || '')
        .join('');
    }
    
    return '';
  };

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: `${import.meta.env.VITE_API_BASE_URL}/ai/chat`,
    }),
    initialMessages: [{ id: 'system', role: 'system', content: SYSTEM_PROMPT } as any],
    onFinish: async ({ message }: { message: any }) => {
      try {
        const content = getMessageText(message);
        if (!content) {
          throw new Error('Empty AI response');
        }

        // Extract JSON from content
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('The AI response was not in a valid JSON format. Please try again.');
        }

        const jsonString = jsonMatch[0];
        let report;
        try {
            report = JSON.parse(jsonString);
        } catch (parseErr: any) {
            if (!jsonString.endsWith('}')) {
                throw new Error('AI response was truncated (reached token limit). Please try again with a shorter description.');
            }
            throw new Error(`Failed to parse AI response: ${parseErr.message}`);
        }
        
        // Handle cases where AI wraps the response
        if (report.validation_report && typeof report.validation_report === 'object') {
            report = report.validation_report;
        } else if (report.report && typeof report.report === 'object') {
            report = report.report;
        }

        const ensureString = (val: any): string => {
            if (!val) return '';
            if (typeof val === 'string') return val;
            if (Array.isArray(val)) return val.join('\n');
            if (typeof val === 'object') {
                return Object.entries(val)
                    .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
                    .join('\n');
            }
            return String(val);
        };

        const ensureArray = (val: any): string[] => {
            if (!val) return [];
            if (Array.isArray(val)) return val.map(v => typeof v === 'string' ? v : JSON.stringify(v));
            if (typeof val === 'string') return [val];
            if (typeof val === 'object') return Object.values(val).map(v => typeof v === 'string' ? v : JSON.stringify(v));
            return [];
        };

        // More robust key mapping to handle common AI variations
        const normalizedReport = {
            problemSummary: ensureString(report.problemSummary || report.problem_summary || report.problem_statement || report.problem),
            customerPersona: ensureString(report.customerPersona || report.customer_persona || report.target_audience || report.persona),
            marketOverview: ensureString(report.marketOverview || report.market_overview || report.market_analysis || report.market_opportunity || report.target_market || report.market),
            competitorList: ensureArray(report.competitorList || report.competitor_list || report.competitors || report.competition),
            suggestedTechStack: ensureArray(report.suggestedTechStack || report.suggested_tech_stack || report.tech_stack || report.technology || report.tech),
            riskLevel: String(report.riskLevel || report.risk_level || report.risk || 'Medium'),
            profitabilityScore: typeof report.profitabilityScore === 'number' ? report.profitabilityScore : 
                                (typeof report.profitability_score === 'number' ? report.profitability_score : 50)
        };
        
        // Final validation
        if (!normalizedReport.problemSummary) {
            throw new Error('Invalid report structure received from AI.');
        }
        
        // Save to backend
        if (currentIdeaIdRef.current) {
          await ideaService.updateIdeaReport(currentIdeaIdRef.current, { report: normalizedReport, status: 'completed' });
          navigate(`/idea/${currentIdeaIdRef.current}`);
        } else {
          throw new Error('Idea ID not found. Please try again.');
        }
      } catch (err: any) {
        console.error('Failed to parse AI response', err);
        setError(err.message || 'Failed to generate a valid report. Please try again.');
        setIsSubmitting(false);
      }
    },

    onError: (err: any) => {
      console.error('AI chat error', err);
      setError('An error occurred while communicating with the AI. Please check your connection.');
      setIsSubmitting(false);
    }
  } as any);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Save the idea initially
      const newIdea = await ideaService.saveIdea({ title, description });
      currentIdeaIdRef.current = newIdea.id;

      // 2. Trigger AI validation
      sendMessage({
        text: `Analyze this startup idea and provide the validation report in the requested JSON format (valid JSON object only):
Title: ${title}
Description: ${description}`
      });
    } catch (err) {
      console.error('Submission error', err);
      setError('Failed to save your idea. Please try again.');
      setIsSubmitting(false);
    }
  };

  const isGenerating = status === 'submitted' || status === 'streaming';

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-6 group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        Back to Dashboard
      </button>

      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-gray-100">
        <div className="flex items-center gap-4 mb-10">
          <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
            <Rocket className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Submit Your Idea</h2>
            <p className="text-gray-500 mt-1 font-medium">Let our AI analyze the potential of your startup.</p>
          </div>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex items-start gap-3 rounded-r-xl">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {isGenerating ? (
          <div className="py-20 text-center space-y-8">
            <div className="relative inline-block">
              <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-blue-600 animate-pulse" />
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-bold text-gray-900">Validating your idea...</h3>
              <p className="text-gray-500 max-w-sm mx-auto leading-relaxed">
                Our AI is currently analyzing market trends, competition, and potential risks for <strong>{title}</strong>.
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-3 max-w-xs mx-auto">
                <div className="flex items-center gap-3 text-left p-3 bg-blue-50/50 rounded-xl border border-blue-100/50">
                    <CheckCircle className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-semibold text-blue-900">Idea saved successfully</span>
                </div>
                <div className="flex items-center gap-3 text-left p-3 bg-white rounded-xl border border-gray-100 animate-pulse">
                    <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                    <span className="text-sm font-semibold text-gray-700">Generating market report...</span>
                </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-3">
              <label htmlFor="title" className="block text-sm font-bold text-gray-700 uppercase tracking-wider">
                Startup Title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. EcoFresh - Sustainable Grocery Delivery"
                required
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all placeholder:text-gray-400 font-medium"
              />
            </div>

            <div className="space-y-3">
              <label htmlFor="description" className="block text-sm font-bold text-gray-700 uppercase tracking-wider">
                Detailed Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                placeholder="Describe your startup idea, the problem it solves, target market, and any unique features..."
                required
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all placeholder:text-gray-400 font-medium resize-none"
              ></textarea>
              <p className="text-xs text-gray-400 font-medium text-right">
                {description.length} / 2000 characters
              </p>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    Generate Validation Report
                  </>
                )}
              </button>
              <p className="text-center text-xs text-gray-400 mt-6 font-medium">
                By submitting, you agree to our terms of service and privacy policy.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default IdeaForm;
