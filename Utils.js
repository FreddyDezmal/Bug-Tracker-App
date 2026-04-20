// ─── STATUS LOGIC ───────────────────────────────────────────────────
function computeStatus(issue) {
  if (issue.actualResolutionDate) return 'resolved';
  if (issue.targetResolutionDate && issue.targetResolutionDate < today()) return 'overdue';
  return 'open';
}

// ─── DISPLAY HELPERS ────────────────────────────────────────────────
function personName(id) {
  if (!id) return '—';
  const p = getPersonById(id);
  return p ? `${p.name} ${p.surname}` : '—';
}

function personInitials(id) {
  if (!id) return '?';
  const p = getPersonById(id);
  return p ? (p.name[0] + p.surname[0]).toUpperCase() : '?';
}

function projectName(id) {
  if (!id) return '—';
  const p = getProjectById(id);
  return p ? p.name : '—';
}

function formatDate(d) {
  if (!d) return '—';
  const [y, m, day] = d.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${parseInt(day)} ${months[parseInt(m) - 1]} ${y}`;
}

function isOverdue(date) {
  return date && date < today();
}

function statusBadge(issue) {
  const s = computeStatus(issue);
  return `<span class="badge badge-${s}">${s}</span>`;
}

function priorityBadge(p) {
  return `<span class="badge badge-${p}">${p}</span>`;
}

// ─── FILTER ─────────────────────────────────────────────────────────
function filterIssues(issues, { status, priority, projectId, search }) {
  return issues.filter(issue => {
    if (status && computeStatus(issue) !== status) return false;
    if (priority && issue.priority !== priority) return false;
    if (projectId && issue.projectId !== projectId) return false;
    if (search) {
      const q = search.toLowerCase();
      const hay = (issue.summary + ' ' + issue.description + ' ' + issue.id).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

// ─── POPULATE SELECT ────────────────────────────────────────────────
function populatePeopleSelect(selectEl, { includeBlank = true, blankLabel = '— Select person —' } = {}) {
  if (!selectEl) return;
  const val = selectEl.value;
  selectEl.innerHTML = '';
  if (includeBlank) {
    const o = document.createElement('option');
    o.value = ''; o.textContent = blankLabel;
    selectEl.appendChild(o);
  }
  getPeople().forEach(p => {
    const o = document.createElement('option');
    o.value = p.id;
    o.textContent = `${p.name} ${p.surname}`;
    selectEl.appendChild(o);
  });
  if (val) selectEl.value = val;
}

function populateProjectSelect(selectEl, { includeBlank = true, blankLabel = '— Select project —' } = {}) {
  if (!selectEl) return;
  const val = selectEl.value;
  selectEl.innerHTML = '';
  if (includeBlank) {
    const o = document.createElement('option');
    o.value = ''; o.textContent = blankLabel;
    selectEl.appendChild(o);
  }
  getProjects().forEach(p => {
    const o = document.createElement('option');
    o.value = p.id;
    o.textContent = p.name;
    selectEl.appendChild(o);
  });
  if (val) selectEl.value = val;
}

// ─── TOAST ──────────────────────────────────────────────────────────
function toast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="toast-dot"></span>${message}`;
  container.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.3s'; setTimeout(() => t.remove(), 300); }, 3000);
}

// ─── CONFIRM MODAL ──────────────────────────────────────────────────
function confirm(message, onYes) {
  let overlay = document.getElementById('confirm-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'confirm-overlay';
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal" style="max-width:380px">
        <div class="modal-header">
          <span class="modal-title">Confirm</span>
          <button class="modal-close" onclick="document.getElementById('confirm-overlay').classList.remove('open')">✕</button>
        </div>
        <div class="modal-body">
          <p id="confirm-msg" style="color:var(--text-secondary);font-size:13px;margin-bottom:20px"></p>
          <div style="display:flex;gap:10px">
            <button class="btn btn-danger" id="confirm-yes">Delete</button>
            <button class="btn btn-ghost" onclick="document.getElementById('confirm-overlay').classList.remove('open')">Cancel</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(overlay);
  }
  document.getElementById('confirm-msg').textContent = message;
  const yesBtn = document.getElementById('confirm-yes');
  yesBtn.onclick = () => { overlay.classList.remove('open'); onYes(); };
  overlay.classList.add('open');
}

// ─── NAVIGATION HIGHLIGHT ───────────────────────────────────────────
function highlightNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(l => {
    const href = l.getAttribute('href');
    l.classList.toggle('active', href === page || (page === '' && href === 'index.html'));
  });
}