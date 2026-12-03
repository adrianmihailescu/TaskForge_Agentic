import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from 'react';
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, AppBar, Avatar, Badge, Box, Button, Chip, CircularProgress, Container,
  Dialog, DialogActions, DialogContent, DialogTitle, Divider, IconButton, List, ListItemButton, ListItemText, Popover, Snackbar,
  MenuItem, Paper, Stack, Tab, Tabs, TextField, Toolbar, Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import FolderOpenRoundedIcon from '@mui/icons-material/FolderOpenRounded';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { ApiError, apiRequest } from './api.js';
import { useAppDispatch, useAppSelector } from './hooks.js';
import { clearSession, setSession, type Session } from './store.js';
import type { Project, ProjectForm, Task, TaskDetailsForm, TaskForm, TaskPriority, TaskStatus, TaskUpdate, UserSummary } from './types.js';
import { canDropTaskInColumn } from './workflow.js';

const columns: TaskStatus[] = ['Backlog', 'To Do', 'In Progress', 'Testing', 'Done'];
const priorities: TaskPriority[] = ['Low', 'Medium', 'High', 'Critical'];

const demoPassword = 'TaskForgeDemo123!';
const demoAccounts = [
  { role: 'Organization admin', email: 'admin@taskforge.local' },
  { role: 'Project manager', email: 'manager@taskforge.local' },
  { role: 'Developer', email: 'developer@taskforge.local' },
  { role: 'Tester', email: 'tester@taskforge.local' },
  { role: 'Reporter', email: 'reporter@taskforge.local' },
  { role: 'Viewer', email: 'viewer@taskforge.local' },
];

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}

type ThemeMode = 'light' | 'dark';
interface ThemeProps {
  themeMode: ThemeMode;
  onToggleTheme: () => void;
}

function ThemeToggle({ themeMode, onToggleTheme, className }: ThemeProps & { className?: string }) {
  const nextMode = themeMode === 'light' ? 'dark' : 'light';
  return (
    <IconButton
      className={className}
      aria-label={`Switch to ${nextMode} mode`}
      title={`Switch to ${nextMode} mode`}
      onClick={onToggleTheme}
      color="inherit"
    >
      {themeMode === 'light' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
    </IconButton>
  );
}

function AuthScreen({ themeMode, onToggleTheme }: ThemeProps) {
  const dispatch = useAppDispatch();
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', organizationName: '' });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const session = await apiRequest<Session>(`/auth/${register ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(form),
      });
      dispatch(setSession(session));
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box className="auth-page">
      <ThemeToggle className="auth-theme-toggle" themeMode={themeMode} onToggleTheme={onToggleTheme} />
      <Paper className="auth-card" elevation={0}>
        <Avatar className="brand-mark">T</Avatar>
        <Typography variant="h4" fontWeight={800} mt={2}>TaskForge</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={submit} sx={{ mb: 2 }}>
          <Stack spacing={2}>
            {register && <TextField required label="Your name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />}
            {register && <TextField required label="Organization" value={form.organizationName} onChange={(event) => setForm({ ...form, organizationName: event.target.value })} />}
            <TextField required type="email" label="Email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <TextField required type="password" label="Password" autoComplete={register ? 'new-password' : 'current-password'} inputProps={{ minLength: 8 }} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <Button type="submit" variant="contained" size="large" disabled={busy}>
              {busy ? <CircularProgress size={22} /> : register ? 'Create workspace' : 'Sign in'}
            </Button>
          </Stack>
        </Box>
        {!register && (
          <Accordion className="demo-accounts" disableGutters elevation={0}>
            <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />} aria-controls="demo-accounts-content" id="demo-accounts-header">
              <Typography variant="subtitle2" fontWeight={700}>Try a demo account</Typography>
            </AccordionSummary>
            <AccordionDetails id="demo-accounts-content">
              <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                Shared password: <strong>{demoPassword}</strong>
              </Typography>
              <Stack spacing={0.5}>
                {demoAccounts.map((account) => (
                  <Box key={account.email} className="demo-account-row">
                    <Box minWidth={0} textAlign="left">
                      <Typography variant="caption" color="text.secondary">{account.role}</Typography>
                      <Typography variant="body2" noWrap>{account.email}</Typography>
                    </Box>
                    <Button
                      size="small"
                      onClick={() => {
                        setForm((current) => ({ ...current, email: account.email, password: demoPassword }));
                        setError('');
                      }}
                    >
                      Use
                    </Button>
                  </Box>
                ))}
              </Stack>
            </AccordionDetails>
          </Accordion>
        )}
        <Button sx={{ mt: 2 }} onClick={() => { setRegister(!register); setError(''); }}>
          {register ? 'Already have a workspace? Sign in' : 'New to TaskForge? Create an account'}
        </Button>
      </Paper>
    </Box>
  );
}

interface TaskDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (form: TaskForm, files: File[]) => Promise<void>;
  projects: Project[];
}

