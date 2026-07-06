import React from 'react';
import { FileText, Send, Briefcase, TrendingUp, FileUp } from 'lucide-react';

function StatCard({ label, value, icon: Icon, color, onClick }) {
  return (
    <div
      className={`bg-white border border-gray-200 rounded-xl p-5 ${onClick ? 'cursor-pointer hover:shadow-sm' : ''} transition-shadow`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
    </div>
  );
}

export default function Dashboard({ jobs, applications, dashboardStats, onNavigate }) {
  const stats = dashboardStats;

  // undefined  = API call in progress (show skeleton)
  // null       = API call finished but failed (show error/empty state)
  // object     = real data from backend
  const loading = stats === undefined;
  const failed  = stats === null;

  // Values come exclusively from backend
  const totalJobs    = stats?.total_jobs          ?? null;
  const totalResumes = stats?.total_resumes        ?? null;
  const totalApps    = stats?.total_applications   ?? null;
  const avgAts       = stats?.average_ats_score    ?? null;
  const topSkills    = Array.isArray(stats?.top_skills)          ? stats.top_skills          : [];
  const recentApps   = Array.isArray(stats?.recent_applications) ? stats.recent_applications : [];

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Dashboard</h1>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 animate-pulse">
              <div className="h-3 bg-gray-100 rounded w-2/3 mb-3" />
              <div className="h-7 bg-gray-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (failed) {
    return (
      <div className="p-8">
        <h1 className="text-xl font-bold text-gray-900 mb-4">Dashboard</h1>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-sm text-amber-700">
          Unable to load dashboard data. Ensure the Django backend is running on port 8000 and try refreshing.
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Jobs"         value={totalJobs}    icon={Briefcase}  color="bg-indigo-50 text-indigo-600" onClick={() => onNavigate('matching-jobs')} />
        <StatCard label="Total Resumes"      value={totalResumes} icon={FileText}   color="bg-blue-50 text-blue-600"     onClick={() => onNavigate('resume-upload')} />
        <StatCard label="Applications Sent"  value={totalApps}    icon={Send}       color="bg-purple-50 text-purple-600" onClick={() => onNavigate('my-applications')} />
        <StatCard label="Avg ATS Score"      value={avgAts !== null ? `${avgAts}%` : null} icon={TrendingUp} color="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top Skills from jobs */}
        {topSkills.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Top Required Skills</h2>
            <ul className="space-y-2">
              {topSkills.slice(0, 8).map(({ skill, count }) => (
                <li key={skill} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 capitalize">{skill}</span>
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recent Applications */}
        <div className={`bg-white border border-gray-200 rounded-xl p-5 ${topSkills.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Recent Applications</h2>
            <button
              onClick={() => onNavigate('my-applications')}
              className="text-xs text-indigo-600 hover:underline font-medium"
            >
              View all
            </button>
          </div>

          {recentApps.length === 0 ? (
            <div className="text-center py-8">
              <Send className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No applications yet</p>
              <button
                onClick={() => onNavigate('matching-jobs')}
                className="mt-3 text-xs text-indigo-600 hover:underline font-medium"
              >
                Browse jobs →
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">Applicant</th>
                    <th className="text-left pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">Job</th>
                    <th className="text-left pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">Match</th>
                    <th className="text-left pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentApps.slice(0, 5).map((app, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="py-2.5 font-medium text-gray-800">{app.applicant_name || '—'}</td>
                      <td className="py-2.5 text-gray-600 truncate max-w-[140px]">{app.job_title || '—'}</td>
                      <td className="py-2.5">
                        <span className="text-xs font-semibold text-indigo-600">{app.match_percentage ?? 0}%</span>
                      </td>
                      <td className="py-2.5">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          (app.status || '').toLowerCase() === 'applied'     ? 'bg-emerald-50 text-emerald-700' :
                          (app.status || '').toLowerCase() === 'shortlisted' ? 'bg-indigo-50 text-indigo-700'  :
                          (app.status || '').toLowerCase() === 'rejected'    ? 'bg-red-50 text-red-700'         :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {app.status || '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => onNavigate('resume-upload')}
          className="flex items-center gap-3 p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors"
        >
          <FileUp className="w-5 h-5 shrink-0" />
          <div className="text-left">
            <p className="text-sm font-semibold">Upload Resume</p>
            <p className="text-xs text-indigo-200">Get your ATS score instantly</p>
          </div>
        </button>
        <button
          onClick={() => onNavigate('matching-jobs')}
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 rounded-xl transition-colors"
        >
          <Briefcase className="w-5 h-5 shrink-0 text-indigo-600" />
          <div className="text-left">
            <p className="text-sm font-semibold">Browse Jobs</p>
            <p className="text-xs text-gray-400">{totalJobs ?? 0} jobs available</p>
          </div>
        </button>
      </div>
    </div>
  );
}
