document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.before-after').forEach(initBeforeAfter);
});

function initBeforeAfter(root) {
  const beforeWrap = root.querySelector('.before-after__before-wrap');
  const handle = root.querySelector('.before-after__handle');
  if (!beforeWrap || !handle) return;

  let percent = parseFloat(root.dataset.start) || 50;
  let dragging = false;

  const setPosition = (p, animate) => {
    percent = Math.min(100, Math.max(0, p));
    beforeWrap.style.width = `${percent}%`;
    handle.style.left = `${percent}%`;
    root.classList.toggle('before-after--dragging', dragging);
    if (!animate) root.classList.remove('before-after--teasing');
  };

  const positionFromEvent = (clientX) => {
    const rect = root.getBoundingClientRect();
    setPosition(((clientX - rect.left) / rect.width) * 100);
  };

  handle.addEventListener('mousedown', e => {
    dragging = true;
    e.preventDefault();
  });

  handle.addEventListener('touchstart', () => { dragging = true; }, { passive: true });

  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    positionFromEvent(e.clientX);
  });

  window.addEventListener('touchmove', e => {
    if (!dragging || !e.touches[0]) return;
    positionFromEvent(e.touches[0].clientX);
  }, { passive: true });

  const stopDrag = () => { dragging = false; root.classList.remove('before-after--dragging'); };
  window.addEventListener('mouseup', stopDrag);
  window.addEventListener('touchend', stopDrag);

  root.addEventListener('click', e => {
    if (e.target === handle || handle.contains(e.target)) return;
    positionFromEvent(e.clientX);
  });

  handle.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') setPosition(percent - 4);
    if (e.key === 'ArrowRight') setPosition(percent + 4);
  });

  setPosition(percent);
  window.addEventListener('resize', () => setPosition(percent));

  if (!sessionStorage.getItem('ibr-ba-teased')) {
    runTeaseAnimation(setPosition, root);
    sessionStorage.setItem('ibr-ba-teased', '1');
  }
}

function runTeaseAnimation(setPosition, root) {
  root.classList.add('before-after--teasing');
  const frames = [52, 72, 28, 58, 50];
  let i = 0;

  const step = () => {
    if (i >= frames.length) {
      setPosition(50);
      root.classList.remove('before-after--teasing');
      return;
    }
    setPosition(frames[i], true);
    i += 1;
    setTimeout(step, 420);
  };

  setTimeout(step, 800);
}
