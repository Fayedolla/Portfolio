(() => {
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll('.theme-toggle');
  if (localStorage.getItem('ahmed-theme') === 'dark') root.dataset.theme = 'dark';
  const syncThemeButton = () => {
    const dark = root.dataset.theme === 'dark';
    themeButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(dark));
      button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      const label = button.querySelector('.theme-label');
      if (label) label.textContent = dark ? 'Light' : 'Dark';
    });
  };
  themeButtons.forEach((button) => button.addEventListener('click', () => {
    const dark = root.dataset.theme === 'dark';
    if (dark) delete root.dataset.theme; else root.dataset.theme = 'dark';
    localStorage.setItem('ahmed-theme', dark ? 'light' : 'dark');
    syncThemeButton();
  }));
  syncThemeButton();
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        reveal.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});
  document.querySelectorAll('.section, .proof-strip, .case-section').forEach((el) => {
    el.style.opacity = '0'; el.style.transform = 'translateY(14px)'; el.style.transition = 'opacity .7s ease, transform .7s ease'; reveal.observe(el);
  });
})();
