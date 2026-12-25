import type { Metadata } from "next";
import Image from "next/image";
import projects from "@/asset/projectsData.json";
import ProjectScreenshots from "@/components/home/projects/ProjectScreenshots";
import ModulePage from "@/components/navigation/ModulePage";

export const metadata: Metadata = {
  title: "Projects | Md Pervej Hossain",
  description: "Full-stack web applications built with Next.js, React, Node.js, MongoDB and PostgreSQL, with live demos and source code.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <ModulePage id="projects">
      <section aria-label="Project list" className="space-y-16">
        {projects.map((project) => (
          <article key={project.projectName} className="grid items-start gap-6 lg:grid-cols-[5fr_6fr] lg:gap-12">
            <Image
              src={project.images[0]}
              alt={`Screenshot of ${project.projectName}`}
              width={900}
              height={560}
              className="aspect-[16/10] w-full rounded-xl bg-[#101a2a] object-cover object-top"
            />
            <div className="space-y-4">
              <div>
                <h2 className="!mb-1">{project.projectName}</h2>
                <p className="entry-meta">
                  {project.projectType}, {project.categories.join(", ")}
                </p>
              </div>
              <ul className="entry-list">
                {project.description.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="tags">{project.technologies.join(", ")}</p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <a className="gold-link" href={project.liveSite} target="_blank" rel="noopener noreferrer">
                  Live site
                </a>
                <a className="gold-link" href={project.clientCode} target="_blank" rel="noopener noreferrer">
                  {project.serverCode ? "Frontend code" : "Code"}
                </a>
                {project.serverCode && (
                  <a className="gold-link" href={project.serverCode} target="_blank" rel="noopener noreferrer">
                    Backend code
                  </a>
                )}
                <ProjectScreenshots project={project} />
              </div>
            </div>
          </article>
        ))}
      </section>
    </ModulePage>
  );
}
