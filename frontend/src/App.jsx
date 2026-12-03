import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert, AppBar, Avatar, Box, Button, Chip, CircularProgress, Container,
  Dialog, DialogActions, DialogContent, DialogTitle, Divider, IconButton,
  MenuItem, Paper, Stack, Tab, Tabs, TextField, Toolbar, Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import FolderOpenRoundedIcon from '@mui/icons-material/FolderOpenRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { apiRequest } from './api.js';
import { clearSession, setSession } from './store.js';

const columns = ['Backlog', 'To Do', 'In Progress', 'Testing', 'Done'];
const priorities = ['Low', 'Medium', 'High', 'Critical'];

function AuthScreen() {
  const dispatch = useDispatch();
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', organizationName: '' });

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const session = await apiRequest(`/auth/${register ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(form),
      });
      dispatch(setSession(session));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box className="auth-page">
      <Paper className="auth-card" elevation={0}>
        <Avatar className="brand-mark">T</Avatar>
        <Typography variant="h4" fontWeight={800} mt={2}>TaskForge</Typography>
        <Typography color="text.secondary" mt={1} mb={3}>Plan together. Ship better.</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={submit}>
          <Stack spacing={2}>
            {register && <TextField required label="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
            {register && <TextField required label="Organization" value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} />}
            <TextField required type="email" label="Email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <TextField required type="password" label="Password" autoComplete={register ? 'new-password' : 'current-password'} inputProps={{ minLength: 8 }} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <Button type="submit" variant="contained" size="large" disabled={busy}>
              {busy ? <CircularProgress size={22} /> : register ? 'Create workspace' : 'Sign in'}
            </Button>
          </Stack>
        </Box>
        <Button sx={{ mt: 2 }} onClick={() => { setRegister(!register); setError(''); }}>
          {register ? 'Already have a workspace? Sign in' : 'New to TaskForge? Create an account'}
        </Button>
      </Paper>
    </Box>
  );
}

function TaskDialog({ open, onClose, onCreate, projects }) {
  const [form, setForm] = useState({ title: '', description: '', projectId: '', priority: 'Medium', status: 'To Do' });
  useEffect(() => {
    if (open) setForm((current) => ({ ...current, projectId: projects[0]?._id || '' }));
  }, [open, projects]);
  function submit(event) {
    event.preventDefault();
    onCreate(form);
    setForm({ title: '', description: '', projectId: '', priority: 'Medium', status: 'To Do' });
  }
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={submit}>
        <DialogTitle>Create a task</DialogTitle>
        <DialogContent><Stack spacing={2} mt={1}>
          <TextField required autoFocus label="Task title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <TextField label="Description" multiline minRows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField select required label="Project" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
            {projects.map((project) => <MenuItem key={project._id} value={project._id}>{project.name}</MenuItem>)}
          </TextField>
          <TextField select label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            {priorities.map((priority) => <MenuItem key={priority} value={priority}>{priority}</MenuItem>)}
          </TextField>
        </Stack></DialogContent>
        <DialogActions sx={{ p: 2 }}><Button onClick={onClose}>Cancel</Button><Button type="submit" variant="contained" disabled={!form.projectId}>Create task</Button></DialogActions>
      </Box>
    </Dialog>
  );
}

function ProjectDialog({ open, onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', key: '', description: '' });
  function submit(event) {
    event.preventDefault();
    onCreate(form);
    setForm({ name: '', key: '', description: '' });
  }
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={submit}>
        <DialogTitle>Create a project</DialogTitle>
        <DialogContent><Stack spacing={2} mt={1}>
          <TextField required label="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField required label="Project key" helperText="2–8 letters or numbers, e.g. WEB" inputProps={{ maxLength: 8 }} value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value.toUpperCase() })} />
          <TextField label="Description" multiline minRows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Stack></DialogContent>
        <DialogActions sx={{ p: 2 }}><Button onClick={onClose}>Cancel</Button><Button type="submit" variant="contained">Create project</Button></DialogActions>
      </Box>
    </Dialog>
  );
}

function Dashboard() {
  const dispatch = useDispatch();
  const session = useSelector((state) => state.auth.session);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [tab, setTab] = useState(0);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState('');
  const [notice, setNotice] = useState('');
  const token = session?.token;

  const loadData = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const [projectData, taskData] = await Promise.all([
        apiRequest('/projects', { token }),
        apiRequest('/tasks', { token }),
      ]);
      setProjects(projectData);
      setTasks(taskData);
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.status === 401) dispatch(clearSession());
    } finally {
      setBusy(false);
    }
  }, [dispatch, token]);

  useEffect(() => { loadData(); }, [loadData]);

  async function createProject(form) {
    try {
      await apiRequest('/projects', { token, method: 'POST', body: JSON.stringify(form) });
      setDialog('');
      setNotice('Project created');
      await loadData();
    } catch (requestError) { setError(requestError.message); }
  }

  async function createTask(form) {
    try {
      await apiRequest('/tasks', { token, method: 'POST', body: JSON.stringify(form) });
      setDialog('');
      setNotice('Task created');
      await loadData();
    } catch (requestError) { setError(requestError.message); }
  }

  async function updateTask(task, status) {
    try {
      const updated = await apiRequest(`/tasks/${task._id}`, { token, method: 'PATCH', body: JSON.stringify({ status }) });
      setTasks((current) => current.map((item) => item._id === updated._id ? updated : item));
    } catch (requestError) { setError(requestError.message); }
  }

  const counts = useMemo(() => ({
    total: tasks.length,
    active: tasks.filter((task) => !['Done'].includes(task.status)).length,
    done: tasks.filter((task) => task.status === 'Done').length,
  }), [tasks]);
  const visibleTasks = tab === 0 ? tasks : tasks.filter((task) => task.status === columns[tab - 1]);
  const groupedTasks = tab === 0
    ? columns.map((status) => ({ status, items: visibleTasks.filter((task) => task.status === status) }))
    : [{ status: columns[tab - 1], items: visibleTasks }];

  return (
    <Box minHeight="100vh">
      <AppBar position="sticky" color="transparent" elevation={0} className="topbar">
        <Toolbar sx={{ maxWidth: 1440, width: '100%', mx: 'auto' }}>
          <Avatar className="brand-mark small">T</Avatar>
          <Typography variant="h6" fontWeight={800} ml={1}>TaskForge</Typography>
          <Box flexGrow={1} />
          <Chip label={session?.user?.role?.replaceAll('_', ' ')} size="small" variant="outlined" sx={{ mr: 1 }} />
          <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' }, mr: 1 }}>{session?.user?.name}</Typography>
          <IconButton aria-label="Sign out" onClick={() => dispatch(clearSession())}><LogoutRoundedIcon /></IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} mb={4}>
          <Box><Typography variant="h4" fontWeight={800}>Workspace</Typography><Typography color="text.secondary" mt={0.5}>A clear view of what your team is building.</Typography></Box>
          <Stack direction="row" spacing={1}><Button variant="outlined" startIcon={<FolderOpenRoundedIcon />} onClick={() => setDialog('project')}>New project</Button><Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setDialog('task')} disabled={!projects.length}>New task</Button></Stack>
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
        {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

        <Box className="stat-grid" mb={4}>
          {[['Projects', projects.length, <FolderOpenRoundedIcon />], ['Open tasks', counts.active, <AssignmentOutlinedIcon />], ['Completed', counts.done, <DashboardRoundedIcon />]].map(([label, value, icon]) => (
            <Paper key={label} className="stat-card" elevation={0}><Avatar className="stat-icon">{icon}</Avatar><Box><Typography color="text.secondary" variant="body2">{label}</Typography><Typography variant="h4" fontWeight={800}>{busy ? '—' : value}</Typography></Box></Paper>
          ))}
        </Box>

        <Paper className="content-card" elevation={0}>
          <Box className="section-heading"><Box><Typography variant="h6" fontWeight={700}>Task board</Typography><Typography variant="body2" color="text.secondary">Track work from backlog to done</Typography></Box></Box>
          <Divider />
          <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable" scrollButtons="auto" sx={{ px: 2 }}>
            <Tab label="All tasks" />
            {columns.map((column) => <Tab key={column} label={column} />)}
          </Tabs>
          <Divider />
          {busy ? <Box className="loading-state"><CircularProgress /></Box> : tasks.length === 0 ? (
            <Box className="empty-state"><AssignmentOutlinedIcon color="disabled" sx={{ fontSize: 44 }} /><Typography variant="h6" mt={1}>Your board is ready</Typography><Typography color="text.secondary" mb={2}>Create a project, then add your first task.</Typography>{projects.length > 0 && <Button variant="contained" onClick={() => setDialog('task')}>Create first task</Button>}</Box>
          ) : (
            <Box className="board-grid">
              {groupedTasks.map(({ status, items }) => <Paper key={status} className="board-column" elevation={0}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}><Typography variant="subtitle2" fontWeight={700}>{status}</Typography><Chip size="small" label={items.length} /></Stack>
                <Stack spacing={1}>
                  {items.map((task) => <Paper key={task._id} className="task-card" elevation={0}>
                    <Stack direction="row" justifyContent="space-between" alignItems="start" gap={1}><Typography fontWeight={600} variant="body2">{task.title}</Typography><Chip size="small" label={task.priority} color={task.priority === 'Critical' || task.priority === 'High' ? 'error' : 'default'} /></Stack>
                    <Typography variant="caption" color="text.secondary" display="block" mt={1}>{task.project?.key || 'Task'}{task.assignee?.name ? ` · ${task.assignee.name}` : ''}</Typography>
                    <TextField select size="small" fullWidth value={task.status} onChange={(e) => updateTask(task, e.target.value)} sx={{ mt: 1.5 }} aria-label={`Update status for ${task.title}`}>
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
            {projects.map((project) => <Paper key={project._id} className="project-card" elevation={0}><Stack direction="row" spacing={1.5} alignItems="center"><Avatar className="project-avatar">{project.key?.slice(0, 2)}</Avatar><Box minWidth={0}><Typography fontWeight={700} noWrap>{project.name}</Typography><Typography variant="caption" color="text.secondary">{project.key} · {tasks.filter((task) => task.project?._id === project._id || task.project === project._id).length} tasks</Typography></Box></Stack>{project.description && <Typography variant="body2" color="text.secondary" mt={2} className="clamp">{project.description}</Typography>}</Paper>)}
          </Box>}
        </Box>
      </Container>

      <TaskDialog open={dialog === 'task'} onClose={() => setDialog('')} onCreate={createTask} projects={projects} />
      <ProjectDialog open={dialog === 'project'} onClose={() => setDialog('')} onCreate={createProject} />
    </Box>
  );
}

export default function App() {
  const session = useSelector((state) => state.auth.session);
  return session?.token ? <Dashboard /> : <AuthScreen />;
}
