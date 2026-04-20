const NAV_HTML = `
<nav class="nav">
  <a href="index.html" class="nav-brand">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 8v4l3 3"/></svg>
    Bug<span>Tracker</span>
  </a>
  <div class="nav-links">
    <a href="index.html" class="nav-link">Dashboard</a>
    <a href="CreateIssues.html" class="nav-link">New Issue</a>
    <a href="People.html" class="nav-link">People</a>
    <a href="Projects.html" class="nav-link">Projects</a>
  </div>
</nav>`;

function injectNav() {
  const placeholder = document.getElementById('nav-placeholder');
  if (placeholder) placeholder.outerHTML = NAV_HTML;
  highlightNav();
}