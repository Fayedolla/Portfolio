(() => {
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
