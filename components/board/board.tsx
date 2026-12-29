"use client";

import { useState } from "react";
import {
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { BoardColumn } from "@/components/board/board-column";
import { DragCard } from "@/components/board/drag-card";
import { TaskCard } from "@/components/board/task-card";
import type { ViewProps } from "@/components/projects/project-view";
import { getBlockers } from "@/lib/blocked";
import type { Task } from "@/lib/types";

const GAP = 1000;

// A card wins over the column behind it
const findTarget: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  const cards = hits.filter((hit) => typeof hit.id === "number");
  return cards.length > 0 ? cards : hits;
};

// The new order is a number between the two neighbours, so only one task is saved
function getOrder(list: Task[], index: number) {
  const before = list[index - 1]?.order;
  const after = list[index]?.order;
  if (before === undefined) return after === undefined ? GAP : after - GAP;
  return after === undefined ? before + GAP : (before + after) / 2;
}

export function Board({ project, tasks, allTasks, people, onOpen, onUpdate }: ViewProps) {
  const [dragging, setDragging] = useState<Task | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );
  const lastColumn = project.columns.at(-1)!.id;
  const sorted = [...allTasks].sort((a, b) => a.order - b.order);
  const visible = new Set(tasks.map((task) => task.number));

  function handleDragEnd({ active, over }: DragEndEvent) {
    setDragging(null);
    if (!over || active.id === over.id) return;

    const target = allTasks.find((task) => task.number === over.id);
    const column = target?.column ?? String(over.id);
    const list = sorted.filter(
      (task) => task.column === column && task.number !== active.id
    );
    const index = target ? list.indexOf(target) : list.length;
    onUpdate(Number(active.id), { column, order: getOrder(list, index) });
  }

  const renderCard = (task: Task) => (
    <TaskCard
      task={task}
      person={people.find((person) => person.username === task.assignee)}
      blockers={getBlockers(task, allTasks)}
      isDone={task.column === lastColumn}
    />
  );

  return (
    <DndContext
      id="board"
      sensors={sensors}
      collisionDetection={findTarget}
      onDragStart={({ active }) =>
        setDragging(allTasks.find((task) => task.number === active.id) ?? null)
      }
      onDragCancel={() => setDragging(null)}
      onDragEnd={handleDragEnd}
    >
      <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6">
        {project.columns.map((column) => {
          const cards = sorted.filter(
            (task) => task.column === column.id && visible.has(task.number)
          );
          return (
            <BoardColumn
              key={column.id}
              column={column}
              isLast={column.id === lastColumn}
              count={cards.length}
            >
              {cards.map((task) => (
                <DragCard
                  key={task.number}
                  number={task.number}
                  onOpen={() => onOpen(task.number)}
                >
                  {renderCard(task)}
                </DragCard>
              ))}
            </BoardColumn>
          );
        })}
      </div>
      <DragOverlay dropAnimation={null}>
        {dragging && <div className="rotate-2 cursor-grabbing">{renderCard(dragging)}</div>}
      </DragOverlay>
    </DndContext>
  );
}
