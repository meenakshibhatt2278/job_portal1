import React, { useState } from 'react';
import { Search, MapPin, Briefcase, CheckCircle2, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { applyToJob, getJobAtsAnalysis } from '../services/api.js';

// ── Inline ATS analysis panel ─────────────────────────────────────────────────
function ATSPanel({ ats, onClose }) {
  const score       = ats.ats_score   ?? 0;
  const eligibility = ats.eligibility ?? '';

  const eligibilityColor =
    eligibility === 'Eligible'           ? 'text-emerald-700 bg-emerald-50 border-emerald-200' :
    eligibility === 'Partially Eligible' ? 'text-amber-700 bg-amber-50 border-amber-200'       :
                                           'text-red-700 bg-red-50 border-red-200';

  return (
    <div className="mt-4 border border-indigo-100 rounded-xl overflow-hidden">
      <div className="bg-indigo-50 px-4 py-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-indigo-800">ATS Analysis vs Your Resume</h4>
        <button onClick={onClose} className="text-indigo-400 hover:text-indigo-600 text-xs">Close ✕</button>
      </div>

      <div className="p-4 space-y-4 bg-white">
        {/* Score */}
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0">
            <svg className="w-full h-full -rotate-90">
              <circle cx="32" cy="32" r="26" fill="none" stroke="#e0e7ff" strokeWidth="6" />
              <circle cx="32" cy="32" r="26" fill="none" stroke="#6366f1"
                strokeWidth="6" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 26}`}
                strokeDashoffset={`${2 * Math.PI * 26 * (1 - score / 100)}`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-base font-bold text-gray-900">{score}</span>
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">ATS Score</p>
            {eligibility && (
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${eligibilityColor}`}>
                {eligibility}
              </span>
            )}
            {ats.summary && <p className="text-xs text-gray-500 mt-1 leading-relaxed">{ats.summary}</p>}
          </div>
        </div>

        {/* Skills */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
          <div>
            <p className="text-xs font-semibold text-emerald-700 mb-1.5 uppercase tracking-wide">Matched Skills</p>
            <div className="flex flex-wrap gap-1">
              {(ats.technical_skills || []).map(s => (
                <span key={s} className="px-2 py-0.5 text-xs bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full">{s}</span>
              ))}
              {!(ats.technical_skills?.length) && <span className="text-xs text-gray-400">None</span>}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-red-600 mb-1.5 uppercase tracking-wide">Missing Skills</p>
            <div className="flex flex-wrap gap-1">
              {(ats.missing_skills || []).map(s => (
                <span key={s} className="px-2 py-0.5 text-xs bg-red-50 text-red-600 border border-red-100 rounded-full">{s}</span>
              ))}
              {!(ats.missing_skills?.length) && <span className="text-xs text-gray-400">None</span>}
            </div>
          </div>
        </div>

        {/* Suggestions */}
        {ats.suggestions?.length > 0 && (
          <div className="pt-3 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Suggestions
            </p>
            <ul className="space-y-1">
              {ats.suggestions.map((s, i) => (
                <li key={i} className="text-xs text-gray-500 flex gap-2">
                  <span className="text-indigo-400 shrink-0">{i + 1}.</span>{s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Strengths / Weaknesses */}
        {(ats.strengths?.length > 0 || ats.weaknesses?.length > 0) && (
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
            {ats.strengths?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-indigo-700 mb-1.5 uppercase tracking-wide">Strengths</p>
                <ul className="space-y-0.5">
                  {ats.strengths.map((s, i) => (
                    <li key={i} className="text-xs text-gray-500 flex gap-1.5">
                      <span className="text-indigo-400">+</span>{s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {ats.weaknesses?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-orange-600 mb-1.5 uppercase tracking-wide">Weaknesses</p>
                <ul className="space-y-0.5">
                  {ats.weaknesses.map((s, i) => (
                    <li key={i} className="text-xs text-gray-500 flex gap-1.5">
                      <span className="text-orange-400">–</span>{s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main MatchingJobs component ───────────────────────────────────────────────
export default function MatchingJobs({ jobs, loading, lastResumeId, onSaveJob, onApplied }) {
  const [searchQuery,   setSearchQuery]   = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [applying,      setApplying]      = useState(null);
  const [applyMsg,      setApplyMsg]      = useState({});
  const [currentPage,   setCurrentPage]   = useState(1);

  // Per-job ATS state: { [jobId]: { loading, data, error, open } }
  const [atsState, setAtsState] = useState({});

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

  const handleViewAts = async (job) => {
    const existing = atsState[job.id];

    // Toggle off if already loaded
    if (existing?.data) {
      setAtsState(s => ({ ...s, [job.id]: { ...s[job.id], open: !s[job.id].open } }));
      return;
    }

    const rid = lastResumeId || localStorage.getItem('jobmatch_resume_id');
    if (!rid) {
      setAtsState(s => ({
        ...s, [job.id]: { open: true, loading: false, data: null, error: 'Upload a resume first.' }
      }));
      return;
    }

    setAtsState(s => ({ ...s, [job.id]: { open: true, loading: true, data: null, error: null } }));

    const { ok, data } = await getJobAtsAnalysis(rid, job.id);

    if (ok && data?.data?.ats_analysis) {
      setAtsState(s => ({
        ...s, [job.id]: { open: true, loading: false, data: data.data.ats_analysis, error: null }
      }));
    } else {
      const msg = data?.data?.message || data?.message || 'ATS analysis failed.';
      setAtsState(s => ({
        ...s, [job.id]: { open: true, loading: false, data: null, error: msg }
      }));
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
          {jobs.length} job{jobs.length !== 1 ? 's' : ''} available — click "View ATS Analysis" to compare your resume against any job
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
            const msg        = applyMsg[job.id];
            const applied    = job.applied || msg === 'Applied!';
            const jobAts     = atsState[job.id] || {};
            const atsOpen    = jobAts.open    || false;
            const atsLoading = jobAts.loading || false;
            const atsData    = jobAts.data    || null;
            const atsError   = jobAts.error   || null;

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

                    {/* View ATS Analysis button */}
                    <button
                      onClick={() => handleViewAts(job)}
                      disabled={atsLoading}
                      className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors disabled:opacity-50"
                    >
                      {atsLoading
                        ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading…</>
                        : <><Sparkles className="w-3.5 h-3.5" /> {atsOpen && atsData ? 'Hide Analysis' : 'View ATS Analysis'}</>
                      }
                    </button>

                    {msg && msg !== 'Applied!' && (
                      <p className="text-xs text-red-500 max-w-[160px] text-right">{msg}</p>
                    )}
                  </div>
                </div>

                {/* Inline ATS panel */}
                {atsOpen && (
                  <>
                    {atsLoading && (
                      <div className="mt-3 p-4 bg-gray-50 rounded-xl text-center text-xs text-gray-400">
                        Generating ATS analysis with Gemini AI…
                      </div>
                    )}
                    {atsError && !atsLoading && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />{atsError}
                      </div>
                    )}
                    {atsData && !atsLoading && (
                      <ATSPanel
                        ats={atsData}
                        onClose={() => setAtsState(s => ({ ...s, [job.id]: { ...s[job.id], open: false } }))}
                      />
                    )}
                  </>
                )}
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
