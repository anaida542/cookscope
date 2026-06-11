const Favorites = (() => {
  const SESSION_KEY = 'accountSession';

  const state = {
    initialized: false,
    session: null,
    favoriteIds: new Set()
  };

  const emitSessionChanged = (session) => {
    try {
      window.dispatchEvent(new CustomEvent('account-session-changed', { detail: { session } }));
    } catch {
      // no-op
    }
  };

  const readSession = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      return parsed && parsed.token ? parsed : null;
    } catch {
      return null;
    }
  };

  const saveSession = (session) => {
    state.session = session;
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    emitSessionChanged(session);
  };

  const clearSession = () => {
    state.session = null;
    state.favoriteIds = new Set();
    localStorage.removeItem(SESSION_KEY);
    emitSessionChanged(null);
  };

  const getToken = () => state.session?.token || '';

  const init = async () => {
    if (state.initialized) return;

    state.session = readSession();
    if (!state.session?.token) {
      state.initialized = true;
      return;
    }

    try {
      const me = await Api.getMe(state.session.token);
      state.session = {
        token: state.session.token,
        user: me.user
      };

      const fav = await Api.getFavoriteIds(state.session.token);
      state.favoriteIds = new Set((fav.ids || []).map((id) => Number(id)));
    } catch {
      clearSession();
    }

    state.initialized = true;
  };

  const ensureReady = async () => {
    if (!state.initialized) {
      await init();
    }
  };

  const isAuthorized = () => Boolean(state.session?.token);

  const getSession = () => state.session;

  const isFavorite = (id) => state.favoriteIds.has(Number(id));

  const toggle = async (recipe) => {
    await ensureReady();
    if (!isAuthorized()) {
      const error = new Error('Щоб додавати в обране, увійдіть в акаунт');
      error.code = 'UNAUTHORIZED';
      throw error;
    }

    const recipeId = Number(recipe.id);
    const token = getToken();

    if (state.favoriteIds.has(recipeId)) {
      await Api.removeFavorite(recipeId, token);
      state.favoriteIds.delete(recipeId);
      return false;
    }

    await Api.addFavorite(recipeId, token);
    state.favoriteIds.add(recipeId);
    return true;
  };

  const read = async () => {
    await ensureReady();
    if (!isAuthorized()) return [];

    const payload = await Api.getFavorites(getToken());
    const items = payload.results || [];
    state.favoriteIds = new Set(items.map((item) => Number(item.id)));
    return items;
  };

  return {
    init,
    read,
    isFavorite,
    toggle,
    getSession,
    saveSession,
    clearSession,
    isAuthorized
  };
})();
