// Loaded before the page paints, so a saved theme doesn't flash.
try {
  const theme = localStorage.getItem('ip6calc_theme');
  if (['light', 'dark', 'hacker'].includes(theme)) document.documentElement.dataset.theme = theme;
} catch { /* Storage is blocked: follow the system theme. */ }
