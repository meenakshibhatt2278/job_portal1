import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Briefcase, 
  Plus, 
  Trash2,
  CheckCircle2
} from 'lucide-react';

export default function ProfileSettings({ currentUser, onUpdateUser }) {
  const [name, setName] = useState(currentUser?.name || 'Alex Thompson');
  const [role, setRole] = useState(currentUser?.role || 'Senior Product Designer');
  const [email, setEmail] = useState(currentUser?.email || 'alex.thompson@design.io');
  const [skills, setSkills] = useState(currentUser?.skills || ['React', 'Tailwind CSS', 'Figma', 'TypeScript', 'SaaS Design Systems']);
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAPnTN2rW5-kyEi_wF0ucdXWklQ1ItP3HWFxWTe8Ahu7zBbv7S7eRSJojUlC4cg1uey2bz14Opxmxp4_TPNZ9E_Uccd9d08vlyCp3HU0Z02ZuW0SbZ9IAfLFyCpmywrSzxpCgHSD_ZgRhfwQa93ONHeoVsMdV5xhBExcisB6-7RO-4_uoJNk3NlGmYxoi_ZCp1yRb5VQmoEAgtIk-zZDWCxdx_oYW8I7OzA9qLFmRnCmNaxB4oxky0');
  const [newSkill, setNewSkill] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Sync state if currentUser changes
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setRole(currentUser.role);
      setEmail(currentUser.email);
      setSkills(currentUser.skills);
      setAvatarUrl(currentUser.avatarUrl);
    }
  }, [currentUser]);

  const handleSave = (e) => {
    e.preventDefault();
    if (currentUser) {
      const updated = {
        ...currentUser,
        name,
        role,
        email,
        skills,
        avatarUrl
      };
      onUpdateUser(updated);
    }
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleCycleAvatar = () => {
    const presets = [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAPnTN2rW5-kyEi_wF0ucdXWklQ1ItP3HWFxWTe8Ahu7zBbv7S7eRSJojUlC4cg1uey2bz14Opxmxp4_TPNZ9E_Uccd9d08vlyCp3HU0Z02ZuW0SbZ9IAfLFyCpmywrSzxpCgHSD_ZgRhfwQa93ONHeoVsMdV5xhBExcisB6-7RO-4_uoJNk3NlGmYxoi_ZCp1yRb5VQmoEAgtIk-zZDWCxdx_oYW8I7OzA9qLFmRnCmNaxB4oxky0',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC4_5Focsj_Hbckj9g6yN-01oMeg2c0H5dz_lsJuWqqXHAuxEb1dgS5Gd7N7Fha-tdzH0gVDBjfApJOSi0Eqsb0aAoP8MVImA3-Jg8YAnfVE5oLHBuwx2jys7QVTDaeGlzrKhAXXGOBLsANpu3yLdwfIyFxqEnF4uzP6DNE6S7zSHO8QxpnD2VG4o1w5xAKgPzxCgKlFQ1jKLW1CH-ayhuyfDczonUjXDuFXDARsK78pGYoN33Rub8',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB25Qa1hgJEUi8dJZVKW-rJ_263f4DpJe9mBuentQJ6fWPYW_u3VnywXIHaT1zNgH_U47z5OG6SlRSqIpIWwTjtKaPa8QyLZJOBjp2aVfz5tr4GzUQQGAO6mMxaj3KaYubY8ZVpmbsVj1TTZZh3h5v7qIzL-rpIUFDrdS-yM93ppqUXLO4skMaNZx8KtdELF3C9uISnSEkShQPTcT_0BzdKeXpRA1K8O5GdqSz33C4D8vXgTI0-8eA',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAQmAQEHAxpNN81nFFxQgUI5UVAWwu0-0t4xwYMKMY9lhXYgr_6ekSpYFgKPO1t9TmsmaDfqGr3jcYoUT-4ikzeEij2HuC0PySms6NFImFuIPE2RY2GgT4Ynf07hf6D7Qnnx22PejhFeRb_zI-S0sSMfFdUAuEB10Y2mBg3APYm15JUIdCqBR2HHWOh6zn_FEVmKyO5Yn-wPHZ3pc3lMJEXB05fyvma9rWWzX99rYuHmLc5znJ-MZc'
    ];
    const currentIndex = presets.indexOf(avatarUrl);
    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % presets.length;
    setAvatarUrl(presets[nextIndex]);
  };

  const handleResetAvatar = () => {
    setAvatarUrl('https://lh3.googleusercontent.com/aida-public/AB6AXuAPnTN2rW5-kyEi_wF0ucdXWklQ1ItP3HWFxWTe8Ahu7zBbv7S7eRSJojUlC4cg1uey2bz14Opxmxp4_TPNZ9E_Uccd9d08vlyCp3HU0Z02ZuW0SbZ9IAfLFyCpmywrSzxpCgHSD_ZgRhfwQa93ONHeoVsMdV5xhBExcisB6-7RO-4_uoJNk3NlGmYxoi_ZCp1yRb5VQmoEAgtIk-zZDWCxdx_oYW8I7OzA9qLFmRnCmNaxB4oxky0');
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  return (
    <div className="p-10 space-y-12 bg-slate-50/50 min-h-[calc(100vh-64px)] font-sans text-slate-800">
      
      {/* Toast Banner */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 text-white rounded-2xl p-4 shadow-xl flex items-center gap-3 animate-slide-up">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="flex flex-col">
            <span className="text-xs font-bold">Profile changes saved</span>
            <span className="text-[10px] text-slate-400">Your profile details are updated and live!</span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Profile & Settings</h2>
          <p className="text-sm text-slate-500">Update your account credentials and matching keywords.</p>
        </div>
      </header>

      {/* Bento Settings card */}
      <div className="max-w-3xl bg-white border border-slate-200 rounded-3xl p-8 shadow-xs">
        
        {/* Avatar change block */}
        <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
          <img 
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-sm" 
            alt={`${name} avatar selection`} 
            src={avatarUrl}
          />
          <div>
            <button 
              type="button" 
              onClick={handleCycleAvatar}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              Change Photo
            </button>
            <button 
              type="button" 
              onClick={handleResetAvatar}
              className="ml-3 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold transition-all"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Setup fields form */}
        <form onSubmit={handleSave} className="mt-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs font-medium focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Target Job Title</label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs font-medium focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all"
                />
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs font-medium focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Keywords Section */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-400">Profile Keywords (Skills)</label>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {skills.map((skill) => (
                <span key={skill} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold">
                  {skill}
                  <button 
                    type="button" 
                    onClick={() => removeSkill(skill)}
                    className="hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-3 max-w-md">
              <input 
                type="text" 
                placeholder="Add new keyword..." 
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all"
              />
              <button 
                type="button" 
                onClick={addSkill}
                className="px-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>

          {/* Save panel */}
          <div className="pt-6 border-t border-slate-100 flex justify-end">
            <button 
              type="submit"
              className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-150 transition-all hover:shadow-lg transform active:scale-97"
            >
              Save Profile Changes
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
