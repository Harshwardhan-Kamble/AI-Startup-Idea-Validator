import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  TrendingUp, 
  Users, 
  Target, 
  ShieldAlert, 
  Cpu, 
  DollarSign, 
  AlertCircle,
  CheckCircle2,
  Clock,
  Printer,
  Share2,
  ExternalLink,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { ideaService } from '../services/idea.service';
import { Idea } from '../types';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const IdeaDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [idea, setIdea] = useState<Idea | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const fetchIdea = async () => {
        try {
          setIsLoading(true);
          const found = await ideaService.getIdeaById(Number(id));
          setIdea(found);
        } catch (error) {
          console.error('Failed to fetch idea:', error);
          navigate('/');
        } finally {
          setIsLoading(false);
        }
      };
      fetchIdea();
    }
  }, [id, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!idea) return null;

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-green-600 bg-green-50 border-green-200';
      case 'Medium': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'High': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const handleExportPDF = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareData = {
      title: `Ideator AI Report: ${idea.title}`,
      text: `Check out this AI validation report for "${idea.title}"`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert('Report link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="p-3 bg-white border border-gray-200 rounded-2xl text-gray-400 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm print:hidden"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-md">Report ID: {idea.id}</span>
              <span className="text-xs font-medium text-gray-400">•</span>
              <span className="text-xs font-medium text-gray-400">{format(new Date(idea.createdAt), 'MMMM dd, yyyy')}</span>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{idea.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-3 print:hidden">
          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Export PDF
          </button>
          <button 
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 border border-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-md shadow-blue-100"
          >
            <Share2 className="w-4 h-4" />
            Share Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-10">
          <section className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              Idea Overview
            </h2>
            <p className="text-gray-600 leading-relaxed font-medium">
              {idea.description}
            </p>
          </section>

          {idea.status === 'completed' && idea.report ? (
            <>
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 group hover:border-blue-200 transition-all">
                  <div className="bg-blue-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Problem Summary</h3>
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-4">
                    {idea.report.problemSummary}
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 group hover:border-blue-200 transition-all">
                  <div className="bg-indigo-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Users className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Customer Persona</h3>
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-4">
                    {idea.report.customerPersona}
                  </p>
                </div>
              </section>

              <section className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600" />
                  Market Analysis
                </h2>
                <div className="prose prose-blue max-w-none">
                  <p className="text-gray-600 font-medium leading-relaxed">
                    {idea.report.marketOverview}
                  </p>
                </div>
                
                <div className="mt-8">
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4">Potential Competitors</h4>
                    <div className="flex flex-wrap gap-2">
                        {idea.report.competitorList.map((comp, idx) => (
                            <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg border border-gray-200">
                                <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                                {comp}
                            </span>
                        ))}
                    </div>
                </div>
              </section>

              <section className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-blue-600" />
                  Tech Recommendations
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {idea.report.suggestedTechStack.map((tech, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 font-bold text-gray-800 text-sm">
                            <div className="w-2 h-2 rounded-full bg-blue-600" />
                            {tech}
                        </div>
                    ))}
                </div>
              </section>
            </>
          ) : (
            <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm">
              <div className="relative inline-block mb-6">
                <Clock className="w-16 h-16 text-blue-100 animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Analysis in Progress</h3>
              <p className="text-gray-500 mt-2 max-w-sm mx-auto">
                Our AI is currently processing your startup idea. This usually takes less than a minute.
              </p>
              <div className="mt-10 flex justify-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.3s]" />
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.15s]" />
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 sticky top-10">
            <h3 className="text-lg font-bold text-gray-900 mb-8 pb-4 border-b border-gray-50 uppercase tracking-widest text-center">Scorecards</h3>
            
            <div className="space-y-8">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-gray-500 font-bold uppercase tracking-widest text-xs mb-4">
                   <DollarSign className="w-4 h-4" />
                   Profitability Score
                </div>
                <div className="relative inline-flex items-center justify-center w-40 h-40">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="transparent"
                      className="text-gray-100"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="transparent"
                      strokeDasharray={440}
                      strokeDashoffset={440 - (440 * (idea.report?.profitabilityScore || 0)) / 100}
                      className={cn(
                        "transition-all duration-1000 ease-out",
                        idea.report?.profitabilityScore && idea.report.profitabilityScore >= 70 ? "text-green-500" :
                        idea.report?.profitabilityScore && idea.report.profitabilityScore >= 40 ? "text-amber-500" : "text-red-500"
                      )}
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-4xl font-black text-gray-900">{idea.report?.profitabilityScore ?? 0}</span>
                    <span className="text-gray-400 text-sm block font-bold">/ 100</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Risk Assessment</span>
                    <ShieldAlert className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className={cn(
                    "text-lg font-black px-3 py-1 rounded-xl inline-block border mt-2",
                    idea.report ? getRiskColor(idea.report.riskLevel) : "text-gray-400 bg-gray-50 border-gray-200"
                  )}>
                    {idea.report?.riskLevel ?? 'TBD'}
                  </div>
                </div>

                <div className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Analysis Status</span>
                    <CheckCircle2 className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="text-lg font-black text-blue-600 mt-2 flex items-center gap-2 capitalize">
                    {idea.status}
                    {idea.status === 'completed' && <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 p-6 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl text-white shadow-lg shadow-blue-200">
               <h4 className="font-bold text-sm mb-2">Next Steps?</h4>
               <p className="text-xs text-blue-100 leading-relaxed mb-4">
                  Consider refining the suggested tech stack or reaching out to target customer personas mentioned above.
               </p>
               <button className="w-full py-3 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2">
                  Action Plan <ChevronRight className="w-4 h-4" />
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdeaDetail;
