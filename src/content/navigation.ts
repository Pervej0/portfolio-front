import { modules } from "./modules";

const short: Record<string, string> = { skills: "Skills", about: "About", activities: "Activities", contact: "Contact" };

/** Header links: every module, plus the articles that have no land of their own. */
export const navigation = [
  { name: "Home", href: "/" },
  ...modules.filter(({ id }) => id !== "contact").map(({ id, name, href }) => ({ name: short[id] ?? name, href })),
  { name: "Articles", href: "/blogs" },
  { name: "Contact", href: "/contact" },
];
