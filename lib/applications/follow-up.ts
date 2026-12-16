export type FollowUpStatus = "Overdue" | "Today" | "Upcoming";

export function getFollowUpStatus(
  followUpDate?: string
): FollowUpStatus | null {
  if (!followUpDate) return null;

  // Normalize both dates to midnight to avoid time-of-day differences.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const followUp = new Date(`${followUpDate}T00:00:00`);

  // Ignore invalid dates instead of assigning an incorrect follow-up status.
  if (Number.isNaN(followUp.getTime())) return null;

  if (followUp < today) return "Overdue";
  if (followUp.getTime() === today.getTime()) return "Today";

  return "Upcoming";
}