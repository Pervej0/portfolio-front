import { links } from "@/content/links";
import LinkIcon from "./LinkIcon";

/** Personal links on the index page. X is on the other pages, to keep this short. */
export default function ContactHub() {
  return (
    <nav aria-label="Contact and profiles" className="contact-hub">
      <ul>
        {links
          .filter(({ id }) => id !== "x")
          .map(({ id, label, text, href }) => {
            const external = href.startsWith("http");
            return (
              <li key={id}>
                <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
                  <LinkIcon id={id} />
                  <span className="hub-tip">{external ? label : text}</span>
                </a>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
