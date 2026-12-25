import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ModulePage from "@/components/navigation/ModulePage";
import { links } from "@/content/links";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "About Me | Md Pervej Hossain",
  description: "Background, goals and way of working of Md Pervej Hossain, Software and Data Engineer at Be Data Solutions, Dhaka.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const resume = links.find(({ id }) => id === "resume");
  return (
    <ModulePage id="about">
      <section className="grid items-start gap-8 md:grid-cols-[1fr_20rem] md:gap-14">
        <div className="space-y-5">
          <h2 className="!mb-0">{profile.name}</h2>
          <p className="tags !mt-1">
            {profile.role} at {profile.company}
            <br />
            {profile.place}
          </p>
          {profile.story.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            {resume && (
              <a className="gold-link" href={resume.href} target="_blank" rel="noopener noreferrer">
                {resume.text}
              </a>
            )}
            <Link className="gold-link" href="/experience">
              See my experience
            </Link>
            <Link className="gold-link" href="/blogs">
              Read my articles
            </Link>
          </p>
        </div>
        <Image src={profile.photo} alt={`Portrait of ${profile.name}`} width={640} height={640} className="aspect-square w-full max-w-xs rounded-2xl bg-[#101a2a] object-cover" />
      </section>
      <section>
        <h2>How I work</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {profile.strengths.map(({ title, text }) => (
            <div key={title}>
              <h3>{title}</h3>
              <p className="mt-1">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}
