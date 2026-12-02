import React, { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export function AuthView({ onSubmit, error, loading }) {
  const [authMode, setAuthMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [branch, setBranch] = useState("CSE");
  const [cgpa, setCgpa] = useState("8.0");
  const [backlogs, setBacklogs] = useState("0");
  const [gradYear, setGradYear] = useState("2027");
  const [resumeUrl, setResumeUrl] = useState("");

  function handleFormSubmit(e) {
    e.preventDefault();
    if (authMode === "login") {
      onSubmit("login", { login_id: loginId, password });
    } else {
      onSubmit("register", {
        login_id: loginId,
        full_name: fullName,
        email: email.trim() || null,
        password,
        branch,
        cgpa: parseFloat(cgpa),
        backlogs: parseInt(backlogs, 10),
        grad_year: parseInt(gradYear, 10),
        resume_url: resumeUrl.trim() || null,
      });
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Hero Panel */}
      <div className="lg:w-5/12 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-indigo-100 backdrop-blur-sm">
            <GraduationCap className="w-4 h-4 text-indigo-300" />
            Campus Placement Portal
          </div>
          <h1 className="mt-6 text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            PlacementHub
          </h1>
          <p className="mt-3 text-indigo-200 text-sm lg:text-base leading-relaxed max-w-md">
            Streamlined campus recruitment, instant eligibility checks, and real-time application tracking for students and placement cells.
          </p>
        </div>

        <div className="relative z-10 mt-10 space-y-4">
          <div className="flex items-start gap-3.5 bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
            <Sparkles className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold">Automated Eligibility Engine</h3>
              <p className="text-xs text-indigo-200/80 mt-0.5">
                Instantly see which drives match your CGPA, branch, backlogs, and batch.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
            <Briefcase className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold">Live Application Pipeline</h3>
              <p className="text-xs text-indigo-200/80 mt-0.5">
                Track every stage from Applied to Shortlisted, Interview, and Selected.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
            <ShieldCheck className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold">Role-Based Admin Controls</h3>
              <p className="text-xs text-indigo-200/80 mt-0.5">
                Placement admins can publish drives, review resumes, and update candidate status.
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 mt-8 text-xs text-indigo-300/70">
          Sign in with your Student Roll ID or Admin ID (default admin: <span className="font-mono text-indigo-200">ADMIN001</span>).
        </p>
      </div>

      {/* Right Auth Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200/80 p-7 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {authMode === "login" ? "Welcome back" : "Create student account"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {authMode === "login"
                  ? "Enter your Roll ID or Admin ID to continue"
                  : "Register your academic profile for campus drives"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 mt-6 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                authMode === "login"
                  ? "bg-white shadow-sm text-indigo-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("register")}
              className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                authMode === "register"
                  ? "bg-white shadow-sm text-indigo-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Student Register
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {authMode === "login" ? "Student ID or Admin ID" : "Student Roll / ID"}
              </label>
              <input
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="e.g. 1024170319 or ADMIN001"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
              />
            </div>

            {authMode === "register" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      College Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@college.edu"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Branch
                    </label>
                    <input
                      required
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      placeholder="CSE"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      CGPA (0–10)
                    </label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Active Backlogs
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      value={backlogs}
                      onChange={(e) => setBacklogs(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Grad Year
                    </label>
                    <input
                      required
                      type="number"
                      min="2020"
                      max="2035"
                      value={gradYear}
                      onChange={(e) => setGradYear(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Resume Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm shadow-indigo-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Please wait...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  {authMode === "login" ? "Sign In to Portal" : "Create Student Account"}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
