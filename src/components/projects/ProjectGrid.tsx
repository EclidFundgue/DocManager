import { useProjectStore } from "../../stores/projectStore";
import { useUIStore } from "../../stores/uiStore";
import { ProjectMeta } from "../../types/project";
import { invokeCmd } from "../../lib/invoke";
import ProjectCard from "./ProjectCard";

interface ProjectGridProps {
  projects: ProjectMeta[];
}

export default function ProjectGrid({ projects }: ProjectGridProps) {
  const { selectedProjectPath, setSelectedProject } = useProjectStore();
  const { openContextMenu, closeContextMenu, addToast } = useUIStore();

  function handleCardClick(path: string, _e: React.MouseEvent) {
    setSelectedProject(path);
    closeContextMenu();
  }

  async function handleCardDoubleClick(path: string) {
    try {
      await invokeCmd("open_in_typora", { path: `${path}\\README.md` });
    } catch (e) {
      addToast({ type: "error", message: `Failed to open project: ${e}` });
    }
  }

  function handleCardContextMenu(
    path: string,
    name: string,
    e: React.MouseEvent,
  ) {
    e.preventDefault();
    setSelectedProject(path);
    openContextMenu(e.clientX, e.clientY, path, true, "project", name);
  }

  return (
    <div style={{ padding: "16px 24px" }}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {projects.map((project) => (
          <ProjectCard
            key={project.path}
            project={project}
            isSelected={selectedProjectPath === project.path}
            onClick={(e) => handleCardClick(project.path, e)}
            onDoubleClick={() => handleCardDoubleClick(project.path)}
            onContextMenu={(e) =>
              handleCardContextMenu(project.path, project.name, e)
            }
          />
        ))}
      </div>
    </div>
  );
}
