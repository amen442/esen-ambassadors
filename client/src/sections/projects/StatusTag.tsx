import type { ProjectStatus } from "@/types/content";

export const STATUS_LABEL: Record<ProjectStatus, string> = { planned: "Planned", in_progress: "In progress", completed: "Completed" };
const DOT: Record<ProjectStatus, string> = {
  planned: "border border-ice/60",
  in_progress: "bg-cyan shadow-[0_0_10px_2px_rgb(25_217_208/0.6)] motion-safe:animate-pulse",
  completed: "bg-electric",
};

export default function StatusTag({ status }: { status: ProjectStatus }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ice/75">
      <span aria-hidden className={`size-2 rounded-full ${DOT[status]}`} />
      {STATUS_LABEL[status]}
    </span>
  );
}
