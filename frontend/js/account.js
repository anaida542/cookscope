(() => {
  const accountPageHead = document.querySelector('.account-page-head');
  const pageTitle = document.querySelector('.account-page .page-title');
  const status = document.getElementById('account-status');
  const authPanel = document.getElementById('auth-panel');
  const authTitle = document.getElementById('auth-title');
  const authForm = document.getElementById('auth-form');
  const authDisplayName = document.getElementById('auth-display-name');
  const authEmail = document.getElementById('auth-email');
  const authPassword = document.getElementById('auth-password');
  const authPasswordConfirm = document.getElementById('auth-password-confirm');
  const authSubmit = document.getElementById('auth-submit');
  const authSwitch = document.getElementById('auth-switch');

  const sessionBlock = document.getElementById('account-session');
  const profilePanel = document.getElementById('profile-panel');
  const profileForm = document.getElementById('profile-form');
  const profileDisplayName = document.getElementById('profile-display-name');
  const profileEmail = document.getElementById('profile-email');
  const profileHideFavorites = document.getElementById('profile-hide-favorites');
  const profileImageDropzone = document.getElementById('profile-image-dropzone');
  const profileImageDropzoneText = document.getElementById('profile-image-dropzone-text');
  const profileImagePick = document.getElementById('profile-image-pick');
  const profileImageFile = document.getElementById('profile-image-file');
  const profileImageRemove = document.getElementById('profile-image-remove');
  const profileFeedback = document.getElementById('profile-feedback');
  const profileImagePreview = document.getElementById('profile-image-preview');
  const profileCropModal = document.getElementById('profile-crop-modal');
  const profileCropCanvas = document.getElementById('profile-crop-canvas');
  const profileCropZoom = document.getElementById('profile-crop-zoom');
  const profileCropCancel = document.getElementById('profile-crop-cancel');
  const profileCropApply = document.getElementById('profile-crop-apply');
  const accountHeaderAvatar = document.getElementById('account-header-avatar');
  const accountFollowStats = document.getElementById('account-follow-stats');
  const accountFollowersLink = document.getElementById('account-followers-link');
  const accountFollowingLink = document.getElementById('account-following-link');
  const accountFollowersCount = document.getElementById('account-followers-count');
  const accountFollowingCount = document.getElementById('account-following-count');
  const accountFollowListModal = document.getElementById('account-follow-list-modal');
  const accountFollowListTitle = document.getElementById('account-follow-list-title');
  const accountFollowList = document.getElementById('account-follow-list');
  const accountFollowListEmpty = document.getElementById('account-follow-list-empty');
  const accountFollowListCloseButton = document.getElementById('account-follow-list-close');
  const feedback = document.getElementById('account-feedback');
  const headerAccountIndicator = document.getElementById('account-indicator');
  const logoutButton = document.getElementById('logout-button');
  const deleteAccountButton = document.getElementById('delete-account-button');
  const deleteProfileModal = document.getElementById('delete-profile-modal');
  const deleteProfilePasswordInput = document.getElementById('delete-profile-password');
  const deleteProfileFeedback = document.getElementById('delete-profile-feedback');
  const deleteProfileCancelButton = document.getElementById('delete-profile-cancel');
  const deleteProfileConfirmButton = document.getElementById('delete-profile-confirm');
  const toggleProfileEditButton = document.getElementById('toggle-profile-edit');
  const toggleRecipeCreateButton = document.getElementById('toggle-recipe-create');
  const toggleMyRecipesButton = document.getElementById('toggle-my-recipes');
  const closeProfileEditButton = document.getElementById('close-profile-edit');
  const closeRecipeCreateButton = document.getElementById('close-recipe-create');
  const closeMyRecipesButton = document.getElementById('close-my-recipes');
  const recipeCreatePanel = document.getElementById('recipe-create-panel');
  const recipeCreateForm = document.getElementById('recipe-create-form');
  const recipeCreateHeading = recipeCreatePanel?.querySelector('.panel-head h3');
  const recipeCreateSubmitButton = document.getElementById('recipe-create-submit');
  const recipeCreateFeedback = document.getElementById('recipe-create-feedback');
  const recipeSuccessModal = document.getElementById('recipe-success-modal');
  const recipeSuccessText = document.getElementById('recipe-success-text');
  const recipeSuccessCloseButton = document.getElementById('recipe-success-close');
  const myRecipesPanel = document.getElementById('my-recipes-panel');
  const myRecipesGrid = document.getElementById('my-recipes-grid');
  const myRecipesEmpty = document.getElementById('my-recipes-empty');
  const myRecipesPagination = document.getElementById('my-recipes-pagination');
  const myRecipesPrevButton = document.getElementById('my-recipes-prev');
  const myRecipesNextButton = document.getElementById('my-recipes-next');
  const myRecipesPageNumbers = document.getElementById('my-recipes-page-numbers');
  const myRecipesPageInput = document.getElementById('my-recipes-page-input');
  const myRecipesPageGoButton = document.getElementById('my-recipes-page-go');
  const myRecipesFiltersForm = document.getElementById('my-recipes-filters-form');
  const myRecipesResetFiltersButton = document.getElementById('my-recipes-reset-filters');
  const recipeTitle = document.getElementById('recipe-title');
  const recipeImageDropzone = document.getElementById('recipe-image-dropzone');
  const recipeImageDropzoneText = document.getElementById('recipe-image-dropzone-text');
  const recipeImagePick = document.getElementById('recipe-image-pick');
  const recipeImageFile = document.getElementById('recipe-image-file');
  const recipeImagePreview = document.getElementById('recipe-image-preview');
  const recipeTime = document.getElementById('recipe-time');
  const recipeServings = document.getElementById('recipe-servings');
  const recipeCuisine = document.getElementById('recipe-cuisine');
  const recipeType = document.getElementById('recipe-type');
  const recipeDietsSelect = document.getElementById('recipe-diets-select');
  const recipeDietCheckboxes = Array.from(recipeCreateForm?.querySelectorAll('input[name="recipe-diet"]') || []);
  const recipeSummary = document.getElementById('recipe-summary');
  const recipeVideoUrl = document.getElementById('recipe-video-url');
  const recipeIngredientsEditor = document.getElementById('recipe-ingredients-editor');
  const recipeIngredientsList = document.getElementById('recipe-ingredients-list');
  const recipeAddIngredientButton = document.getElementById('recipe-add-ingredient');
  const recipeAddIngredientSectionButton = document.getElementById('recipe-add-ingredient-section');
  const recipeInstructionsEditor = document.getElementById('recipe-instructions-editor');
  const recipeInstructionsList = document.getElementById('recipe-instructions-list');
  const recipeAddInstructionButton = document.getElementById('recipe-add-instruction');

  const SESSION_KEY = 'accountSession';
  const ACTIVE_PANEL_KEY = 'accountActivePanel';
  const MY_RECIPES_STATE_KEY = 'myRecipesStateV1';
  const RECIPE_CREATE_DRAFT_KEY = 'recipeCreateDraftV1';
  const PROFILE_FALLBACK_IMAGE = '/images/profile-placeholder.svg';
  const RECIPE_CREATE_TITLE = 'Додати власний рецепт';
  const RECIPE_EDIT_TITLE = 'Редагувати власний рецепт';
  const RECIPE_CREATE_SUBMIT_TEXT = 'Опублікувати рецепт';
  const RECIPE_EDIT_SUBMIT_TEXT = 'Зберегти зміни';
  const MY_RECIPES_DEFAULT_FILTERS = {
    sortBy: 'popularity',
    sortDirection: 'desc'
  };

  const MODE = {
    REGISTER: 'register',
    LOGIN: 'login'
  };

  const state = {
    mode: MODE.REGISTER,
    activePanel: null,
    profileImageValue: '',
    recipeImageValue: '',
    editingRecipeId: null,
    cropImageDataUrl: '',
    cropImageElement: null,
    cropFileName: '',
    cropOffsetX: 0,
    cropOffsetY: 0,
    cropDragActive: false,
    cropDragPointerId: null,
    cropDragLastX: 0,
    cropDragLastY: 0,
    draggedListRow: null,
    draggedListPlaceholder: null,
    draggedList: null,
    draggedListImage: null,
    followersCount: 0,
    followingCount: 0,
    myRecipesItems: [],
    myRecipesPage: 1,
    myRecipesPerPage: 12,
    myRecipesAllItems: [],
    myRecipesFilters: { ...MY_RECIPES_DEFAULT_FILTERS }
  };

  const ALLOWED_PANELS = new Set(['profile', 'recipe', 'my-recipes']);

  const persistActivePanel = () => {
    const session = Favorites.getSession();
    const isLoggedIn = Boolean(session?.token && session?.user?.email);
    if (!isLoggedIn || !ALLOWED_PANELS.has(state.activePanel)) {
      localStorage.removeItem(ACTIVE_PANEL_KEY);
      return;
    }

    localStorage.setItem(ACTIVE_PANEL_KEY, state.activePanel);
  };



    const PANEL_PATHS = {
    profile: '/account/profile-edit',
    recipe: '/account/create-recipe',
    'my-recipes': '/account/my-recipes'
  };

  const PANEL_BY_PATH = new Map([
    ['/account/profile-edit', 'profile'],
    ['/account/create-recipe', 'recipe'],
    ['/account/my-recipes', 'my-recipes']
  ]);

  const getPanelFromPath = () => {
    const currentPath = String(window.location.pathname || '').toLowerCase();
    return PANEL_BY_PATH.get(currentPath) || null;
  };

  const getPathForPanel = (panel) => (panel && PANEL_PATHS[panel] ? PANEL_PATHS[panel] : '/account');

  const navigateToPanelPath = (panel, { replace = false } = {}) => {
    const targetPath = getPathForPanel(panel);
    if (String(window.location.pathname || '').toLowerCase() === targetPath.toLowerCase()) return;

    try {
      const nextState = { ...(history.state || {}), accountPanel: panel || null };
      if (replace) {
        history.replaceState(nextState, '', targetPath);
      } else {
        history.pushState(nextState, '', targetPath);
      }
    } catch {
      // ignore history API failures
    }
  };

  const restoreActivePanel = (allowStoredPanel = true) => {
    const session = Favorites.getSession();
    const isLoggedIn = Boolean(session?.token && session?.user?.email);
    if (!isLoggedIn) return null;

    const pathPanel = getPanelFromPath();
    if (pathPanel) return pathPanel;

    if (!allowStoredPanel) return null;

    const fromStorage = String(localStorage.getItem(ACTIVE_PANEL_KEY) || '').trim();
    if (ALLOWED_PANELS.has(fromStorage)) {
      return fromStorage;
    }

    return null;
  };

  const isPageReload = () => {
    try {
      const navEntries =
        typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function'
          ? performance.getEntriesByType('navigation')
          : [];
      const navEntry = Array.isArray(navEntries) ? navEntries[0] : null;
      if (navEntry && typeof navEntry.type === 'string') return navEntry.type === 'reload';
      return Number(performance?.navigation?.type) === 1;
    } catch {
      return false;
    }
  };

  const openPanelWithHistory = (panel) => {
    state.activePanel = panel;
    navigateToPanelPath(panel);
    updateUi();
  };


  const showFeedback = (message, isError = false) => {
    if (!feedback) return;
    feedback.textContent = message || '';
    feedback.classList.toggle('hidden', !message);
    feedback.style.color = isError ? '#b54a2d' : '';
  };

  const showRecipeCreateFeedback = (message, isError = false) => {
    if (!recipeCreateFeedback) return;
    recipeCreateFeedback.textContent = message || '';
    recipeCreateFeedback.classList.toggle('hidden', !message);
    recipeCreateFeedback.style.color = isError ? '#b54a2d' : '';
  };

  const showProfileFeedback = (message, isError = false) => {
    if (!profileFeedback) return;
    profileFeedback.textContent = message || '';
    profileFeedback.classList.toggle('hidden', !message);
    profileFeedback.style.color = isError ? '#b54a2d' : '';
  };

  const showDeleteProfileFeedback = (message, isError = false) => {
    if (!deleteProfileFeedback) return;
    deleteProfileFeedback.textContent = message || '';
    deleteProfileFeedback.classList.toggle('hidden', !message);
    deleteProfileFeedback.style.color = isError ? '#b54a2d' : '';
  };

  const closeDeleteProfileModal = () => {
    deleteProfileModal?.classList.add('hidden');
    if (deleteProfilePasswordInput) deleteProfilePasswordInput.value = '';
    showDeleteProfileFeedback('');
  };

  const openDeleteProfileModal = () => {
    deleteProfileModal?.classList.remove('hidden');
    if (deleteProfilePasswordInput) {
      deleteProfilePasswordInput.value = '';
      deleteProfilePasswordInput.focus();
    }
    showDeleteProfileFeedback('');
  };

  const openRecipeSuccessModal = (text = 'Рецепт успішно створено.') => {
    if (recipeSuccessText) {
      recipeSuccessText.textContent = text;
    }
    recipeSuccessModal?.classList.remove('hidden');
  };

  const closeRecipeSuccessModal = () => {
    recipeSuccessModal?.classList.add('hidden');
    state.activePanel = null;
    closeDietSelect();
    updateUi();
  };

  const setFollowStats = (followersCount = 0, followingCount = 0) => {
    state.followersCount = Number.isFinite(Number(followersCount)) ? Number(followersCount) : 0;
    state.followingCount = Number.isFinite(Number(followingCount)) ? Number(followingCount) : 0;
    if (accountFollowersCount) accountFollowersCount.textContent = String(state.followersCount);
    if (accountFollowingCount) accountFollowingCount.textContent = String(state.followingCount);
  };

  const closeFollowListModal = () => {
    accountFollowListModal?.classList.add('hidden');
    if (accountFollowList) accountFollowList.innerHTML = '';
    accountFollowListEmpty?.classList.add('hidden');
  };

  const renderFollowListItems = (users = []) => {
    if (!accountFollowList) return;
    accountFollowList.innerHTML = '';

    const items = Array.isArray(users) ? users : [];
    if (!items.length) {
      accountFollowListEmpty?.classList.remove('hidden');
      return;
    }

    accountFollowListEmpty?.classList.add('hidden');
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
      accountFollowList.appendChild(row);
    });
  };

  const openFollowListModal = async (kind = 'followers') => {
    const session = Favorites.getSession();
    if (!session?.token || !session?.user?.id) return;

    const isFollowers = kind === 'followers';
    if (accountFollowListTitle) {
      accountFollowListTitle.textContent = isFollowers ? 'Підписники' : 'Підписки';
    }
    if (accountFollowList) accountFollowList.innerHTML = '';
    if (accountFollowListEmpty) {
      accountFollowListEmpty.textContent = 'Список порожній.';
      accountFollowListEmpty.classList.add('hidden');
    }
    accountFollowListModal?.classList.remove('hidden');

    try {
      const payload = isFollowers
        ? await Api.getUserFollowers(session.user.id, session.token)
        : await Api.getUserFollowing(session.user.id, session.token);
      renderFollowListItems(payload?.results || []);
    } catch (error) {
      if (accountFollowListEmpty) {
        accountFollowListEmpty.textContent = error.message || 'Не вдалося завантажити список.';
        accountFollowListEmpty.classList.remove('hidden');
      }
    }
  };

  const loadAccountFollowStats = async () => {
    const session = Favorites.getSession();
    if (!session?.token || !session?.user?.id) {
      setFollowStats(0, 0);
      return;
    }

    try {
      const payload = await Api.getUserProfile(session.user.id, session.token);
      setFollowStats(payload?.followersCount || 0, payload?.followingCount || 0);
    } catch {
      setFollowStats(0, 0);
    }
  };

  const setProfilePreview = (src) => {
    if (!profileImagePreview) return;
    const value = String(src || '').trim();
    profileImagePreview.src = value || PROFILE_FALLBACK_IMAGE;
    profileImagePreview.classList.remove('hidden');
    profileImageRemove?.classList.toggle('hidden', !value);
  };

  const resetAuthForm = () => {
    authForm?.reset();
    if (authDisplayName) authDisplayName.value = '';
    if (authEmail) authEmail.value = '';
    if (authPassword) authPassword.value = '';
    if (authPasswordConfirm) authPasswordConfirm.value = '';
  };

  const setMode = (mode) => {
    state.mode = mode;
    const isRegister = mode === MODE.REGISTER;

    if (authTitle) authTitle.textContent = isRegister ? 'Реєстрація' : 'Вхід';
    if (authSubmit) authSubmit.textContent = isRegister ? 'Створити акаунт' : 'Увійти';
    if (authDisplayName) {
      authDisplayName.classList.toggle('hidden', !isRegister);
      authDisplayName.required = isRegister;
      if (!isRegister) authDisplayName.value = '';
    }
    if (authPasswordConfirm) {
      authPasswordConfirm.classList.toggle('hidden', !isRegister);
      authPasswordConfirm.required = isRegister;
      if (!isRegister) authPasswordConfirm.value = '';
    }
    if (authSwitch) {
      authSwitch.textContent = isRegister
        ? 'Вже є акаунт? Увійти'
        : 'Ще немає акаунту? Зареєструватися';
    }
  };

  const updateUi = () => {
    const session = Favorites.getSession();
    const isLoggedIn = Boolean(session?.token && session?.user?.email);
    const pageTitleText = session?.user?.displayName || session?.user?.email || 'Акаунт';
    const isProfileOpen = state.activePanel === 'profile';
    const isRecipeOpen = state.activePanel === 'recipe';
    const isMyRecipesOpen = state.activePanel === 'my-recipes';
    const isPanelOpen = isProfileOpen || isRecipeOpen || isMyRecipesOpen;

    accountPageHead?.classList.toggle('hidden', isPanelOpen);
    if (pageTitle) {
      pageTitle.textContent = isLoggedIn ? pageTitleText : 'Акаунт';
    }
    pageTitle?.classList.toggle('hidden', isPanelOpen);
    status?.classList.toggle('hidden', isPanelOpen || isLoggedIn);

    authPanel?.classList.toggle('hidden', isLoggedIn);
    sessionBlock?.classList.toggle('hidden', !isLoggedIn || isPanelOpen);
    profilePanel?.classList.toggle('hidden', !isLoggedIn || !isProfileOpen);
    myRecipesPanel?.classList.toggle('hidden', !isLoggedIn || !isMyRecipesOpen);
    toggleProfileEditButton?.classList.toggle('hidden', !isLoggedIn);
    toggleRecipeCreateButton?.classList.toggle('hidden', !isLoggedIn);
    toggleMyRecipesButton?.classList.toggle('hidden', !isLoggedIn);
    recipeCreatePanel?.classList.toggle('hidden', !isLoggedIn || !isRecipeOpen);

    if (status) {
      status.textContent = 'Створіть акаунт або увійдіть, щоб зберігати обране та ставити оцінки.';
    }

    if (isLoggedIn) {
      if (profileDisplayName) profileDisplayName.value = session.user.displayName || '';
      if (profileEmail) profileEmail.value = session.user.email || '';
      if (profileHideFavorites) profileHideFavorites.checked = Boolean(session.user.hideFavorites);
      state.profileImageValue = session.user.profileImage || '';
      setProfilePreview(state.profileImageValue);
      if (accountHeaderAvatar) {
        accountHeaderAvatar.src = session.user.profileImage || PROFILE_FALLBACK_IMAGE;
        accountHeaderAvatar.classList.remove('hidden');
      }
      accountFollowStats?.classList.remove('hidden');
      setFollowStats(state.followersCount, state.followingCount);
    }

    if (!isLoggedIn) {
      state.activePanel = null;
      state.profileImageValue = '';
      state.recipeImageValue = '';
      state.editingRecipeId = null;
      state.myRecipesAllItems = [];
      state.myRecipesItems = [];
      state.myRecipesPage = 1;
      state.myRecipesFilters = { ...MY_RECIPES_DEFAULT_FILTERS };
      if (myRecipesFiltersForm) myRecipesFiltersForm.reset();
      updateMyRecipesFilterLabels();
      if (myRecipesGrid) myRecipesGrid.innerHTML = '';
      myRecipesEmpty?.classList.add('hidden');
      myRecipesPagination?.classList.add('hidden');
      setProfilePreview('');
      if (profileHideFavorites) profileHideFavorites.checked = false;
      if (accountHeaderAvatar) {
        accountHeaderAvatar.classList.add('hidden');
        accountHeaderAvatar.removeAttribute('src');
      }
      profileImageRemove?.classList.add('hidden');
      accountFollowStats?.classList.add('hidden');
      setFollowStats(0, 0);
      closeFollowListModal();
    }

    persistActivePanel();
  };

  const getListEditorKind = (listNode) => (listNode?.id === 'recipe-instructions-list' ? 'instructions' : 'ingredients');

  const createListEditorRow = (placeholder, value = '', type = 'item', options = {}) => {
    const listKind = options.listKind || 'ingredients';
    const isInstructionsList = listKind === 'instructions';
    const row = document.createElement('div');
    row.className = 'list-editor-row';
    if (isInstructionsList) row.classList.add('is-instruction');
    if (type === 'section') row.classList.add('is-section');
    row.dataset.rowType = type;
    row.dataset.stepImage = '';

    const normalizedValue =
      isInstructionsList && value && typeof value === 'object'
        ? String(value.text || '').trim()
        : String(value || '').trim();
    const normalizedStepImage =
      isInstructionsList && value && typeof value === 'object'
        ? String(value.image || '').trim()
        : '';

    const handle = document.createElement('span');
    handle.className = 'list-editor-handle';
    handle.setAttribute('aria-hidden', 'true');
    handle.setAttribute('draggable', 'true');
    handle.innerHTML = '&#8801;';

    const input = document.createElement('input');
    input.className = 'list-editor-input';
    input.type = 'text';
    input.placeholder = placeholder;
    input.value = normalizedValue;

    const removeButton = document.createElement('button');
    removeButton.className = 'list-editor-remove';
    removeButton.type = 'button';
    removeButton.setAttribute('aria-label', 'Видалити рядок');
    removeButton.innerHTML = '&#10005;';

    row.appendChild(handle);
    row.appendChild(input);
    row.appendChild(removeButton);

    if (isInstructionsList) {
      const media = document.createElement('div');
      media.className = 'list-editor-step-media';

      const imageButton = document.createElement('button');
      imageButton.className = 'btn btn-light list-editor-step-image-btn';
      imageButton.type = 'button';
      imageButton.textContent = 'Додати фото кроку';

      const imageInput = document.createElement('input');
      imageInput.className = 'hidden';
      imageInput.type = 'file';
      imageInput.accept = 'image/png,image/jpeg,image/jpg,image/webp,image/gif';

      const imagePreviewWrap = document.createElement('div');
      imagePreviewWrap.className = 'list-editor-step-image-wrap hidden';

      const preview = document.createElement('img');
      preview.className = 'list-editor-step-image hidden';
      preview.alt = 'Зображення кроку';

      const removeImageButton = document.createElement('button');
      removeImageButton.className = 'list-editor-step-image-remove';
      removeImageButton.type = 'button';
      removeImageButton.setAttribute('aria-label', 'Видалити фото кроку');
      removeImageButton.innerHTML = '&#10005;';
      removeImageButton.classList.add('hidden');

      const setStepImage = (imagePath = '') => {
        const safePath = String(imagePath || '').trim();
        row.dataset.stepImage = safePath;
        if (!safePath) {
          preview.removeAttribute('src');
          preview.classList.add('hidden');
          imagePreviewWrap.classList.add('hidden');
          removeImageButton.classList.add('hidden');
          imageButton.textContent = 'Додати фото кроку';
          return;
        }

        preview.src = safePath;
        preview.classList.remove('hidden');
        imagePreviewWrap.classList.remove('hidden');
        removeImageButton.classList.remove('hidden');
        imageButton.textContent = 'Змінити фото кроку';
      };

      imageButton.addEventListener('click', () => {
        imageInput.click();
      });

      const processStepImageFile = async (file) => {
        if (!file) return;

        const uploadedPath = await uploadInstructionStepImage(file);
        if (!uploadedPath) return;

        setStepImage(uploadedPath);
        persistRecipeCreateDraft();
        imageInput.value = '';
      };

      imageInput.addEventListener('change', async () => {
        const [file] = imageInput.files || [];
        await processStepImageFile(file);
      });

      imageButton.addEventListener('dragover', (event) => {
        event.preventDefault();
        imageButton.classList.add('drag-active');
      });

      imageButton.addEventListener('dragenter', (event) => {
        event.preventDefault();
        imageButton.classList.add('drag-active');
      });

      imageButton.addEventListener('dragleave', () => {
        imageButton.classList.remove('drag-active');
      });

      imageButton.addEventListener('drop', async (event) => {
        event.preventDefault();
        imageButton.classList.remove('drag-active');
        const [file] = event.dataTransfer?.files || [];
        await processStepImageFile(file);
      });

      if (normalizedStepImage) {
        setStepImage(normalizedStepImage);
      }

      preview.addEventListener('error', () => {
        preview.src = '/images/placeholder-recipe.svg';
        preview.classList.remove('hidden');
      });

      removeImageButton.addEventListener('click', () => {
        setStepImage('');
        persistRecipeCreateDraft();
      });

      imagePreviewWrap.appendChild(preview);
      imagePreviewWrap.appendChild(removeImageButton);
      media.appendChild(imageButton);
      media.appendChild(imageInput);
      media.appendChild(imagePreviewWrap);
      row.appendChild(media);
    }

    return row;
  };

  const setListEditorValues = (listNode, values, placeholder) => {
    if (!listNode) return;
    const listKind = getListEditorKind(listNode);
    listNode.innerHTML = '';
    const safeValues = Array.isArray(values) ? values : [];
    if (!safeValues.length) {
      listNode.appendChild(createListEditorRow(placeholder, '', 'item', { listKind }));
      return;
    }

    if (listKind === 'instructions') {
      safeValues
        .map((item) =>
          typeof item === 'string'
            ? { text: String(item || '').trim(), image: '' }
            : { text: String(item?.text || '').trim(), image: String(item?.image || '').trim() }
        )
        .filter((item) => item.text)
        .forEach((item) => {
          listNode.appendChild(createListEditorRow(placeholder, item, 'item', { listKind }));
        });
      return;
    }

    safeValues
      .map((item) => String(item || '').trim())
      .filter(Boolean)
      .forEach((value) => {
        const isSection = String(value).trim().endsWith(':');
        const sectionValue = isSection ? String(value).replace(/:\s*$/, '').trim() : value;
        listNode.appendChild(
          createListEditorRow(placeholder, sectionValue, isSection ? 'section' : 'item', { listKind })
        );
      });
  };

  const getListEditorValues = (listNode) =>
    Array.from(listNode?.querySelectorAll('.list-editor-row') || [])
      .map((row) => {
        const listKind = getListEditorKind(listNode);
        const input = row.querySelector('.list-editor-input');
        const value = String(input?.value || '').trim();
        if (!value) return '';
        if (listKind === 'instructions') {
          return {
            text: value,
            image: String(row.dataset.stepImage || '').trim()
          };
        }
        if (row.dataset.rowType === 'section') {
          return /:\s*$/.test(value) ? value : `${value}:`;
        }
        return value;
      })
      .filter(Boolean);

  const addListEditorRow = (listNode, placeholder, type = 'item') => {
    if (!listNode) return;
    listNode.appendChild(createListEditorRow(placeholder, '', type, { listKind: getListEditorKind(listNode) }));
  };

  const getDragAfterRow = (listNode, y) => {
    const rows = Array.from(listNode.querySelectorAll('.list-editor-row')).filter(
      (row) => row !== state.draggedListRow && row !== state.draggedListPlaceholder
    );
    let closest = null;
    let closestOffset = Number.NEGATIVE_INFINITY;

    rows.forEach((row) => {
      const box = row.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closestOffset) {
        closestOffset = offset;
        closest = row;
      }
    });

    return closest;
  };

  const initListEditorDnd = (listNode) => {
    if (!listNode) return;

    listNode.addEventListener('dragstart', (event) => {
      const handle = event.target.closest('.list-editor-handle');
      if (!handle) return;

      const row = handle.closest('.list-editor-row');
      if (!row) return;

      state.draggedListRow = row;
      state.draggedList = listNode;
      row.classList.add('dragging');
      row.classList.add('dragging-source');

      const placeholder = document.createElement('div');
      placeholder.className = 'list-editor-row list-editor-placeholder';
      placeholder.style.height = `${Math.max(row.getBoundingClientRect().height, 40)}px`;
      row.insertAdjacentElement('afterend', placeholder);
      state.draggedListPlaceholder = placeholder;

      const dragImage = row.cloneNode(true);
      dragImage.classList.add('list-editor-drag-image');
      dragImage.style.width = `${Math.max(row.getBoundingClientRect().width, 220)}px`;
      document.body.appendChild(dragImage);
      state.draggedListImage = dragImage;

      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', 'reorder');
        event.dataTransfer.setDragImage(dragImage, 24, 20);
      }
    });

    listNode.addEventListener('dragover', (event) => {
      if (!state.draggedListRow || !state.draggedListPlaceholder) return;
      if (state.draggedList !== listNode) {
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'none';
        return;
      }
      event.preventDefault();
      const afterRow = getDragAfterRow(listNode, event.clientY);
      if (!afterRow) {
        listNode.appendChild(state.draggedListPlaceholder);
        return;
      }
      if (afterRow !== state.draggedListPlaceholder) {
        listNode.insertBefore(state.draggedListPlaceholder, afterRow);
      }
    });

    listNode.addEventListener('drop', (event) => {
      if (!state.draggedListRow || !state.draggedListPlaceholder) return;
      if (state.draggedList !== listNode) return;
      event.preventDefault();
    });

    listNode.addEventListener('dragend', () => {
      if (state.draggedListRow && state.draggedListPlaceholder) {
        state.draggedListPlaceholder.insertAdjacentElement('beforebegin', state.draggedListRow);
      }
      state.draggedListRow?.classList.remove('dragging');
      state.draggedListRow?.classList.remove('dragging-source');
      state.draggedListPlaceholder?.remove();
      state.draggedListImage?.remove();
      state.draggedListRow = null;
      state.draggedListPlaceholder = null;
      state.draggedList = null;
      state.draggedListImage = null;
    });
  };

  const getUkrainianValidationMessage = (field) => {
    const validity = field?.validity;
    if (!validity) return '';

    if (validity.valueMissing) return 'Будь ласка, заповніть це поле.';
    if (validity.typeMismatch) return 'Будь ласка, введіть значення у правильному форматі.';
    if (validity.tooShort) return 'Значення занадто коротке.';
    if (validity.tooLong) return 'Значення занадто довге.';
    if (validity.rangeUnderflow) return 'Значення менше допустимого.';
    if (validity.rangeOverflow) return 'Значення більше допустимого.';
    if (validity.patternMismatch) return 'Значення не відповідає потрібному формату.';
    if (validity.stepMismatch) return 'Будь ласка, введіть коректне значення.';
    return 'Будь ласка, перевірте це поле.';
  };

  const attachUkrainianValidation = (form) => {
    if (!form) return;
    const controls = Array.from(form.querySelectorAll('input, select, textarea'));

    controls.forEach((field) => {
      field.addEventListener('invalid', () => {
        field.setCustomValidity(getUkrainianValidationMessage(field));
      });

      field.addEventListener('input', () => {
        field.setCustomValidity('');
      });

      field.addEventListener('change', () => {
        field.setCustomValidity('');
      });
    });
  };

  const clearRecipeFieldErrors = () => {
    [recipeTitle].forEach((field) => {
      field?.classList.remove('field-invalid');
    });
    recipeIngredientsEditor?.classList.remove('field-invalid');
    recipeInstructionsEditor?.classList.remove('field-invalid');
    recipeImageDropzone?.classList.remove('field-invalid');
  };

  const validateRecipePayload = (payload, { isEdit = false } = {}) => {
    const issues = [];

    if (!payload.title) {
      recipeTitle?.classList.add('field-invalid');
      issues.push('назву рецепта');
    }

    if (!Array.isArray(payload.ingredients) || !payload.ingredients.length) {
      recipeIngredientsEditor?.classList.add('field-invalid');
      issues.push('хоча б 1 інгредієнт');
    }

    if (!Array.isArray(payload.instructions) || !payload.instructions.length) {
      recipeInstructionsEditor?.classList.add('field-invalid');
      issues.push('хоча б 1 крок приготування');
    }

    if (!isEdit && !String(payload.image || '').trim()) {
      recipeImageDropzone?.classList.add('field-invalid');
      issues.push('фото рецепта');
    }

    return issues;
  };

  const setRecipeFormMode = (isEdit) => {
    if (recipeCreateHeading) {
      recipeCreateHeading.textContent = isEdit ? RECIPE_EDIT_TITLE : RECIPE_CREATE_TITLE;
    }
    if (recipeCreateSubmitButton) {
      recipeCreateSubmitButton.textContent = isEdit ? RECIPE_EDIT_SUBMIT_TEXT : RECIPE_CREATE_SUBMIT_TEXT;
    }
  };

  const clearRecipeForm = () => {
    recipeCreateForm?.reset();
    state.editingRecipeId = null;
    state.recipeImageValue = '';
    clearRecipeFieldErrors();
    setRecipeFormMode(false);
    updateDietSelectLabel();
    closeDietSelect();
    setImagePreview('');
    if (recipeImageDropzoneText) {
      recipeImageDropzoneText.textContent = 'Перетягніть картинку сюди або натисніть кнопку нижче';
    }
    setListEditorValues(recipeIngredientsList, [], 'Інгредієнт');
    setListEditorValues(recipeInstructionsList, [], 'Крок');
    clearRecipeCreateDraft();
  };

  const collectRecipeCreateDraft = () => ({
    title: recipeTitle?.value?.trim() || '',
    image: state.recipeImageValue || '',
    readyInMinutes: recipeTime?.value || '',
    servings: recipeServings?.value || '',
    cuisine: recipeCuisine?.value || '',
    type: recipeType?.value || '',
    diets: getSelectedDiets(),
    summary: recipeSummary?.value?.trim() || '',
    videoUrl: recipeVideoUrl?.value?.trim() || '',
    ingredients: getListEditorValues(recipeIngredientsList),
    instructions: getListEditorValues(recipeInstructionsList)
  });

  const persistRecipeCreateDraft = () => {
    if (state.editingRecipeId) return;
    const session = Favorites.getSession();
    if (!session?.token) return;

    localStorage.setItem(RECIPE_CREATE_DRAFT_KEY, JSON.stringify(collectRecipeCreateDraft()));
  };

  const restoreRecipeCreateDraft = () => {
    if (state.editingRecipeId) return;
    const session = Favorites.getSession();
    if (!session?.token) return;

    try {
      const parsed = JSON.parse(localStorage.getItem(RECIPE_CREATE_DRAFT_KEY) || 'null');
      if (!parsed || typeof parsed !== 'object') return;

      recipeTitle.value = String(parsed.title || '');
      recipeTime.value = String(parsed.readyInMinutes || '');
      recipeServings.value = String(parsed.servings || '');
      recipeCuisine.value = String(parsed.cuisine || '');
      recipeType.value = String(parsed.type || '');
      recipeSummary.value = String(parsed.summary || '');
      if (recipeVideoUrl) recipeVideoUrl.value = String(parsed.videoUrl || '');

      const selectedDiets = new Set(Array.isArray(parsed.diets) ? parsed.diets.map((item) => String(item).trim()) : []);
      recipeDietCheckboxes.forEach((checkbox) => {
        checkbox.checked = selectedDiets.has(checkbox.value);
      });
      updateDietSelectLabel();

      setListEditorValues(
        recipeIngredientsList,
        Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
        'Інгредієнт'
      );
      setListEditorValues(
        recipeInstructionsList,
        Array.isArray(parsed.instructions) ? parsed.instructions : [],
        'Крок'
      );

      state.recipeImageValue = String(parsed.image || '').trim();
      setImagePreview(state.recipeImageValue);
      if (recipeImageDropzoneText) {
        recipeImageDropzoneText.textContent = state.recipeImageValue
          ? 'Використовується поточне зображення. Можна вибрати нове.'
          : 'Перетягніть картинку сюди або натисніть кнопку нижче';
      }
    } catch {
      // ignore broken draft payloads
    }
  };

  const clearRecipeCreateDraft = () => {
    localStorage.removeItem(RECIPE_CREATE_DRAFT_KEY);
  };
  const ingredientToLine = (item) => {
    if (typeof item === 'string') return item;
    if (!item || typeof item !== 'object') return '';
    const raw = String(item.original || '').trim();
    if (raw) return raw;
    const fallback = `${item.amount || ''} ${item.unit || ''} ${item.name || ''}`;
    return String(fallback).replace(/\s+/g, ' ').trim();
  };

  const applyRecipeToForm = (recipe) => {
    recipeTitle.value = recipe.title || '';
    recipeTime.value = recipe.readyInMinutes || '';
    recipeServings.value = recipe.servings || '';
    recipeCuisine.value = Array.isArray(recipe.cuisines) ? recipe.cuisines[0] || '' : '';
    recipeType.value = Array.isArray(recipe.dishTypes) ? recipe.dishTypes[0] || '' : '';
    recipeSummary.value = recipe.summary || '';
    if (recipeVideoUrl) recipeVideoUrl.value = recipe.videoUrl || '';
    setListEditorValues(
      recipeIngredientsList,
      (recipe.ingredients || []).map(ingredientToLine).filter(Boolean),
      'Інгредієнт'
    );
    setListEditorValues(
      recipeInstructionsList,
      recipe.instructions || [],
      'Крок'
    );
    state.recipeImageValue = String(recipe.image || '').trim();
    setImagePreview(state.recipeImageValue);
    if (recipeImageDropzoneText) {
      recipeImageDropzoneText.textContent = state.recipeImageValue
        ? 'Використовується поточне зображення. Можна вибрати нове.'
        : 'Перетягніть картинку сюди або натисніть кнопку нижче';
    }

    const selectedDiets = new Set(Array.isArray(recipe.diets) ? recipe.diets.map((item) => String(item).trim()) : []);
    recipeDietCheckboxes.forEach((checkbox) => {
      checkbox.checked = selectedDiets.has(checkbox.value);
    });
    updateDietSelectLabel();
  };

  const openRecipeEditor = async (recipe) => {
    const session = Favorites.getSession();
    if (!session?.token) return;

    showRecipeCreateFeedback('Завантажуємо рецепт для редагування...');
    try {
      const data = await Api.getRecipeById(recipe.id);
      if (Number(data?.createdByUserId) !== Number(session.user?.id)) {
        throw new Error('Редагувати рецепт може лише автор');
      }
      clearRecipeCreateDraft();
      state.editingRecipeId = Number(recipe.id);
      setRecipeFormMode(true);
      applyRecipeToForm(data);
      state.activePanel = 'recipe';
      updateUi();
      showRecipeCreateFeedback('Режим редагування увімкнено.');
    } catch (error) {
      showRecipeCreateFeedback(error.message || 'Не вдалося завантажити рецепт для редагування.', true);
    }
  };

  const handleDeleteRecipe = async (recipe) => {
    const session = Favorites.getSession();
    if (!session?.token) return;
    if (!recipe?.id) return;

    const confirmed = window.confirm('Підтвердьте видалення рецепта. Цю дію не можна скасувати.');
    if (!confirmed) return;

    try {
      await Api.deleteRecipe(recipe.id, session.token);
      if (Number(state.editingRecipeId) === Number(recipe.id)) {
        clearRecipeForm();
      }
      showRecipeCreateFeedback('Рецепт успішно видалено.');
      await renderMyRecipes({ resetPage: false });
    } catch (error) {
      showRecipeCreateFeedback(error.message || 'Не вдалося видалити рецепт.', true);
    }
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

  const applyMyRecipesFiltersToForm = (filters = {}) => {
    if (!myRecipesFiltersForm) return;

    const names = [
      'title',
      'includeIngredients',
      'excludeIngredients',
      'type',
      'cuisine',
      'diet',
      'maxReadyTime',
      'minServings',
      'maxServings',
      'sortBy',
      'sortDirection'
    ];

    names.forEach((name) => {
      const checkboxes = myRecipesFiltersForm.querySelectorAll(`input[type="checkbox"][name="${name}"]`);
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

      const control = myRecipesFiltersForm.elements[name];
      if (!control || !('value' in control)) return;
      control.value = value ?? MY_RECIPES_DEFAULT_FILTERS[name] ?? '';
    });
  };

  const restoreMyRecipesState = () => {
    if (!myRecipesFiltersForm) return;

    try {
      const parsed = JSON.parse(localStorage.getItem(MY_RECIPES_STATE_KEY) || 'null');
      if (!parsed || typeof parsed !== 'object') return;

      state.myRecipesFilters = {
        ...MY_RECIPES_DEFAULT_FILTERS,
        ...(parsed.filters || {})
      };
      state.myRecipesPage = Math.max(1, Number(parsed.page) || 1);
      applyMyRecipesFiltersToForm(state.myRecipesFilters);
    } catch {
      state.myRecipesFilters = { ...MY_RECIPES_DEFAULT_FILTERS };
      state.myRecipesPage = 1;
      myRecipesFiltersForm.reset();
      applyMyRecipesFiltersToForm(state.myRecipesFilters);
    }
  };

  const persistMyRecipesState = (page = state.myRecipesPage) => {
    if (!myRecipesFiltersForm) return;

    const snapshot = {
      filters: {
        ...MY_RECIPES_DEFAULT_FILTERS,
        ...collectMyRecipesFilters()
      },
      page: Math.max(1, Number(page) || 1)
    };

    localStorage.setItem(MY_RECIPES_STATE_KEY, JSON.stringify(snapshot));
  };

  const clearMyRecipesState = () => {
    localStorage.removeItem(MY_RECIPES_STATE_KEY);
  };
  const collectMyRecipesFilters = () => {
    if (!myRecipesFiltersForm) return { ...MY_RECIPES_DEFAULT_FILTERS };

    const formData = new FormData(myRecipesFiltersForm);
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
      ...MY_RECIPES_DEFAULT_FILTERS,
      ...filters
    };
  };

  const applyMyRecipesFilters = (items = [], filters = {}) => {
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

  const updateMyRecipesFilterLabels = () => {
    if (!myRecipesFiltersForm) return;
    const selects = Array.from(myRecipesFiltersForm.querySelectorAll('.multi-select'));
    selects.forEach((select) => {
      const trigger = select.querySelector('.multi-select-trigger');
      const baseLabel = select.dataset.filterLabel || 'Обрати';
      const selected = select.querySelectorAll('input[type="checkbox"]:checked');
      if (!trigger) return;
      trigger.textContent = selected.length ? `${baseLabel}: ${selected.length}` : baseLabel;
    });
  };

  const refreshMyRecipesItems = ({ resetPage = false } = {}) => {
    state.myRecipesItems = applyMyRecipesFilters(state.myRecipesAllItems, state.myRecipesFilters);
    if (resetPage) state.myRecipesPage = 1;
    renderMyRecipesPage();
  };

  const getMyRecipesMaxPage = () => Math.max(1, Math.ceil(state.myRecipesItems.length / state.myRecipesPerPage));

  const renderMyRecipesPageNumbers = (maxPage) => {
    if (!myRecipesPageNumbers) return;
    myRecipesPageNumbers.innerHTML = '';

    const addButton = (page) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `btn btn-light page-number ${page === state.myRecipesPage ? 'active' : ''}`;
      button.textContent = String(page);
      button.disabled = page === state.myRecipesPage;
      button.addEventListener('click', () => {
        state.myRecipesPage = page;
        renderMyRecipesPage();
      });
      myRecipesPageNumbers.appendChild(button);
    };

    const addDots = () => {
      const dots = document.createElement('span');
      dots.className = 'page-dots';
      dots.textContent = '...';
      myRecipesPageNumbers.appendChild(dots);
    };

    const pages = [...new Set([1, maxPage, state.myRecipesPage - 1, state.myRecipesPage, state.myRecipesPage + 1])]
      .filter((page) => page >= 1 && page <= maxPage)
      .sort((a, b) => a - b);

    let previous = 0;
    pages.forEach((page) => {
      if (previous && page - previous > 1) addDots();
      addButton(page);
      previous = page;
    });
  };

  const syncMyRecipesPagination = () => {
    const maxPage = getMyRecipesMaxPage();
    if (myRecipesPageInput) {
      myRecipesPageInput.max = String(maxPage);
      myRecipesPageInput.value = String(state.myRecipesPage);
    }
    if (myRecipesPrevButton) myRecipesPrevButton.disabled = state.myRecipesPage <= 1;
    if (myRecipesNextButton) myRecipesNextButton.disabled = state.myRecipesPage >= maxPage;
    renderMyRecipesPageNumbers(maxPage);
  };

  const renderMyRecipesPage = () => {
    const session = Favorites.getSession();
    if (!myRecipesGrid || !session?.token) return;

    const items = state.myRecipesItems;
    if (!items.length) {
      myRecipesGrid.innerHTML = '';
      myRecipesEmpty?.classList.remove('hidden');
      myRecipesPagination?.classList.add('hidden');
      persistMyRecipesState(state.myRecipesPage);
      return;
    }

    const maxPage = getMyRecipesMaxPage();
    state.myRecipesPage = Math.min(Math.max(1, state.myRecipesPage), maxPage);
    const offset = (state.myRecipesPage - 1) * state.myRecipesPerPage;
    const pageItems = items.slice(offset, offset + state.myRecipesPerPage);

    myRecipesEmpty?.classList.add('hidden');
    myRecipesPagination?.classList.toggle('hidden', items.length <= state.myRecipesPerPage);
    UI.renderCards(myRecipesGrid, pageItems, {
      showFavorite: false,
      showAuthor: false,
      fullWidthDelete: true,
      currentUserId: session.user?.id,
      onEdit: openRecipeEditor,
      onDelete: handleDeleteRecipe
    });

    syncMyRecipesPagination();
    persistMyRecipesState(state.myRecipesPage);
  };

  const renderMyRecipes = async ({ resetPage = true } = {}) => {
    const session = Favorites.getSession();
    if (!session?.token || !myRecipesGrid) return;

    try {
      const data = await Api.getMyRecipes(session.token);
      const rawItems = Array.isArray(data.results) ? data.results : [];
      const detailedItems = await Promise.all(
        rawItems.map(async (item) => {
          try {
            const details = await Api.getRecipeById(item.id);
            return {
              ...item,
              ingredients: details.ingredients || []
            };
          } catch {
            return {
              ...item,
              ingredients: []
            };
          }
        })
      );

      state.myRecipesAllItems = detailedItems;
      refreshMyRecipesItems({ resetPage: true });
    } catch (error) {
      state.myRecipesAllItems = [];
      state.myRecipesAllItems = [];
      state.myRecipesItems = [];
      state.myRecipesPage = 1;
      state.myRecipesFilters = { ...MY_RECIPES_DEFAULT_FILTERS };
      if (myRecipesFiltersForm) myRecipesFiltersForm.reset();
      updateMyRecipesFilterLabels();
      myRecipesGrid.innerHTML = '';
      myRecipesPagination?.classList.add('hidden');
      if (myRecipesEmpty) {
        myRecipesEmpty.textContent = 'У вас поки немає рецептів.';
        myRecipesEmpty.classList.remove('hidden');
      }
    }
  };

  const setImagePreview = (src) => {
    if (!recipeImagePreview) return;
    const value = String(src || '').trim();
    if (!value) {
      recipeImagePreview.classList.add('hidden');
      recipeImagePreview.removeAttribute('src');
      return;
    }
    recipeImagePreview.src = value;
    recipeImagePreview.classList.remove('hidden');
  };

  const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Не вдалося прочитати файл'));
      reader.readAsDataURL(file);
    });

  const uploadInstructionStepImage = async (file) => {
    const session = Favorites.getSession();
    if (!session?.token) {
      showRecipeCreateFeedback('Щоб завантажувати зображення, потрібно увійти в акаунт.', true);
      return '';
    }

    const isImage = String(file?.type || '').startsWith('image/');
    if (!isImage) {
      showRecipeCreateFeedback('Оберіть файл зображення для кроку.', true);
      return '';
    }

    try {
      showRecipeCreateFeedback('Завантажуємо фото для кроку...');
      const dataUrl = await fileToDataUrl(file);
      const payload = await Api.uploadRecipeImage(dataUrl, session.token);
      const imagePath = String(payload.image || '').trim();
      if (!imagePath) {
        throw new Error('Не вдалося отримати шлях до зображення кроку');
      }
      showRecipeCreateFeedback('Фото для кроку успішно завантажено.');
      return imagePath;
    } catch (error) {
      showRecipeCreateFeedback(error.message || 'Не вдалося завантажити фото для кроку.', true);
      return '';
    }
  };

  const drawProfileCropPreview = () => {
    if (!profileCropCanvas || !state.cropImageElement) return;
    const canvas = profileCropCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const image = state.cropImageElement;
    const zoom = Number(profileCropZoom?.value || 1);

    const baseScale = Math.max(size / image.width, size / image.height);
    const scale = baseScale * zoom;
    const drawW = image.width * scale;
    const drawH = image.height * scale;
    const dx = (size - drawW) / 2 + state.cropOffsetX;
    const dy = (size - drawH) / 2 + state.cropOffsetY;

    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(image, dx, dy, drawW, drawH);
  };

  const closeProfileCropModal = () => {
    profileCropModal?.classList.add('hidden');
    state.cropImageDataUrl = '';
    state.cropImageElement = null;
    state.cropFileName = '';
    state.cropOffsetX = 0;
    state.cropOffsetY = 0;
    state.cropDragActive = false;
    state.cropDragPointerId = null;
    state.cropDragLastX = 0;
    state.cropDragLastY = 0;
  };

  const openProfileCropModal = async (file) => {
    if (!file) return false;
    const dataUrl = await fileToDataUrl(file);
    const image = new Image();

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('Не вдалося завантажити зображення'));
      image.src = dataUrl;
    });

    state.cropImageDataUrl = dataUrl;
    state.cropImageElement = image;
    state.cropFileName = String(file.name || '').trim();
    state.cropOffsetX = 0;
    state.cropOffsetY = 0;
    state.cropDragActive = false;
    state.cropDragPointerId = null;
    state.cropDragLastX = 0;
    state.cropDragLastY = 0;
    if (profileCropZoom) profileCropZoom.value = '1';
    profileCropModal?.classList.remove('hidden');
    drawProfileCropPreview();
    return true;
  };

  const getCropCanvasPoint = (event) => {
    if (!profileCropCanvas) return { x: 0, y: 0 };
    const rect = profileCropCanvas.getBoundingClientRect();
    const scaleX = profileCropCanvas.width / rect.width;
    const scaleY = profileCropCanvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  };

  const startCropDrag = (event) => {
    if (!profileCropCanvas || !state.cropImageElement) return;
    const point = getCropCanvasPoint(event);
    state.cropDragActive = true;
    state.cropDragPointerId = event.pointerId;
    state.cropDragLastX = point.x;
    state.cropDragLastY = point.y;
    profileCropCanvas.classList.add('dragging');
    profileCropCanvas.setPointerCapture(event.pointerId);
  };

  const moveCropDrag = (event) => {
    if (!state.cropDragActive || state.cropDragPointerId !== event.pointerId) return;
    const point = getCropCanvasPoint(event);
    state.cropOffsetX += point.x - state.cropDragLastX;
    state.cropOffsetY += point.y - state.cropDragLastY;
    state.cropDragLastX = point.x;
    state.cropDragLastY = point.y;
    drawProfileCropPreview();
  };

  const endCropDrag = (event) => {
    if (state.cropDragPointerId !== event.pointerId) return;
    state.cropDragActive = false;
    state.cropDragPointerId = null;
    profileCropCanvas?.classList.remove('dragging');
  };

  const uploadImageFile = async (file) => {
    const session = Favorites.getSession();
    if (!session?.token) {
      showRecipeCreateFeedback('Щоб завантажувати зображення, потрібно увійти в акаунт.', true);
      return;
    }

    if (!file) return;
    const isImage = String(file.type || '').startsWith('image/');
    if (!isImage) {
      showRecipeCreateFeedback('Оберіть файл зображення.', true);
      return;
    }

    showRecipeCreateFeedback('Завантажуємо зображення...');

    try {
      const dataUrl = await fileToDataUrl(file);
      const payload = await Api.uploadRecipeImage(dataUrl, session.token);
      const imagePath = String(payload.image || '').trim();
      if (!imagePath) {
        throw new Error('Не вдалося отримати шлях до зображення');
      }

      state.recipeImageValue = imagePath;
      recipeImageDropzone?.classList.remove('field-invalid');
      setImagePreview(imagePath);
      persistRecipeCreateDraft();
      showRecipeCreateFeedback('Зображення успішно завантажено.');
      if (recipeImageDropzoneText) {
        recipeImageDropzoneText.textContent = `Файл: ${file.name}`;
      }
    } catch (error) {
      showRecipeCreateFeedback(error.message || 'Не вдалося завантажити зображення.', true);
    } finally {
      recipeImageDropzone?.classList.remove('active');
      if (recipeImageFile) recipeImageFile.value = '';
    }
  };

  const uploadProfileImageFile = async (file) => {
    const session = Favorites.getSession();
    if (!session?.token) {
      showProfileFeedback('Щоб завантажувати фото профілю, потрібно увійти в акаунт.', true);
      return;
    }

    if (!file) return;
    const isImage = String(file.type || '').startsWith('image/');
    if (!isImage) {
      showProfileFeedback('Оберіть файл зображення.', true);
      return;
    }

    showProfileFeedback('Завантажуємо фото профілю...');

    try {
      const hasCrop = await openProfileCropModal(file);
      if (!hasCrop) return;
    } catch (error) {
      showProfileFeedback(error.message || 'Не вдалося підготувати фото профілю.', true);
      profileImageDropzone?.classList.remove('active');
      if (profileImageFile) profileImageFile.value = '';
    }
  };

  const applyProfileCropAndUpload = async () => {
    const session = Favorites.getSession();
    if (!session?.token || !profileCropCanvas) return;

    showProfileFeedback('Завантажуємо фото профілю...');

    try {
      const dataUrl = profileCropCanvas.toDataURL('image/jpeg', 0.92);
      const payload = await Api.uploadProfileImage(dataUrl, session.token);
      const imagePath = String(payload.image || '').trim();
      if (!imagePath) {
        throw new Error('Не вдалося отримати шлях до фото профілю');
      }

      state.profileImageValue = imagePath;
      setProfilePreview(imagePath);
      showProfileFeedback('Фото профілю успішно завантажено.');
      if (profileImageDropzoneText) {
        const fileName = state.cropFileName || 'обране фото';
        profileImageDropzoneText.textContent = `Файл: ${fileName}`;
      }
      closeProfileCropModal();
    } catch (error) {
      showProfileFeedback(error.message || 'Не вдалося завантажити фото профілю.', true);
    } finally {
      profileImageDropzone?.classList.remove('active');
      if (profileImageFile) profileImageFile.value = '';
    }
  };

  const closeDietSelect = () => {
    recipeDietsSelect?.classList.remove('open');
  };

  const updateDietSelectLabel = () => {
    const trigger = recipeDietsSelect?.querySelector('.multi-select-trigger');
    if (!trigger) return;
    const selectedCount = recipeDietCheckboxes.filter((item) => item.checked).length;
    trigger.textContent = selectedCount ? `Дієта: ${selectedCount}` : 'Дієта';
  };

  const initDietSelect = () => {
    if (!recipeDietsSelect) return;
    const trigger = recipeDietsSelect.querySelector('.multi-select-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = recipeDietsSelect.classList.contains('open');
      closeDietSelect();
      if (!isOpen) recipeDietsSelect.classList.add('open');
    });

    recipeDietCheckboxes.forEach((checkbox) => {
      checkbox.addEventListener('change', updateDietSelectLabel);
    });

    document.addEventListener('click', (event) => {
      if (event.target.closest('#recipe-diets-select')) return;
      closeDietSelect();
    });

    updateDietSelectLabel();
  };

  const getSelectedDiets = () => recipeDietCheckboxes.filter((item) => item.checked).map((item) => item.value);

  const saveSession = (payload) => {
    const session = {
      token: payload.token,
      user: payload.user
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    Favorites.saveSession(session);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const displayName = authDisplayName?.value?.trim() || '';
    const email = authEmail?.value?.trim();
    const password = authPassword?.value || '';
    const confirm = authPasswordConfirm?.value || '';

    if (!email || !password) return;
    if (state.mode === MODE.REGISTER && !displayName) return;

    if (state.mode === MODE.REGISTER && password !== confirm) {
      showFeedback('Паролі не співпадають.', true);
      return;
    }

    showFeedback(state.mode === MODE.REGISTER ? 'Реєстрація...' : 'Вхід...');

    try {
      const payload =
        state.mode === MODE.REGISTER
          ? await Api.register(email, password, displayName)
          : await Api.login(email, password);

      saveSession(payload);
      updateUi();
    try {
      await renderMyRecipes({ resetPage: false });
      await loadAccountFollowStats();
    } catch {
      // keep the account page interactive even if initial data loading fails
    }
      showFeedback(state.mode === MODE.REGISTER ? 'Акаунт створено та виконано вхід.' : '');
    } catch (error) {
      showFeedback(error.message, true);
    }
  };

  const handleCreateRecipe = async (event) => {
    event.preventDefault();
    const session = Favorites.getSession();
    if (!session?.token) {
      showRecipeCreateFeedback('Щоб додати рецепт, потрібно увійти в акаунт.', true);
      return;
    }

    const payload = {
      title: recipeTitle?.value?.trim(),
      image: state.recipeImageValue || '',
      readyInMinutes: recipeTime?.value,
      servings: recipeServings?.value,
      cuisines: recipeCuisine?.value ? [recipeCuisine.value] : [],
      dishTypes: recipeType?.value ? [recipeType.value] : [],
      diets: getSelectedDiets(),
      summary: recipeSummary?.value?.trim(),
      videoUrl: recipeVideoUrl?.value?.trim(),
      ingredients: getListEditorValues(recipeIngredientsList),
      instructions: getListEditorValues(recipeInstructionsList)
    };

    const isEdit = Number.isFinite(state.editingRecipeId) && state.editingRecipeId > 0;
    clearRecipeFieldErrors();
    const issues = validateRecipePayload(payload, { isEdit });
    if (issues.length) {
      showRecipeCreateFeedback(`Щоб опублікувати рецепт, заповніть: ${issues.join(', ')}.`, true);
      return;
    }

    showRecipeCreateFeedback(isEdit ? 'Зберігаємо зміни...' : 'Публікуємо рецепт...');

    try {
      if (isEdit) {
        await Api.updateRecipe(state.editingRecipeId, payload, session.token);
        openRecipeSuccessModal('Рецепт успішно відредаговано.');
      } else {
        await Api.createRecipe(payload, session.token);
        openRecipeSuccessModal('Рецепт успішно створено.');
      }
      clearRecipeForm();
      await renderMyRecipes({ resetPage: false });
    } catch (error) {
      showRecipeCreateFeedback(error.message, true);
    }
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    const session = Favorites.getSession();
    if (!session?.token) {
      showProfileFeedback('Щоб редагувати профіль, потрібно увійти в акаунт.', true);
      return;
    }

    const payload = {
      email: profileEmail?.value?.trim(),
      displayName: profileDisplayName?.value?.trim(),
      profileImage: state.profileImageValue || '',
      hideFavorites: Boolean(profileHideFavorites?.checked)
    };

    try {
      const data = await Api.updateProfile(payload, session.token);
      Favorites.saveSession({
        token: session.token,
        user: data.user
      });
      localStorage.setItem(SESSION_KEY, JSON.stringify({ token: session.token, user: data.user }));
      updateUi();
      await loadAccountFollowStats();
      openRecipeSuccessModal('Профіль успішно відредаговано.');
    } catch (error) {
      showProfileFeedback(error.message, true);
    }
  };

  const init = async () => {
    try {
      await Favorites.init();
      state.activePanel = restoreActivePanel(isPageReload());
    } catch {
      state.activePanel = null;
    }
    accountHeaderAvatar?.addEventListener('error', () => {
      accountHeaderAvatar.src = PROFILE_FALLBACK_IMAGE;
      accountHeaderAvatar.classList.remove('hidden');
    });
    profileImagePreview?.addEventListener('error', () => {
      profileImagePreview.src = PROFILE_FALLBACK_IMAGE;
      profileImagePreview.classList.remove('hidden');
    });
    setMode(MODE.REGISTER);
    initDietSelect();
    initListEditorDnd(recipeIngredientsList);
    initListEditorDnd(recipeInstructionsList);
    setRecipeFormMode(false);
    setListEditorValues(recipeIngredientsList, [], 'Інгредієнт');
    setListEditorValues(recipeInstructionsList, [], 'Крок');
    restoreMyRecipesState();
    restoreRecipeCreateDraft();
    navigateToPanelPath(state.activePanel, { replace: true });
    updateUi();

    window.addEventListener('popstate', async () => {
      state.activePanel = getPanelFromPath() || null;
      updateUi();
      if (state.activePanel === 'my-recipes') {
        await renderMyRecipes({ resetPage: false });
      }
    });
    try {
      await renderMyRecipes({ resetPage: false });
      await loadAccountFollowStats();
    } catch {
      // keep the account page interactive even if initial data loading fails
    }

    authForm?.addEventListener('submit', handleSubmit);
    profileForm?.addEventListener('submit', handleProfileSubmit);
    recipeCreateForm?.addEventListener('submit', handleCreateRecipe);
    attachUkrainianValidation(authForm);
    attachUkrainianValidation(profileForm);
    attachUkrainianValidation(recipeCreateForm);

    headerAccountIndicator?.addEventListener('click', (event) => {
      // On account page: open profile URL without creating extra history entries.
      event.preventDefault();
      state.activePanel = null;
      navigateToPanelPath(null, { replace: true });
      updateUi();
    });

    const myRecipesMultiSelects = Array.from(myRecipesFiltersForm?.querySelectorAll('.multi-select') || []);
    const closeMyRecipesMultiSelects = () => {
      myRecipesMultiSelects.forEach((select) => select.classList.remove('open'));
    };

    myRecipesMultiSelects.forEach((select) => {
      const trigger = select.querySelector('.multi-select-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const isOpen = select.classList.contains('open');
        closeMyRecipesMultiSelects();
        if (!isOpen) select.classList.add('open');
      });
      select.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
        checkbox.addEventListener('change', updateMyRecipesFilterLabels);
      });
    });

    document.addEventListener('click', (event) => {
      if (event.target.closest('#my-recipes-filters-form .multi-select')) return;
      closeMyRecipesMultiSelects();
    });

    myRecipesFiltersForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      state.myRecipesFilters = collectMyRecipesFilters();
      persistMyRecipesState(1);
      refreshMyRecipesItems({ resetPage: true });
    });

    myRecipesResetFiltersButton?.addEventListener('click', () => {
      myRecipesFiltersForm?.reset();
      state.myRecipesFilters = { ...MY_RECIPES_DEFAULT_FILTERS };
      clearMyRecipesState();
      updateMyRecipesFilterLabels();
      refreshMyRecipesItems({ resetPage: true });
    });

    updateMyRecipesFilterLabels();

    myRecipesFiltersForm?.addEventListener('input', () => {
      persistMyRecipesState(1);
    });
    myRecipesFiltersForm?.addEventListener('change', () => {
      persistMyRecipesState(1);
    });

    recipeCreateForm?.addEventListener('input', () => {
      persistRecipeCreateDraft();
    });
    recipeCreateForm?.addEventListener('change', () => {
      persistRecipeCreateDraft();
    });

    myRecipesPrevButton?.addEventListener('click', () => {
      if (state.myRecipesPage <= 1) return;
      state.myRecipesPage -= 1;
      renderMyRecipesPage();
    });
    myRecipesNextButton?.addEventListener('click', () => {
      const maxPage = getMyRecipesMaxPage();
      if (state.myRecipesPage >= maxPage) return;
      state.myRecipesPage += 1;
      renderMyRecipesPage();
    });
    myRecipesPageGoButton?.addEventListener('click', () => {
      const targetPage = Number(myRecipesPageInput?.value);
      if (!Number.isFinite(targetPage) || targetPage < 1) return;
      state.myRecipesPage = Math.min(Math.max(1, targetPage), getMyRecipesMaxPage());
      renderMyRecipesPage();
    });
    myRecipesPageInput?.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const targetPage = Number(myRecipesPageInput.value);
      if (!Number.isFinite(targetPage) || targetPage < 1) return;
      state.myRecipesPage = Math.min(Math.max(1, targetPage), getMyRecipesMaxPage());
      renderMyRecipesPage();
    });
    [recipeTitle].forEach((field) => {
      field?.addEventListener('input', () => {
        field.classList.remove('field-invalid');
      });
    });
    recipeIngredientsList?.addEventListener('input', () => {
      recipeIngredientsEditor?.classList.remove('field-invalid');
    });
    recipeInstructionsList?.addEventListener('input', () => {
      recipeInstructionsEditor?.classList.remove('field-invalid');
    });
    recipeAddIngredientButton?.addEventListener('click', () => {
      addListEditorRow(recipeIngredientsList, 'Інгредієнт');
      recipeIngredientsEditor?.classList.remove('field-invalid');
      persistRecipeCreateDraft();
    });
    recipeAddIngredientSectionButton?.addEventListener('click', () => {
      addListEditorRow(recipeIngredientsList, 'Розділ', 'section');
      recipeIngredientsEditor?.classList.remove('field-invalid');
      persistRecipeCreateDraft();
    });
    recipeAddInstructionButton?.addEventListener('click', () => {
      addListEditorRow(recipeInstructionsList, 'Крок');
      recipeInstructionsEditor?.classList.remove('field-invalid');
      persistRecipeCreateDraft();
    });
    recipeCreateForm?.addEventListener('click', (event) => {
      const removeButton = event.target.closest('.list-editor-remove');
      if (!removeButton) return;
      const row = removeButton.closest('.list-editor-row');
      const list = row?.parentElement;
      row?.remove();
      if (list?.id === 'recipe-ingredients-list' && !list.children.length) {
        addListEditorRow(recipeIngredientsList, 'Інгредієнт');
      }
      if (list?.id === 'recipe-instructions-list' && !list.children.length) {
        addListEditorRow(recipeInstructionsList, 'Крок');
      }
      persistRecipeCreateDraft();
    });
    profileImagePick?.addEventListener('click', () => {
      profileImageFile?.click();
    });
    profileImageRemove?.addEventListener('click', () => {
      state.profileImageValue = '';
      setProfilePreview('');
      if (profileImageDropzoneText) {
        profileImageDropzoneText.textContent = 'Фото профілю видалено. Збережіть профіль, щоб застосувати зміни.';
      }
      showProfileFeedback('Фото профілю буде видалено після збереження профілю.');
    });
    profileImageFile?.addEventListener('change', async () => {
      const [file] = profileImageFile.files || [];
      await uploadProfileImageFile(file);
    });
    profileImageDropzone?.addEventListener('dragover', (event) => {
      event.preventDefault();
      profileImageDropzone.classList.add('active');
    });
    profileImageDropzone?.addEventListener('dragleave', () => {
      profileImageDropzone.classList.remove('active');
    });
    profileImageDropzone?.addEventListener('drop', async (event) => {
      event.preventDefault();
      profileImageDropzone.classList.remove('active');
      const [file] = event.dataTransfer?.files || [];
      await uploadProfileImageFile(file);
    });
    profileCropZoom?.addEventListener('input', drawProfileCropPreview);
    profileCropCanvas?.addEventListener('pointerdown', startCropDrag);
    profileCropCanvas?.addEventListener('pointermove', moveCropDrag);
    profileCropCanvas?.addEventListener('pointerup', endCropDrag);
    profileCropCanvas?.addEventListener('pointercancel', endCropDrag);
    profileCropCancel?.addEventListener('click', () => {
      closeProfileCropModal();
      showProfileFeedback('');
    });
    profileCropModal?.addEventListener('click', (event) => {
      if (event.target === profileCropModal) {
        closeProfileCropModal();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !profileCropModal?.classList.contains('hidden')) {
        closeProfileCropModal();
      }
      if (event.key === 'Escape' && !recipeSuccessModal?.classList.contains('hidden')) {
        closeRecipeSuccessModal();
      }
      if (event.key === 'Escape' && !accountFollowListModal?.classList.contains('hidden')) {
        closeFollowListModal();
      }
      if (event.key === 'Escape' && !deleteProfileModal?.classList.contains('hidden')) {
        closeDeleteProfileModal();
      }
    });
    profileCropApply?.addEventListener('click', async () => {
      await applyProfileCropAndUpload();
    });
    recipeSuccessCloseButton?.addEventListener('click', closeRecipeSuccessModal);
    recipeSuccessModal?.addEventListener('click', (event) => {
      if (event.target === recipeSuccessModal) {
        closeRecipeSuccessModal();
      }
    });
    accountFollowListCloseButton?.addEventListener('click', closeFollowListModal);
    accountFollowListModal?.addEventListener('click', (event) => {
      if (event.target === accountFollowListModal) {
        closeFollowListModal();
      }
    });
    accountFollowersLink?.addEventListener('click', async () => {
      await openFollowListModal('followers');
    });
    accountFollowingLink?.addEventListener('click', async () => {
      await openFollowListModal('following');
    });

    recipeImagePick?.addEventListener('click', () => {
      recipeImageFile?.click();
    });

    recipeImageFile?.addEventListener('change', async () => {
      const [file] = recipeImageFile.files || [];
      await uploadImageFile(file);
    });

    recipeImageDropzone?.addEventListener('dragover', (event) => {
      event.preventDefault();
      recipeImageDropzone.classList.add('active');
    });

    recipeImageDropzone?.addEventListener('dragleave', () => {
      recipeImageDropzone.classList.remove('active');
    });

    recipeImageDropzone?.addEventListener('drop', async (event) => {
      event.preventDefault();
      recipeImageDropzone.classList.remove('active');
      const [file] = event.dataTransfer?.files || [];
      await uploadImageFile(file);
    });

    authSwitch?.addEventListener('click', () => {
      setMode(state.mode === MODE.REGISTER ? MODE.LOGIN : MODE.REGISTER);
      showFeedback('');
    });

    toggleProfileEditButton?.addEventListener('click', () => {
      openPanelWithHistory('profile');
      showProfileFeedback('');
    });

    toggleRecipeCreateButton?.addEventListener('click', () => {
      clearRecipeForm();
      openPanelWithHistory('recipe');
      showRecipeCreateFeedback('');
    });

    toggleMyRecipesButton?.addEventListener('click', async () => {
      openPanelWithHistory('my-recipes');
      await renderMyRecipes({ resetPage: false });
    });

    closeProfileEditButton?.addEventListener('click', () => {
      state.activePanel = null;
      navigateToPanelPath(null, { replace: true });
      updateUi();
    });

    closeRecipeCreateButton?.addEventListener('click', () => {
      clearRecipeForm();
      state.activePanel = null;
      navigateToPanelPath(null, { replace: true });
      closeDietSelect();
      updateUi();
    });

    closeMyRecipesButton?.addEventListener('click', () => {
      state.activePanel = null;
      navigateToPanelPath(null, { replace: true });
      updateUi();
    });
    deleteAccountButton?.addEventListener('click', () => {
      const session = Favorites.getSession();
      if (!session?.token) {
        showFeedback('\u0429\u043e\u0431 \u0432\u0438\u0434\u0430\u043b\u0438\u0442\u0438 \u043f\u0440\u043e\u0444\u0456\u043b\u044c, \u043f\u043e\u0442\u0440\u0456\u0431\u043d\u043e \u0443\u0432\u0456\u0439\u0442\u0438 \u0432 \u0430\u043a\u0430\u0443\u043d\u0442.', true);
        return;
      }

      openDeleteProfileModal();
    });

    deleteProfileCancelButton?.addEventListener('click', () => {
      closeDeleteProfileModal();
    });

    deleteProfileModal?.addEventListener('click', (event) => {
      if (event.target === deleteProfileModal) {
        closeDeleteProfileModal();
      }
    });

    deleteProfileConfirmButton?.addEventListener('click', async () => {
      const session = Favorites.getSession();
      if (!session?.token) {
        showFeedback('\u0429\u043e\u0431 \u0432\u0438\u0434\u0430\u043b\u0438\u0442\u0438 \u043f\u0440\u043e\u0444\u0456\u043b\u044c, \u043f\u043e\u0442\u0440\u0456\u0431\u043d\u043e \u0443\u0432\u0456\u0439\u0442\u0438 \u0432 \u0430\u043a\u0430\u0443\u043d\u0442.', true);
        closeDeleteProfileModal();
        return;
      }

      const confirmPassword = deleteProfilePasswordInput?.value || '';
      if (!confirmPassword) {
        showDeleteProfileFeedback('\u0412\u0432\u0435\u0434\u0456\u0442\u044c \u043f\u0430\u0440\u043e\u043b\u044c \u0434\u043b\u044f \u043f\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0436\u0435\u043d\u043d\u044f \u0432\u0438\u0434\u0430\u043b\u0435\u043d\u043d\u044f \u043f\u0440\u043e\u0444\u0456\u043b\u044e.', true);
        deleteProfilePasswordInput?.focus();
        return;
      }

      showDeleteProfileFeedback('\u0412\u0438\u0434\u0430\u043b\u044f\u0454\u043c\u043e \u043f\u0440\u043e\u0444\u0456\u043b\u044c...');

      try {
        await Api.deleteProfile(session.token, confirmPassword);

        Favorites.clearSession();
        localStorage.removeItem(SESSION_KEY);
        setMode(MODE.REGISTER);
        resetAuthForm();
        state.activePanel = null;
        navigateToPanelPath(null, { replace: true });
        clearRecipeForm();
        updateUi();
        closeFollowListModal();
        closeDeleteProfileModal();
        showRecipeCreateFeedback('');
        showProfileFeedback('');
        if (profileImageDropzoneText) {
          profileImageDropzoneText.textContent = '\u041f\u0435\u0440\u0435\u0442\u044f\u0433\u043d\u0456\u0442\u044c \u0444\u043e\u0442\u043e \u043f\u0440\u043e\u0444\u0456\u043b\u044e \u0430\u0431\u043e \u043d\u0430\u0442\u0438\u0441\u043d\u0456\u0442\u044c \u043a\u043d\u043e\u043f\u043a\u0443';
        }
        if (myRecipesEmpty) {
          myRecipesEmpty.textContent = '\u0423 \u0432\u0430\u0441 \u043f\u043e\u043a\u0438 \u043d\u0435\u043c\u0430\u0454 \u0440\u0435\u0446\u0435\u043f\u0442\u0456\u0432.';
        }
        setImagePreview('');
        showFeedback('\u041f\u0440\u043e\u0444\u0456\u043b\u044c \u0432\u0438\u0434\u0430\u043b\u0435\u043d\u043e.');
      } catch (error) {
        showDeleteProfileFeedback(error.message || '\u041d\u0435 \u0432\u0434\u0430\u043b\u043e\u0441\u044f \u0432\u0438\u0434\u0430\u043b\u0438\u0442\u0438 \u043f\u0440\u043e\u0444\u0456\u043b\u044c.', true);
      }
    });

    logoutButton?.addEventListener('click', () => {
      const confirmed = window.confirm('Підтвердьте вихід з акаунта.');
      if (!confirmed) return;

      Favorites.clearSession();
      localStorage.removeItem(SESSION_KEY);
      setMode(MODE.REGISTER);
      resetAuthForm();
      state.activePanel = null;
      navigateToPanelPath(null, { replace: true });
      clearRecipeForm();
      updateUi();
      closeFollowListModal();
      showFeedback('Ви вийшли з акаунту.');
      showRecipeCreateFeedback('');
      showProfileFeedback('');
      if (profileImageDropzoneText) {
        profileImageDropzoneText.textContent = 'Перетягніть фото профілю або натисніть кнопку';
      }
      if (myRecipesEmpty) {
        myRecipesEmpty.textContent = 'У вас поки немає рецептів.';
      }
      setImagePreview('');
    });
  };

  init();
})();
