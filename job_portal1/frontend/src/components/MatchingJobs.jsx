import React, { useState } from 'react';
import { Search, MapPin, Briefcase, CheckCircle2 } from 'lucide-react';
import { applyToJob } from '../services/api.js';

export default function MatchingJobs({ jobs, loading, lastResumeId, onSaveJob, onApplied }) {
  const [searchQuery,   setSearchQuery]   = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [applying,      setApplying]      = useState(null);
  const [applyMsg,      setApplyMsg]      = useState({});
  const [currentPage,   setCurrentPage]   = useState(1);
  const PER_PAGE = 5;

  const filtered = jobs.filter(job => {
    const q = searchQuery.toLowerCase();
    const l = locationQuery.toLowerCase();
    return (
      (!q || job.title.toLowerCase().includes(q) || job.company.toLowerCase().includes(q)) &&
      (!l || (job.location || '').toLowerCase().includes(l))
    );
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const handleApply = async (job) => {
    const rid = lastResumeId || localStorage.getItem('jobmatch_resume_id');
    if (!rid) {
      setApplyMsg(m => ({ ...m, [job.id]: 'Upload a resume first.' }));
      return;
    }
    setApplying(job.id);
    const { ok, data } = await applyToJob(rid, job.id);
    setApplying(null);
    if (ok) {
      setApplyMsg(m => ({ ...m, [job.id]: 'Applied!' }));
      onApplied && onApplied();
    } else {
      const msg = data?.data?.message || data?.message || 'Apply failed.';
      setApplyMsg(m => ({ ...m, [job.id]: msg }));
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Matching Jobs</h1>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-1/3 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-1/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Matching Jobs</h1>
        <p className="text-sm text-gray-500 mt-1">
          {jobs.length} job{jobs.length !== 1 ? 's' : ''} available
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Search role or company…"
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <div className="relative flex-1">
          <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Location…"
            value={locationQuery}
            onChange={e => { setLocationQuery(e.target.value); setCurrentPage(1); }}
          />
        </div>
      </div>

      {/* Jobs list */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <Briefcase className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No jobs found</p>
          {jobs.length === 0 && (
            <p className="text-sm text-gray-400 mt-1">No jobs have been added to the system yet.</p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {paginated.map(job => {
            const msg     = applyMsg[job.id];
            const applied = job.applied || msg === 'Applied!';
            return (
              <div key={job.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900">{job.title}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">{job.company}</p>

                    <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-500">
                      {job.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />{job.location}
                        </span>
                      )}
                      {job.salary && job.salary !== 'Salary not listed' && (
                        <span className="font-medium text-gray-700">{job.salary}</span>
                      )}
                      {job.employment_type && (
                        <span className="px-2 py-0.5 bg-gray-100 rounded-full capitalize">
                          {job.employment_type.replace('_', ' ')}
                        </span>
                      )}
                      {job.experience_required && (
                        <span className="text-gray-400">{job.experience_required}</span>
                      )}
                    </div>

                    {job.required_skills && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.required_skills.split(',').map(s => s.trim()).filter(Boolean).map(skill => (
                          <span key={skill} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs rounded-full font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {applied ? (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                      </span>
                    ) : (
                      <button
                        onClick={() => handleApply(job)}
                        disabled={applying === job.id}
                        className="text-sm font-semibold px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg transition-colors"
                      >
                        {applying === job.id ? 'Applying…' : 'Apply'}
                      </button>
                    )}
                    {msg && msg !== 'Applied!' && (
                      <p className="text-xs text-red-500 max-w-[160px] text-right">{msg}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">
            {(currentPage - 1) * PER_PAGE + 1}–{Math.min(currentPage * PER_PAGE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
