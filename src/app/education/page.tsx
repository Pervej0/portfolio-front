import type { Metadata } from "next";
import ModulePage from "@/components/navigation/ModulePage";
import { academics, certificates, trainings } from "@/content/education";
import GalleryContent from "@/shared/ui/GalleryContent";

export const metadata: Metadata = {
  title: "Education | Md Pervej Hossain",
  description: "Computer Science & Engineering at Dhaka International University, diploma in engineering and web development courses.",
  alternates: { canonical: "/education" },
};

export default function EducationPage() {
  return (
    <ModulePage id="education">
      <section aria-label="Degrees">
        {academics.map(({ degree, course, institute, result, text, skills }) => (
          <article key={degree} className="entry">
            <div>
              <p className="font-semibold text-white">{institute}</p>
              <p className="entry-meta">{result}</p>
            </div>
            <div className="space-y-3">
              <h2 className="!mb-0">{degree}</h2>
              <p className="font-semibold">{course}</p>
              <p>{text}</p>
              {skills && <p className="tags">{skills}</p>}
            </div>
          </article>
        ))}
      </section>
      <section>
        <h2>Courses and bootcamps</h2>
        <ul>
          {trainings.map(({ title, institute, year }) => (
            <li key={title} className="flex !max-w-none flex-wrap justify-between gap-x-6 border-t border-[#a9bccf]/20 py-4">
              <span>
                <strong className="font-semibold text-white">{title}</strong>
                <span className="entry-meta block">{institute}</span>
              </span>
              <span>{year}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Certificates</h2>
        <GalleryContent images={certificates} />
      </section>
    </ModulePage>
  );
}
