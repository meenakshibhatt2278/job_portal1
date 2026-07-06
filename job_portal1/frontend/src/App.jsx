import React, { useState, useEffect } from 'react';
import { getJobs, getApplications, getDashboard } from './services/api.js';

import Sidebar         from './components/Sidebar.jsx';
import LandingPage     from './components/LandingPage.jsx';
import Dashboard       from './components/Dashboard.jsx';
import ResumeUpload    from './components/ResumeUpload.jsx';
import MatchingJobs    from './components/MatchingJobs.jsx';
import MyApplications  from './components/MyApplications.jsx';
import AutoApply       from './components/AutoApply.jsx';
import ProfileSettings from './components/ProfileSettings.jsx';
import AuthModal       from './components/AuthModal.jsx';

export default function App() {
  // ── Auth ─────────────────────────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const s = localStorage.getItem('jobmatch_current_user');
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  });
  const [isAuthOpen,       setIsAuthOpen]       = useState(false);
  const [authInitialMode,  setAuthInitialMode]   = useState('login');

  // ── Navigation ───────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('jobmatch_current_user') ? 'dashboard' : 'landing';
  });

  // ── Backend data ─────────────────────────────────────────────────────────
  const [jobs,           setJobs]           = useState([]);
  const [applications,   setApplications]   = useState([]);
  // undefined = still loading | null = loaded but API failed | object = loaded with data
  const [dashboardStats, setDashboardStats] = useState(undefined);
  const [jobsLoading,    setJobsLoading]    = useState(false);
  const [appsLoading,    setAppsLoading]    = useState(false);

  // Resume id for AutoApply
  const [lastResumeId, setLastResumeId] = useState(
    () => localStorage.getItem('jobmatch_resume_id') || null
  );

  const loadJobs = () => {
    setJobsLoading(true);
    getJobs()
      .then(setJobs)
      .finally(() => setJobsLoading(false));
  };

  const loadApplications = () => {
    setAppsLoading(true);
    getApplications()
      .then(data => setApplications(Array.isArray(data) ? data : []))
      .finally(() => setAppsLoading(false));
  };

  const loadDashboard = () => getDashboard().then(setDashboardStats);

  // Load all backend data once on mount
  useEffect(() => {
    loadJobs();
    loadApplications();
    loadDashboard();
  }, []);

  // Scroll to top on tab change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // ── Job save / apply (frontend-only state) ────────────────────────────────
  const handleSaveJob = (jobId) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, saved: !j.saved } : j));
  };

  const handleQuickApply = (jobId) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, applied: true } : j));
    // Refresh real applications from backend
    loadApplications();
    loadDashboard();
  };

  // ── Auth handlers ─────────────────────────────────────────────────────────
  const handleNavigate = (tab) => {
    if (!currentUser && tab !== 'landing') {
      setAuthInitialMode('login');
      setIsAuthOpen(true);
      return;
    }
    setActiveTab(tab);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('jobmatch_current_user', JSON.stringify(user));
    setActiveTab('dashboard');
    // Reload data after login
    loadJobs();
    loadApplications();
    loadDashboard();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('jobmatch_current_user');
    setActiveTab('landing');
  };

  const handleUpdateUser = (updatedUser) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('jobmatch_current_user', JSON.stringify(updatedUser));
    try {
      const stored = localStorage.getItem('jobmatch_accounts');
      if (stored) {
        const accounts = JSON.parse(stored);
        const idx = accounts.findIndex(a => a.id === updatedUser.id);
        if (idx !== -1) { accounts[idx] = updatedUser; }
        else { accounts.push(updatedUser); }
        localStorage.setItem('jobmatch_accounts', JSON.stringify(accounts));
      }
    } catch {}
  };

  // ── Landing / auth gate ───────────────────────────────────────────────────
  if (activeTab === 'landing' || !currentUser) {
    return (
      <>
        <LandingPage
          onNavigate={handleNavigate}
          onOpenAuth={(mode) => { setAuthInitialMode(mode); setIsAuthOpen(true); }}
          currentUser={currentUser}
        />
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          initialMode={authInitialMode}
          onLoginSuccess={handleLoginSuccess}
        />
      </>
    );
  }

  // ── Authenticated shell ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="pl-64 flex-1 min-h-screen">
        {activeTab === 'dashboard' && (
          <Dashboard
            jobs={jobs}
            applications={applications}
            dashboardStats={dashboardStats}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'resume-upload' && (
          <ResumeUpload
            currentUser={currentUser}
            onResumeUploaded={(id) => {
              setLastResumeId(id);
              localStorage.setItem('jobmatch_resume_id', String(id));
              loadDashboard();
            }}
          />
        )}

        {activeTab === 'matching-jobs' && (
          <MatchingJobs
            jobs={jobs}
            loading={jobsLoading}
            lastResumeId={lastResumeId}
            onSaveJob={handleSaveJob}
            onApplied={() => { loadApplications(); loadDashboard(); }}
          />
        )}

        {activeTab === 'my-applications' && (
          <MyApplications
            applications={applications}
            loading={appsLoading}
            onRefresh={loadApplications}
          />
        )}

        {activeTab === 'auto-apply' && (
          <AutoApply
            resumeId={lastResumeId}
            onApplicationsRefresh={() => { loadApplications(); loadDashboard(); }}
          />
        )}

        {(activeTab === 'profile' || activeTab === 'settings') && (
          <ProfileSettings
            currentUser={currentUser}
            onUpdateUser={handleUpdateUser}
          />
        )}
      </main>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode={authInitialMode}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
