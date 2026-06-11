(() => {
  const form = document.getElementById('filters-form');
  if (!form) return;

  const grid = document.getElementById('catalog-grid');
  const loader = document.getElementById('catalog-loader');
  const empty = document.getElementById('catalog-empty');
  const pageNumbers = document.getElementById('page-numbers');
  const prevButton = document.getElementById('prev-page');
  const nextButton = document.getElementById('next-page');
  const pageInput = document.getElementById('page-input');
  const goPageButton = document.getElementById('go-page');
  const resetButton = document.getElementById('reset-filters');
  const CATALOG_DRAFT_KEY = 'catalogFiltersDraftV1';
  const DEFAULT_FILTERS = {
    sortBy: 'popularity',
    sortDirection: 'desc'
  };

  const state = {
    page: 1,
    limit: 12,
    totalResults: 0,
    filters: { ...DEFAULT_FILTERS }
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

  const refreshMultiSelect = (select) => {
    if (!select) return;
    select.dataset.bound = '0';
    bindMultiSelectEvents(select);
    updateMultiSelectLabel(select);
  };

  const initMultiSelects = () => {
    multiSelects.forEach((select) => {
      refreshMultiSelect(select);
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
    localStorage.setItem(CATALOG_DRAFT_KEY, JSON.stringify(draft));
  };

  const readDraftFromStorage = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(CATALOG_DRAFT_KEY) || 'null');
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

  const getMaxPage = () => Math.max(1, Math.ceil(state.totalResults / state.limit));
  const scrollToResultsTop = () => {
    if (!grid) return;
    const headerHeight = document.querySelector('.site-header')?.offsetHeight || 0;
    const top = Math.max(0, grid.getBoundingClientRect().top + window.scrollY - headerHeight - 8);
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const renderPageNumbers = (maxPage) => {
    if (!pageNumbers) return;
    pageNumbers.innerHTML = '';

    const addButton = (page) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `btn btn-light page-number ${page === state.page ? 'active' : ''}`;
      button.textContent = String(page);
      button.disabled = page === state.page;
      button.addEventListener('click', () => goToPage(page));
      pageNumbers.appendChild(button);
    };

    const addDots = () => {
      const dots = document.createElement('span');
      dots.className = 'page-dots';
      dots.textContent = '...';
      pageNumbers.appendChild(dots);
    };

    const set = new Set([1, maxPage, state.page - 1, state.page, state.page + 1]);
    const pages = [...set].filter((page) => page >= 1 && page <= maxPage).sort((a, b) => a - b);

    let prev = 0;
    pages.forEach((page) => {
      if (prev && page - prev > 1) addDots();
      addButton(page);
      prev = page;
    });
  };

  const syncPagination = () => {
    const maxPage = getMaxPage();
    if (pageInput) {
      pageInput.max = String(maxPage);
      pageInput.value = String(state.page);
    }
    prevButton.disabled = state.page <= 1;
    nextButton.disabled = state.page >= maxPage;
    renderPageNumbers(maxPage);
  };

  const loadRecipes = async () => {
    loader.classList.remove('hidden');
    empty.classList.add('hidden');

    try {
      const params = {
        ...state.filters,
        number: state.limit,
        offset: (state.page - 1) * state.limit
      };

      const data = await Api.searchRecipes(params);
      state.totalResults = data.totalResults || 0;

      if (!data.results?.length) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
      } else {
        UI.renderCards(grid, data.results);
      }

      syncPagination();
    } catch (error) {
      grid.innerHTML = '';
      empty.textContent = error.message;
      empty.classList.remove('hidden');
    } finally {
      loader.classList.add('hidden');
    }
  };

  const goToPage = (targetPage) => {
    const maxPage = getMaxPage();
    const nextPage = Math.min(Math.max(1, Number(targetPage) || 1), maxPage);
    if (nextPage === state.page) return;
    state.page = nextPage;
    saveDraftToStorage(state.page);
    syncStateToUrl();
    scrollToResultsTop();
    loadRecipes();
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    state.page = 1;
    state.filters = collectFilters();
    saveDraftToStorage(state.page);
    syncStateToUrl();
    loadRecipes();
  });

  prevButton.addEventListener('click', () => {
    if (state.page <= 1) return;
    state.page -= 1;
    saveDraftToStorage(state.page);
    syncStateToUrl();
    scrollToResultsTop();
    loadRecipes();
  });

  nextButton.addEventListener('click', () => {
    const maxPage = getMaxPage();
    if (state.page >= maxPage) return;
    state.page += 1;
    saveDraftToStorage(state.page);
    syncStateToUrl();
    scrollToResultsTop();
    loadRecipes();
  });

  goPageButton?.addEventListener('click', () => {
    goToPage(pageInput?.value);
  });

  pageInput?.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    goToPage(pageInput.value);
  });

  resetButton.addEventListener('click', () => {
    form.reset();
    multiSelects.forEach((select) => updateMultiSelectLabel(select));
    closeAllMultiSelects();
    state.page = 1;
    state.filters = { ...DEFAULT_FILTERS };
    localStorage.removeItem(CATALOG_DRAFT_KEY);
    syncStateToUrl();
    loadRecipes();
  });

  const controls = Array.from(form.querySelectorAll('input, select, textarea'));
  controls.forEach((control) => {
    const handler = () => saveDraftToStorage(1);
    control.addEventListener('input', handler);
    control.addEventListener('change', handler);
  });

  const start = async () => {
    await Favorites.init();
    restoreStateFromUrl();
    initMultiSelects();
    syncStateToUrl();
    loadRecipes();
  };

  start();
})();
