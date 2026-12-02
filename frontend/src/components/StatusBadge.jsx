import React from "react";
import {
  CheckCircle2,
  Clock,
  Sparkles,
  Award,
  XCircle,
  AlertCircle,
} from "lucide-react";

const STATUS_STYLES = {
  Applied: {
    bg: "bg-sky-50 text-sky-700 border-sky-200",
    Icon: Clock,
  },
  Shortlisted: {
    bg: "bg-amber-50 text-amber-700 border-amber-200",
    Icon: Sparkles,
  },
  Interview: {
    bg: "bg-violet-50 text-violet-700 border-violet-200",
    Icon: AlertCircle,
  },
  Selected: {
    bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Icon: Award,
  },
  Rejected: {
    bg: "bg-rose-50 text-rose-700 border-rose-200",
    Icon: XCircle,
  },
};

export function ApplicationStatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Applied;
  const { Icon } = config;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {status}
    </span>
  );
}

export function EligibilityBadge({ eligible }) {
  return eligible ? (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
      <CheckCircle2 className="w-3.5 h-3.5" />
      Eligible
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
      <XCircle className="w-3.5 h-3.5" />
      Not Eligible
    </span>
  );
}
