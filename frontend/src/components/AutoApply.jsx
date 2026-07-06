import React, { useState } from 'react';
import { 
  Cpu, 
  Play, 
  Terminal,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { autoApply } from '../services/api.js';

export default function AutoApply({ resumeId, onApplicationsRefresh }) {
  const [isEnabled, setIsEnabled]   = useState(false);
  const [threshold, setThreshold]   = useState(70);
  const [maxWeekly, setMaxWeekly]   = useState(15);
  const [isScanning, setIsScanning] = useState(false);
  const [logs, setLogs] = useState([
    '[System] Auto-Apply bot initialized.',
    '[System] Ready. Toggle automation to begin scan sweeps.'
  ]);

  const addLog = (text) =>
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${text}`]);

  const triggerScan = async () => {
    // Resolve resume_id: prefer prop, fall back to localStorage
    const rid = resumeId || localStorage.getItem('jobmatch_resume_id');

    if (!rid) {
      addLog('[Error] No resume found. Please upload a resume first.');
      return;
    }

    setIsScanning(true);
    addLog('Manual scan sweep triggered by user...');
    addLog(`Using resume ID: ${rid} | Threshold: ${threshold}%`);
    addLog('Connecting to backend auto-apply engine...');

    const { ok, data } = await autoApply(rid, threshold);

    if (ok && data) {
      const result = data.data || data;
      const totalJobs    = result.total_jobs    ?? '?';
      const eligibleJobs = result.eligible_jobs ?? result.matched_jobs ?? '?';
      const skippedJobs  = result.skipped_jobs  ?? '?';
      const applied      = result.applied_jobs  || [];

      addLog(`Scan complete. Checked ${totalJobs} jobs.`);
      addLog(`Eligible (≥${threshold}%): ${eligibleJobs} | Skipped: ${skippedJobs}`);

      if (applied.length > 0) {
        applied.forEach(job => {
          addLog(
            `Application submitted successfully! → "${job.title}" at ${job.company} (${job.match_percentage}% match)`
          );
        });
        addLog(`Applied successfully to ${applied.length} matching job${applied.length !== 1 ? 's' : ''}.`);
        if (typeof onApplicationsRefresh === 'function') onApplicationsRefresh();
      } else {
        addLog(`No new jobs met the ${threshold}% threshold. (Already applied or no matches.)`);
      }
    } else {
      const msg = data?.data?.message || data?.message || 'Unknown error from server.';
      addLog(`[Error] Auto-apply failed: ${msg}`);
      addLog('[System] Ensure the backend is running and a valid resume has been uploaded.');
    }

    setIsScanning(false);
  };

  const clearLogs = () => setLogs([`[System] Log cleared. Ready.`]);

  return (
    <div className="p-10 space-y-10 bg-slate-50/50 min-h-[calc(100vh-64px)] font-sans text-slate-800">
      
      {/* Header */}
      <header>
        <h2 className="text-2xl font-black text-slate-900">Auto-Apply Automation</h2>
        <p className="text-sm text-slate-500">Automate high-match job submittals based on your customized resume parameters.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Settings Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xs space-y-8">
            <div className="flex items-center justify-between pb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-650 rounded-xl">
                  <Cpu className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-md">Automation Engine</h3>
                  <p className="text-xs text-slate-400">Background agent task settings</p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button 
                onClick={() => {
                  setIsEnabled(!isEnabled);
                  setLogs(prev => [...prev, `[System] Automation toggled ${!isEnabled ? 'ON' : 'OFF'}`]);
                }}
                className={`w-14 h-8 rounded-full transition-colors relative focus:outline-none ${isEnabled ? 'bg-indigo-600' : 'bg-slate-200'}`}
              >
                <span className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${isEnabled ? 'translate-x-6' : ''}`} />
              </button>
            </div>

            {/* Threshold slider */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Minimum Match Score Threshold</span>
                <span className="text-indigo-600">{threshold}% Match</span>
              </div>
              <input 
                type="range" 
                min="70" 
                max="98" 
                value={threshold} 
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <p className="text-[10px] text-slate-400 leading-relaxed">
                We recommend a threshold of 80%+ to ensure quality submittals. Higher values filter only prime matches.
              </p>
            </div>

            {/* Weekly cap selector */}
            <div className="space-y-3 pt-6 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-600">Maximum Weekly Applications</label>
              <select 
                value={maxWeekly} 
                onChange={(e) => setMaxWeekly(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all cursor-pointer"
              >
                <option value={5}>5 Applications/week</option>
                <option value={10}>10 Applications/week</option>
                <option value={15}>15 Applications/week (Recommended)</option>
                <option value={30}>30 Applications/week</option>
                <option value={100}>Unlimited</option>
              </select>
            </div>

            {/* Safety details */}
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex gap-3 text-xs text-emerald-800">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold block mb-0.5">Smart Recaptcha Guard enabled</span>
                Our background service automatically resolves ATS and portal questionnaires safely, keeping credentials secure.
              </div>
            </div>
          </div>
        </div>

        {/* Right Log Console */}
        <div className="lg:col-span-7 flex flex-col h-full">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl text-white flex-1 flex flex-col justify-between min-h-[440px]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-indigo-400" />
                  <span className="font-mono text-xs text-indigo-400 font-bold uppercase tracking-wider">Automation Console logs</span>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={clearLogs}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-[10px] font-bold rounded-lg transition-colors border border-slate-750"
                  >
                    Clear Logs
                  </button>
                  <button 
                    disabled={isScanning}
                    onClick={triggerScan}
                    className="px-3.5 py-1 bg-indigo-650 hover:bg-indigo-600 text-white font-mono text-[10px] font-bold rounded-lg transition-all border border-indigo-500 flex items-center gap-1"
                  >
                    {isScanning ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Play className="w-3 h-3 fill-current" />
                    )}
                    Scan Now
                  </button>
                </div>
              </div>

              {/* Console stdout logs */}
              <div className="font-mono text-xs space-y-2.5 max-h-[300px] overflow-y-auto pr-2 text-slate-300 leading-relaxed select-text">
                {logs.map((log, i) => (
                  <div
                    key={i}
                    className={
                      log.includes('[System]')   ? 'text-indigo-400 font-bold' :
                      log.includes('[Error]')    ? 'text-rose-400 font-bold'   :
                      log.includes('successfully') ? 'text-emerald-400 font-bold' : ''
                    }
                  >
                    {log}
                  </div>
                ))}
                {isScanning && (
                  <div className="text-indigo-400 font-semibold animate-pulse-subtle flex items-center gap-1">
                    <span>●</span> Running automation agent...
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-850 mt-8 flex justify-between items-center text-[10px] font-mono text-slate-500">
              <span>Host IP: 127.0.0.1</span>
              <span>Resume ID: {resumeId || localStorage.getItem('jobmatch_resume_id') || 'none'}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
