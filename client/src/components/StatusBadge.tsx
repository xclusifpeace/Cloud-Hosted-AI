import { cn } from "@/lib/utils";
import { CheckCircle2, Clock, AlertCircle, XCircle } from "lucide-react";

interface StatusBadgeProps {
  status: "draft" | "submitted" | "approved" | "rejected";
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const styles = {
    draft: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900/50 dark:text-slate-400 dark:border-slate-800",
    submitted: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900",
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900",
    rejected: "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900",
  };

  const icons = {
    draft: Clock,
    submitted: AlertCircle,
    approved: CheckCircle2,
    rejected: XCircle,
  };

  const Icon = icons[status];

  return (
    <span className={cn("status-badge border", styles[status], className)}>
      <Icon className="w-3 h-3" />
      {status}
    </span>
  );
}
