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

  // Collapsible sections for notable page ONLY (not projects page)
  // Check if we're on the notable page by looking at the page title
  if (document.title.includes('Notable')) {
    const sections = document.querySelectorAll('.notable-section');
    
    // Function to get items per row based on screen size
    function getItemsPerRow() {
      if (window.innerWidth >= 1200) return 3; // Desktop: 3 columns
      if (window.innerWidth >= 768) return 2; // Tablet: 2 columns
      return 1; // Mobile: 1 column
    }
    
    // Function to setup section with "more" button
    function setupSection(section) {
      const sectionContent = section.querySelector('.section-content');
      if (!sectionContent) return;
      
      const items = sectionContent.querySelectorAll('.notable-item');
      if (items.length === 0) return;
      
      // Remove existing more button if any
      const existingButton = section.querySelector('.section-more-button');
      if (existingButton) {
        existingButton.remove();
      }
      
      // Remove hidden-row class from all items
      items.forEach(item => item.classList.remove('hidden-row'));
      
      // Calculate items per row
      const itemsPerRow = getItemsPerRow();
      
      // If there are more items than one row, hide the rest
      if (items.length > itemsPerRow) {
        items.forEach((item, index) => {
          if (index >= itemsPerRow) {
            item.classList.add('hidden-row');
          }
        });
        
        // Create and add "more" button after the section-content
        const moreButtonContainer = document.createElement('div');
        moreButtonContainer.className = 'section-more-button';
        const moreButton = document.createElement('button');
        moreButton.textContent = 'more...';
        moreButton.setAttribute('aria-label', 'Show more items');
        
        moreButton.addEventListener('click', () => {
          const isExpanded = section.classList.contains('expanded');
          if (isExpanded) {
            section.classList.remove('expanded');
            moreButton.textContent = 'more...';
          } else {
            section.classList.add('expanded');
            moreButton.textContent = '...less';
          }
        });
        
        moreButtonContainer.appendChild(moreButton);
        sectionContent.insertAdjacentElement('afterend', moreButtonContainer);
      }
    }
    
    sections.forEach(section => {
      const title = section.querySelector('.section-title');
      if (!title) return;

      // Add collapse/expand functionality for section title
      title.addEventListener('click', () => {
        section.classList.toggle('collapsed');
      });

      // Initialize section - show first row with more button
      setupSection(section);
    });
    
    // Recalculate on window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        sections.forEach(section => {
          setupSection(section);
        });
      }, 250);
    });
  }
});

