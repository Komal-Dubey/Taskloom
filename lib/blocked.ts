type Link = { number: number; blockedBy: number[]; doneAt: string | Date | null };

export function getBlockers<T extends Link>(task: Link, tasks: T[]) {
  return tasks.filter(
    (item) => task.blockedBy.includes(item.number) && !item.doneAt
  );
}

// Would this task end up waiting for itself?
export function makesLoop(task: number, blockedBy: number[], tasks: Link[]) {
  const seen = new Set<number>();
  const queue = [...blockedBy];
  while (queue.length > 0) {
    const number = queue.pop()!;
    if (number === task) return true;
    if (seen.has(number)) continue;
    seen.add(number);
    queue.push(...(tasks.find((item) => item.number === number)?.blockedBy ?? []));
  }
  return false;
}
