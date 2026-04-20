// ─── STORAGE KEYS ───────────────────────────────────────────────────
const KEYS = {
  issues:   'bt_issues',
  people:   'bt_people',
  projects: 'bt_projects',
  seq:      'bt_id_seq'
};

// ─── GENERIC HELPERS ────────────────────────────────────────────────
function getData(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Storage read error:', e);
    return [];
  }
}

function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('Storage write error:', e);
    return false;
  }
}

function generateId(prefix, seqKey) {
  let seq = {};
  try { seq = JSON.parse(localStorage.getItem(KEYS.seq) || '{}'); } catch(e) {}
  seq[seqKey] = (seq[seqKey] || 0) + 1;
  localStorage.setItem(KEYS.seq, JSON.stringify(seq));
  return `${prefix}-${String(seq[seqKey]).padStart(3, '0')}`;
}

// ─── ISSUES ─────────────────────────────────────────────────────────
function getIssues()           { return getData(KEYS.issues); }
function saveIssues(issues)    { return saveData(KEYS.issues, issues); }
function getIssueById(id)      { return getIssues().find(i => i.id === id) || null; }

function createIssue(fields) {
  const issue = {
    id: generateId('ISS', 'issue'),
    summary:              fields.summary || '',
    description:          fields.description || '',
    reporterId:           fields.reporterId || null,
    projectId:            fields.projectId || null,
    assigneeId:           fields.assigneeId || null,
    priority:             fields.priority || 'medium',
    dateIdentified:       fields.dateIdentified || today(),
    targetResolutionDate: fields.targetResolutionDate || null,
    actualResolutionDate: null,
    resolutionSummary:    null,
    createdAt:            new Date().toISOString()
  };
  const issues = getIssues();
  issues.unshift(issue);
  saveIssues(issues);
  return issue;
}

function updateIssue(id, fields) {
  const issues = getIssues();
  const idx = issues.findIndex(i => i.id === id);
  if (idx === -1) return null;
  issues[idx] = { ...issues[idx], ...fields, id };
  saveIssues(issues);
  return issues[idx];
}

function deleteIssue(id) {
  const issues = getIssues().filter(i => i.id !== id);
  saveIssues(issues);
}

// ─── PEOPLE ─────────────────────────────────────────────────────────
function getPeople()           { return getData(KEYS.people); }
function savePeople(people)    { return saveData(KEYS.people, people); }
function getPersonById(id)     { return getPeople().find(p => p.id === id) || null; }

function createPerson(fields) {
  const person = {
    id:       generateId('P', 'person'),
    name:     fields.name || '',
    surname:  fields.surname || '',
    email:    fields.email || '',
    username: fields.username || ''
  };
  const people = getPeople();
  people.push(person);
  savePeople(people);
  return person;
}

function updatePerson(id, fields) {
  const people = getPeople();
  const idx = people.findIndex(p => p.id === id);
  if (idx === -1) return null;
  people[idx] = { ...people[idx], ...fields, id };
  savePeople(people);
  return people[idx];
}

function deletePerson(id) {
  savePeople(getPeople().filter(p => p.id !== id));
}

// ─── PROJECTS ───────────────────────────────────────────────────────
function getProjects()         { return getData(KEYS.projects); }
function saveProjects(projects){ return saveData(KEYS.projects, projects); }
function getProjectById(id)    { return getProjects().find(p => p.id === id) || null; }

function createProject(fields) {
  const project = {
    id:   generateId('PRJ', 'project'),
    name: fields.name || ''
  };
  const projects = getProjects();
  projects.push(project);
  saveProjects(projects);
  return project;
}

function updateProject(id, fields) {
  const projects = getProjects();
  const idx = projects.findIndex(p => p.id === id);
  if (idx === -1) return null;
  projects[idx] = { ...projects[idx], ...fields, id };
  saveProjects(projects);
  return projects[idx];
}

function deleteProject(id) {
  saveProjects(getProjects().filter(p => p.id !== id));
}

// ─── SEED DATA ──────────────────────────────────────────────────────
function seedIfEmpty() {
  if (getPeople().length > 0) return;

  const p1 = createPerson({ name: 'Alice',  surname: 'Nkosi',    email: 'alice@tracker.dev',   username: 'alice_n' });
  const p2 = createPerson({ name: 'Bob',    surname: 'Khumalo',  email: 'bob@tracker.dev',     username: 'bob_k' });
  const p3 = createPerson({ name: 'Carla',  surname: 'Mokoena',  email: 'carla@tracker.dev',   username: 'carla_m' });

  const proj1 = createProject({ name: 'Customer Portal' });
  const proj2 = createProject({ name: 'Internal Dashboard' });
  const proj3 = createProject({ name: 'Mobile App' });

  const past = offset(-8), near = offset(5), future = offset(14);

  createIssue({
    summary: 'Login button unresponsive on iOS Safari',
    description: 'Tapping the Login button on iOS Safari 16+ causes the app to freeze. No JavaScript error appears in the console. The issue is 100% reproducible on iPhone 13 and 14. Desktop Chrome works fine.',
    reporterId: p1.id, projectId: proj1.id, assigneeId: p2.id,
    priority: 'high', dateIdentified: offset(-10), targetResolutionDate: past
  });

  createIssue({
    summary: 'Export to CSV drops timezone offset',
    description: 'When exporting date fields to CSV, timestamps lose their UTC offset. This causes incorrect date display for users in GMT+2 and beyond.',
    reporterId: p2.id, projectId: proj2.id, assigneeId: p3.id,
    priority: 'medium', dateIdentified: offset(-5), targetResolutionDate: near
  });

  updateIssue(getIssues()[1].id, {
    actualResolutionDate: today(),
    resolutionSummary: 'Fixed date serialisation in the export service. Added timezone-aware formatting.'
  });

  createIssue({
    summary: 'Dark mode toggle resets on page refresh',
    description: 'User preference for dark mode is not persisted between sessions. The toggle defaults back to light mode every time the page is reloaded.',
    reporterId: p3.id, projectId: proj1.id, assigneeId: null,
    priority: 'low', dateIdentified: offset(-3), targetResolutionDate: future
  });

  createIssue({
    summary: 'Notification emails sent twice for same event',
    description: 'Duplicate email notifications are being dispatched when an issue changes status. Users are receiving 2-3 copies of each email.',
    reporterId: p1.id, projectId: proj2.id, assigneeId: p1.id,
    priority: 'high', dateIdentified: offset(-7), targetResolutionDate: past
  });

  createIssue({
    summary: 'Search bar returns no results for partial matches',
    description: 'Searching for partial strings like "log" does not surface issues containing "login". Full-word match only is too restrictive.',
    reporterId: p2.id, projectId: proj3.id, assigneeId: p2.id,
    priority: 'medium', dateIdentified: offset(-2), targetResolutionDate: future
  });
}

// ─── DATE UTILS ─────────────────────────────────────────────────────
function today() {
  return new Date().toISOString().split('T')[0];
}

function offset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}