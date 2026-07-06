import React from 'react';
import { FileUp, Briefcase, ClipboardList, Cpu, LayoutDashboard, User, LogOut } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard',       label: 'Dashboard',        icon: LayoutDashboard },
  { id: 'resume-upload',   label: 'Resume Upload',     icon: FileUp },
  { id: 'matching-jobs',   label: 'Matching Jobs',     icon: Briefcase },
  { id: 'my-applications', label: 'My Applications',   icon: ClipboardList },
  { id: 'auto-apply',      label: 'Auto Apply',        icon: Cpu },
];

export default function Sidebar({ activeTab, setActiveTab, currentUser, onLogout }) {
  const name   = currentUser?.name  || '';
  const letter = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 flex flex-col z-50">

      {/* Brand */}
      <div className="px-5 py-5 border-b border-gray-100">
        <button
          onClick={() => setActiveTab('landing')}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
            J
          </div>
          <span className="text-base font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
            JobMatch AI
          </span>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <li key={id}>
                <button
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 shrink-0 ${active ? 'text-indigo-600' : 'text-gray-400'}`} />
                  {label}
                  {active && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User footer */}
      <div className="px-3 pb-4 border-t border-gray-100 pt-3">
        {/* Profile button */}
        <button
          onClick={() => setActiveTab('profile')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left mb-0.5 ${
            activeTab === 'profile'
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <User className={`w-4.5 h-4.5 shrink-0 ${activeTab === 'profile' ? 'text-indigo-600' : 'text-gray-400'}`} />
          Profile
        </button>

        {/* User identity */}
        <div className="flex items-center gap-3 px-3 py-2.5 mt-1">
          {/* Letter avatar */}
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold text-sm shrink-0 select-none">
            {letter}
          </div>
          <span className="text-sm font-medium text-gray-800 truncate flex-1">{name}</span>
          <button
            onClick={onLogout}
            title="Logout"
            className="text-gray-400 hover:text-red-500 transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
