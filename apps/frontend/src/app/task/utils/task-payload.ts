import { Task, UpdateTaskPayload } from '../defs/task.defs';

/** All of a task as the API takes it back: a change of one value sends the others as they are. */
export function payloadOf(task: Task): UpdateTaskPayload {
  return {
    name: task.name,
    description: task.description,
    type: task.type,
    priority: task.priority,
    status: task.status,
    epic: task.epic,
    sprint: task.sprint,
    storyPoints: task.storyPoints,
    estimateMinutes: task.estimateMinutes,
    dueDate: task.dueDate,
    accessRole: task.accessRole,
    assignees: task.assignees,
    categories: task.categories,
    attachments: task.attachments,
  };
}
