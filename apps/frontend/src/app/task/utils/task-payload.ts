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
    story_points: task.story_points,
    estimated_duration: task.estimated_duration,
    due_date: task.due_date,
    access_role: task.access_role,
    assignees: task.assignees,
    categories: task.categories,
    attachments: task.attachments,
  };
}
