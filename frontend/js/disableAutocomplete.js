(() => {
  const FIELD_SELECTOR = 'input, textarea';

  const shouldHandle = (field) => {
    if (!field || field.disabled || field.readOnly) return false;
    if (field.tagName === 'TEXTAREA') return true;

    const type = String(field.getAttribute('type') || 'text').toLowerCase();
    return [
      'text',
      'search',
      'email',
      'url',
      'tel',
      'number',
      'password'
    ].includes(type);
  };

  const unlockField = (field) => {
    if (!field || field.dataset.suggestUnlocked === '1') return;
    field.dataset.suggestUnlocked = '1';
    field.readOnly = false;
  };

  const applyNoSuggest = (field) => {
    if (!shouldHandle(field)) return;
    if (field.dataset.noSuggestApplied === '1') return;

    field.dataset.noSuggestApplied = '1';

    // Disable browser autofill/autocomplete suggestions as much as possible.
    field.setAttribute('autocomplete', 'off');
    field.setAttribute('autocorrect', 'off');
    field.setAttribute('autocapitalize', 'off');
    field.setAttribute('spellcheck', 'false');

    const form = field.form;
    if (form) {
      form.setAttribute('autocomplete', 'off');
    }

    // Prevent immediate suggestion popup on focus for browsers that ignore autocomplete=off.
    if (document.activeElement !== field) {
      field.readOnly = true;
    }

    field.addEventListener('focus', () => unlockField(field), { passive: true });
    field.addEventListener('pointerdown', () => unlockField(field), { passive: true });
    field.addEventListener('keydown', () => unlockField(field), { passive: true });
  };

  const applyAll = (root = document) => {
    root.querySelectorAll(FIELD_SELECTOR).forEach(applyNoSuggest);
    root.querySelectorAll('form').forEach((form) => form.setAttribute('autocomplete', 'off'));
  };

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;

        if (node.matches?.(FIELD_SELECTOR)) {
          applyNoSuggest(node);
        }

        if (node.querySelectorAll) {
          applyAll(node);
        }
      });
    });
  });

  document.addEventListener('DOMContentLoaded', () => {
    applyAll(document);
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