function TaskDialog({ open, onClose, onCreate, projects }: TaskDialogProps) {
  const [form, setForm] = useState<TaskForm>({ title: '', description: '', projectId: '', priority: 'Medium', status: 'To Do' });
  const [files, setFiles] = useState<File[]>([]);
  const [creating, setCreating] = useState(false);
  useEffect(() => {
    if (open) setForm((current) => ({ ...current, projectId: projects[0]?._id || '' }));
  }, [open, projects]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    try {
      await onCreate(form, files);
      setForm({ title: '', description: '', projectId: '', priority: 'Medium', status: 'To Do' });
      setFiles([]);
    } finally {
      setCreating(false);
    }
  }
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={submit}>
        <DialogTitle>Create a task</DialogTitle>
        <DialogContent><Stack spacing={2} mt={1}>
          <TextField required autoFocus label="Task title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          <TextField label="Description" multiline minRows={2} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          <TextField select required label="Project" value={form.projectId} onChange={(event) => setForm({ ...form, projectId: event.target.value })}>
            {projects.map((project) => <MenuItem key={project._id} value={project._id}>{project.name}</MenuItem>)}
          </TextField>
          <TextField select label="Priority" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as TaskPriority })}>
            {priorities.map((priority) => <MenuItem key={priority} value={priority}>{priority}</MenuItem>)}
          </TextField>
          <Button component="label" variant="outlined">
            {files.length ? `${files.length} file${files.length === 1 ? '' : 's'} selected` : 'Attach files'}
            <input hidden type="file" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} />
          </Button>
        </Stack></DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose} disabled={creating}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={!form.projectId || creating}>
            {creating ? <PleaseWait label="Saving card..." compact /> : 'Create task'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

interface ProjectDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (form: ProjectForm) => void;
}

function ProjectDialog({ open, onClose, onCreate }: ProjectDialogProps) {
  const [form, setForm] = useState<ProjectForm>({ name: '', key: '', description: '' });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onCreate(form);
    setForm({ name: '', key: '', description: '' });
  }
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={submit}>
        <DialogTitle>Create a project</DialogTitle>
        <DialogContent><Stack spacing={2} mt={1}>
          <TextField required label="Project name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          <TextField required label="Project key" helperText="2–8 letters or numbers, e.g. WEB" inputProps={{ maxLength: 8 }} value={form.key} onChange={(event) => setForm({ ...form, key: event.target.value.toUpperCase() })} />
          <TextField label="Description" multiline minRows={2} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </Stack></DialogContent>
        <DialogActions sx={{ p: 2 }}><Button onClick={onClose}>Cancel</Button><Button type="submit" variant="contained">Create project</Button></DialogActions>
      </Box>
    </Dialog>
  );
}

function formatTaskDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function PleaseWait({ label = 'Please wait', compact = false }: { label?: string; compact?: boolean }) {
  return (
    <Stack
      direction={compact ? 'row' : 'column'}
      alignItems="center"
      justifyContent="center"
      spacing={compact ? 1 : 1.5}
      role="status"
      aria-live="polite"
    >
      <CircularProgress size={compact ? 22 : 44} thickness={4} />
      <Typography variant={compact ? 'body2' : 'subtitle1'} fontWeight={700} color="text.secondary">
        {label}
      </Typography>
    </Stack>
  );
}

interface TaskDetailsDialogProps {
  task: Task | null;
  projects: Project[];
  users: UserSummary[];
  token: string;
  canManage: boolean;
  canEditDescription: boolean;
  onClose: () => void;
  onSave: (taskId: string, changes: TaskUpdate) => Promise<void>;
  onUpload: (taskId: string, files: File[]) => Promise<void>;
  onDeleteAttachment: (taskId: string, attachmentId: string) => Promise<void>;
}

