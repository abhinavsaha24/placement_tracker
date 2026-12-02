import React from "react";
import {
  Calendar,
  MapPin,
  Users,
  Trash2,
  Power,
  Send,
  AlertTriangle,
  Loader2,
  IndianRupee,
} from "lucide-react";
import { ApplicationStatusBadge, EligibilityBadge } from "./StatusBadge";

function getInitials(name) {
  return (name || "CO")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

export function DriveCard({
  drive,
  role,
  applyingId,
  onApply,
  onToggleActive,
  onDelete,
}) {
  const isApplying = applyingId === drive.id;

  return (
    <div
      className={`bg-white rounded-2xl border transition-all duration-200 p-5 flex flex-col justify-between gap-4 ${
        drive.is_active
          ? "border-slate-200/90 shadow-xs hover:shadow-md hover:border-indigo-200"
          : "border-slate-200/70 bg-slate-50/70 opacity-85"
      }`}
    >
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
              {getInitials(drive.company_name)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-slate-900">{drive.company_name}</h3>
                {!drive.is_active && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
                    Closed
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 mt-0.5">{drive.role_title}</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-100">
              <IndianRupee className="w-3 h-3" />
              {drive.ctc_lpa} LPA
            </span>
            {role === "student" && <EligibilityBadge eligible={drive.is_eligible} />}
          </div>
        </div>

        {/* Description */}
        {drive.description && (
          <p className="text-xs text-slate-600 mt-3 leading-relaxed line-clamp-3">
            {drive.description}
          </p>
        )}

        {/* Criteria Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
            Min CGPA: <span className="font-semibold">{drive.min_cgpa}</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
            Branches: <span className="font-semibold">{drive.allowed_branches}</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
            Max Backlogs: <span className="font-semibold">{drive.max_backlogs}</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
            Batch: <span className="font-semibold">{drive.eligible_grad_year}</span>
          </span>
        </div>

        {/* Meta row */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {drive.location || "Pan-India"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            Deadline: {drive.deadline || "Open"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            {drive.applicant_count ?? 0} applied
          </span>
        </div>

        {/* Ineligibility Reasons */}
        {role === "student" && !drive.is_eligible && drive.ineligibility_reasons?.length > 0 && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50/70 border border-rose-200/80">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 mb-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              Why you are ineligible
            </div>
            <ul className="list-disc list-inside text-xs text-rose-600 space-y-0.5">
              {drive.ineligibility_reasons.map((reason, idx) => (
                <li key={idx}>{reason}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        {role === "student" ? (
          drive.applied_status ? (
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-500 font-medium">Application Status</span>
              <ApplicationStatusBadge status={drive.applied_status} />
            </div>
          ) : (
            <button
              disabled={!drive.is_eligible || !drive.is_active || isApplying}
              onClick={() => onApply(drive.id)}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 ${
                drive.is_eligible && drive.is_active
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              }`}
            >
              {isApplying ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Submitting...
                </>
              ) : !drive.is_active ? (
                "Applications Closed"
              ) : drive.is_eligible ? (
                <>
                  <Send className="w-3.5 h-3.5" />
                  Apply Now
                </>
              ) : (
                "Not Eligible"
              )}
            </button>
          )
        ) : (
          <div className="flex items-center justify-end gap-2 w-full">
            <button
              onClick={() => onToggleActive(drive)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition inline-flex items-center gap-1.5 cursor-pointer ${
                drive.is_active
                  ? "border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100"
                  : "border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {drive.is_active ? "Close Drive" : "Reopen Drive"}
            </button>
            <button
              onClick={() => onDelete(drive)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
