import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowRight, Lightbulb, Clock, CheckCircle2, MoreVertical, Trash2 } from 'lucide-react';
import { ideaService } from '../services/idea.service';
import { Idea } from '../types';
import { format } from 'date-fns';

const Dashboard: React.FC = () => {
  const [ideas, setIdeas] = useState<Idea[]>([]);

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

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this idea?')) {
      try {
        await ideaService.deleteIdea(id);
        const data = await ideaService.getIdeas();
        setIdeas(data);
      } catch (error) {
        console.error('Failed to delete idea:', error);
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Idea Dashboard</h1>
          <p className="text-gray-500 mt-2 text-lg">Manage and track your startup validations.</p>
        </div>
        <Link
          to="/submit"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold shadow-md transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          New Validation
        </Link>
      </div>

      {ideas.length === 0 ? (
        <div className="bg-white rounded-3xl border-2 border-dashed border-gray-200 p-16 text-center shadow-sm">
          <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lightbulb className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">No ideas submitted yet</h2>
          <p className="text-gray-500 mt-3 max-w-sm mx-auto">
            Get started by submitting your first startup idea for AI-powered validation.
          </p>
          <Link
            to="/submit"
            className="mt-8 inline-flex items-center text-blue-600 font-bold hover:underline gap-1 group"
          >
            Submit your first idea <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas.map((idea) => (
            <div
              key={idea.id}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-300 group flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-4">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    idea.status === 'completed'
                      ? 'bg-green-50 text-green-700 ring-1 ring-green-600/20'
                      : idea.status === 'pending'
                        ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20'
                        : 'bg-red-50 text-red-700 ring-1 ring-red-600/20'
                  }`}
                >
                  {idea.status === 'completed' ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <Clock className="w-3 h-3" />
                  )}
                  {idea.status}
                </span>
                <button
                  onClick={() => handleDelete(idea.id)}
                  className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2 line-clamp-1">
                {idea.title}
              </h3>
              <p className="text-gray-500 text-sm line-clamp-3 flex-1 mb-6">
                {idea.description}
              </p>

              <div className="flex items-center justify-between pt-6 border-t border-gray-50 mt-auto">
                <div className="text-xs text-gray-400 font-medium">
                  {format(new Date(idea.createdAt), 'MMM dd, yyyy')}
                </div>
                <Link
                  to={`/idea/${idea.id}`}
                  className="inline-flex items-center gap-1.5 text-blue-600 font-bold text-sm hover:gap-2 transition-all"
                >
                  View Analysis <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
