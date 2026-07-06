import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  FileText,
  FileUp,
  RefreshCw,
  MapPin,
  Sparkles,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { uploadResume, getJobAtsAnalysis } from '../services/api.js';

// ── Inline ATS result panel ────────────────────────────────────────────────────
function ATSPanel({ ats, onClose }) {
  if (!ats) return null;
  const score       = ats.ats_score   ?? 0;
  const eligibility = ats.eligibility ?? '';

  const eligibilityColor =
    eligibility === 'Eligible'           ? 'text-emerald-700 bg-emerald-50 border-emerald-200' :
    eligibility === 'Partially Eligible' ? 'text-amber-700 bg-amber-50 border-amber-200'       :
                                           'text-red-700 bg-red-50 border-red-200';

  return (
    <div className="mt-4 border border-indigo-100 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-indigo-50 px-4 py-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-indigo-800">ATS Analysis vs this Job</h4>
        <button onClick={onClose} className="text-indigo-400 hover:text-indigo-600 text-xs">Close ✕</button>
      </div>

      <div className="p-4 space-y-4 bg-white">
        {/* Score + eligibility */}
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
      </div>
    </div>
  );
}

// ── Recommended job card ──────────────────────────────────────────────────────
function RecommendedJobCard({ item, resumeId }) {
  const [expanded,    setExpanded]    = useState(false);
  const [loadingAts,  setLoadingAts]  = useState(false);
  const [atsData,     setAtsData]     = useState(null);
  const [atsError,    setAtsError]    = useState(null);

  const { job, match_percentage, match_summary, matched_skills = [], missing_skills = [] } = item;

  const handleViewAnalysis = async () => {
    if (atsData) { setExpanded(e => !e); return; }

    const rid = resumeId || localStorage.getItem('jobmatch_resume_id');
    if (!rid) { setAtsError('No resume ID found.'); return; }

    setLoadingAts(true);
    setAtsError(null);
    setExpanded(true);

    const { ok, data } = await getJobAtsAnalysis(rid, job.id);
    setLoadingAts(false);

    if (ok && data?.data?.ats_analysis) {
      setAtsData(data.data.ats_analysis);
    } else {
      setAtsError(data?.data?.message || data?.message || 'ATS analysis failed.');
    }
  };

  const scoreColor =
    match_percentage >= 75 ? 'text-emerald-700 bg-emerald-50' :
    match_percentage >= 50 ? 'text-amber-700  bg-amber-50'    :
                              'text-gray-600   bg-gray-100';

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-gray-900">{job.title}</h3>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${scoreColor}`}>
              {match_percentage}% match
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{job.company}</p>
          {job.location && (
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />{job.location}
            </p>
          )}
          {match_summary && (
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed line-clamp-2">{match_summary}</p>
          )}
        </div>

        <button
          onClick={handleViewAnalysis}
          disabled={loadingAts}
          className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-indigo-600 border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors disabled:opacity-50"
        >
          {loadingAts
            ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading…</>
            : expanded
              ? <><ChevronUp className="w-3.5 h-3.5" /> Hide Analysis</>
              : <><Sparkles className="w-3.5 h-3.5" /> View ATS Analysis</>
          }
        </button>
      </div>

      {/* Inline ATS result */}
      {expanded && (
        <>
          {loadingAts && (
            <div className="mt-3 p-4 bg-gray-50 rounded-xl text-center text-xs text-gray-400">
              Generating ATS analysis with Gemini AI…
            </div>
          )}
          {atsError && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />{atsError}
            </div>
          )}
          {atsData && !loadingAts && (
            <ATSPanel ats={atsData} onClose={() => setExpanded(false)} />
          )}
        </>
      )}
    </div>
  );
}

