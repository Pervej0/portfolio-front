import type { Metadata } from "next";
import Contact from "@/components/home/Contact";
import LinkIcon from "@/components/navigation/LinkIcon";
import ModulePage from "@/components/navigation/ModulePage";
import { links } from "@/content/links";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Contact Us | Md Pervej Hossain",
  description: "Email, phone, message form and professional profiles of Md Pervej Hossain.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <ModulePage id="contact">
      <div className="grid gap-14 lg:grid-cols-2">
        <section>
          <h2>Send a message</h2>
          <Contact />
        </section>
        <section className="!mt-0">
          <h2>Find me here</h2>
          <ul>
            {links.map(({ id, label, text, href }) => (
              <li key={id}>
                <a
                  href={href}
                  className="flex min-h-12 items-center gap-4 border-t border-[#a9bccf]/20 py-2 hover:text-[#ffd693]"
                  {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <LinkIcon id={id} />
                  <span className="w-24 font-semibold">{label}</span>
                  <span className="min-w-0 break-words">{text}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[#a9bccf]">{profile.address}</p>
        </section>
      </div>
    </ModulePage>
  );
}
