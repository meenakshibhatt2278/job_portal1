// ─────────────────────────────────────────────────────────────────────────────
// api.js — all backend communication lives here.
//
// Rules:
//   • Never return fake/seed data when the backend is reachable.
//   • When the backend is DOWN → return empty arrays / null so the UI can
//     show a proper empty state instead of stale seed data.
//   • Every shape coming from Django is normalised here so no component has
//     to know about raw backend field names.
//
// BASE_URL is intentionally empty so all /api/* requests go through the
// Vite dev proxy (vite.config.js), which forwards them to Django at
// http://127.0.0.1:8000.  This completely eliminates CORS issues.
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL = '';

// ── Low-level fetch wrapper ───────────────────────────────────────────────────
// Only used for JSON requests.  FormData uploads call fetch() directly so the
// browser can set the correct multipart boundary.
async function safeFetch(url, options = {}) {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    return res;
  } catch (err) {
    console.warn(`[API] Network error for ${url}:`, err.message);
    return null;
  }
}

// ── Shape adapters ────────────────────────────────────────────────────────────

/**
 * Normalise a raw Django job object into the shape React components expect.
 * Adds UI-only fields (saved, applied) with safe defaults so components never
 * crash when accessing them.
 */
function adaptJob(raw) {
  return {
    // Keep every backend field
    ...raw,
    // UI-only state — not stored in DB
    saved:    false,
    applied:  false,
    // Derived display helpers
    salary:   raw.salary || 'Salary not listed',
    postedAgo: raw.created_at
      ? `Posted ${formatTimeAgo(raw.created_at)}`
      : 'Recently posted',
  };
}

/**
 * Normalise a raw Django application object into the shape MyApplications
 * and Dashboard expect.
 *
 * Backend shape:
 *   { id, resume: {id, name, email}, job: {id, title, company, ...},
 *     match_percentage, status, applied_at }
 */
function adaptApplication(raw) {
  const job    = raw.job    || {};
  const resume = raw.resume || {};

  const STATUS_MAP = {
    applied:     'Applied',
    shortlisted: 'Interviewing',
    rejected:    'Rejected',
    pending:     'Pending',
  };

  return {
    id:          raw.id,
    company:     job.company   || '—',
    role:        job.title     || '—',
    appliedDate: raw.applied_at
      ? new Date(raw.applied_at).toLocaleDateString('en-US', {
          month: 'short', day: '2-digit', year: 'numeric',
        })
      : '—',
    status:      STATUS_MAP[(raw.status || '').toLowerCase()] || raw.status || 'Applied',
    matchScore:  raw.match_percentage ?? 0,
    resumeName:  resume.name || '',
    // Pass through the raw fields too so Dashboard can use applicant_name / job_title
    applicant_name:   resume.name     || '—',
    job_title:        job.title       || '—',
    match_percentage: raw.match_percentage ?? 0,
  };
}

function formatTimeAgo(isoString) {
  try {
    const diff  = Date.now() - new Date(isoString).getTime();
    const hours = Math.floor(diff / 3_600_000);
    if (hours < 24)  return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days  <  7)  return `${days}d ago`;
    return `${Math.floor(days / 7)}w ago`;
  } catch {
    return 'recently';
  }
}

// ── JOBS ──────────────────────────────────────────────────────────────────────

/**
 * GET /api/jobs/
 * Returns adapted job objects, or [] when backend is unreachable.
 */
export async function getJobs() {
  const res = await safeFetch(`${BASE_URL}/api/jobs/`);

  if (!res) {
    console.warn('[API] getJobs: backend unreachable — returning empty list');
    return [];
  }

  if (!res.ok) {
    console.warn('[API] getJobs: non-ok status', res.status);
    return [];
  }

  try {
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data.results || []);
    return list.map(adaptJob);
  } catch (err) {
    console.warn('[API] getJobs: failed to parse response', err.message);
    return [];
  }
}

// ── RESUME UPLOAD ─────────────────────────────────────────────────────────────

/**
 * POST /api/resumes/upload/   (multipart/form-data)
 * Returns the full backend response envelope on success:
 *   { success: true, data: { resume_id, parsed_data, ats_analysis, ... } }
 * On failure returns { success: false, message: '...' }
 */
