import { Suspense } from "react";
import AboutSection from "@/components/home/AboutSection";
import Blogs from "@/components/home/blogs/blogs";
import Contact from "@/components/home/Contact";
import ProfessionalExperiences from "@/components/home/professionalExperiences/ProfessionalExperiences";
import ProjectShowcase from "@/components/home/projects/ProjectShowcase";
import SkillSet from "@/components/home/skills/SkillSet";
import Banner from "@/shared/ui/Banner";

export default function Home() {
  return (
    <main>
      <Banner />
      <ProfessionalExperiences />
      <AboutSection />
      <div id="skills_section">
        <SkillSet />
      </div>
      <ProjectShowcase />
      <Suspense fallback={null}>
        <Blogs />
      </Suspense>
      <Contact />
    </main>
  );
}
