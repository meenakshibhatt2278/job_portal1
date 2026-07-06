import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  FileText,
  FileUp,
  Lightbulb,
  RefreshCw,
} from 'lucide-react';
import { uploadResume } from '../services/api.js';

export default function ResumeUpload({ onResumeUploaded }) {
  // ── State ─────────────────────────────────────────────────────────────────
  const [isUploading,  setIsUploading]  = useState(false);
  const [progress,     setProgress]     = useState(0);
  const [statusText,   setStatusText]   = useState('');
  const [isAnalyzed,   setIsAnalyzed]   = useState(false);
  const [isDragging,   setIsDragging]   = useState(false);
  const [uploadError,  setUploadError]  = useState(null);
  const [atsAnalysis,  setAtsAnalysis]  = useState(null);
  const [parsedData,   setParsedData]   = useState(null);
  const [name,         setName]         = useState('');
  const [email,        setEmail]        = useState('');

  const fileInputRef   = useRef(null);
  const progressTimer  = useRef(null);

  // ── Progress ticker — runs while real request is in flight ────────────────
  const startProgressTicker = () => {
    let current = 0;
    const phases = [
      { until: 25, text: 'Uploading file…' },
      { until: 50, text: 'Extracting text…' },
      { until: 75, text: 'Running AI analysis…' },
      { until: 92, text: 'Generating ATS score…' },
      { until: 98, text: 'Finalising…' },
    ];
    setProgress(0);
    setStatusText('Uploading file…');

    progressTimer.current = setInterval(() => {
      current += Math.floor(Math.random() * 4) + 1;
      if (current >= 98) {
        current = 98;
        clearInterval(progressTimer.current);
      }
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

  // ── Main upload handler ───────────────────────────────────────────────────
  const handleUpload = async (file) => {
    console.log('[ResumeUpload] handleUpload triggered, file:', file?.name);

    if (!file) {
      console.warn('[ResumeUpload] No file provided');
      return;
    }

    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) {
      setUploadError('Only .pdf and .docx files are accepted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File must be under 5 MB.');
      return;
    }

    // Reset state
    setUploadError(null);
    setIsAnalyzed(false);
    setAtsAnalysis(null);
    setParsedData(null);
    setIsUploading(true);
    startProgressTicker();

    const uploadName  = name.trim()  || 'Anonymous';
    const uploadEmail = email.trim() || 'anonymous@jobmatch.ai';

    console.log('[ResumeUpload] Calling uploadResume API…');

    try {
      const result = await uploadResume(uploadName, uploadEmail, file);
      stopProgressTicker();
      console.log('[ResumeUpload] API response:', result);

      if (result?.success) {
        const data = result.data || {};
        setAtsAnalysis(data.ats_analysis || null);
        setParsedData(data.parsed_data   || null);

        if (data.resume_id) {
          localStorage.setItem('jobmatch_resume_id', String(data.resume_id));
          if (typeof onResumeUploaded === 'function') onResumeUploaded(data.resume_id);
        }

        setIsUploading(false);
        setIsAnalyzed(true);
        console.log('[ResumeUpload] Upload successful, resume_id:', data.resume_id);
      } else {
        setIsUploading(false);
        setUploadError(result?.message || 'Upload failed. Please try again.');
        console.warn('[ResumeUpload] Upload returned failure:', result?.message);
      }
    } catch (err) {
      stopProgressTicker();
      setIsUploading(false);
      setUploadError('Network error — ensure the backend is running.');
      console.error('[ResumeUpload] Fetch error:', err);
    }
  };

  const handleFileChange = () => {
    const file = fileInputRef.current?.files?.[0];
    console.log('[ResumeUpload] File selected via input:', file?.name);
    if (file) handleUpload(file);
  };

  const triggerFileInput = () => {
    console.log('[ResumeUpload] Trigger file input clicked');
    fileInputRef.current?.click();
  };

  const handleDragOver  = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = ()    => setIsDragging(false);
  const handleDrop      = (e)   => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    console.log('[ResumeUpload] File dropped:', file?.name);
    if (file) handleUpload(file);
  };

  const reset = () => {
    setIsAnalyzed(false);
    setIsUploading(false);
    setUploadError(null);
    setProgress(0);
    setAtsAnalysis(null);
    setParsedData(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Derived display values from backend ATS response ─────────────────────
  const aiError         = atsAnalysis?._ai_error    ?? null;
  const atsScore        = (!aiError && atsAnalysis) ? atsAnalysis.ats_score        : null;
  const technicalSkills = atsAnalysis?.technical_skills ?? [];
  const missingSkills   = atsAnalysis?.missing_skills   ?? [];
  const suggestions     = atsAnalysis?.suggestions      ?? [];
  const summary         = atsAnalysis?.summary          ?? '';

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-[calc(100vh-64px)]">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Resume Analysis</h1>
          <p className="text-sm text-gray-500 mt-0.5">Upload your resume to get an AI-powered ATS score and feedback.</p>
        </div>
        {isAnalyzed && (
          <button
            onClick={reset}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Upload another
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* ── Left: Upload panel ── */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-5">
          <h2 className="text-sm font-semibold text-gray-700">Your details</h2>

          {/* Name + Email */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Full name</label>
              <input
                type="text"
                placeholder="e.g. Meenakshi Bhatt"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Drop zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileInput}
            className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:border-indigo-400 hover:bg-indigo-50/30'
            }`}
          >
            <UploadCloud className={`w-10 h-10 ${isDragging ? 'text-indigo-600' : 'text-gray-300'}`} />
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Drop your resume here</p>
              <p className="text-xs text-gray-400 mt-0.5">PDF or DOCX · max 5 MB</p>
            </div>
          </div>

          {/* Hidden file input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.docx"
            className="hidden"
          />

          {/* Upload button */}
          <button
            onClick={triggerFileInput}
            disabled={isUploading}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <FileUp className="w-4 h-4" />
            {isUploading ? 'Analysing…' : 'Select & Upload Resume'}
          </button>

          {/* Error */}
          {uploadError && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Progress bar */}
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
        </div>

        {/* ── Right: Results panel ── */}
        <div className="lg:col-span-3 space-y-4">
          {!isAnalyzed && !isUploading ? (
            /* Empty state */
            <div className="bg-white border border-gray-200 rounded-xl p-12 flex flex-col items-center justify-center text-center h-full">
              <div className="w-16 h-16 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-gray-600 font-medium">No analysis yet</p>
              <p className="text-sm text-gray-400 mt-1 max-w-xs">
                Upload your resume to receive an instant ATS score, skill breakdown, and improvement suggestions.
              </p>
            </div>
          ) : isUploading ? (
            /* Skeleton loading */
            <div className="bg-white border border-gray-200 rounded-xl p-8 space-y-4 animate-pulse">
              <div className="h-5 bg-gray-100 rounded w-1/3" />
              <div className="h-24 bg-gray-100 rounded" />
              <div className="h-4 bg-gray-100 rounded w-2/3" />
              <div className="h-4 bg-gray-100 rounded w-1/2" />
            </div>
          ) : (
            /* Results */
            <>
              {/* Score card */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-gray-700">ATS Analysis</h2>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Complete
                  </span>
                </div>

                {aiError ? (
                  <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">AI analysis unavailable</p>
                      <p className="text-xs mt-0.5">{aiError}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-6">
                    {/* Score ring */}
                    <div className="relative w-24 h-24 shrink-0">
                      <svg className="w-full h-full -rotate-90">
                        <circle cx="48" cy="48" r="40" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                        <circle
                          cx="48" cy="48" r="40"
                          fill="none"
                          stroke="#6366f1"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 40}`}
                          strokeDashoffset={`${2 * Math.PI * 40 * (1 - (atsScore ?? 0) / 100)}`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-gray-900 leading-none">{atsScore ?? '—'}</span>
                        <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wide mt-0.5">ATS</span>
                      </div>
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800 mb-1">
                        {atsScore >= 80 ? 'Strong profile' : atsScore >= 60 ? 'Good start' : 'Needs work'}
                      </p>
                      {summary && (
                        <p className="text-xs text-gray-500 leading-relaxed">{summary}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Skills grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 pt-5 border-t border-gray-100">
                  <div>
                    <h3 className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Technical Skills
                    </h3>
                    {technicalSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {technicalSkills.map(s => (
                          <span key={s} className="px-2 py-0.5 text-xs bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full font-medium">{s}</span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">None detected</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Missing Skills
                    </h3>
                    {missingSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {missingSkills.map(s => (
                          <span key={s} className="px-2 py-0.5 text-xs bg-red-50 text-red-600 border border-red-100 rounded-full font-medium">{s}</span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">None identified</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <div className="bg-gray-900 text-white rounded-xl p-6">
                  <h3 className="text-sm font-semibold flex items-center gap-2 mb-4">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    AI Improvement Suggestions
                  </h3>
                  <ul className="space-y-3">
                    {suggestions.map((tip, i) => (
                      <li key={i} className="flex gap-3 text-xs text-gray-300 leading-relaxed">
                        <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5 border border-indigo-500/30">
                          {i + 1}
                        </span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