export async function uploadResume(name, email, file) {
  try {
    const formData = new FormData();
    formData.append('name',   name);
    formData.append('email',  email);
    formData.append('resume', file);

    // Do NOT use safeFetch here — FormData needs the browser to set Content-Type
    const res = await fetch(`${BASE_URL}/api/resumes/upload/`, {
      method: 'POST',
      body:   formData,
    });

    const data = await res.json();

    if (!res.ok) {
      console.warn('[API] uploadResume: server error', res.status, data);
      return {
        success: false,
        message: data?.message || `Upload failed (${res.status}).`,
        errors:  data?.errors  || {},
      };
    }

    return data;

  } catch (err) {
    console.warn('[API] uploadResume: network error', err.message);
    return {
      success: false,
      message: 'Could not reach the server. Please ensure the backend is running.',
    };
  }
}

// ── APPLICATIONS ──────────────────────────────────────────────────────────────

/**
 * GET /api/applications/
 * Returns adapted application objects, or [] when backend is unreachable.
 */
export async function getApplications() {
  const res = await safeFetch(`${BASE_URL}/api/applications/`);

  if (!res) {
    console.warn('[API] getApplications: backend unreachable — returning empty list');
    return [];
  }

  if (!res.ok) {
    console.warn('[API] getApplications: non-ok status', res.status);
    return [];
  }

  try {
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data.results || []);
    return list.map(adaptApplication);
  } catch (err) {
    console.warn('[API] getApplications: failed to parse response', err.message);
    return [];
  }
}

/**
 * POST /api/applications/apply/
 * Body: { resume_id, job_id }
 * Returns { ok: boolean, data: {} }
 */
export async function applyToJob(resumeId, jobId) {
  const res = await safeFetch(`${BASE_URL}/api/applications/apply/`, {
    method: 'POST',
    body:   JSON.stringify({ resume_id: resumeId, job_id: jobId }),
  });

  if (!res) return { ok: false, data: { message: 'Network error — server unreachable' } };

  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}

// ── AUTO APPLY ────────────────────────────────────────────────────────────────

/**
 * POST /api/applications/auto-apply/
 * Body: { resume_id, threshold }
 * Returns { ok: boolean, data: { total_jobs, eligible_jobs, applied_jobs, skipped_jobs } }
 */
export async function autoApply(resumeId, threshold = 70) {
  const res = await safeFetch(`${BASE_URL}/api/applications/auto-apply/`, {
    method: 'POST',
    body:   JSON.stringify({ resume_id: resumeId, threshold }),
  });

  if (!res) return { ok: false, data: { message: 'Network error — server unreachable' } };

  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}

// ── JOB-SPECIFIC ATS ANALYSIS ─────────────────────────────────────────────────

/**
 * POST /api/jobs/ats-analysis/
 * Body: { resume_id, job_id }
 *
 * Generates a detailed ATS report by comparing the resume text against the
 * selected job description. Called only when the user clicks "View ATS Analysis"
 * on a specific job — never during upload.
 *
 * Returns:
 *   { ok: true,  data: { job, resume_id, ats_analysis: { ats_score, ... } } }
 *   { ok: false, data: { message: '...' } }
 */
export async function getJobAtsAnalysis(resumeId, jobId) {
  const res = await safeFetch(`${BASE_URL}/api/jobs/ats-analysis/`, {
    method: 'POST',
    body:   JSON.stringify({ resume_id: resumeId, job_id: jobId }),
  });

  if (!res) return { ok: false, data: { message: 'Network error — server unreachable' } };

  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────

/**
 * GET /api/dashboard/
 * Returns the stats object, or null when backend is unreachable.
 * Backend envelope: { success, message, data: { total_jobs, ... } }
 */
export async function getDashboard() {
  const res = await safeFetch(`${BASE_URL}/api/dashboard/`);

  if (!res) {
    console.warn('[API] getDashboard: backend unreachable');
    return null;
  }

  if (!res.ok) {
    console.warn('[API] getDashboard: non-ok status', res.status);
    return null;
  }

  try {
    const body = await res.json();
    // Backend wraps in { success, message, data: {...} }
    return body.data || body;
  } catch (err) {
    console.warn('[API] getDashboard: failed to parse response', err.message);
    return null;
  }
}
