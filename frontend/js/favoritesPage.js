(() => {
  const form = document.getElementById('filters-form');
  const grid = document.getElementById('favorites-grid');
  if (!grid || !form) return;

  const empty = document.getElementById('favorites-empty');
  const loader = document.getElementById('favorites-loader');
  const resetButton = document.getElementById('reset-filters');
  const pagination = document.getElementById('favorites-pagination');
  const prevButton = document.getElementById('favorites-prev');
  const nextButton = document.getElementById('favorites-next');
  const pageNumbers = document.getElementById('favorites-page-numbers');
  const pageInput = document.getElementById('favorites-page-input');
  const goPageButton = document.getElementById('favorites-go-page');

  if (!pagination || !prevButton || !nextButton || !pageNumbers || !pageInput || !goPageButton) return;

  const SEARCH_LIMIT = 5000;
  const FAVORITES_DRAFT_KEY = 'favoritesFiltersDraftV1';
  const DEFAULT_FILTERS = {
    sortBy: 'popularity',
    sortDirection: 'desc'
  };

  const state = {
    filters: { ...DEFAULT_FILTERS },
    favoriteIds: new Set(),
    ready: false,
    page: 1,
    perPage: 12,
    filteredItems: []
  };

  const multiSelects = Array.from(form.querySelectorAll('.multi-select'));

  const closeAllMultiSelects = (except = null) => {
    multiSelects.forEach((select) => {
      if (select === except) return;
      select.classList.remove('open');
    });
  };

  const updateMultiSelectLabel = (select) => {
    const trigger = select.querySelector('.multi-select-trigger');
    const baseLabel = select.dataset.filterLabel || 'Обрати';
    const selected = select.querySelectorAll('input[type="checkbox"]:checked');

    if (!trigger) return;
    trigger.textContent = selected.length ? `${baseLabel}: ${selected.length}` : baseLabel;
  };

  const bindMultiSelectEvents = (select) => {
    if (!select || select.dataset.bound === '1') return;

    const trigger = select.querySelector('.multi-select-trigger');
    const checkboxes = select.querySelectorAll('input[type="checkbox"]');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = select.classList.contains('open');
      closeAllMultiSelects();
      if (!isOpen) select.classList.add('open');
    });

    checkboxes.forEach((checkbox) => {
      checkbox.addEventListener('change', () => updateMultiSelectLabel(select));
    });

    select.dataset.bound = '1';
  };

  const initMultiSelects = () => {
    multiSelects.forEach((select) => {
      bindMultiSelectEvents(select);
      updateMultiSelectLabel(select);
    });

    document.addEventListener('click', (event) => {
      if (event.target.closest('.multi-select')) return;
      closeAllMultiSelects();
    });
  };

  const collectFilters = () => {
    const formData = new FormData(form);
    const filters = {};

    formData.forEach((value, key) => {
      const normalized = String(value).trim();
      if (!normalized) return;

      if (!filters[key]) {
        filters[key] = normalized;
        return;
      }

      filters[key] = `${filters[key]},${normalized}`;
    });

    return filters;
  };

  const saveDraftToStorage = (page = state.page) => {
    const draft = {
      filters: {
        ...DEFAULT_FILTERS,
        ...collectFilters()
      },
      page: Math.max(1, Number(page) || 1)
    };

    localStorage.setItem(FAVORITES_DRAFT_KEY, JSON.stringify(draft));
  };

  const readDraftFromStorage = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(FAVORITES_DRAFT_KEY) || 'null');
      if (!parsed || typeof parsed !== 'object') return null;
      return parsed;
    } catch {
      return null;
    }
  };

  const applyFiltersToForm = (filters) => {
    const names = new Set([
      ...Object.keys(DEFAULT_FILTERS),
      'title',
      'queryText',
      'includeIngredients',
      'excludeIngredients',
      'type',
      'cuisine',
      'diet',
      'maxReadyTime',
      'minServings',
      'maxServings'
    ]);

    names.forEach((name) => {
      const checkboxes = form.querySelectorAll(`input[type="checkbox"][name="${name}"]`);
      const value = filters[name];

      if (checkboxes.length) {
        const selected = new Set(
          String(value || '')
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        );

        checkboxes.forEach((checkbox) => {
          checkbox.checked = selected.has(checkbox.value);
        });
        return;
      }

      const control = form.elements[name];
      if (!control || !('value' in control)) return;
      control.value = value ?? DEFAULT_FILTERS[name] ?? '';
    });
  };

  const syncStateToUrl = () => {
    const params = new URLSearchParams();

    Object.entries(state.filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    });

    if (state.page > 1) {
      params.set('page', String(state.page));
    }

    const query = params.toString();
    const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', url);
  };

  const restoreStateFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    const hasUrlFilters = [...params.keys()].some((key) => key !== 'page');

    if (hasUrlFilters) {
      const restoredFilters = { ...DEFAULT_FILTERS };
      params.forEach((value, key) => {
        if (key === 'page') return;
        restoredFilters[key] = value;
      });

      const page = Number(params.get('page'));
      state.page = Number.isFinite(page) && page > 0 ? page : 1;
      state.filters = restoredFilters;
      applyFiltersToForm(restoredFilters);
      return;
    }

    const draft = readDraftFromStorage();
    if (!draft) {
      state.page = 1;
      state.filters = { ...DEFAULT_FILTERS };
      applyFiltersToForm(state.filters);
      return;
    }

    state.page = Math.max(1, Number(draft.page) || 1);
    state.filters = {
      ...DEFAULT_FILTERS,
      ...(draft.filters || {})
    };
    applyFiltersToForm(state.filters);
  };

  const getMaxPage = () => Math.max(1, Math.ceil(state.filteredItems.length / state.perPage));

  const scrollToResultsTop = () => {
    const headerHeight = document.querySelector('.site-header')?.offsetHeight || 0;
    const top = Math.max(0, grid.getBoundingClientRect().top + window.scrollY - headerHeight - 8);
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const renderPageNumbers = (maxPage) => {
    pageNumbers.innerHTML = '';

    const addButton = (page) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `btn btn-light page-number ${page === state.page ? 'active' : ''}`;
      button.textContent = String(page);
      button.disabled = page === state.page;
      button.addEventListener('click', () => {
        state.page = page;
        saveDraftToStorage(state.page);
        syncStateToUrl();
        renderPagedResults();
        scrollToResultsTop();
      });
      pageNumbers.appendChild(button);
    };

    const addDots = () => {
      const dots = document.createElement('span');
      dots.className = 'page-dots';
      dots.textContent = '...';
      pageNumbers.appendChild(dots);
    };

    const pages = [...new Set([1, maxPage, state.page - 1, state.page, state.page + 1])]
      .filter((page) => page >= 1 && page <= maxPage)
      .sort((a, b) => a - b);

    let previous = 0;
    pages.forEach((page) => {
      if (previous && page - previous > 1) addDots();
      addButton(page);
      previous = page;
    });
  };

  const syncPagination = () => {
    const maxPage = getMaxPage();
    pageInput.max = String(maxPage);
    pageInput.value = String(state.page);
    prevButton.disabled = state.page <= 1;
    nextButton.disabled = state.page >= maxPage;
    renderPageNumbers(maxPage);
  };

  const renderPagedResults = () => {
    const items = state.filteredItems;
    if (!items.length) {
      grid.innerHTML = '';
      pagination.classList.add('hidden');
      return;
    }

    const maxPage = getMaxPage();
    state.page = Math.min(Math.max(1, state.page), maxPage);
    const offset = (state.page - 1) * state.perPage;
    const pageItems = items.slice(offset, offset + state.perPage);

    pagination.classList.toggle('hidden', items.length <= state.perPage);
    UI.renderCards(grid, pageItems);
    syncPagination();
  };

  const render = async (forceRefresh = false) => {
    loader?.classList.remove('hidden');
    empty.classList.add('hidden');

    try {
      await Favorites.init();

      if (!Favorites.isAuthorized()) {
        state.favoriteIds = new Set();
        state.filteredItems = [];
        state.page = 1;
        saveDraftToStorage(state.page);
        syncStateToUrl();
        grid.innerHTML = '';
        pagination.classList.add('hidden');
        empty.textContent = 'Щоб переглядати обране, увійдіть у свій акаунт.';
        empty.classList.remove('hidden');
        return;
      }

      if (!state.ready || forceRefresh) {
        const favoriteItems = await Favorites.read();
        state.favoriteIds = new Set(favoriteItems.map((item) => Number(item.id)));
        state.ready = true;
      }

      if (!state.favoriteIds.size) {
        state.filteredItems = [];
        state.page = 1;
        saveDraftToStorage(state.page);
        syncStateToUrl();
        grid.innerHTML = '';
        pagination.classList.add('hidden');
        empty.textContent = 'Ви ще не додали рецепти в обране.';
        empty.classList.remove('hidden');
        return;
      }

      const data = await Api.searchRecipes({
        ...state.filters,
        number: SEARCH_LIMIT,
        offset: 0
      });
      const items = (data.results || []).filter((item) => state.favoriteIds.has(Number(item.id)));
      state.filteredItems = items;

      if (!items.length) {
        state.page = 1;
        saveDraftToStorage(state.page);
        syncStateToUrl();
        grid.innerHTML = '';
        pagination.classList.add('hidden');
        empty.textContent = 'За вашим запитом нічого не знайдено в обраному.';
        empty.classList.remove('hidden');
        return;
      }

      empty.classList.add('hidden');
      renderPagedResults();
      saveDraftToStorage(state.page);
      syncStateToUrl();
    } catch (error) {
      state.filteredItems = [];
      grid.innerHTML = '';
      pagination.classList.add('hidden');
      empty.textContent = error.message || 'Не вдалося завантажити обране.';
      empty.classList.remove('hidden');
    } finally {
      loader?.classList.add('hidden');
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    state.page = 1;
    state.filters = collectFilters();
    saveDraftToStorage(state.page);
    syncStateToUrl();
    render();
  });

  resetButton?.addEventListener('click', () => {
    form.reset();
    state.page = 1;
    state.filters = { ...DEFAULT_FILTERS };
    multiSelects.forEach((select) => updateMultiSelectLabel(select));
    closeAllMultiSelects();
    localStorage.removeItem(FAVORITES_DRAFT_KEY);
    syncStateToUrl();
    render();
  });

  prevButton.addEventListener('click', () => {
    if (state.page <= 1) return;
    state.page -= 1;
    saveDraftToStorage(state.page);
    syncStateToUrl();
    renderPagedResults();
    scrollToResultsTop();
  });

  nextButton.addEventListener('click', () => {
    const maxPage = getMaxPage();
    if (state.page >= maxPage) return;
    state.page += 1;
    saveDraftToStorage(state.page);
    syncStateToUrl();
    renderPagedResults();
    scrollToResultsTop();
  });

  goPageButton.addEventListener('click', () => {
    const targetPage = Number(pageInput.value);
    if (!Number.isFinite(targetPage) || targetPage < 1) return;
    state.page = Math.min(Math.max(1, targetPage), getMaxPage());
    saveDraftToStorage(state.page);
    syncStateToUrl();
    renderPagedResults();
    scrollToResultsTop();
  });

  pageInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const targetPage = Number(pageInput.value);
    if (!Number.isFinite(targetPage) || targetPage < 1) return;
    state.page = Math.min(Math.max(1, targetPage), getMaxPage());
    saveDraftToStorage(state.page);
    syncStateToUrl();
    renderPagedResults();
    scrollToResultsTop();
  });

  const controls = Array.from(form.querySelectorAll('input, select, textarea'));
  controls.forEach((control) => {
    const handler = () => saveDraftToStorage(1);
    control.addEventListener('input', handler);
    control.addEventListener('change', handler);
  });

  const start = () => {
    restoreStateFromUrl();
    initMultiSelects();
    syncStateToUrl();
    render(true);
  };

  start();
})();



