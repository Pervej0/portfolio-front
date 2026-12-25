export type ContactLink = {
  id: "linkedin" | "github" | "facebook" | "email" | "phone" | "leetcode" | "hackerrank" | "x" | "resume";
  label: string;
  /** What a visitor reads, e.g. the address itself. */
  text: string;
  href: string;
};

/** Every personal link on the site comes from this list. */
export const links: ContactLink[] = [
  { id: "linkedin", label: "LinkedIn", text: "md-pervej-hossain", href: "https://www.linkedin.com/in/md-pervej-hossain/" },
  { id: "github", label: "GitHub", text: "Pervej0", href: "https://github.com/Pervej0" },
  { id: "leetcode", label: "LeetCode", text: "Pervej00", href: "https://leetcode.com/u/Pervej00" },
  { id: "hackerrank", label: "HackerRank", text: "Pervej0", href: "https://www.hackerrank.com/profile/Pervej0" },
  { id: "facebook", label: "Facebook", text: "pervej0", href: "https://www.facebook.com/pervej0" },
  { id: "x", label: "X", text: "Pervej00", href: "https://x.com/Pervej00" },
  { id: "email", label: "Email", text: "mdpervejhossain0@gmail.com", href: "mailto:mdpervejhossain0@gmail.com" },
  { id: "phone", label: "Phone", text: "+88 01685445764", href: "tel:+8801685445764" },
  { id: "resume", label: "Résumé", text: "View résumé", href: "https://drive.google.com/file/d/1mrGYVN77Y8JVYXBNGOQkqB9fs8hG-PVU/view" },
];
