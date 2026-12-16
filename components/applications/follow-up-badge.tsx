import { CalendarDays } from "lucide-react";

import {
  getFollowUpStatus,
} from "@/lib/applications/follow-up";

type FollowUpBadgeProps = {
  followUpDate?: string;
};

// Keep visual styles centralized for each possible follow-up state.
const statusStyles = {
  Overdue: "bg-red-50 text-red-700",
  Today: "bg-amber-50 text-amber-700",
  Upcoming: "bg-blue-50 text-blue-700",
};

export default function FollowUpBadge({
  followUpDate,
}: FollowUpBadgeProps) {
  // Delegate date comparison logic to the shared follow-up utility.
  const status = getFollowUpStatus(followUpDate);

  // Do not render a badge when no follow-up date is available.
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