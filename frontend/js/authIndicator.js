(() => {
  const indicator = document.getElementById('account-indicator');
  const PROFILE_FALLBACK_IMAGE = '/images/profile-placeholder.svg';
  const ACCOUNT_PROFILE_URL = '/account';
  const SESSION_KEY = 'accountSession';

  if (!indicator) return;

  const readStoredSession = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      return parsed && parsed.token ? parsed : null;
    } catch {
      return null;
    }
  };

  const ensureIndicatorNodes = () => {
    let avatar = indicator.querySelector('.account-indicator-avatar');
    let label = indicator.querySelector('.account-indicator-label');

    if (!avatar || !label) {
      indicator.textContent = '';
    }

    if (!avatar) {
      avatar = document.createElement('img');
      avatar.className = 'account-indicator-avatar hidden';
      avatar.alt = 'Аватар';
      avatar.onerror = () => {
        avatar.onerror = null;
        avatar.src = PROFILE_FALLBACK_IMAGE;
      };
      indicator.appendChild(avatar);
    }

    if (!label) {
      label = document.createElement('span');
      label.className = 'account-indicator-label';
      indicator.appendChild(label);
    }

    return { avatar, label };
  };

  const applyState = (session) => {
    const { avatar, label } = ensureIndicatorNodes();
    const isLoggedIn = Boolean(session?.token && session?.user?.email);
    const displayLabel = session?.user?.displayName || session?.user?.email || '';
    const profileImage = session?.user?.profileImage || '';

    indicator.href = ACCOUNT_PROFILE_URL;
    indicator.classList.remove('hidden');
    indicator.classList.toggle('logged-in', isLoggedIn);
    indicator.classList.toggle('logged-out', !isLoggedIn);

    if (isLoggedIn) {
      label.textContent = displayLabel;
      avatar.src = profileImage || PROFILE_FALLBACK_IMAGE;
      avatar.classList.remove('hidden');
      indicator.title = session.user.email || '';
      return;
    }

    label.textContent = 'Увійти';
    avatar.classList.add('hidden');
    avatar.removeAttribute('src');
    indicator.title = 'Перейти до акаунта';
  };

  window.addEventListener('account-session-changed', (event) => {
    const nextSession = event?.detail?.session ?? Favorites.getSession() ?? readStoredSession();
    applyState(nextSession);
  });

  window.addEventListener('storage', (event) => {
    if (event.key && event.key !== SESSION_KEY) return;
    applyState(readStoredSession());
  });

  const init = async () => {
    // Paint account state immediately to avoid header layout shift between page navigations.
    applyState(readStoredSession());

    try {
      await Favorites.init();
      applyState(Favorites.getSession());
    } catch {
      applyState(null);
    }
  };

  init();
})();
