"use client";

import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import ProjectModalContent from "./ProjectModalContent";

export default function ProjectScreenshots({ project }: { project: { projectName: string } }) {
  return (
    <Dialog>
      <DialogTrigger className="gold-link" aria-label={`Screenshots of ${project.projectName}`}>
        Screenshots
      </DialogTrigger>
      <ProjectModalContent project={project} />
    </Dialog>
  );
}
