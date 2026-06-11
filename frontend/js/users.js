(() => {
  const searchInput = document.getElementById('users-search-input');
  const searchButton = document.getElementById('users-search-button');
  const usersGrid = document.getElementById('users-grid');
  const empty = document.getElementById('users-empty');

  const pagination = document.getElementById('users-pagination');
  const prevButton = document.getElementById('users-prev-page');
  const nextButton = document.getElementById('users-next-page');
  const pageNumbers = document.getElementById('users-page-numbers');
  const pageInput = document.getElementById('users-page-input');
  const goPageButton = document.getElementById('users-go-page');

  if (!searchInput || !searchButton || !usersGrid || !empty) return;

  const state = {
    query: '',
    page: 1,
    perPage: 12,
    totalResults: 0
  };

  const getSessionToken = () => Favorites.getSession()?.token || '';
  const getMaxPage = () => Math.max(1, Math.ceil(state.totalResults / state.perPage));

  const syncUrl = () => {
    const params = new URLSearchParams(window.location.search);
    if (state.query) {
      params.set('q', state.query);
    } else {
      params.delete('q');
    }

    if (state.page > 1) {
      params.set('page', String(state.page));
    } else {
      params.delete('page');
    }

    const target = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', target);
  };

  const loadStateFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    state.query = String(params.get('q') || '').trim();
    const parsedPage = Number(params.get('page'));
    state.page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;
    searchInput.value = state.query;
  };

  const renderUserCard = (item) => {
    const article = document.createElement('article');
    article.className = 'user-card';

    article.innerHTML = `
      <a class="user-avatar-link" href="/user/${item.id}">
        <img class="user-avatar" src="${item.profileImage || '/images/profile-placeholder.svg'}" alt="Аватар ${item.displayName}" />
      </a>
      <div class="user-card-body">
        <a class="user-name" href="/user/${item.id}">${item.displayName || item.email}</a>
        <p class="user-meta">Підписники: ${item.followersCount} · Підписки: ${item.followingCount}</p>
      </div>
      <div class="user-card-actions">
        <button class="btn btn-light user-follow-btn" type="button">${item.isFollowing ? 'Відписатися' : 'Підписатися'}</button>
      </div>
    `;

    const avatar = article.querySelector('.user-avatar');
    avatar?.addEventListener('error', () => {
      avatar.src = '/images/profile-placeholder.svg';
    });

    const followButton = article.querySelector('.user-follow-btn');
    followButton?.addEventListener('click', async () => {
      const token = getSessionToken();
      if (!token) {
        alert('Щоб підписуватися, потрібно увійти в акаунт.');
        return;
      }

      try {
        if (item.isFollowing) {
          const payload = await Api.unfollowUser(item.id, token);
          item.isFollowing = false;
          item.followersCount = payload.followersCount;
          followButton.textContent = 'Підписатися';
        } else {
          const payload = await Api.followUser(item.id, token);
          item.isFollowing = true;
          item.followersCount = payload.followersCount;
          followButton.textContent = 'Відписатися';
        }

        const stats = article.querySelector('.user-meta');
        if (stats) {
          stats.textContent = `Підписники: ${item.followersCount} · Підписки: ${item.followingCount}`;
        }
      } catch (error) {
        alert(error.message || 'Не вдалося оновити підписку.');
      }
    });

    return article;
  };

  const renderUsers = (items) => {
    usersGrid.innerHTML = '';
    if (!items.length) {
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    items.forEach((item) => usersGrid.appendChild(renderUserCard(item)));
  };

  const renderPageNumbers = () => {
    if (!pageNumbers) return;
    pageNumbers.innerHTML = '';

    const maxPage = getMaxPage();
    const currentPage = Math.min(state.page, maxPage);

    const addButton = (page) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `btn btn-light page-number ${page === currentPage ? 'active' : ''}`;
      button.textContent = String(page);
      button.disabled = page === currentPage;
      button.addEventListener('click', () => {
        state.page = page;
        loadUsers({ scroll: true });
      });
      pageNumbers.appendChild(button);
    };

    const addDots = () => {
      const dots = document.createElement('span');
      dots.className = 'page-dots';
      dots.textContent = '...';
      pageNumbers.appendChild(dots);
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

  const updatePagination = () => {
    if (!pagination || !prevButton || !nextButton || !pageInput) return;

    const maxPage = getMaxPage();
    state.page = Math.min(Math.max(1, state.page), maxPage);

    pagination.classList.toggle('hidden', state.totalResults <= state.perPage);
    pageInput.max = String(maxPage);
    pageInput.value = String(state.page);
    prevButton.disabled = state.page <= 1;
    nextButton.disabled = state.page >= maxPage;
    renderPageNumbers();
  };

  const loadUsers = async ({ resetPage = false, scroll = false } = {}) => {
    if (resetPage) state.page = 1;
    state.query = searchInput.value.trim();

    try {
      const token = getSessionToken();
      const payload = await Api.searchUsers({
        q: state.query,
        page: state.page,
        perPage: state.perPage
      }, token);

      state.totalResults = Number(payload.totalResults) || 0;
      state.page = Number.isFinite(Number(payload.page)) ? Number(payload.page) : state.page;

      renderUsers(Array.isArray(payload.results) ? payload.results : []);
      updatePagination();
      syncUrl();

      if (scroll) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (error) {
      usersGrid.innerHTML = '';
      state.totalResults = 0;
      updatePagination();
      empty.textContent = error.message || 'Не вдалося завантажити учасників.';
      empty.classList.remove('hidden');
    }
  };

  const goToPage = (value) => {
    const targetPage = Number(value);
    if (!Number.isFinite(targetPage)) return;

    const maxPage = getMaxPage();
    state.page = Math.min(Math.max(1, Math.floor(targetPage)), maxPage);
    loadUsers({ scroll: true });
  };

  const init = async () => {
    await Favorites.init();
    loadStateFromUrl();

    searchButton.addEventListener('click', () => loadUsers({ resetPage: true }));
    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        loadUsers({ resetPage: true });
      }
    });

    prevButton?.addEventListener('click', () => {
      if (state.page <= 1) return;
      state.page -= 1;
      loadUsers({ scroll: true });
    });

    nextButton?.addEventListener('click', () => {
      if (state.page >= getMaxPage()) return;
      state.page += 1;
      loadUsers({ scroll: true });
    });

    goPageButton?.addEventListener('click', () => goToPage(pageInput?.value));
    pageInput?.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      goToPage(pageInput.value);
    });

    loadUsers();
  };

  init();
})();
