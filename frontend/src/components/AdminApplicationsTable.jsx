import React, { useMemo, useState } from "react";
import { ExternalLink, FileText, Search } from "lucide-react";
import { ApplicationStatusBadge } from "./StatusBadge";

const STATUS_OPTIONS = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

export function AdminApplicationsTable({ applications, onStatusChange }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.student_id.toLowerCase().includes(q) ||
        a.student_name.toLowerCase().includes(q) ||
        a.company_name.toLowerCase().includes(q) ||
        a.role_title.toLowerCase().includes(q) ||
        (a.branch || "").toLowerCase().includes(q)
      );
    });
  }, [applications, search, statusFilter]);

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Student Applications</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Review candidate profiles, resumes, and update recruitment stages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, ID, company..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-56"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">
          {applications.length === 0
            ? "No applications submitted yet."
            : "No applications match your current search or filter."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Academics</th>
                <th className="py-3 px-4">Resume</th>
                <th className="py-3 px-4">Company &amp; Role</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.application_id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{a.student_name}</div>
                    <div className="text-xs font-mono text-slate-500">{a.student_id}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">
                    <span className="font-semibold">{a.branch}</span> • CGPA{" "}
                    <span className="font-semibold">{a.cgpa}</span>
                    <div className="text-slate-500 mt-0.5">
                      Backlogs: {a.backlogs} • Batch {a.grad_year || "—"}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {a.resume_url ? (
                      <a
                        href={a.resume_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        View
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-slate-400">Not provided</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{a.company_name}</div>
                    <div className="text-xs text-slate-500">{a.role_title}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <ApplicationStatusBadge status={a.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <select
                      value={a.status}
                      onChange={(e) => onStatusChange(a.application_id, e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
