# Task workflow rules

These rules apply to both drag-and-drop and the status selector. The backend is authoritative; changing the interface cannot bypass them.

## Status transitions

New tasks may start in **Backlog** or **To Do**. After creation, tasks must follow these transitions:

| Current status | Allowed next status |
| --- | --- |
| Backlog | To Do |
| To Do | In Progress |
| In Progress | Testing |
| Testing | Done, In Progress |
| Done | In Progress |

Returning from **Testing** to **In Progress** means the task needs rework. Moving a completed task from **Done** back to **In Progress** reopens it.

## Who can move tasks

| Role | Status changes |
| --- | --- |
| Organization admin, project manager | Any listed transition, including reopening a completed task |
| Developer | Assigned tasks can move Backlog → To Do → In Progress → Testing |
| Tester | Can move tasks in Testing to Done or return them to In Progress |
| Reporter, viewer | Cannot change task status |

Developers must be assigned to the task. Existing field permissions still apply: testers only change status, reporters can edit task title and description, and viewers cannot modify tasks.

Invalid status jumps return HTTP `409 Conflict`; transitions not allowed for the caller's role or assignment return HTTP `403 Forbidden`.

## Board interaction

On the **All tasks** board, drag a task card onto another status column to request a transition. The target column highlights while dragging. The status selector on each card remains available for keyboard and non-drag interactions and uses the same server-side rules. If a transition is rejected, the task stays in its current column and the API error is shown.

The **Workflow** tab on the board shows the transition diagram and role permissions. If a direct move is rejected, the warning popup's **Show why** action opens that tab.
