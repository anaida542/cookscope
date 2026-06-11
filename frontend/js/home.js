(async () => {
  const popularGrid = document.getElementById('popular-grid');
  const recentGrid = document.getElementById('recent-grid');
  if (!popularGrid) return;

  const popularEmpty = document.getElementById('popular-empty');
  const recentEmpty = document.getElementById('recent-empty');
  const RECENT_KEY_PREFIX = 'recentlyViewedRecipes';
  const LIMIT = 8;

  const getRecentStorageKey = () => {
    const session = Favorites.getSession();
    const accountKey = session?.user?.id || session?.user?.email || 'guest';
    return `${RECENT_KEY_PREFIX}:${accountKey}`;
  };

  const readRecentIds = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(getRecentStorageKey()) || '[]');
      const list = Array.isArray(parsed) ? parsed : [];
      return list
        .map((item) => {
          if (Number.isFinite(Number(item))) return Number(item);
          const objectId = Number(item?.id);
          return Number.isFinite(objectId) ? objectId : null;
        })
        .filter((id) => Number.isFinite(id) && id > 0)
        .slice(0, LIMIT);
    } catch {
      return [];
    }
  };

  const writeRecentIds = (ids = []) => {
    const normalized = (ids || [])
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id) && id > 0)
      .slice(0, LIMIT);
    localStorage.setItem(getRecentStorageKey(), JSON.stringify(normalized));
  };

  const renderRecent = async () => {
    if (!recentGrid) return;
    const ids = readRecentIds();
    writeRecentIds(ids);

    if (!ids.length) {
      recentGrid.innerHTML = '';
      recentEmpty?.classList.remove('hidden');
      return;
    }

    const loaded = await Promise.all(
      ids.map(async (id) => {
        try {
          const recipe = await Api.getRecipeById(id);
          return { id, recipe };
        } catch {
          return { id, recipe: null };
        }
      })
    );

    const items = loaded.filter((entry) => entry.recipe).map((entry) => entry.recipe);
    const validIds = loaded.filter((entry) => entry.recipe).map((entry) => entry.id);

    const currentIdsJson = JSON.stringify(ids);
    const validIdsJson = JSON.stringify(validIds);
    if (currentIdsJson !== validIdsJson) {
      writeRecentIds(validIds);
    }

    if (!items.length) {
      recentGrid.innerHTML = '';
      recentEmpty?.classList.remove('hidden');
      return;
    }

    recentEmpty?.classList.add('hidden');
    UI.renderCards(recentGrid, items);
  };

  try {
    await Favorites.init();
    const data = await Api.getRecipes({ sortBy: 'popularity', number: LIMIT });

    if (!data.results?.length) {
      popularEmpty.classList.remove('hidden');
    } else {
      UI.renderCards(popularGrid, data.results);
    }
  } catch (error) {
    popularEmpty.textContent = error.message;
    popularEmpty.classList.remove('hidden');
  }

  await renderRecent();
})();

