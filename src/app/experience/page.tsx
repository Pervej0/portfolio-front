import type { Metadata } from "next";
import Image from "next/image";
import ModulePage from "@/components/navigation/ModulePage";
import { experienceGallery, experiences } from "@/content/experience";
import GalleryContent from "@/shared/ui/GalleryContent";

export const metadata: Metadata = {
  title: "Professional Experience | Md Pervej Hossain",
  description: "Software roles and responsibilities at Be Data Solutions, Cubix Technology, Genex Infosys and TunicaLabs Media.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
  return (
    <ModulePage id="experience">
      <section aria-label="Roles">
        {experiences.map((job) => (
          <article key={job.company} className="entry">
            <div>
              {job.logo && (
                <Image src={job.logo} alt="" width={72} height={72} className="mb-4 h-[72px] w-[72px] rounded-xl bg-white object-contain p-2" />
              )}
              <p className="font-semibold text-white">{job.company}</p>
              <p className="entry-meta">{job.period}</p>
              {job.location && <p className="entry-meta">{job.location}</p>}
            </div>
            <div className="space-y-4">
              <h2 className="!mb-0">{job.position}</h2>
              {job.points.length > 0 && (
                <ul className="entry-list">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              {job.reflection && <p>{job.reflection}</p>}
              {job.tags.length > 0 && <p className="tags">{job.tags.join(", ")}</p>}
            </div>
          </article>
        ))}
      </section>
      <section>
        <h2>Letters and moments</h2>
        <GalleryContent images={experienceGallery} />
      </section>
    </ModulePage>
  );
}
