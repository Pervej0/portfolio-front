import React from "react";
import { links } from "@/content/links";
import LinkIcon from "@/components/navigation/LinkIcon";

const Footer = () => {
  return (
    <div className="site-footer border-t border-[#a9bccf]/20 bg-[#03060d] py-6">
      <div className="container flex flex-wrap items-center justify-between gap-4">
        <p>Copyright © All rights reserved.</p>
        <ul className="flex flex-wrap">
          {links.map(({ id, label, href }) => (
            <li key={id}>
              <a
                href={href}
                title={label}
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-full hover:bg-[#ffd693] hover:text-[#14100a]"
                {...(href.startsWith("http") && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
              >
                <LinkIcon id={id} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Footer;
