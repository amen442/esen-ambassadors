/** Global identity and navigation. Content that should be editable lives in the backend (settings table). */
export const site = {
  name: "ESEN Ambassadors",
  slogan: "We are more than a community.",
  statement: "A generation of creators, innovators and changemakers shaping what comes next.",
  altStatement: "One community. Infinite possibilities.",
  url: import.meta.env.VITE_SITE_URL ?? "http://localhost:5173",
} as const;

export type NavItem = { index: string; label: string; to: string; primary?: boolean };

export const navigation: NavItem[] = [
  { index: "01", label: "The Universe", to: "/" },
  { index: "02", label: "About", to: "/about", primary: true },
  { index: "03", label: "Team", to: "/team", primary: true },
  { index: "04", label: "Experiences", to: "/experiences", primary: true },
  { index: "05", label: "Projects", to: "/projects", primary: true },
  { index: "06", label: "Impact", to: "/impact" },
  { index: "07", label: "Journal", to: "/journal", primary: true },
  { index: "08", label: "Partners", to: "/partners" },
  { index: "09", label: "Join Us", to: "/join" },
  { index: "10", label: "Contact", to: "/contact" },
];
