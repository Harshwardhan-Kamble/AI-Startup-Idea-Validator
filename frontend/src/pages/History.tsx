import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  History as HistoryIcon, 
  Search, 
  ArrowRight, 
  Calendar, 
  Trash2,
  Filter
} from 'lucide-react';
import { ideaService } from '../services/idea.service';
import { Idea } from '../types';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const History: React.FC = () => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchIdeas = async () => {
      try {
        const data = await ideaService.getIdeas();
        setIdeas(data);
      } catch (error) {
        console.error('Failed to fetch ideas:', error);
      }
    };
    fetchIdeas();
  }, []);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await ideaService.deleteIdea(id);
        const data = await ideaService.getIdeas();
        setIdeas(data);
      } catch (error) {
        console.error('Failed to delete idea:', error);
      }
    }
  };

  const filteredIdeas = ideas
    .filter(i => i.status === 'completed')
    .filter(i => 
      i.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      i.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <HistoryIcon className="w-8 h-8 text-blue-600" />
            Report History
          </h1>
          <p className="text-gray-500 mt-2 text-lg">Revisit and manage your previously generated validation reports.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by idea title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all placeholder:text-gray-400 font-medium"
          />
        </div>
        <button className="px-6 py-4 bg-white border border-gray-200 rounded-2xl text-gray-600 font-bold hover:bg-gray-50 transition-colors flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
        </button>
      </div>

      {filteredIdeas.length === 0 ? (
        <div className="bg-white rounded-3xl p-20 text-center border border-gray-100 shadow-sm">
          <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">No reports found</h2>
          <p className="text-gray-500 mt-3 max-w-sm mx-auto">
            Try adjusting your search or submit a new idea to generate your first report.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIdeas.map((idea) => (
            <Link
              key={idea.id}
              to={`/idea/${idea.id}`}
              className="group block bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300"
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                <div className="flex-1 space-y-2">
                   <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {idea.title}
                      </h3>
                   </div>
                   <p className="text-gray-500 text-sm line-clamp-1 max-w-2xl">
                     {idea.description}
                   </p>
                   <div className="flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest pt-1">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {format(new Date(idea.createdAt), 'MMM dd, yyyy')}</span>
                      <span>•</span>
                      <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">ID: {idea.id}</span>
                   </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 lg:gap-8 lg:px-6 lg:border-x lg:border-gray-50">
                   <div className="text-center">
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Profitability</div>
                      <div className={cn(
                        "text-xl font-black",
                        (idea.report?.profitabilityScore || 0) >= 70 ? "text-green-600" :
                        (idea.report?.profitabilityScore || 0) >= 40 ? "text-amber-600" : "text-red-600"
                      )}>
                        {idea.report?.profitabilityScore}%
                      </div>
                   </div>
                   <div className="text-center">
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Risk Level</div>
                      <div className={cn(
                        "text-sm font-bold px-3 py-1 rounded-lg border",
                        idea.report?.riskLevel === 'Low' ? "text-green-600 bg-green-50 border-green-100" :
                        idea.report?.riskLevel === 'Medium' ? "text-amber-600 bg-amber-50 border-amber-100" :
                        "text-red-600 bg-red-50 border-red-100"
                      )}>
                        {idea.report?.riskLevel}
                      </div>
                   </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-4 min-w-[120px]">
                   <button
                     onClick={(e) => handleDelete(idea.id, e)}
                     className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                   >
                     <Trash2 className="w-5 h-5" />
                   </button>
                   <div className="bg-blue-50 p-3 rounded-2xl group-hover:bg-blue-600 transition-colors">
                      <ArrowRight className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
                   </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
