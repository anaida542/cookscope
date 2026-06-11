(() => {
  const head = document.getElementById('user-profile-head');
  const tabRecipesButton = document.getElementById('user-tab-recipes');
  const tabFavoritesButton = document.getElementById('user-tab-favorites');
  const recipesPanel = document.getElementById('user-recipes-panel');
  const favoritesPanel = document.getElementById('user-favorites-panel');

  const sharedFiltersForm = document.getElementById('user-shared-filters-form');
  const sharedResetFiltersButton = document.getElementById('user-shared-reset-filters');

  const recipesGrid = document.getElementById('user-recipes-grid');
  const recipesEmpty = document.getElementById('user-recipes-empty');
  const recipesPagination = document.getElementById('user-recipes-pagination');
  const recipesPrevButton = document.getElementById('user-recipes-prev');
  const recipesNextButton = document.getElementById('user-recipes-next');
  const recipesPageNumbers = document.getElementById('user-recipes-page-numbers');
  const recipesPageInput = document.getElementById('user-recipes-page-input');
  const recipesPageGoButton = document.getElementById('user-recipes-page-go');

  const favoritesGrid = document.getElementById('user-favorites-grid');
  const favoritesEmpty = document.getElementById('user-favorites-empty');
  const favoritesPagination = document.getElementById('user-favorites-pagination');
  const favoritesPrevButton = document.getElementById('user-favorites-prev');
  const favoritesNextButton = document.getElementById('user-favorites-next');
  const favoritesPageNumbers = document.getElementById('user-favorites-page-numbers');
  const favoritesPageInput = document.getElementById('user-favorites-page-input');
  const favoritesPageGoButton = document.getElementById('user-favorites-page-go');

  const followListModal = document.getElementById('user-follow-list-modal');
  const followListTitle = document.getElementById('user-follow-list-title');
  const followList = document.getElementById('user-follow-list');
  const followListEmpty = document.getElementById('user-follow-list-empty');
  const followListCloseButton = document.getElementById('user-follow-list-close');

  if (
    !head ||
    !tabRecipesButton ||
    !tabFavoritesButton ||
    !recipesPanel ||
    !favoritesPanel ||
    !sharedFiltersForm ||
    !sharedResetFiltersButton ||
    !recipesGrid ||
    !recipesEmpty ||
    !recipesPagination ||
    !recipesPrevButton ||
    !recipesNextButton ||
    !recipesPageNumbers ||
    !recipesPageInput ||
    !recipesPageGoButton ||
    !favoritesGrid ||
    !favoritesEmpty ||
    !favoritesPagination ||
    !favoritesPrevButton ||
    !favoritesNextButton ||
    !favoritesPageNumbers ||
    !favoritesPageInput ||
    !favoritesPageGoButton ||
    !followListModal ||
    !followListTitle ||
    !followList ||
    !followListEmpty ||
    !followListCloseButton
  ) {
    return;
  }

  const PROFILE_FALLBACK_IMAGE = '/images/profile-placeholder.svg';
  const DEFAULT_FILTERS = {
    sortBy: 'popularity',
    sortDirection: 'desc'
  };

  const state = {
    activeTab: 'recipes',
    canViewFavorites: true,
    filters: { ...DEFAULT_FILTERS },

    recipesAllItems: [],
    recipesItems: [],
    recipesPage: 1,
    recipesPerPage: 12,

    favoritesAllItems: [],
    favoritesItems: [],
    favoritesPage: 1,
    favoritesPerPage: 12
  };

  const parts = window.location.pathname.split('/').filter(Boolean);
  const userId = parts[parts.length - 1];

  const TAB_STORAGE_PREFIX = 'userProfileActiveTab';
  const RECIPES_PAGE_STORAGE_PREFIX = 'userProfileRecipesPage';
  const FAVORITES_PAGE_STORAGE_PREFIX = 'userProfileFavoritesPage';

  const getTabStorageKey = () => `${TAB_STORAGE_PREFIX}:${userId}`;
  const getRecipesPageStorageKey = () => `${RECIPES_PAGE_STORAGE_PREFIX}:${userId}`;
  const getFavoritesPageStorageKey = () => `${FAVORITES_PAGE_STORAGE_PREFIX}:${userId}`;

  const saveActiveTab = (tab) => {
    try {
      localStorage.setItem(getTabStorageKey(), tab);
    } catch {
      // Ignore localStorage write errors
    }
  };

  const loadActiveTab = () => {
    try {
      const stored = String(localStorage.getItem(getTabStorageKey()) || '').trim();
      return stored === 'favorites' ? 'favorites' : 'recipes';
    } catch {
      return 'recipes';
    }
  };

  const saveRecipesPage = (page) => {
    try {
      localStorage.setItem(getRecipesPageStorageKey(), String(Math.max(1, Number(page) || 1)));
    } catch {
      // Ignore localStorage write errors
    }
  };

  const saveFavoritesPage = (page) => {
    try {
      localStorage.setItem(getFavoritesPageStorageKey(), String(Math.max(1, Number(page) || 1)));
    } catch {
      // Ignore localStorage write errors
    }
  };

  const loadStoredPage = (keyProvider) => {
    try {
      const parsed = Number(localStorage.getItem(keyProvider()) || '1');
      return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1;
    } catch {
      return 1;
    }
  };

  state.activeTab = loadActiveTab();
  state.recipesPage = loadStoredPage(getRecipesPageStorageKey);
  state.favoritesPage = loadStoredPage(getFavoritesPageStorageKey);

  const scrollToPanelTop = (panelNode) => {
    if (!panelNode) return;
    const headerHeight = document.querySelector('.site-header')?.offsetHeight || 0;
    const top = Math.max(0, panelNode.getBoundingClientRect().top + window.scrollY - headerHeight - 8);
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const normalizeText = (value) => String(value || '').trim().toLowerCase();
  const parseQueryList = (value) =>
    String(value || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

  const listIncludesToken = (list = [], token = '') => {
    const safeToken = normalizeText(token);
    return (list || []).some((item) => normalizeText(item).includes(safeToken));
  };

  const ingredientToFilterText = (item = {}) => {
    if (typeof item === 'string') return item;
    return String(item.name || item.original || '').trim();
  };

  const collectFilters = () => {
    const formData = new FormData(sharedFiltersForm);
    const filters = {};

    formData.forEach((value, key) => {
      const normalized = String(value || '').trim();
      if (!normalized) return;
      if (!filters[key]) {
        filters[key] = normalized;
        return;
      }
      filters[key] = `${filters[key]},${normalized}`;
    });

    return {
      ...DEFAULT_FILTERS,
      ...filters
    };
  };

  const updateFilterLabels = () => {
    const selects = Array.from(sharedFiltersForm.querySelectorAll('.multi-select'));
    selects.forEach((select) => {
      const trigger = select.querySelector('.multi-select-trigger');
      const baseLabel = select.dataset.filterLabel || 'Обрати';
      const selected = select.querySelectorAll('input[type="checkbox"]:checked');
      if (!trigger) return;
      trigger.textContent = selected.length ? `${baseLabel}: ${selected.length}` : baseLabel;
    });
  };

  const applyCardFilters = (items = [], filters = {}) => {
    const includeList = parseQueryList(filters.includeIngredients);
    const excludeList = parseQueryList(filters.excludeIngredients);
    const typeList = parseQueryList(filters.type);
    const cuisineList = parseQueryList(filters.cuisine);
    const dietList = parseQueryList(filters.diet);
    const maxReadyTime = Number(filters.maxReadyTime);
    const minServings = Number(filters.minServings);
    const maxServings = Number(filters.maxServings);

    const filtered = (items || []).filter((recipe) => {
      if (filters.title && !normalizeText(recipe.title).includes(normalizeText(filters.title))) return false;

      if (typeList.length && !typeList.some((token) => listIncludesToken(recipe.dishTypes || [], token))) return false;
      if (cuisineList.length && !cuisineList.some((token) => listIncludesToken(recipe.cuisines || [], token))) return false;
      if (dietList.length && !dietList.some((token) => listIncludesToken(recipe.diets || [], token))) return false;

      if (Number.isFinite(maxReadyTime) && Number(recipe.readyInMinutes || 0) > maxReadyTime) return false;
      if (Number.isFinite(minServings) && Number(recipe.servings || 0) < minServings) return false;
      if (Number.isFinite(maxServings) && Number(recipe.servings || 0) > maxServings) return false;

      const ingredientNames = (recipe.ingredients || []).map(ingredientToFilterText);
      if (includeList.length && !includeList.every((token) => listIncludesToken(ingredientNames, token))) return false;
      if (excludeList.some((token) => listIncludesToken(ingredientNames, token))) return false;

      return true;
    });

    const sortBy = String(filters.sortBy || 'popularity').trim();
    const direction = String(filters.sortDirection || 'desc').trim() === 'asc' ? 1 : -1;

    const rated = filtered
      .map((item) => ({
        v: Number(item.ratingCount || 0),
        R: Number(item.rating || 0)
      }))
      .filter((item) => item.v > 0);

    const totalVotes = rated.reduce((sum, item) => sum + item.v, 0);
    const weightedRatingsSum = rated.reduce((sum, item) => sum + item.R * item.v, 0);
    const C = totalVotes > 0 ? weightedRatingsSum / totalVotes : 0;
    const voteCounts = rated.map((item) => item.v).sort((a, b) => a - b);
    const percentileIndex = voteCounts.length ? Math.floor((voteCounts.length - 1) * 0.6) : 0;
    const m = voteCounts.length ? Math.max(1, voteCounts[percentileIndex]) : 1;

    const imdbScore = (recipe) => {
      const v = Number(recipe.ratingCount || 0);
      const R = Number(recipe.rating || 0);
      if (v <= 0) return -1;
      return (v / (v + m)) * R + (m / (v + m)) * C;
    };

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return String(a.title || '').localeCompare(String(b.title || ''), 'uk') * direction;
      if (sortBy === 'time') {
        const aTime = Number.isFinite(Number(a.readyInMinutes)) ? Number(a.readyInMinutes) : Number.MAX_SAFE_INTEGER;
        const bTime = Number.isFinite(Number(b.readyInMinutes)) ? Number(b.readyInMinutes) : Number.MAX_SAFE_INTEGER;
        return (aTime - bTime) * direction;
      }

      const scoreA = imdbScore(a);
      const scoreB = imdbScore(b);
      if (scoreA !== scoreB) return (scoreA - scoreB) * direction;

      const aPopularity = Number(a.ratingCount || 0);
      const bPopularity = Number(b.ratingCount || 0);
      if (aPopularity !== bPopularity) return (aPopularity - bPopularity) * direction;

      const aRating = Number(a.rating || 0);
      const bRating = Number(b.rating || 0);
      if (aRating !== bRating) return (aRating - bRating) * direction;

      return String(a.title || '').localeCompare(String(b.title || ''), 'uk');
    });
  };

  const renderPageNumbers = (container, currentPage, maxPage, onSelect) => {
    container.innerHTML = '';

    const addButton = (page) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `btn btn-light page-number ${page === currentPage ? 'active' : ''}`;
      button.textContent = String(page);
      button.disabled = page === currentPage;
      button.addEventListener('click', () => onSelect(page));
      container.appendChild(button);
    };

    const addDots = () => {
      const dots = document.createElement('span');
      dots.className = 'page-dots';
      dots.textContent = '...';
      container.appendChild(dots);
    };

    const pages = [...new Set([1, maxPage, currentPage - 1, currentPage, currentPage + 1])]
      .filter((page) => page >= 1 && page <= maxPage)
      .sort((a, b) => a - b);

    let previous = 0;
    pages.forEach((page) => {
      if (previous && page - previous > 1) addDots();
      addButton(page);
      previous = page;
    });
  };

  const getRecipesMaxPage = () => Math.max(1, Math.ceil(state.recipesItems.length / state.recipesPerPage));
  const getFavoritesMaxPage = () => Math.max(1, Math.ceil(state.favoritesItems.length / state.favoritesPerPage));

  const syncRecipesPagination = () => {
    const maxPage = getRecipesMaxPage();
    recipesPageInput.max = String(maxPage);
    recipesPageInput.value = String(state.recipesPage);
    recipesPrevButton.disabled = state.recipesPage <= 1;
    recipesNextButton.disabled = state.recipesPage >= maxPage;
    renderPageNumbers(recipesPageNumbers, state.recipesPage, maxPage, (page) => {
      state.recipesPage = page;
      renderRecipesPage({ scroll: true });
    });
  };

  const syncFavoritesPagination = () => {
    const maxPage = getFavoritesMaxPage();
    favoritesPageInput.max = String(maxPage);
    favoritesPageInput.value = String(state.favoritesPage);
    favoritesPrevButton.disabled = state.favoritesPage <= 1;
    favoritesNextButton.disabled = state.favoritesPage >= maxPage;
    renderPageNumbers(favoritesPageNumbers, state.favoritesPage, maxPage, (page) => {
      state.favoritesPage = page;
      renderFavoritesPage({ scroll: true });
    });
  };

  const renderRecipesPage = ({ scroll = false } = {}) => {
    const items = state.recipesItems;
    if (!items.length) {
      state.recipesPage = 1;
      saveRecipesPage(state.recipesPage);
      recipesGrid.innerHTML = '';
      recipesEmpty.textContent = state.recipesAllItems.length ? 'За вашим запитом нічого не знайдено.' : 'У автора поки ще немає рецептів.';
      recipesEmpty.classList.remove('hidden');
      recipesPagination.classList.add('hidden');
      if (scroll) scrollToPanelTop(recipesPanel);
      return;
    }

    const maxPage = getRecipesMaxPage();
    state.recipesPage = Math.min(Math.max(1, state.recipesPage), maxPage);
    saveRecipesPage(state.recipesPage);

    const offset = (state.recipesPage - 1) * state.recipesPerPage;
    const pageItems = items.slice(offset, offset + state.recipesPerPage);

    recipesEmpty.classList.add('hidden');
    recipesPagination.classList.toggle('hidden', items.length <= state.recipesPerPage);
    UI.renderCards(recipesGrid, pageItems);
    syncRecipesPagination();
    if (scroll) scrollToPanelTop(recipesPanel);
  };

  const renderFavoritesPage = ({ scroll = false } = {}) => {
    if (!state.canViewFavorites) {
      state.favoritesPage = 1;
      saveFavoritesPage(state.favoritesPage);
      favoritesGrid.innerHTML = '';
      favoritesEmpty.textContent = 'Автор ще не додав жодного рецепта в обране.';
      favoritesEmpty.classList.remove('hidden');
      favoritesPagination.classList.add('hidden');
      if (scroll) scrollToPanelTop(favoritesPanel);
      return;
    }

    const items = state.favoritesItems;
    if (!items.length) {
      state.favoritesPage = 1;
      saveFavoritesPage(state.favoritesPage);
      favoritesGrid.innerHTML = '';
      favoritesEmpty.textContent = 'Автор ще не додав жодного рецепта в обране.';
      favoritesEmpty.classList.remove('hidden');
      favoritesPagination.classList.add('hidden');
      if (scroll) scrollToPanelTop(favoritesPanel);
      return;
    }

    const maxPage = getFavoritesMaxPage();
    state.favoritesPage = Math.min(Math.max(1, state.favoritesPage), maxPage);
    saveFavoritesPage(state.favoritesPage);

    const offset = (state.favoritesPage - 1) * state.favoritesPerPage;
    const pageItems = items.slice(offset, offset + state.favoritesPerPage);

    favoritesEmpty.classList.add('hidden');
    favoritesPagination.classList.toggle('hidden', items.length <= state.favoritesPerPage);
    UI.renderCards(favoritesGrid, pageItems);
    syncFavoritesPagination();
    if (scroll) scrollToPanelTop(favoritesPanel);
  };

  const refreshRecipesItems = ({ resetPage = false } = {}) => {
    state.recipesItems = applyCardFilters(state.recipesAllItems, state.filters);
    if (resetPage) state.recipesPage = 1;
    renderRecipesPage();
  };

  const refreshFavoritesItems = ({ resetPage = false } = {}) => {
    state.favoritesItems = applyCardFilters(state.favoritesAllItems, state.filters);
    if (resetPage) state.favoritesPage = 1;
    renderFavoritesPage();
  };

  const refreshAllItems = ({ resetPage = false } = {}) => {
    refreshRecipesItems({ resetPage });
    refreshFavoritesItems({ resetPage });
  };

  const setTabButtonState = (button, isActive) => {
    button.classList.add('btn');
    button.classList.toggle('btn-light', !isActive);
  };

  const updateTabUi = () => {
    const showingRecipes = state.activeTab === 'recipes';
    recipesPanel.classList.toggle('hidden', !showingRecipes);
    favoritesPanel.classList.toggle('hidden', showingRecipes);
    setTabButtonState(tabRecipesButton, showingRecipes);
    setTabButtonState(tabFavoritesButton, !showingRecipes);
  };

  const bindSharedFilters = () => {
    const multiSelects = Array.from(sharedFiltersForm.querySelectorAll('.multi-select'));

    const closeMultiSelects = () => {
      multiSelects.forEach((select) => select.classList.remove('open'));
    };

    multiSelects.forEach((select) => {
      const trigger = select.querySelector('.multi-select-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const isOpen = select.classList.contains('open');
        closeMultiSelects();
        if (!isOpen) select.classList.add('open');
      });

      select.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
        checkbox.addEventListener('change', updateFilterLabels);
      });
    });

    document.addEventListener('click', (event) => {
      if (event.target.closest('#user-shared-filters-form .multi-select')) return;
      closeMultiSelects();
    });

    sharedFiltersForm.addEventListener('submit', (event) => {
      event.preventDefault();
      state.filters = collectFilters();
      refreshAllItems({ resetPage: true });
    });

    sharedResetFiltersButton.addEventListener('click', () => {
      sharedFiltersForm.reset();
      state.filters = { ...DEFAULT_FILTERS };
      updateFilterLabels();
      refreshAllItems({ resetPage: true });
    });

    updateFilterLabels();
  };

  const withIngredients = async (items = []) => {
    return Promise.all(
      items.map(async (item) => {
        try {
          const details = await Api.getRecipeById(item.id);
          return {
            ...item,
            ingredients: details.ingredients || []
          };
        } catch {
          return {
            ...item,
            ingredients: item.ingredients || []
          };
        }
      })
    );
  };

  const closeFollowListModal = () => {
    followListModal.classList.add('hidden');
    followList.innerHTML = '';
    followListEmpty.classList.add('hidden');
    followListEmpty.textContent = 'Список порожній.';
  };

  const renderFollowListItems = (users = []) => {
    followList.innerHTML = '';
    const items = Array.isArray(users) ? users : [];
    if (!items.length) {
      followListEmpty.classList.remove('hidden');
      return;
    }

    followListEmpty.classList.add('hidden');
    items.forEach((user) => {
      const row = document.createElement('div');
      row.className = 'follow-list-item';

      const avatar = document.createElement('img');
      avatar.className = 'follow-list-avatar';
      avatar.alt = `Аватар ${user.displayName || user.email || ''}`;
      avatar.src = user.profileImage || PROFILE_FALLBACK_IMAGE;
      avatar.addEventListener('error', () => {
        avatar.src = PROFILE_FALLBACK_IMAGE;
      });

      const link = document.createElement('a');
      link.className = 'follow-list-name';
      link.href = `/user/${user.id}`;
      link.textContent = user.displayName || user.email || 'Користувач';

      row.appendChild(avatar);
      row.appendChild(link);
      followList.appendChild(row);
    });
  };

  const openFollowListModal = async (kind = 'followers') => {
    const isFollowers = kind === 'followers';
    followListTitle.textContent = isFollowers ? 'Підписники' : 'Підписки';
    followList.innerHTML = '';
    followListEmpty.classList.add('hidden');
    followListEmpty.textContent = 'Список порожній.';
    followListModal.classList.remove('hidden');

    const token = Favorites.getSession()?.token || '';

    try {
      const payload = isFollowers
        ? await Api.getUserFollowers(userId, token)
        : await Api.getUserFollowing(userId, token);
      renderFollowListItems(payload?.results || []);
    } catch (error) {
      followListEmpty.textContent = error.message || 'Не вдалося завантажити список.';
      followListEmpty.classList.remove('hidden');
    }
  };

  const renderHead = (payload) => {
    const user = payload.user || {};
    const avatar = user.profileImage || PROFILE_FALLBACK_IMAGE;

    head.innerHTML = `
      <img class="user-profile-avatar" src="${avatar}" alt="Аватар ${user.displayName || user.email}" />
      <div class="user-profile-main">
        <h1>${user.displayName || user.email}</h1>
        <p class="user-follow-stats">
          <button id="user-followers-link" class="account-follow-link" type="button">Підписники: <span>${payload.followersCount || 0}</span></button>
          <span>·</span>
          <button id="user-following-link" class="account-follow-link" type="button">Підписки: <span>${payload.followingCount || 0}</span></button>
        </p>
      </div>
      ${
        payload.isSelf
          ? ''
          : `<div class="user-profile-actions">
        <button id="user-follow-toggle" class="btn btn-light" type="button">${payload.isFollowing ? 'Відписатися' : 'Підписатися'}</button>
      </div>`
      }
    `;
    head.classList.remove('hidden');

    const avatarNode = head.querySelector('.user-profile-avatar');
    avatarNode?.addEventListener('error', () => {
      avatarNode.src = PROFILE_FALLBACK_IMAGE;
    });

    const followersButton = document.getElementById('user-followers-link');
    const followingButton = document.getElementById('user-following-link');
    const updateFollowStats = () => {
      if (followersButton) followersButton.innerHTML = `Підписники: <span>${payload.followersCount || 0}</span>`;
      if (followingButton) followingButton.innerHTML = `Підписки: <span>${payload.followingCount || 0}</span>`;
    };

    followersButton?.addEventListener('click', async () => {
      await openFollowListModal('followers');
    });

    followingButton?.addEventListener('click', async () => {
      await openFollowListModal('following');
    });

    const followButton = document.getElementById('user-follow-toggle');
    followButton?.addEventListener('click', async () => {
      const session = Favorites.getSession();
      if (!session?.token) {
        alert('Щоб підписуватися, потрібно увійти в акаунт.');
        return;
      }

      try {
        const next = payload.isFollowing
          ? await Api.unfollowUser(user.id, session.token)
          : await Api.followUser(user.id, session.token);
        payload.isFollowing = !payload.isFollowing;
        payload.followersCount = next.followersCount;
        payload.followingCount = next.followingCount;
        followButton.textContent = payload.isFollowing ? 'Відписатися' : 'Підписатися';
        updateFollowStats();
      } catch (error) {
        alert(error.message || 'Не вдалося оновити підписку.');
      }
    });
  };

  const init = async () => {
    await Favorites.init();

    bindSharedFilters();

    tabRecipesButton.addEventListener('click', () => {
      state.activeTab = 'recipes';
      saveActiveTab('recipes');
      updateTabUi();
    });
    tabFavoritesButton.addEventListener('click', () => {
      state.activeTab = 'favorites';
      saveActiveTab('favorites');
      updateTabUi();
    });

    recipesPrevButton.addEventListener('click', () => {
      if (state.recipesPage <= 1) return;
      state.recipesPage -= 1;
      renderRecipesPage({ scroll: true });
    });
    recipesNextButton.addEventListener('click', () => {
      const maxPage = getRecipesMaxPage();
      if (state.recipesPage >= maxPage) return;
      state.recipesPage += 1;
      renderRecipesPage({ scroll: true });
    });
    recipesPageGoButton.addEventListener('click', () => {
      const targetPage = Number(recipesPageInput.value);
      if (!Number.isFinite(targetPage) || targetPage < 1) return;
      state.recipesPage = Math.min(Math.max(1, targetPage), getRecipesMaxPage());
      renderRecipesPage({ scroll: true });
    });
    recipesPageInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const targetPage = Number(recipesPageInput.value);
      if (!Number.isFinite(targetPage) || targetPage < 1) return;
      state.recipesPage = Math.min(Math.max(1, targetPage), getRecipesMaxPage());
      renderRecipesPage({ scroll: true });
    });

    favoritesPrevButton.addEventListener('click', () => {
      if (state.favoritesPage <= 1) return;
      state.favoritesPage -= 1;
      renderFavoritesPage({ scroll: true });
    });
    favoritesNextButton.addEventListener('click', () => {
      const maxPage = getFavoritesMaxPage();
      if (state.favoritesPage >= maxPage) return;
      state.favoritesPage += 1;
      renderFavoritesPage({ scroll: true });
    });
    favoritesPageGoButton.addEventListener('click', () => {
      const targetPage = Number(favoritesPageInput.value);
      if (!Number.isFinite(targetPage) || targetPage < 1) return;
      state.favoritesPage = Math.min(Math.max(1, targetPage), getFavoritesMaxPage());
      renderFavoritesPage({ scroll: true });
    });
    favoritesPageInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const targetPage = Number(favoritesPageInput.value);
      if (!Number.isFinite(targetPage) || targetPage < 1) return;
      state.favoritesPage = Math.min(Math.max(1, targetPage), getFavoritesMaxPage());
      renderFavoritesPage({ scroll: true });
    });

    const token = Favorites.getSession()?.token || '';

    try {
      const payload = await Api.getUserProfile(userId, token);
      renderHead(payload);

      state.recipesAllItems = await withIngredients(Array.isArray(payload.recipes) ? payload.recipes : []);

      state.canViewFavorites = payload.canViewFavorites !== false;
      if (state.canViewFavorites) {
        state.favoritesAllItems = await withIngredients(Array.isArray(payload.favorites) ? payload.favorites : []);
      } else {
        state.favoritesAllItems = [];
        state.favoritesItems = [];
        state.favoritesPage = 1;
        saveFavoritesPage(state.favoritesPage);
        favoritesGrid.innerHTML = '';
        favoritesPagination.classList.add('hidden');
        favoritesEmpty.textContent = 'Автор ще не додав жодного рецепта в обране.';
        favoritesEmpty.classList.remove('hidden');
      }

      state.filters = { ...DEFAULT_FILTERS };
      sharedFiltersForm.reset();
      updateFilterLabels();
      refreshAllItems();
      updateTabUi();
    } catch (error) {
      head.innerHTML = `<p class="empty-message">${error.message || 'Не вдалося завантажити профіль.'}</p>`;
      head.classList.remove('hidden');
      recipesGrid.innerHTML = '';
      favoritesGrid.innerHTML = '';
      recipesEmpty.classList.add('hidden');
      favoritesEmpty.classList.add('hidden');
      recipesPagination.classList.add('hidden');
      favoritesPagination.classList.add('hidden');
    }
  };

  followListCloseButton.addEventListener('click', closeFollowListModal);
  followListModal.addEventListener('click', (event) => {
    if (event.target === followListModal) {
      closeFollowListModal();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !followListModal.classList.contains('hidden')) {
      closeFollowListModal();
    }
  });

  updateTabUi();
  init();
})();
