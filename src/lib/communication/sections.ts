export const communicationPaths = {
  support: "/dashboard/support",
  notifications: "/dashboard/notifications",
  preferences: "/dashboard/notifications/preferences",
  staff: "/dashboard/admin/support",
  reports: "/dashboard/admin/support/reports",
  announcements: "/dashboard/admin/support/announcements",
} as const;

export const communicationLinks = [
  { label: "Support", href: communicationPaths.support },
  { label: "Notifications", href: communicationPaths.notifications },
  { label: "Notification preferences", href: communicationPaths.preferences },
];

export type CommunicationSection = Exclude<keyof typeof communicationPaths, "preferences">;
