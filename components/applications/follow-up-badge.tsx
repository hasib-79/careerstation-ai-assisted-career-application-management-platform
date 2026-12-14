import { CalendarDays } from "lucide-react";

import {
  getFollowUpStatus,
} from "@/lib/applications/follow-up";

type FollowUpBadgeProps = {
  followUpDate?: string;
};

const statusStyles = {
  Overdue: "bg-red-50 text-red-700",
  Today: "bg-amber-50 text-amber-700",
  Upcoming: "bg-blue-50 text-blue-700",
};

export default function FollowUpBadge({
  followUpDate,
}: FollowUpBadgeProps) {
  const status = getFollowUpStatus(followUpDate);

  if (!status) return null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      <CalendarDays size={13} />
      {status}
    </span>
  );
}