// ── Main ResumeUpload component ────────────────────────────────────────────────
export default function ResumeUpload({ onResumeUploaded }) {
  const [isUploading,      setIsUploading]      = useState(false);
  const [progress,         setProgress]         = useState(0);
  const [statusText,       setStatusText]       = useState('');
  const [uploadDone,       setUploadDone]       = useState(false);
  const [isDragging,       setIsDragging]       = useState(false);
  const [uploadError,      setUploadError]      = useState(null);
  const [parsedData,       setParsedData]       = useState(null);
  const [recommendedJobs,  setRecommendedJobs]  = useState([]);
  const [resumeId,         setResumeId]         = useState(null);
  const [name,             setName]             = useState('');
  const [email,            setEmail]            = useState('');

  const fileInputRef  = useRef(null);
  const progressTimer = useRef(null);

  const startProgressTicker = () => {
    let current = 0;
    const phases = [
      { until: 20, text: 'Uploading file…' },
      { until: 45, text: 'Extracting text…' },
      { until: 70, text: 'Parsing resume…' },
      { until: 90, text: 'Finding matching jobs…' },
      { until: 98, text: 'Finalising…' },
    ];
    setProgress(0);
    setStatusText('Uploading file…');
    progressTimer.current = setInterval(() => {
      current += Math.floor(Math.random() * 4) + 1;
      if (current >= 98) { current = 98; clearInterval(progressTimer.current); }
      const phase = phases.find(p => current < p.until) || phases[phases.length - 1];
      setProgress(current);
      setStatusText(phase.text);
    }, 300);
  };

  const stopProgressTicker = () => {
    clearInterval(progressTimer.current);
    setProgress(100);
    setStatusText('Done');
  };

  const handleUpload = async (file) => {
    if (!file) return;

    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) {
      setUploadError('Only .pdf and .docx files are accepted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File must be under 5 MB.');
      return;
    }

    setUploadError(null);
    setUploadDone(false);
    setParsedData(null);
    setRecommendedJobs([]);
    setResumeId(null);
    setIsUploading(true);
    startProgressTicker();

    const uploadName  = name.trim()  || 'Anonymous';
    const uploadEmail = email.trim() || 'anonymous@jobmatch.ai';

    try {
      const result = await uploadResume(uploadName, uploadEmail, file);
      stopProgressTicker();

      if (result?.success) {
        const data = result.data || {};
        setParsedData(data.parsed_data      || null);
        setRecommendedJobs(data.recommended_jobs || []);
        setResumeId(data.resume_id || null);
        // Surface any AI quota/key error from the backend
        if (data.matching_error) {
          setUploadError(data.matching_error);
        }

        if (data.resume_id) {
          localStorage.setItem('jobmatch_resume_id', String(data.resume_id));
          if (typeof onResumeUploaded === 'function') onResumeUploaded(data.resume_id);
        }

        setIsUploading(false);
        setUploadDone(true);
      } else {
        setIsUploading(false);
        setUploadError(result?.message || 'Upload failed. Please try again.');
      }
    } catch (err) {
      stopProgressTicker();
      setIsUploading(false);
      setUploadError('Network error — ensure the backend is running.');
    }
  };

  const handleFileChange = () => {
    const file = fileInputRef.current?.files?.[0];
    if (file) handleUpload(file);
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  const handleDragOver  = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = ()    => setIsDragging(false);
  const handleDrop      = (e)   => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleUpload(file);
  };

  const reset = () => {
    setUploadDone(false);
    setIsUploading(false);
    setUploadError(null);
    setProgress(0);
    setParsedData(null);
    setRecommendedJobs([]);
    setResumeId(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-[calc(100vh-64px)]">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Resume Upload</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Upload your resume to find matching jobs and run ATS analysis per job.
          </p>
        </div>
        {uploadDone && (
          <button
            onClick={reset}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Upload another
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* ── Left: Upload panel ── */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-5">
          <h2 className="text-sm font-semibold text-gray-700">Your details</h2>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Full name</label>
              <input
                type="text"
                placeholder="e.g. Name"
                value={name}
                onChange={e => setName(e.target.value)}
                disabled={isUploading || uploadDone}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={isUploading || uploadDone}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400"
              />
            </div>
          </div>

          {/* Drop zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={!uploadDone ? triggerFileInput : undefined}
            className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl p-8 transition-all ${
              uploadDone
                ? 'border-emerald-200 bg-emerald-50 cursor-default'
                : isDragging
                  ? 'border-indigo-500 bg-indigo-50 cursor-pointer'
                  : 'border-gray-200 hover:border-indigo-400 hover:bg-indigo-50/30 cursor-pointer'
            }`}
          >
            {uploadDone
              ? <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              : <UploadCloud className={`w-10 h-10 ${isDragging ? 'text-indigo-600' : 'text-gray-300'}`} />
            }
            <div className="text-center">
              {uploadDone ? (
                <>
                  <p className="text-sm font-semibold text-emerald-700">Resume Uploaded</p>
                  <p className="text-xs text-emerald-600 mt-0.5">
                    {parsedData?.name ? `Parsed: ${parsedData.name}` : 'Parsed successfully'}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-gray-600">Drop your resume here</p>
                  <p className="text-xs text-gray-400 mt-0.5">PDF or DOCX · max 5 MB</p>
                </>
              )}
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.docx"
            className="hidden"
          />

          {!uploadDone && (
            <button
              onClick={triggerFileInput}
              disabled={isUploading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <FileUp className="w-4 h-4" />
              {isUploading ? 'Processing…' : 'Select & Upload Resume'}
            </button>
          )}

          {uploadError && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {isUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>{statusText}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Parsed skills preview */}
          {uploadDone && parsedData?.skills?.length > 0 && (
            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-500 mb-2">Detected Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {parsedData.skills.slice(0, 8).map(s => (
                  <span key={s} className="px-2 py-0.5 text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full">{s}</span>
                ))}
                {parsedData.skills.length > 8 && (
                  <span className="text-xs text-gray-400">+{parsedData.skills.length - 8} more</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Right: Recommended jobs ── */}
        <div className="lg:col-span-3 space-y-4">
          {!uploadDone && !isUploading && (
            <div className="bg-white border border-gray-200 rounded-xl p-12 flex flex-col items-center justify-center text-center h-full">
              <div className="w-16 h-16 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-gray-600 font-medium">No resume uploaded yet</p>
              <p className="text-sm text-gray-400 mt-1 max-w-xs">
                Upload your resume to see matching jobs and run per-job ATS analysis.
              </p>
            </div>
          )}

          {isUploading && (
            <div className="bg-white border border-gray-200 rounded-xl p-8 space-y-3 animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-1/3" />
              {[1,2,3].map(i => (
                <div key={i} className="h-16 bg-gray-100 rounded-xl" />
              ))}
            </div>
          )}

          {uploadDone && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-700">
                  {recommendedJobs.length > 0
                    ? `${recommendedJobs.length} Recommended Job${recommendedJobs.length !== 1 ? 's' : ''}`
                    : 'Recommended Jobs'}
                </h2>
                <span className="text-xs text-gray-400">Click "View ATS Analysis" on any job</span>
              </div>

              {recommendedJobs.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
                  <p className="text-gray-500 text-sm">No matching jobs found.</p>
                  <p className="text-xs text-gray-400 mt-1">Add jobs to the system to see recommendations.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recommendedJobs.map((item, i) => (
                    <RecommendedJobCard
                      key={item.job?.id ?? i}
                      item={item}
                      resumeId={resumeId}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
