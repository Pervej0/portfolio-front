import type { Metadata } from "next";
import ModulePage from "@/components/navigation/ModulePage";
import { activities, activityGallery } from "@/content/activities";
import GalleryContent from "@/shared/ui/GalleryContent";

export const metadata: Metadata = {
  title: "Extracurricular Activities | Md Pervej Hossain",
  description: "Leadership, volunteering, speech competition and developer community of Md Pervej Hossain.",
  alternates: { canonical: "/activities" },
};

export default function ActivitiesPage() {
  return (
    <ModulePage id="activities">
      <section aria-label="Activities">
        {activities.map(({ title, detail, text }) => (
          <article key={title} className="entry">
            <p className="entry-meta">{detail}</p>
            <div>
              <h2 className="!mb-1">{title}</h2>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </section>
      <section>
        <h2>Moments</h2>
        <GalleryContent images={activityGallery} />
      </section>
    </ModulePage>
  );
}
