(() => {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  window.addEventListener('load', scrollToTop);
  window.addEventListener('pageshow', scrollToTop);
})();