function TaskDetailsDialog({ task, projects, users, token, canManage, canEditDescription, onClose, onSave, onUpload, onDeleteAttachment }: TaskDetailsDialogProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState<TaskDetailsForm>({ description: '', projectId: '', assigneeId: '' });

  useEffect(() => {
    if (!task)
      return;
    setForm({
      description: task.description,
      projectId: typeof task.project === 'string' ? task.project : task.project._id,
      assigneeId: task.assignee?._id || '',
    });
    setEditing(false);
    setSaveError('');
  }, [task?._id]);

  if (!task)
    return null;
  const currentTask = task;
  const projectLabel = typeof task.project === 'string' ? task.project : `${task.project.name} (${task.project.key})`;
  const creatorLabel = typeof task.createdBy === 'string' ? task.createdBy : `${task.createdBy.name} · ${task.createdBy.email}`;

  function cancelEdit() {
    setForm({
      description: currentTask.description,
      projectId: typeof currentTask.project === 'string' ? currentTask.project : currentTask.project._id,
      assigneeId: currentTask.assignee?._id || '',
    });
    setEditing(false);
    setSaveError('');
  }

  async function saveChanges() {
    const changes: TaskUpdate = {};
    if (canEditDescription && form.description !== currentTask.description) changes.description = form.description;
    if (canManage) {
      const currentProjectId = typeof currentTask.project === 'string' ? currentTask.project : currentTask.project._id;
      if (form.projectId !== currentProjectId) changes.projectId = form.projectId;
      if (form.assigneeId !== (currentTask.assignee?._id || '')) changes.assigneeId = form.assigneeId || null;
    }
    if (!Object.keys(changes).length) {
      setEditing(false);
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      await onSave(currentTask._id, changes);
      setEditing(false);
    } catch (error) {
      setSaveError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function downloadAttachment(attachmentId: string, originalName: string) {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const response = await fetch(`${apiUrl}/tasks/${currentTask._id}/attachments/${attachmentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('The attachment could not be downloaded.');
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = originalName;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function uploadAttachment() {
    if (!attachmentFiles.length)
      return;
    setUploading(true);
    setSaveError('');
    try {
      await onUpload(currentTask._id, attachmentFiles);
      setAttachmentFiles([]);
    } catch (error) {
      setSaveError(errorMessage(error));
    } finally {
      setUploading(false);
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="start" gap={2}>
          <Box minWidth={0}>
            <Typography variant="h6" fontWeight={700} component="div">{task.title}</Typography>
            <Typography variant="caption" color="text.secondary">Task number: {task.number}</Typography>
          </Box>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Chip label={task.priority} color={task.priority === 'Critical' || task.priority === 'High' ? 'error' : 'default'} />
            {canManage || canEditDescription ? (
              <Button
                size="small"
                startIcon={<EditRoundedIcon />}
                onClick={() => editing ? cancelEdit() : setEditing(true)}
              >
                {editing ? 'Cancel' : 'Edit'}
              </Button>
            ) : null}
            <IconButton aria-label="Close task details" onClick={onClose} size="small">
              <CloseRoundedIcon />
            </IconButton>
          </Stack>
        </Stack>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Box>
            <Typography variant="overline" color="text.secondary" display="block">Description</Typography>
            {editing && canEditDescription
              ? <TextField fullWidth multiline minRows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              : <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{task.description || 'No description provided.'}</Typography>}
          </Box>
          <Stack spacing={2}>
            <Box>
              <Typography variant="overline" color="text.secondary" display="block">Status</Typography>
              <Typography variant="body2">{task.status}</Typography>
            </Box>
            <Box sx={{ width: '100%' }}>
              <Typography variant="overline" color="text.secondary" display="block">Project</Typography>
              {editing && canManage ? (
                <TextField select size="small" fullWidth value={form.projectId} onChange={(event) => setForm({ ...form, projectId: event.target.value })}>
                  {projects.map((project) => <MenuItem key={project._id} value={project._id}>{project.name} ({project.key})</MenuItem>)}
                </TextField>
              ) : <Typography variant="body2">{projectLabel}</Typography>}
            </Box>
          </Stack>
          <Divider />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            <Box>
              <Typography variant="overline" color="text.secondary" display="block">Assignee</Typography>
              {editing && canManage ? (
                <TextField select size="small" SelectProps={{ displayEmpty: true }} value={form.assigneeId} onChange={(event) => setForm({ ...form, assigneeId: event.target.value })} sx={{ minWidth: 220 }}>
                  <MenuItem value="">Unassigned</MenuItem>
                  {users.map((user) => <MenuItem key={user._id} value={user._id}>{user.name} · {user.email}</MenuItem>)}
                </TextField>
              ) : <Typography variant="body2">{task.assignee ? `${task.assignee.name} · ${task.assignee.email}` : 'Unassigned'}</Typography>}
            </Box>
            <Box>
              <Typography variant="overline" color="text.secondary">Created by</Typography>
              <Typography variant="body2">{creatorLabel}</Typography>
            </Box>
          </Stack>
          <Divider />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            <Box>
              <Typography variant="overline" color="text.secondary">Created</Typography>
              <Typography variant="body2">{formatTaskDate(task.createdAt)}</Typography>
            </Box>
            <Box>
              <Typography variant="overline" color="text.secondary">Last updated</Typography>
              <Typography variant="body2">{formatTaskDate(task.updatedAt)}</Typography>
            </Box>
          </Stack>
          <Divider />
          <Box>
            <Typography variant="overline" color="text.secondary" display="block">Attachments</Typography>
            {(task.attachments || []).length === 0
              ? <Typography variant="body2" color="text.secondary">No files attached.</Typography>
              : <List dense disablePadding>
                {(task.attachments || []).map((attachment) => (
                  <Stack key={attachment._id} direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                    <Button size="small" onClick={() => void downloadAttachment(attachment._id, attachment.originalName)} sx={{ minWidth: 0, textTransform: 'none' }}>
                      {attachment.originalName}
                    </Button>
                    <IconButton
                      aria-label={`Delete ${attachment.originalName}`}
                      size="small"
                      onClick={() => void onDeleteAttachment(currentTask._id, attachment._id)}
                    >
                      <CloseRoundedIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                ))}
              </List>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} mt={1}>
              <Button component="label" variant="outlined" size="small">
                {attachmentFiles.length ? `${attachmentFiles.length} file${attachmentFiles.length === 1 ? '' : 's'} selected` : 'Choose files'}
                <input hidden type="file" multiple onChange={(event) => setAttachmentFiles(Array.from(event.target.files || []))} />
              </Button>
              <Button variant="contained" size="small" disabled={!attachmentFiles.length || uploading} onClick={() => void uploadAttachment()}>
                {uploading ? 'Uploading...' : 'OK'}
              </Button>
            </Stack>
          </Box>
          {saveError && <Alert severity="error">{saveError}</Alert>}
        </Stack>
      </DialogContent>
      {editing && (
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={cancelEdit} disabled={saving}>Cancel</Button>
          <Button onClick={() => void saveChanges()} variant="contained" startIcon={saving ? <CircularProgress size={16} /> : <SaveRoundedIcon />} disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
}

function WorkflowDiagram() {
  return (
    <Box className="workflow-content">
      <Typography variant="h6" fontWeight={700} mb={0.5}>Task status transitions</Typography>
      <Typography color="text.secondary" variant="body2" mb={3}>
        Move tasks one step at a time. Managers can make any transition shown below.
      </Typography>
      <Box className="workflow-diagram">
        <Box className="workflow-flow">
          {columns.map((status, index) => (
            <Box className="workflow-step-group" key={status}>
              <Paper className="workflow-stage" elevation={0}>
                <Typography variant="caption" color="primary" fontWeight={700}>STEP {index + 1}</Typography>
                <Typography fontWeight={700}>{status}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {index === 0 ? 'New work' : index === 4 ? 'Complete' : 'Active work'}
                </Typography>
              </Paper>
              {index < columns.length - 1 && <ArrowForwardRoundedIcon className="workflow-arrow" color="action" />}
            </Box>
          ))}
        </Box>
        <Typography variant="subtitle2" fontWeight={700} mt={3} mb={1}>Return paths</Typography>
        <Box className="workflow-return-paths">
          <Paper className="workflow-return-card" elevation={0}>
            <ReplayRoundedIcon color="primary" />
            <Box><Typography fontWeight={600}>Testing → In Progress</Typography><Typography variant="caption" color="text.secondary">Return for rework</Typography></Box>
          </Paper>
          <Paper className="workflow-return-card" elevation={0}>
            <ReplayRoundedIcon color="primary" />
            <Box><Typography fontWeight={600}>Done → In Progress</Typography><Typography variant="caption" color="text.secondary">Reopen · managers only</Typography></Box>
          </Paper>
        </Box>
      </Box>
      <Typography variant="subtitle2" fontWeight={700} mt={3} mb={1}>Who can move tasks?</Typography>
      <Box component="ul" className="workflow-permissions">
        <li>Assigned developers: Backlog → To Do → In Progress → Testing.</li>
        <li>Testers: move tasks in Testing to Done or return them to In Progress.</li>
        <li>Organization admins and project managers: any transition shown, including reopening.</li>
        <li>Reporters and viewers cannot change task status.</li>
      </Box>
    </Box>
  );
}

const urgencyLevels: TaskPriority[] = ['Critical', 'High', 'Medium', 'Low'];
const urgencyColors: Record<TaskPriority, 'error' | 'warning' | 'info' | 'success'> = {
  Critical: 'error',
  High: 'warning',
  Medium: 'info',
  Low: 'success',
};

function AdminUserTaskCard({
  id,
  name,
  role,
  tasks,
  projects,
  avatarLabel,
  urgencyFilter,
}: {
  id: string;
  name: string;
  role: string;
  tasks: Task[];
  projects: Project[];
  avatarLabel?: string;
  urgencyFilter: TaskPriority | 'All';
}) {
  const projectIds = new Set(tasks.map((task) => typeof task.project === 'string' ? task.project : task.project._id));
  const initials = avatarLabel || name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const groupedTasks = urgencyLevels
    .filter((urgency) => urgencyFilter === 'All' || urgency === urgencyFilter)
    .map((urgency) => ({ urgency, tasks: tasks.filter((task) => task.priority === urgency) }));

  return (
    <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
      <Stack direction="row" alignItems="center" spacing={1.25} mb={1.5}>
        <Avatar className="brand-mark">{initials}</Avatar>
        <Box minWidth={0} flexGrow={1}>
          <Typography fontWeight={700} noWrap>{name}</Typography>
          <Typography variant="caption" color="text.secondary">{role}</Typography>
        </Box>
      </Stack>
      <Stack direction="row" spacing={0.75} mb={1.5}>
        <Chip label={`${projectIds.size} projects`} size="small" variant="outlined" />
      </Stack>
      {tasks.length === 0 ? (
        <Paper
          variant="outlined"
          role="status"
          sx={{ p: 2, textAlign: 'center', bgcolor: 'action.hover', borderStyle: 'dashed' }}
        >
          <Typography variant="body2" color="text.secondary">
            {urgencyFilter === 'All' ? 'No tasks assigned to this user.' : `No ${urgencyFilter.toLowerCase()} urgency tasks for this user.`}
          </Typography>
        </Paper>
      ) : (
        <Accordion
          disableGutters
          elevation={0}
          defaultExpanded={false}
          sx={{ border: 1, borderColor: 'divider', borderRadius: 1, '&:before': { display: 'none' } }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreRoundedIcon />}
            id={`user-tasks-${id}-header`}
            aria-controls={`user-tasks-${id}-content`}
            aria-label="Expand or collapse tasks grouped by urgency"
            sx={{ minHeight: 48, px: 1, '& .MuiAccordionSummary-content': { my: 1 } }}
          >
            <Typography variant="body2" fontWeight={600}>Tasks grouped by urgency</Typography>
            <Chip label={tasks.length} size="small" sx={{ ml: 'auto', mr: 1 }} />
          </AccordionSummary>
          <AccordionDetails id={`user-tasks-${id}-content`} sx={{ px: 1.5, pt: 0 }}>
            <Stack spacing={1}>
              {groupedTasks.map(({ urgency, tasks: urgencyTasks }) => (
                <Accordion
                  key={urgency}
                  disableGutters
                  elevation={0}
                  defaultExpanded={false}
                  sx={{ border: 1, borderColor: 'divider', borderRadius: 1, '&:before': { display: 'none' } }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreRoundedIcon />}
                    id={`user-urgency-${id}-${urgency.toLowerCase()}-header`}
                    aria-controls={`user-urgency-${id}-${urgency.toLowerCase()}-content`}
                    aria-label={`Expand or collapse ${urgency} urgency tasks`}
                    sx={{ minHeight: 48, px: 1, '& .MuiAccordionSummary-content': { my: 1 } }}
                  >
                    <Chip label={urgency} color={urgencyColors[urgency]} size="small" />
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 1, alignSelf: 'center' }}>
                      {urgencyTasks.length} tasks
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails id={`user-urgency-${id}-${urgency.toLowerCase()}-content`} sx={{ px: 1.5, pt: 0 }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 0.75, mb: 1 }}>
                      {columns.map((status) => {
                        const count = urgencyTasks.filter((task) => task.status === status).length;
                        return (
                          <Stack
                            key={status}
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            sx={{ bgcolor: 'action.hover', borderRadius: 1, px: 1, py: 0.5 }}
                          >
                            <Typography variant="caption" color="text.secondary" noWrap>{status}</Typography>
                            <Typography variant="caption" fontWeight={700}>{count}</Typography>
                          </Stack>
                        );
                      })}
                    </Box>
                    {urgencyTasks.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" py={1}>No tasks in this urgency group.</Typography>
                    ) : (
                      <Stack divider={<Divider flexItem />} spacing={0}>
                        {urgencyTasks.map((task) => {
                          const project = typeof task.project === 'string'
                            ? projects.find((item) => item._id === task.project)
                            : task.project;
                          return (
                            <Box key={task._id} py={1}>
                              <Typography variant="caption" color="text.secondary" display="block">{task.number}</Typography>
                              <Typography variant="body2" fontWeight={600}>{task.title}</Typography>
                              <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1} mt={0.5}>
                                <Typography variant="caption" color="text.secondary" noWrap>
                                  {project ? `${project.key} · ${project.name}` : 'Project unavailable'}
                                </Typography>
                                <Chip label={task.status} size="small" variant="outlined" />
                              </Stack>
                              <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                                Created: {formatTaskDate(task.createdAt)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Last updated: {formatTaskDate(task.updatedAt)}
                              </Typography>
                            </Box>
                          );
                        })}
                      </Stack>
                    )}
                  </AccordionDetails>
                </Accordion>
              ))}
            </Stack>
          </AccordionDetails>
        </Accordion>
      )}
    </Paper>
  );
}

function AdminOverview({ projects, tasks, users }: { projects: Project[]; tasks: Task[]; users: UserSummary[] }) {
  const [urgencyFilter, setUrgencyFilter] = useState<TaskPriority | 'All'>('All');
  const [userFilter, setUserFilter] = useState('all');
  const urgencyFilteredTasks = tasks.filter((task) => urgencyFilter === 'All' || task.priority === urgencyFilter);
  const visibleUsers = userFilter === 'all' ? users : users.filter((user) => user._id === userFilter);
  const unassignedTasks = urgencyFilteredTasks.filter((task) => !task.assignee);
  const filteredTasks = userFilter === 'all'
    ? urgencyFilteredTasks
    : userFilter === 'unassigned'
      ? unassignedTasks
      : urgencyFilteredTasks.filter((task) => task.assignee?._id === userFilter);
  const projectIds = new Set(filteredTasks.map((task) => typeof task.project === 'string' ? task.project : task.project._id));
  const assignedUserIds = new Set(filteredTasks.flatMap((task) => task.assignee ? [task.assignee._id] : []));

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} mb={1}>
        <Box>
          <Typography variant="h6" fontWeight={700}>Work by user</Typography>
          <Typography variant="body2" color="text.secondary">Assigned tasks, projects, and urgency across the organization.</Typography>
        </Box>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <TextField
            select
            size="small"
            label="User filter"
            value={userFilter}
            onChange={(event) => setUserFilter(event.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">All users</MenuItem>
            {users.map((user) => <MenuItem key={user._id} value={user._id}>{user.name}</MenuItem>)}
            <MenuItem value="unassigned">Unassigned</MenuItem>
          </TextField>
          <TextField
            select
            size="small"
            label="Urgency filter"
            value={urgencyFilter}
            onChange={(event) => setUrgencyFilter(event.target.value as TaskPriority | 'All')}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="All">All urgencies</MenuItem>
            {urgencyLevels.map((urgency) => <MenuItem key={urgency} value={urgency}>{urgency}</MenuItem>)}
          </TextField>
        </Stack>
      </Stack>
      <Typography variant="caption" color="text.secondary" display="block" mb={2}>
        {filteredTasks.length} tasks · {projectIds.size} projects · {assignedUserIds.size} assigned users
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
        {visibleUsers.map((user) => (
          <AdminUserTaskCard
            key={user._id}
            id={user._id}
            name={user.name}
            role={user.role.replaceAll('_', ' ')}
            projects={projects}
            tasks={filteredTasks.filter((task) => task.assignee?._id === user._id)}
            urgencyFilter={urgencyFilter}
          />
        ))}
        {(userFilter === 'all' || userFilter === 'unassigned') && unassignedTasks.length > 0 && (
          <AdminUserTaskCard
            id="unassigned"
            name="Unassigned tasks"
            role="No assignee"
            avatarLabel="—"
            projects={projects}
            tasks={unassignedTasks}
            urgencyFilter={urgencyFilter}
          />
        )}
      </Box>
    </Box>
  );
}

function Dashboard({ themeMode, onToggleTheme }: ThemeProps) {
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.auth.session);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [tab, setTab] = useState(0);
  const [busy, setBusy] = useState(true);
  const [tasksLoadFailed, setTasksLoadFailed] = useState(false);
  const [error, setError] = useState('');
  const [workflowError, setWorkflowError] = useState('');
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [savingTaskId, setSavingTaskId] = useState<string | null>(null);
  const [dropTargetStatus, setDropTargetStatus] = useState<TaskStatus | null>(null);
  const forbiddenDropStatusRef = useRef<TaskStatus | null>(null);
  const [dialog, setDialog] = useState<'task' | 'project' | ''>('');
  const [notice, setNotice] = useState('');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState<HTMLElement | null>(null);
  const token = session?.token;
  const canManage = session?.user.role === 'organization_admin' || session?.user.role === 'project_manager';
  const assignedTasks = useMemo(
    () => tasks.filter((task) => task.assignee?._id === session?.user.id),
    [session?.user.id, tasks],
  );

  const loadData = useCallback(async () => {
    if (!token)
      return;
    setBusy(true);
    setTasksLoadFailed(false);
    setError('');
    try {
      const [projectData, taskData, userData] = await Promise.all([
        apiRequest<Project[]>('/projects', { token }),
        apiRequest<Task[]>('/tasks', { token }),
        canManage ? apiRequest<UserSummary[]>('/users', { token }) : Promise.resolve([] as UserSummary[]),
      ]);
      setProjects(projectData);
      setTasks(taskData);
      setUsers(userData);
    } catch (requestError) {
      setTasksLoadFailed(true);
      setError(errorMessage(requestError));
      if (requestError instanceof ApiError && requestError.status === 401) dispatch(clearSession());
    } finally {
      setBusy(false);
    }
  }, [canManage, dispatch, token]);

  useEffect(() => { void loadData(); }, [loadData]);

  async function createProject(form: ProjectForm) {
    try {
      await apiRequest<Project>('/projects', { token, method: 'POST', body: JSON.stringify(form) });
      setDialog('');
      setNotice('Project created');
      await loadData();
    } catch (requestError) { setError(errorMessage(requestError)); }
  }

  async function createTask(form: TaskForm, files: File[]) {
    try {
      const body = new FormData();
      body.set('title', form.title);
      body.set('description', form.description);
      body.set('projectId', form.projectId);
      body.set('priority', form.priority);
      body.set('status', form.status);
      files.forEach((file) => body.append('files', file));
      await apiRequest<Task>('/tasks', { token, method: 'POST', body });
      setDialog('');
      setNotice('Task created');
      await loadData();
    } catch (requestError) { setError(errorMessage(requestError)); }
  }

  async function updateTask(task: Task, status: TaskStatus) {
    if (savingTaskId)
      return;
    setSavingTaskId(task._id);
    try {
      const updated = await apiRequest<Task>(`/tasks/${task._id}`, { token, method: 'PATCH', body: JSON.stringify({ status }) });
      setTasks((current) => current.map((item) => item._id === updated._id ? updated : item));
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) {
        setWorkflowError(requestError.message);
      } else {
        setError(errorMessage(requestError));
      }
    } finally {
      setSavingTaskId(null);
    }
  }

  async function updateTaskDetails(taskId: string, changes: TaskUpdate) {
    const updated = await apiRequest<Task>(`/tasks/${taskId}`, {
      token,
      method: 'PATCH',
      body: JSON.stringify(changes),
    });
    setTasks((current) => current.map((task) => task._id === updated._id ? updated : task));
    setSelectedTask(updated);
    setNotice('Task details updated');
  }

  async function uploadTaskAttachment(taskId: string, files: File[]) {
    const body = new FormData();
    files.forEach((file) => body.append('files', file));
    const updated = await apiRequest<Task>(`/tasks/${taskId}/attachments`, {
      token,
      method: 'POST',
      body,
    });
    setTasks((current) => current.map((task) => task._id === updated._id ? updated : task));
    setSelectedTask(updated);
    setNotice(files.length === 1 ? 'File attached' : `${files.length} files attached`);
  }

  async function deleteTaskAttachment(taskId: string, attachmentId: string) {
    try {
      const updated = await apiRequest<Task>(`/tasks/${taskId}/attachments/${attachmentId}`, {
        token,
        method: 'DELETE',
      });
      setTasks((current) => current.map((task) => task._id === updated._id ? updated : task));
      setSelectedTask(updated);
      setNotice('Attachment removed');
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }

  function handleTaskDrop(event: DragEvent<HTMLDivElement>, status: TaskStatus) {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('text/plain');
    const task = tasks.find((item) => item._id === taskId);
    if (task && task.status !== status) {
      if (canDropTaskInColumn(task, status, session?.user.role, session?.user.id)) {
        void updateTask(task, status);
      } else {
        setWorkflowError(`Your role cannot move this task from ${task.status} to ${status}.`);
      }
    }
    setDraggingTaskId(null);
    setDropTargetStatus(null);
  }

  const counts = useMemo(() => ({
    active: tasks.filter((task) => task.status !== 'Done').length,
    done: tasks.filter((task) => task.status === 'Done').length,
  }), [tasks]);
  const workflowTab = columns.length + 1;
  const adminOverviewTab = workflowTab + 1;
  const selectedStatus = tab > 0 && tab <= columns.length ? columns[tab - 1] : null;
  const draggingTask = tasks.find((task) => task._id === draggingTaskId);
  const canDropInColumn = (status: TaskStatus) => draggingTask
    ? canDropTaskInColumn(draggingTask, status, session?.user.role, session?.user.id)
    : false;
  const showForbiddenMove = (task: Task, status: TaskStatus) => {
    setWorkflowError(`Your role cannot move this task from ${task.status} to ${status}.`);
  };
  const visibleTasks = selectedStatus ? tasks.filter((task) => task.status === selectedStatus) : tasks;
  const groupedTasks = selectedStatus
    ? [{ status: selectedStatus, items: visibleTasks }]
    : columns.map((status) => ({ status, items: visibleTasks.filter((task) => task.status === status) }));

  const stats: { label: string; value: number; icon: ReactNode }[] = [
    { label: 'Projects', value: projects.length, icon: <FolderOpenRoundedIcon /> },
    { label: 'Open tasks', value: counts.active, icon: <AssignmentOutlinedIcon /> },
    { label: 'Completed', value: counts.done, icon: <DashboardRoundedIcon /> },
  ];

  return (
    <Box minHeight="100vh">
      <AppBar position="sticky" color="transparent" elevation={0} className="topbar">
        <Toolbar sx={{ maxWidth: 1440, width: '100%', mx: 'auto' }}>
          <Avatar className="brand-mark small">T</Avatar>
          <Typography variant="h6" fontWeight={800} ml={1}>TaskForge</Typography>
          <Box flexGrow={1} />
          <ThemeToggle themeMode={themeMode} onToggleTheme={onToggleTheme} />
          <Chip label={session?.user?.role.replaceAll('_', ' ')} size="small" variant="outlined" sx={{ mr: 1 }} />
          <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' }, mr: 1 }}>{session?.user?.name}</Typography>
          <IconButton
            aria-label={`Assigned tasks: ${assignedTasks.length}`}
            aria-haspopup="dialog"
            aria-expanded={Boolean(notificationAnchorEl)}
            aria-controls={notificationAnchorEl ? 'assigned-tasks-panel' : undefined}
            onClick={(event) => setNotificationAnchorEl(event.currentTarget)}
          >
            <Badge badgeContent={assignedTasks.length} color="error" max={99}>
              <NotificationsNoneRoundedIcon />
            </Badge>
          </IconButton>
          <IconButton aria-label="Sign out" onClick={() => dispatch(clearSession())}><LogoutRoundedIcon /></IconButton>
        </Toolbar>
      </AppBar>

      <Popover
        id="assigned-tasks-panel"
        open={Boolean(notificationAnchorEl)}
        anchorEl={notificationAnchorEl}
        onClose={() => setNotificationAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box role="dialog" aria-labelledby="assigned-tasks-title" sx={{ width: { xs: 300, sm: 380 }, maxHeight: 'min(70vh, 520px)', overflowY: 'auto', p: 2 }}>
          <Typography id="assigned-tasks-title" variant="subtitle1" fontWeight={700}>Assigned tasks</Typography>
          {busy ? (
            <Box py={3}><PleaseWait label="Loading cards..." compact /></Box>
          ) : tasksLoadFailed ? (
            <Typography color="error" variant="body2" py={2}>Assigned tasks could not be loaded.</Typography>
          ) : assignedTasks.length === 0 ? (
            <Typography color="text.secondary" variant="body2" py={2}>No tasks assigned</Typography>
          ) : (
            <List disablePadding sx={{ mt: 1 }}>
              {assignedTasks.map((task) => {
                const projectName = typeof task.project === 'string' ? 'Project' : task.project.name;
                return (
                  <ListItemButton
                    key={task._id}
                    onClick={() => {
                      setSelectedTask(task);
                      setNotificationAnchorEl(null);
                    }}
                    sx={{ alignItems: 'flex-start', borderRadius: 1, px: 1, py: 1.25 }}
                  >
                    <ListItemText
                      primary={`${task.number} · ${task.title}`}
                      secondary={`${projectName} · ${task.status}`}
                      primaryTypographyProps={{ variant: 'body2', fontWeight: 600 }}
                      secondaryTypographyProps={{ variant: 'caption' }}
                    />
                  </ListItemButton>
                );
              })}
            </List>
          )}
        </Box>
      </Popover>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} mb={4}>
          <Box><Typography variant="h4" fontWeight={800}>Workspace</Typography><Typography color="text.secondary" mt={0.5}>A clear view of what your team is building.</Typography></Box>
          <Stack direction="row" spacing={1}><Button variant="outlined" startIcon={<FolderOpenRoundedIcon />} onClick={() => setDialog('project')}>New project</Button><Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setDialog('task')} disabled={!projects.length}>New task</Button></Stack>
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
        {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

        <Box className="stat-grid" mb={4}>
          {stats.map(({ label, value, icon }) => (
            <Paper key={label} className="stat-card" elevation={0}><Avatar className="stat-icon">{icon}</Avatar><Box><Typography color="text.secondary" variant="body2">{label}</Typography><Typography variant="h4" fontWeight={800}>{busy ? '—' : value}</Typography></Box></Paper>
          ))}
        </Box>

        <Paper className="content-card" elevation={0}>
          <Box className="section-heading"><Box><Typography variant="h6" fontWeight={700}>Task board</Typography><Typography variant="body2" color="text.secondary">Drag tasks between columns; workflow rules are enforced by the API.</Typography></Box></Box>
          <Divider />
          <Tabs value={tab} onChange={(_, value: number) => setTab(value)} variant="scrollable" scrollButtons="auto" sx={{ px: 2 }}>
            <Tab label="All tasks" />
            {columns.map((column) => <Tab key={column} label={column} />)}
            <Tab label="Workflow" />
            {session?.user.role === 'organization_admin' && <Tab label="Admin overview" />}
          </Tabs>
          <Divider />
          {tab === workflowTab ? <WorkflowDiagram /> : tab === adminOverviewTab && session?.user.role === 'organization_admin' ? (
            busy ? <Box className="loading-state"><PleaseWait label="Loading cards..." /></Box> : <AdminOverview projects={projects} tasks={tasks} users={users} />
          ) : busy ? <Box className="loading-state"><PleaseWait label="Loading cards..." /></Box> : tasks.length === 0 ? (
            <Box className="empty-state"><AssignmentOutlinedIcon color="disabled" sx={{ fontSize: 44 }} /><Typography variant="h6" mt={1}>Your board is ready</Typography><Typography color="text.secondary" mb={2}>Create a project, then add your first task.</Typography>{projects.length > 0 && <Button variant="contained" onClick={() => setDialog('task')}>Create first task</Button>}</Box>
          ) : (
            <Box className="board-grid">
              {groupedTasks.map(({ status, items }) => <Paper
                key={status}
                className={[
                  'board-column',
                  dropTargetStatus === status ? 'is-drop-target' : '',
                  draggingTask && !canDropInColumn(status) ? 'is-drop-disabled' : '',
                ].filter(Boolean).join(' ')}
                elevation={0}
                aria-label={`Drop tasks in ${status}`}
                aria-disabled={Boolean(draggingTask && !canDropInColumn(status))}
                onDragOver={(event) => {
                  event.preventDefault();
                  const canDrop = canDropInColumn(status);
                  event.dataTransfer.dropEffect = canDrop ? 'move' : 'none';
                  setDropTargetStatus(canDrop ? status : null);
                  forbiddenDropStatusRef.current = draggingTask && !canDrop ? status : null;
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setDropTargetStatus((current) => current === status ? null : current);
                  }
                }}
                onDrop={(event) => handleTaskDrop(event, status)}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}><Typography variant="subtitle2" fontWeight={700}>{status}</Typography><Chip size="small" label={items.length} /></Stack>
                <Stack spacing={1}>
                  {items.map((task) => <Paper
                    key={task._id}
                    className={`task-card${draggingTaskId === task._id ? ' is-dragging' : ''}`}
                    elevation={0}
                    draggable
                    title="Drag to move this task to another column"
                    onClick={(event) => {
                      if (event.target instanceof HTMLElement && event.target.closest('.MuiInputBase-root'))
                        return;
                      setSelectedTask(task);
                    }}
                    onDragStart={(event) => {
                      event.dataTransfer.setData('text/plain', task._id);
                      event.dataTransfer.effectAllowed = 'move';
                      forbiddenDropStatusRef.current = null;
                      setWorkflowError('');
                      setDraggingTaskId(task._id);
                    }}
                    onDragEnd={() => {
                      const forbiddenStatus = forbiddenDropStatusRef.current;
                      if (forbiddenStatus && forbiddenStatus !== task.status) {
                        showForbiddenMove(task, forbiddenStatus);
                      }
                      forbiddenDropStatusRef.current = null;
                      setDraggingTaskId(null);
                      setDropTargetStatus(null);
                    }}
                  >
                    {savingTaskId === task._id && (
                      <Box className="task-card-saving" aria-live="polite" role="status">
                        <PleaseWait label="Saving card..." compact />
                      </Box>
                    )}
                    <Stack direction="row" justifyContent="space-between" alignItems="start" gap={1}><Button aria-label={`View details for ${task.title}`} onClick={(event) => { event.stopPropagation(); setSelectedTask(task); }} sx={{ justifyContent: 'flex-start', minWidth: 0, p: 0, textAlign: 'left', textTransform: 'none', fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4 }}>{task.title}</Button><Chip size="small" label={task.priority} color={task.priority === 'Critical' || task.priority === 'High' ? 'error' : 'default'} /></Stack>
                    <Typography variant="caption" color="text.secondary" display="block" mt={1} noWrap title={task.number}>{task.number}</Typography>
                    {(task.attachments?.length || 0) > 0 && (
                      <Chip
                        size="small"
                        icon={<AttachFileRoundedIcon />}
                        label={task.attachments.length}
                        title={`${task.attachments.length} attachment${task.attachments.length === 1 ? '' : 's'}`}
                        sx={{ mt: 1 }}
                      />
                    )}
                    <Typography variant="caption" color="text.secondary" display="block">{task.assignee ? `Assigned to ${task.assignee.name}` : 'Unassigned'}</Typography>
                    <TextField select size="small" fullWidth value={task.status} disabled={savingTaskId === task._id} onClick={(event) => event.stopPropagation()} onChange={(event) => void updateTask(task, event.target.value as TaskStatus)} sx={{ mt: 1.5 }} aria-label={`Update status for ${task.title}`}>
                      {columns.map((column) => <MenuItem key={column} value={column}>{column}</MenuItem>)}
                    </TextField>
                  </Paper>)}
                  {items.length === 0 && <Typography variant="caption" color="text.disabled" py={2} textAlign="center">No tasks here</Typography>}
                </Stack>
              </Paper>)}
            </Box>
          )}
        </Paper>

        <Box mt={4}><Typography variant="h6" fontWeight={700} mb={1.5}>Your projects</Typography>
          {projects.length === 0 && !busy ? <Paper className="empty-projects" elevation={0}><Typography color="text.secondary">No projects yet. Create one to organize your work.</Typography></Paper> : <Box className="project-grid">
            {projects.map((project) => <Paper key={project._id} className="project-card" elevation={0}><Stack direction="row" spacing={1.5} alignItems="center"><Avatar className="project-avatar">{project.key.slice(0, 2)}</Avatar><Box minWidth={0}><Typography fontWeight={700} noWrap>{project.name}</Typography><Typography variant="caption" color="text.secondary">{project.key} · {tasks.filter((task) => typeof task.project === 'string' ? task.project === project._id : task.project?._id === project._id).length} tasks</Typography></Box></Stack>{project.description && <Typography variant="body2" color="text.secondary" mt={2} className="clamp">{project.description}</Typography>}</Paper>)}
          </Box>}
        </Box>
      </Container>

      <TaskDialog open={dialog === 'task'} onClose={() => setDialog('')} onCreate={createTask} projects={projects} />
      <ProjectDialog open={dialog === 'project'} onClose={() => setDialog('')} onCreate={createProject} />
      <TaskDetailsDialog
        task={selectedTask}
        projects={projects}
        users={users}
        token={token || ''}
        canManage={Boolean(canManage)}
        canEditDescription={Boolean(
          canManage
          || session?.user.role === 'reporter'
          || (session?.user.role === 'developer' && selectedTask?.assignee?._id === session.user.id)
        )}
        onClose={() => setSelectedTask(null)}
        onSave={updateTaskDetails}
        onUpload={uploadTaskAttachment}
        onDeleteAttachment={deleteTaskAttachment}
      />
      <Snackbar
        open={Boolean(workflowError)}
        autoHideDuration={10000}
        onClose={() => setWorkflowError('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="warning"
          onClose={() => setWorkflowError('')}
          action={<Button color="inherit" size="small" onClick={() => { setWorkflowError(''); setTab(workflowTab); }}>Show why</Button>}
          sx={{ width: '100%' }}
        >
          {workflowError}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default function App({ themeMode, onToggleTheme }: ThemeProps) {
  const session = useAppSelector((state) => state.auth.session);
  return session?.token
    ? <Dashboard themeMode={themeMode} onToggleTheme={onToggleTheme} />
    : <AuthScreen themeMode={themeMode} onToggleTheme={onToggleTheme} />;
}
