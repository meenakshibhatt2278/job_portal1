import React from 'react';
import { 
  Bookmark, 
  Building2, 
  Trash2
} from 'lucide-react';

export default function SavedJobs({ jobs, onSaveJob, onQuickApply }) {
  const savedJobs = jobs.filter(j => j.saved);

  return (
    <div className="p-10 space-y-10 bg-slate-50/50 min-h-[calc(100vh-64px)] font-sans text-slate-800">
      
      {/* Header */}
      <header>
        <h2 className="text-2xl font-black text-slate-900">Saved Jobs</h2>
        <p className="text-sm text-slate-500">Keep track of opportunities you are interested in. Match scores automatically update as you optimize your resume.</p>
      </header>

      {/* Main Saved List */}
      <section className="space-y-4">
        {savedJobs.length > 0 ? (
          savedJobs.map((job) => (
            <div 
              key={job.id} 
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row items-center justify-between gap-6"
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-12 h-12 bg-indigo-55 text-indigo-650 rounded-xl flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-950 text-md truncate">{job.title}</h3>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">{job.company} • {job.location}</p>
                  
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className="text-xs font-bold text-indigo-650 bg-indigo-50 px-2 py-0.5 rounded-lg">
                      {job.matchScore}% Match
                    </span>
                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">
                      {job.salary}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action columns */}
              <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
                <button 
                  onClick={() => onSaveJob(job.id)}
                  className="p-3 border border-slate-200 rounded-xl hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-400 transition-colors cursor-pointer"
                  title="Remove from saved"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
                {job.applied ? (
                  <button 
                    disabled 
                    className="px-6 py-3 bg-slate-100 text-slate-400 rounded-xl font-bold text-xs cursor-not-allowed"
                  >
                    Applied
                  </button>
                ) : (
                  <button 
                    onClick={() => onQuickApply(job.id)}
                    className="px-6 py-3 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-sm cursor-pointer"
                  >
                    Quick Apply
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl p-16 text-center shadow-xs max-w-xl mx-auto mt-12">
            <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-4 animate-pulse-subtle" />
            <h3 className="font-bold text-slate-800 text-lg mb-1">No saved jobs</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mb-6">
              When browsing recommended jobs, click the bookmark icon to save high-match opportunities here for fast tracking.
            </p>
          </div>
        )}
      </section>

    </div>
  );
}
