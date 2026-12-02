import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Loader2,
  LogOut,
  Plus,
  Search,
  Sparkles,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { apiRequest, clearToken, getToken, setToken } from "./api";
import { AuthView } from "./components/AuthView";
import { DriveCard } from "./components/DriveCard";
import { StudentProfileModal } from "./components/StudentProfileModal";
import { AdminDriveModal } from "./components/AdminDriveModal";
import { AdminApplicationsTable } from "./components/AdminApplicationsTable";

export default function App() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState("drives");

  const [searchQuery, setSearchQuery] = useState("");
  const [driveFilter, setDriveFilter] = useState("all"); // "all" | "eligible" | "applied" | "active" | "closed"

  const [applyingId, setApplyingId] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [creatingDrive, setCreatingDrive] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setInitializing(false);
      return;
    }
    apiRequest("/me")
      .then((u) => {
        setUser(u);
        return loadData(u.role);
      })
      .catch(() => {
        clearToken();
      })
      .finally(() => {
        setInitializing(false);
      });
  }, []);

  async function loadData(role) {
    try {
      const driveList = await apiRequest("/drives");
      setDrives(driveList);
      if (role === "admin") {
        const appList = await apiRequest("/admin/applications");
        setApplications(appList);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAuthSubmit(mode, body) {
    setError("");
    setMessage("");
    setAuthLoading(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setToken(data.access_token);
      setUser(data.user);
      setActiveTab("drives");
      setDriveFilter("all");
      await loadData(data.user.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    clearToken();
    setUser(null);
    setDrives([]);
    setApplications([]);
    setError("");
    setMessage("");
  }

  async function handleApply(driveId) {
    setError("");
    setMessage("");
    setApplyingId(driveId);
    try {
      await apiRequest(`/drives/${driveId}/apply`, { method: "POST" });
      setMessage("Application submitted successfully.");
      await loadData(user.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setApplyingId(null);
    }
  }

  async function handleSaveProfile(payload) {
    setError("");
    setMessage("");
    setSavingProfile(true);
    try {
      const updated = await apiRequest("/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setUser(updated);
      setShowProfileModal(false);
      setMessage("Academic profile updated. Eligibility refreshed.");
      await loadData(updated.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleCreateDrive(payload) {
    setError("");
    setMessage("");
    setCreatingDrive(true);
    try {
      await apiRequest("/drives", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setShowDriveModal(false);
      setMessage("Company drive published.");
      await loadData(user.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingDrive(false);
    }
  }

  async function handleToggleDriveActive(drive) {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/drives/${drive.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !drive.is_active }),
      });
      setMessage(`Drive "${drive.company_name}" ${drive.is_active ? "closed" : "reopened"}.`);
      await loadData(user.role);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteDrive(drive) {
    if (!window.confirm(`Delete "${drive.company_name} — ${drive.role_title}" and all its applications?`)) {
      return;
    }
    setError("");
    setMessage("");
    try {
      await apiRequest(`/drives/${drive.id}`, { method: "DELETE" });
      setMessage("Company drive deleted.");
      await loadData(user.role);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(appId, status) {
    setError("");
    try {
      await apiRequest(`/admin/applications/${appId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadData(user.role);
    } catch (err) {
      setError(err.message);
    }
  }

  const visibleDrives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return drives.filter((d) => {
      if (user?.role === "student") {
        if (driveFilter === "eligible" && !d.is_eligible) return false;
        if (driveFilter === "applied" && !d.applied_status) return false;
      } else if (user?.role === "admin") {
        if (driveFilter === "active" && !d.is_active) return false;
        if (driveFilter === "closed" && d.is_active) return false;
      }
      if (!q) return true;
      return (
        d.company_name.toLowerCase().includes(q) ||
        d.role_title.toLowerCase().includes(q) ||
        (d.location || "").toLowerCase().includes(q) ||
        (d.allowed_branches || "").toLowerCase().includes(q)
      );
    });
  }, [drives, searchQuery, driveFilter, user]);

  const stats = useMemo(() => {
    if (user?.role === "student") {
      const eligible = drives.filter((d) => d.is_eligible && d.is_active).length;
      const applied = drives.filter((d) => Boolean(d.applied_status)).length;
      const offers = drives.filter((d) => d.applied_status === "Selected").length;
      return [
        { label: "Total Drives", value: drives.length, icon: Briefcase, color: "text-indigo-600 bg-indigo-50" },
        { label: "Eligible Open", value: eligible, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
        { label: "My Applications", value: applied, icon: Sparkles, color: "text-sky-600 bg-sky-50" },
        { label: "Offers Selected", value: offers, icon: Award, color: "text-amber-600 bg-amber-50" },
      ];
    }
    const activeCount = drives.filter((d) => d.is_active).length;
    const selectedCount = applications.filter((a) => a.status === "Selected").length;
    return [
      { label: "Total Drives", value: drives.length, icon: Briefcase, color: "text-indigo-600 bg-indigo-50" },
      { label: "Active Drives", value: activeCount, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
      { label: "Total Applications", value: applications.length, icon: Users, color: "text-sky-600 bg-sky-50" },
      { label: "Students Selected", value: selectedCount, icon: Award, color: "text-amber-600 bg-amber-50" },
    ];
  }, [drives, applications, user]);

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Loading PlacementHub...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthView onSubmit={handleAuthSubmit} error={error} loading={authLoading} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900 tracking-tight">PlacementHub</h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {user.full_name} <span className="font-mono text-slate-400">({user.login_id})</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {user.role === "student" && (
              <>
                <div className="hidden md:flex items-center gap-2 text-xs bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl font-medium">
                  <span>{user.branch}</span>
                  <span className="text-slate-300">•</span>
                  <span>CGPA {user.cgpa}</span>
                  <span className="text-slate-300">•</span>
                  <span>Backlogs {user.backlogs}</span>
                  <span className="text-slate-300">•</span>
                  <span>Batch {user.grad_year}</span>
                </div>
                <button
                  onClick={() => setShowProfileModal(true)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UserCog className="w-3.5 h-3.5" />
                  Edit Profile
                </button>
              </>
            )}

            {user.role === "admin" && (
              <button
                onClick={() => setShowDriveModal(true)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Drive
              </button>
            )}

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-700 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
        {/* Alerts */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button onClick={() => setError("")} className="text-rose-500 hover:text-rose-700 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {message && (
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200 flex items-center justify-between gap-3">
            <span>{message}</span>
            <button onClick={() => setMessage("")} className="text-emerald-500 hover:text-emerald-700 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">{item.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </section>

        {/* Admin Tabs */}
        {user.role === "admin" && (
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <button
              onClick={() => setActiveTab("drives")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === "drives"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              Company Drives ({drives.length})
            </button>
            <button
              onClick={() => setActiveTab("applicants")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === "applicants"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              Student Applications ({applications.length})
            </button>
          </div>
        )}

        {/* Content */}
        {user.role === "admin" && activeTab === "applicants" ? (
          <AdminApplicationsTable
            applications={applications}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <section className="space-y-4">
            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search company, role, location, or branch..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 self-start">
                {(user.role === "student"
                  ? [
                      { key: "all", label: "All Drives" },
                      { key: "eligible", label: "Eligible Only" },
                      { key: "applied", label: "Applied" },
                    ]
                  : [
                      { key: "all", label: "All" },
                      { key: "active", label: "Active" },
                      { key: "closed", label: "Closed" },
                    ]
                ).map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setDriveFilter(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      driveFilter === tab.key
                        ? "bg-indigo-600 text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleDrives.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
                <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-700">No company drives found</p>
                <p className="text-xs text-slate-500 mt-1">
                  {drives.length === 0
                    ? user.role === "admin"
                      ? "Click 'New Drive' above to publish your first campus placement drive."
                      : "No campus placement drives have been posted yet."
                    : "Try clearing your search or switching filter tabs."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {visibleDrives.map((d) => (
                  <DriveCard
                    key={d.id}
                    drive={d}
                    role={user.role}
                    applyingId={applyingId}
                    onApply={handleApply}
                    onToggleActive={handleToggleDriveActive}
                    onDelete={handleDeleteDrive}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {showProfileModal && (
        <StudentProfileModal
          user={user}
          onClose={() => setShowProfileModal(false)}
          onSave={handleSaveProfile}
          loading={savingProfile}
        />
      )}

      {showDriveModal && (
        <AdminDriveModal
          onClose={() => setShowDriveModal(false)}
          onCreate={handleCreateDrive}
          loading={creatingDrive}
        />
      )}
    </div>
  );
}
