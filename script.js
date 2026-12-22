document.addEventListener('DOMContentLoaded', () => {
  // Footer copyright year follows the calendar; the year in the HTML is the no-JS fallback
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll('.copyright-year').forEach((el) => {
    el.textContent = currentYear;
  });

  // Theme toggle functionality with cross-domain cookie support
  const themeToggle = document.getElementById('theme-toggle');
  const body = document.body;
  
  // Cookie helper functions
  function setCookie(name, value, days = 365) {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;domain=.523.life`;
  }
  
  function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }
  
  // Check for saved theme preference or default to dark
  const savedTheme = getCookie('theme') || 'dark';
  body.setAttribute('data-theme', savedTheme);
  if (savedTheme === 'light') {
    body.classList.add('light-theme');
    themeToggle.textContent = '☀️';
  } else {
    themeToggle.textContent = '🌙';
  }
  
  themeToggle.addEventListener('click', () => {
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    body.setAttribute('data-theme', newTheme);
    if (newTheme === 'light') {
      body.classList.add('light-theme');
    } else {
      body.classList.remove('light-theme');
    }
    
    themeToggle.textContent = newTheme === 'dark' ? '🌙' : '☀️';
    setCookie('theme', newTheme);
  });

  // Dropdown functionality
  const dropdowns = Array.from(document.querySelectorAll('.dropdown'));

  function setAriaExpanded(dropdown, expanded) {
    const toggle = dropdown.querySelector('.dropdown-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  function closeAllDropdowns(exceptDropdown) {
    dropdowns.forEach((dropdown) => {
      if (dropdown !== exceptDropdown) {
        dropdown.classList.remove('open', 'dropup');
        setAriaExpanded(dropdown, false);
      }
    });
  }

  function measureMenuHeight(dropdown) {
    const menu = dropdown.querySelector('.dropdown-menu');
    if (!menu) return 0;
    const prevDisplay = menu.style.display;
    const prevVisibility = menu.style.visibility;
    const prevMaxHeight = menu.style.maxHeight;

    menu.style.visibility = 'hidden';
    menu.style.display = 'block';
    menu.style.maxHeight = 'none';

    const height = menu.scrollHeight;

    menu.style.maxHeight = prevMaxHeight;
    menu.style.display = prevDisplay;
    menu.style.visibility = prevVisibility;

    return height;
  }

  function computeAndSetDirection(dropdown) {
    const toggle = dropdown.querySelector('.dropdown-toggle');
    const menu = dropdown.querySelector('.dropdown-menu');
    if (!toggle || !menu) return;

    const rect = toggle.getBoundingClientRect();
    const viewportHeight = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    const computedMax = getComputedStyle(menu).maxHeight;
    let maxPixels = Number.POSITIVE_INFINITY;
    if (computedMax && computedMax !== 'none') {
      const numeric = parseFloat(computedMax);
      if (!Number.isNaN(numeric)) maxPixels = numeric;
    }

    const menuNaturalHeight = measureMenuHeight(dropdown);
    const effectiveHeight = Math.min(menuNaturalHeight, maxPixels);

    if (spaceBelow < effectiveHeight && spaceAbove > spaceBelow) {
      dropdown.classList.add('dropup');
    } else {
      dropdown.classList.remove('dropup');
    }
  }

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector('.dropdown-toggle');
    const menu = dropdown.querySelector('.dropdown-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', (event) => {
      event.preventDefault();
      const isOpen = dropdown.classList.contains('open');
      closeAllDropdowns(dropdown);
      if (!isOpen) {
        computeAndSetDirection(dropdown);
        dropdown.classList.add('open');
        setAriaExpanded(dropdown, true);
      } else {
        dropdown.classList.remove('open', 'dropup');
        setAriaExpanded(dropdown, false);
      }
    });

    toggle.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        computeAndSetDirection(dropdown);
        dropdown.classList.add('open');
        setAriaExpanded(dropdown, true);
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        computeAndSetDirection(dropdown);
        dropdown.classList.add('open');
        setAriaExpanded(dropdown, true);
        const firstItem = dropdown.querySelector('.dropdown-menu a');
        if (firstItem) firstItem.focus({ preventScroll: true });
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        computeAndSetDirection(dropdown);
        dropdown.classList.add('open', 'dropup');
        setAriaExpanded(dropdown, true);
      }
    });

    menu.addEventListener('click', (event) => {
      const target = event.target;
      if (target && target.closest('a')) {
        dropdown.classList.remove('open', 'dropup');
        setAriaExpanded(dropdown, false);
      }
    });
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const inDropdown = target.closest('.dropdown');
    if (!inDropdown) {
      closeAllDropdowns();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAllDropdowns();
    }
  });

  const recomputeOpenDropdown = () => {
    const openDropdown = document.querySelector('.dropdown.open');
    if (openDropdown) computeAndSetDirection(openDropdown);
  };

  window.addEventListener('resize', recomputeOpenDropdown);
  window.addEventListener('scroll', recomputeOpenDropdown, { passive: true });

  // Notable page sections: each shows its first row, with one button to show the rest.
  // Scoped by the jump-link nav, which only the notable page has.
  const sectionNav = document.querySelector('.section-nav');
  if (sectionNav) {
    const sections = Array.from(document.querySelectorAll('.notable-section'));

    // One row is however many columns the grid lays out at this width
    const itemsPerRow = (sectionContent) =>
      getComputedStyle(sectionContent).gridTemplateColumns.split(' ').filter(Boolean).length || 1;

    const setupSection = (section) => {
      const sectionContent = section.querySelector('.section-content');
      const heading = section.querySelector('.section-title');
      if (!sectionContent || !heading) return;

      const items = Array.from(sectionContent.querySelectorAll('.notable-item'));
      const existing = section.querySelector('.section-more-button');
      if (existing) existing.remove();

      const perRow = itemsPerRow(sectionContent);
      items.forEach((item, index) => item.classList.toggle('hidden-row', index >= perRow));

      if (items.length <= perRow) {
        section.classList.remove('expanded');
        return;
      }

      const container = document.createElement('div');
      container.className = 'section-more-button';
      const button = document.createElement('button');
      button.type = 'button';
      if (!sectionContent.id) sectionContent.id = `${heading.id}-items`;
      button.setAttribute('aria-controls', sectionContent.id);

      // Reads the section's state, so a rebuild on resize keeps an expanded section expanded
      const render = () => {
        const expanded = section.classList.contains('expanded');
        button.textContent = expanded ? 'Show fewer' : `Show all ${items.length}`;
        button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      };

      button.addEventListener('click', () => {
        const expanded = section.classList.toggle('expanded');
        render();
        // Closing a long section would otherwise leave the reader far below it
        if (!expanded) heading.scrollIntoView({ block: 'start' });
      });

      render();
      container.appendChild(button);
      sectionContent.insertAdjacentElement('afterend', container);
    };

    sections.forEach((section) => {
      const heading = section.querySelector('.section-title');
      if (!heading || !heading.id) return;
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent.trim();
      const count = document.createElement('span');
      count.className = 'section-nav-count';
      count.textContent = String(section.querySelectorAll('.notable-item').length);
      link.appendChild(count);
      sectionNav.appendChild(link);
    });

    sections.forEach(setupSection);

    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => sections.forEach(setupSection), 250);
    });
  }
});

