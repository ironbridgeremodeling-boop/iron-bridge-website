/**
 * Hidden admin access: tap the footer logo 5 times within 4 seconds.
 * No visible link on the site.
 */
document.addEventListener('DOMContentLoaded', () => {
  const logos = document.querySelectorAll('.footer-brand img');
  if (!logos.length) return;

  let taps = 0;
  let timer = null;

  logos.forEach(logo => {
    logo.style.cursor = 'default';
    logo.addEventListener('click', () => {
      taps += 1;
      clearTimeout(timer);

      if (taps >= 5) {
        taps = 0;
        window.location.href = 'admin.html';
        return;
      }

      timer = setTimeout(() => { taps = 0; }, 4000);
    });
  });
});
