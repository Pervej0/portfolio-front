import type { Metadata } from "next";
import Image from "next/image";
import ModulePage from "@/components/navigation/ModulePage";
import { skillGroups } from "@/content/skills";

export const metadata: Metadata = {
  title: "Technical Skills | Md Pervej Hossain",
  description: "JavaScript, TypeScript, React, Next.js, Node.js, NestJS, MongoDB, PostgreSQL and more.",
  alternates: { canonical: "/skills" },
};

export default function SkillsPage() {
  return (
    <ModulePage id="skills">
      {skillGroups.map(({ title, text, skills }) => (
        <section key={title}>
          <h2 className="!mb-1">{title}</h2>
          <p className="entry-meta mb-6">{text}</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
            {skills.map(({ name, icon, iconUrl }) => (
              <li key={name} className="flex items-center gap-3">
                <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white p-2 [&_svg]:h-full [&_svg]:w-full">
                  {iconUrl ? <Image src={iconUrl} alt="" width={32} height={32} unoptimized /> : icon}
                </span>
                <span className="font-semibold leading-snug text-white">{name}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section>
        <h2 className="!mb-1">Also used in my projects and jobs</h2>
        <p>Laravel, SQLite, Prisma, Firebase, shadcn/ui, Material UI, Styled Components, React Router, HTML, CSS, REST APIs and Jira.</p>
      </section>
    </ModulePage>
  );
}
