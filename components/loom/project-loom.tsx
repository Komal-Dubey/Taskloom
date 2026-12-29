import { Loom } from "@/components/loom/loom";
import type { ViewProps } from "@/components/projects/project-view";
import { getBlockers } from "@/lib/blocked";
import { getColor } from "@/lib/colors";

export function ProjectLoom({ project, tasks, allTasks, people, onOpen, onUpdate }: ViewProps) {
  const lastColumn = project.columns.at(-1)!.id;

  return (
    <Loom
      people={people}
      onOpen={(id) => onOpen(Number(id))}
      onMove={(id, dates) => onUpdate(Number(id), dates)}
      tasks={tasks.map((task) => ({
        ...task,
        id: String(task.number),
        color: getColor(project.color),
        done: task.column === lastColumn,
        blocked: task.column !== lastColumn && getBlockers(task, allTasks).length > 0,
      }))}
    />
  );
}
