import React, { useState } from 'react';
import { TESTIMONIALS, FAQS } from '../data.js';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Star, 
  ChevronDown, 
  RefreshCw,
  ChevronRight,
  TrendingUp,
  Briefcase,
  HelpCircle,
  Linkedin,
  Twitter
} from 'lucide-react';

export default function LandingPage({ onNavigate, onOpenAuth, currentUser }) {
  const [activeFaq, setActiveFaq] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(true);

  const toggleFaq = (id) => {
    setActiveFaq(activeFaq === id ? null : id);
  };

  return (
    <div className="bg-slate-50 text-slate-900 font-sans min-h-screen overflow-x-hidden selection:bg-indigo-100">
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 bg-white/85 backdrop-blur-md border-b border-slate-150 shadow-xs flex justify-between items-center px-6 lg:px-16 h-16">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('landing')}>
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold text-lg">
            J
          </div>
          <span className="text-xl font-black tracking-tight text-indigo-700">JobMatch AI</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Features</a>
          <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">How It Works</a>
          <a href="#testimonials" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Testimonials</a>
          <a href="#faq" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">FAQ</a>
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <button 
                onClick={() => onNavigate('dashboard')}
                className="px-4 py-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50/50 rounded-lg transition-all"
              >
                Go to Dashboard
              </button>
              <img 
                src={currentUser.avatarUrl} 
                alt="User profile avatar shortcut" 
                className="w-9 h-9 rounded-xl border border-indigo-200 object-cover cursor-pointer hover:ring-2 hover:ring-indigo-300 transition-all" 
                onClick={() => onNavigate('profile')} 
              />
            </>
          ) : (
            <>
              <button 
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50/50 rounded-lg transition-all"
              >
                Login
              </button>
              <button 
                onClick={() => onOpenAuth('register')}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-150 hover:shadow-lg transition-all transform active:scale-97"
              >
                Register
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-6 lg:px-16 max-w-7xl mx-auto flex flex-col lg:flex-row gap-16 items-center">
        {/* Background Gradients */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 w-72 h-72 bg-indigo-300 rounded-full blur-3xl opacity-20 pointer-events-none"></div>
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-300 rounded-full blur-3xl opacity-25 pointer-events-none"></div>

        {/* Hero Left Content */}
        <div className="flex-1 space-y-8 max-w-2xl text-center lg:text-left z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-bold tracking-wide">
            <CheckCircle2 className="w-4 h-4" />
            <span>Now Integrated with LinkedIn &amp; Indeed</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-tight">
            Beat the ATS with <span className="text-indigo-600">AI-Powered</span> Job Matching
          </h1>

          <p className="text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
            Stop falling into the resume black hole. Optimize your CV for modern recruitment algorithms, find roles that perfectly fit your skill set, and land 3x more interviews.
          </p>

          <div className="flex flex-wrap justify-center lg:justify-start gap-4">
            <button 
              onClick={() => currentUser ? onNavigate('resume-upload') : onOpenAuth('register')}
              className="px-7 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-md font-bold flex items-center gap-2 shadow-lg shadow-indigo-200 hover:shadow-xl transition-all transform active:scale-97 group"
            >
              Get Your ATS Score
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => currentUser ? onNavigate('matching-jobs') : onOpenAuth('login')}
              className="px-7 py-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl text-md font-semibold shadow-xs hover:shadow-md transition-all active:scale-97"
            >
              Browse Jobs
            </button>
          </div>

          {/* Social Proof */}
          <div className="flex items-center justify-center lg:justify-start gap-4 pt-4 border-t border-slate-150 max-w-md mx-auto lg:mx-0">
            <div className="flex -space-x-3">
              <img 
                className="w-10 h-10 rounded-full border-2 border-white object-cover" 
                alt="Professional Hire 1" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC4_5Focsj_Hbckj9g6yN-01oMeg2c0H5dz_lsJuWqqXHAuxEb1dgS5Gd7N7Fha-tdzH0gVDBjfApJOSi0Eqsb0aAoP8MVImA3-Jg8YAnfVE5oLHBuwx2jys7QVTDaeGlzrKhAXXGOBLsANpu3yLdwfIyFxqEnF4uzP6DNE6S7zSHO8QxpnD2VG4o1w5xAKgPzxCgKlFQ1jKLW1CH-ayhuyfDczonUjXDuFXDARsK78pGYoN33Rub8"
              />
              <img 
                className="w-10 h-10 rounded-full border-2 border-white object-cover" 
                alt="Professional Hire 2" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB25Qa1hgJEUi8dJZVKW-rJ_263f4DpJe9mBuentQJ6fWPYW_u3VnywXIHaT1zNgH_U47z5OG6SlRSqIpIWwTjtKaPa8QyLZJOBjp2aVfz5tr4GzUQQGAO6mMxaj3KaYubY8ZVpmbsVj1TTZZh3h5v7qIzL-rpIUFDrdS-yM93ppqUXLO4skMaNZx8KtdELF3C9uISnSEkShQPTcT_0BzdKeXpRA1K8O5GdqSz33C4D8vXgTI0-8eA"
              />
              <img 
                className="w-10 h-10 rounded-full border-2 border-white object-cover" 
                alt="Professional Hire 3" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQmAQEHAxpNN81nFFxQgUI5UVAWwu0-0t4xwYMKMY9lhXYgr_6ekSpYFgKPO1t9TmsmaDfqGr3jcYoUT-4ikzeEij2HuC0PySms6NFImFuIPE2RY2GgT4Ynf07hf6D7Qnnx22PejhFeRb_zI-S0sSMfFdUAuEB10Y2mBg3APYm15JUIdCqBR2HHWOh6zn_FEVmKyO5Yn-wPHZ3pc3lMJEXB05fyvma9rWWzX99rYuHmLc5znJ-MZc"
              />
            </div>
            <p className="text-sm font-medium text-slate-500">
              Joined by <span className="font-extrabold text-slate-800">12,000+</span> successful hires this month
            </p>
          </div>
        </div>

        {/* Hero Right Widget - Profile Analysis simulation */}
        <div className="flex-1 w-full max-w-md relative z-10">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-8 shadow-xl relative overflow-hidden">
            {/* Ambient gradients inside card */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-2xl opacity-70"></div>

            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Profile Analysis</h3>
                <p className="text-sm text-slate-500">Senior Product Designer</p>
              </div>
              <div className="w-16 h-16 rounded-full border-4 border-slate-100 flex items-center justify-center relative">
                {/* SVG circular progress */}
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle 
                    className="text-indigo-600" 
                    cx="32" 
                    cy="32" 
                    fill="transparent" 
                    r="28" 
                    stroke="currentColor" 
                    strokeDasharray="175" 
                    strokeDashoffset="31.5" // 175 * (1 - 0.82)
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="text-md font-extrabold text-indigo-600">82%</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-slate-800">Keyword Match</span>
                  <span className="text-xs text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded">Strong</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[90%] transition-all duration-1000"></div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-slate-800">Formatting Check</span>
                  <span className="text-xs text-purple-600 font-extrabold bg-purple-50 px-2 py-0.5 rounded">Needs Review</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-purple-500 h-full w-[45%] transition-all duration-1000"></div>
                </div>
              </div>
            </div>

            {/* Optimize Resume Simulation CTA */}
            <div 
              onClick={() => setIsOptimizing(!isOptimizing)}
              className="mt-8 p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl flex items-center justify-between cursor-pointer transition-all shadow-md shadow-indigo-150 transform hover:-translate-y-0.5 group"
            >
              <span className="text-sm font-bold">
                {isOptimizing ? 'Optimizing Resume...' : 'Analyze Again'}
              </span>
              <RefreshCw className={`w-5 h-5 ${isOptimizing ? 'animate-spin' : 'group-hover:rotate-45'} transition-all`} />
            </div>
          </div>

          <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-indigo-500 rounded-full blur-3xl opacity-20 -z-10"></div>
          <div className="absolute -top-10 -left-10 w-48 h-48 bg-purple-500 rounded-full blur-3xl opacity-15 -z-10"></div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="py-24 px-6 lg:px-16 max-w-7xl mx-auto border-t border-slate-150">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-4 sm:text-4xl">
            Supercharge Your Career Journey
          </h2>
          <p className="text-lg text-slate-600">
            We've built the ultimate toolset for modern job seekers, blending advanced machine learning with professional hiring standards.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-white border border-slate-200 hover:border-indigo-500/50 p-8 rounded-3xl shadow-xs hover:shadow-lg transition-all flex flex-col group cursor-pointer" onClick={() => currentUser ? onNavigate('resume-upload') : onOpenAuth('register')}>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 mb-3">ATS Resume Scoring</h3>
            <p className="text-sm text-slate-500 leading-relaxed flex-grow">
              Real-time feedback on how Applicant Tracking Systems read your resume. Fix hidden errors and formatting issues instantly.
            </p>
            <div className="mt-8 pt-4 border-t border-slate-100 text-indigo-600 font-bold text-sm inline-flex items-center gap-1">
              Explore ATS Scoring <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Feature 2 */}
          <div className="bg-white border border-slate-200 hover:border-indigo-500/50 p-8 rounded-3xl shadow-xs hover:shadow-lg transition-all flex flex-col group cursor-pointer" onClick={() => currentUser ? onNavigate('matching-jobs') : onOpenAuth('register')}>
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-6 group-hover:bg-purple-600 group-hover:text-white transition-all">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 mb-3">AI Job Matching</h3>
            <p className="text-sm text-slate-500 leading-relaxed flex-grow">
              Our neural network analyzes thousands of listings daily to find high-probability matches based on your unique skill profile.
            </p>
            <div className="mt-8 pt-4 border-t border-slate-100 text-purple-600 font-bold text-sm inline-flex items-center gap-1">
              See Match Logic <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Feature 3 */}
          <div className="bg-white border border-slate-200 hover:border-indigo-500/50 p-8 rounded-3xl shadow-xs hover:shadow-lg transition-all flex flex-col group cursor-pointer" onClick={() => currentUser ? onNavigate('auto-apply') : onOpenAuth('register')}>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-all">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 mb-3">One-Click Auto Apply</h3>
            <p className="text-sm text-slate-500 leading-relaxed flex-grow">
              Automate the repetitive parts of applying. Customize cover letters and submit applications at scale without losing quality.
            </p>
            <div className="mt-8 pt-4 border-t border-slate-100 text-emerald-600 font-bold text-sm inline-flex items-center gap-1">
              View Automation <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-24 px-6 lg:px-16 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-16 items-center">
          {/* Left Column Steps */}
          <div className="flex-1 space-y-8">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Your Journey to a Dream Job
            </h2>

            <div className="space-y-8 relative mt-8">
              {/* Vertical connector line */}
              <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-slate-200"></div>

              {/* Step 1 */}
              <div className="flex gap-6 relative z-10">
                <div className="w-12 h-12 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center shadow-lg shadow-indigo-100 shrink-0">
                  1
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-1">Upload Your Resume</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Drop your current CV in PDF or DocX. Our AI parses every line in seconds.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-6 relative z-10">
                <div className="w-12 h-12 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center shadow-lg shadow-indigo-100 shrink-0">
                  2
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-1">AI Analysis &amp; Scoring</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Get a detailed report on keyword density, formatting, and industry relevance.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-6 relative z-10">
                <div className="w-12 h-12 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center shadow-lg shadow-indigo-100 shrink-0">
                  3
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-1">Smart Job Matching</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Browse a curated list of jobs where you have the highest probability of an interview.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex gap-6 relative z-10">
                <div className="w-12 h-12 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center shadow-lg shadow-indigo-100 shrink-0">
                  4
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-1">Fast Apply</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Apply with tailored credentials directly through our streamlined dashboard.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column Preview */}
          <div className="flex-1 w-full relative">
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl overflow-hidden">
              <img 
                className="rounded-2xl w-full h-auto object-cover border border-slate-100" 
                alt="Dashboard Preview UI" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD6AXajAth_29jUfmlDlUb5u5s-4yOppPHDpk4Cg17Y0-RQjXv0WHjr7S2PM4hVAsKOMo-897RDTgzxuQ8mCpRzaHRzS5bMlDTUOLwQEPH8h6SCEdLQu7XRB7g-tqT8Dv5-ONL7RoSW3GExdQmt1zo6O_TkCopzy9ObYiH3i1UiVBT9_3NDf6wW7qJ4eDQ9IjrQRZBz3ZWfXl3K93xCDNhcfULSehjEm2VZFr5m4XV7fkxnCg5QKWA"
              />
            </div>

            {/* Float Bouncing Badge */}
            <div className="absolute -bottom-6 -left-6 p-5 bg-white border border-slate-200 rounded-2xl shadow-lg flex items-center gap-3 animate-bounce">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Match Probability</p>
                <p className="text-sm font-bold text-slate-800">Match Probability: 94%</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 lg:px-16 bg-slate-50 border-t border-slate-150">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Success Stories
            </h2>
            <p className="text-md text-slate-500 mt-2">
              Don't just take our word for it. Here's how JobMatch AI is changing lives.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((test) => (
              <div key={test.id} className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-6">
                    {Array.from({ length: test.stars }).map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-current" />
                    ))}
                  </div>
                  <p className="italic text-slate-700 leading-relaxed text-sm mb-6">
                    {test.quote}
                  </p>
                </div>
                
                <div className="flex items-center gap-4 mt-auto pt-4 border-t border-slate-100">
                  <img 
                    className="w-12 h-12 rounded-full object-cover border border-slate-100 shadow-xs" 
                    alt={test.author} 
                    src={test.avatarUrl}
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{test.author}</p>
                    <p className="text-xs text-slate-500">{test.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faq" className="py-24 px-6 lg:px-16 bg-white border-t border-slate-150">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold mb-4">
              <HelpCircle className="w-4 h-4" />
              <span>Common Questions</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq) => {
              const isOpen = activeFaq === faq.id;
              return (
                <div 
                  key={faq.id} 
                  className="border border-slate-200 rounded-2xl overflow-hidden bg-white transition-all shadow-xs"
                >
                  <button 
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full p-6 flex justify-between items-center text-left hover:bg-slate-50/60 transition-colors focus:outline-none"
                  >
                    <span className="font-bold text-slate-800 text-md">{faq.question}</span>
                    <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-indigo-600' : ''}`} />
                  </button>
                  
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                      >
                        <div className="p-6 pt-0 text-slate-500 text-sm leading-relaxed border-t border-slate-100">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="bg-indigo-600 py-24 px-6 lg:px-16 text-white text-center relative overflow-hidden">
        {/* Abstract decoration graphics */}
        <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500 rounded-full blur-3xl opacity-40 -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-30 translate-x-1/2 translate-y-1/2"></div>

        <div className="max-w-4xl mx-auto relative z-10 space-y-8">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Ready to land your dream job?
          </h2>
          <p className="text-lg text-indigo-100 max-w-xl mx-auto leading-relaxed">
            Join thousands of job seekers who stopped searching and started matching.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button 
              onClick={() => currentUser ? onNavigate('resume-upload') : onOpenAuth('register')}
              className="px-8 py-4 bg-white text-indigo-600 hover:bg-slate-50 rounded-xl font-bold shadow-xl transition-all transform active:scale-97 text-md"
            >
              Get Started Free
            </button>
            <button 
              onClick={() => currentUser ? onNavigate('dashboard') : onOpenAuth('login')}
              className="px-8 py-4 border border-indigo-300 hover:bg-white/10 text-white rounded-xl font-bold transition-all transform active:scale-97 text-md"
            >
              Schedule a Demo
            </button>
          </div>
          <p className="text-xs text-indigo-200/80">
            No credit card required for initial ATS scoring.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-16 px-6 lg:px-16">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('landing')}>
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold text-md">
                J
              </div>
              <span className="text-lg font-black tracking-tight text-white">JobMatch AI</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">© 2024 JobMatch AI. All rights reserved.</p>
          </div>

          <div className="flex gap-6 flex-wrap justify-center text-sm font-medium">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Cookies</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>

          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 rounded-full bg-slate-800 hover:bg-indigo-600 hover:text-white flex items-center justify-center text-slate-400 transition-all transform hover:scale-110">
              <Linkedin className="w-5 h-5 fill-current" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-slate-800 hover:bg-indigo-600 hover:text-white flex items-center justify-center text-slate-400 transition-all transform hover:scale-110">
              <Twitter className="w-5 h-5 fill-current" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
