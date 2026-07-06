import React from 'react';
import { 
  Bell, 
  Calendar, 
  Sparkles, 
  Trash2, 
  Bookmark,
  Check
} from 'lucide-react';

export default function Notifications({ notifications, onMarkRead, onMarkAllRead, onClearAll }) {
  return (
    <div className="p-10 space-y-10 bg-slate-50/50 min-h-[calc(100vh-64px)] font-sans text-slate-800">
      
      {/* Header */}
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Notifications</h2>
          <p className="text-sm text-slate-500">Stay informed about application progress, interview schedules, and score updates.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onMarkAllRead}
            className="px-4 py-2 bg-white border border-slate-200 text-xs font-bold text-indigo-650 hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Mark all read
          </button>
          <button 
            onClick={onClearAll}
            className="px-4 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear all
          </button>
        </div>
      </header>

      {/* Main Notifications List */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs divide-y divide-slate-100 max-w-4xl">
        {notifications.length > 0 ? (
          notifications.map((notif) => {
            const Icon = 
              notif.type === 'interview' 
                ? Calendar 
                : notif.type === 'ats' 
                  ? Sparkles 
                  : notif.type === 'match' 
                    ? Bookmark 
                    : Bell;
            return (
              <div 
                key={notif.id} 
                className={`py-5 flex gap-5 first:pt-0 last:pb-0 items-start transition-all cursor-pointer ${notif.read ? 'opacity-65' : ''}`}
                onClick={() => onMarkRead(notif.id)}
              >
                {/* Visual Icon indicator */}
                <div className={`p-2.5 rounded-xl shrink-0 ${
                  notif.type === 'interview' 
                    ? 'bg-rose-50 text-rose-600' 
                    : notif.type === 'ats' 
                      ? 'bg-indigo-50 text-indigo-600' 
                      : notif.type === 'match' 
                        ? 'bg-emerald-50 text-emerald-600' 
                        : 'bg-slate-100 text-slate-500'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1 gap-2">
                    <h4 className="font-bold text-slate-900 text-sm truncate">{notif.title}</h4>
                    <span className="text-xs text-slate-400 font-bold shrink-0">{notif.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">{notif.description}</p>
                </div>

                {/* Mark as read indicator dot */}
                {!notif.read && (
                  <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full border border-white mt-1.5 shrink-0" />
                )}
              </div>
            );
          })
        ) : (
          <div className="py-16 text-center text-slate-400">
            <Bell className="w-12 h-12 text-slate-200 mx-auto mb-4 animate-pulse-subtle" />
            <h3 className="font-bold text-slate-800 text-lg mb-1">All caught up</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">No new alerts or system updates are active at this moment.</p>
          </div>
        )}
      </section>

    </div>
  );
}
