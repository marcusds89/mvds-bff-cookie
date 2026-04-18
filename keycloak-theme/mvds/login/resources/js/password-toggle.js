// Password visibility toggle for Keycloak login theme
// Progressive enhancement: works without JS, toggle is hidden by default
(function () {
  'use strict';

  var toggle = document.getElementById('password-toggle');
  var input = document.getElementById('password');

  if (!toggle || !input) return;

  // Show the toggle button (hidden by default via CSS class)
  toggle.classList.remove('hidden');

  toggle.addEventListener('click', function () {
    var isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';

    var openIcon = toggle.querySelector('.mvds-eye-open');
    var closedIcon = toggle.querySelector('.mvds-eye-closed');

    if (isPassword) {
      toggle.setAttribute('aria-label', 'Ocultar senha');
      toggle.setAttribute('aria-pressed', 'true');
      if (openIcon) openIcon.style.display = 'none';
      if (closedIcon) closedIcon.style.display = '';
    } else {
      toggle.setAttribute('aria-label', 'Mostrar senha');
      toggle.setAttribute('aria-pressed', 'false');
      if (openIcon) openIcon.style.display = '';
      if (closedIcon) closedIcon.style.display = 'none';
    }

    input.focus();
  });
})();
