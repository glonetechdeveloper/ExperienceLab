/**
 * Experience Lab — Shared Collapsible Sidebar Controller
 * Handles desktop collapse/expand persistence and mobile left-drawer toggle.
 */
(function () {
  'use strict';

  const SIDEBAR_COLLAPSE_KEY = 'experiencelab-sidebar-collapsed';
  const rootEl = document.documentElement;
  const appSidebar = document.getElementById('app-sidebar');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');

  if (rootEl.classList.contains('sidebar-collapsed-init')) {
    document.body.classList.add('sidebar-collapsed');
    rootEl.classList.remove('sidebar-collapsed-init');
    if (collapseBtn) {
      collapseBtn.setAttribute('aria-expanded', 'false');
      collapseBtn.setAttribute('aria-label', 'Expand sidebar');
      collapseBtn.setAttribute('title', 'Expand sidebar');
    }
  }

  if (collapseBtn) {
    collapseBtn.addEventListener('click', function () {
      const isCollapsed = document.body.classList.toggle('sidebar-collapsed');
      collapseBtn.setAttribute('aria-expanded', String(!isCollapsed));
      collapseBtn.setAttribute('aria-label', isCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
      collapseBtn.setAttribute('title', isCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(isCollapsed));
      } catch (err) {}
    });
  }

  function setMobileSidebarOpen(isOpen) {
    if (!mobileMenuBtn || !appSidebar || !sidebarBackdrop) return;
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));

    if (isOpen) {
      sidebarBackdrop.hidden = false;
      requestAnimationFrame(function () {
        sidebarBackdrop.classList.add('is-visible');
        appSidebar.classList.add('is-open');
      });
      document.body.classList.add('sidebar-open');
    } else {
      sidebarBackdrop.classList.remove('is-visible');
      appSidebar.classList.remove('is-open');
      document.body.classList.remove('sidebar-open');
      setTimeout(function () {
        if (!appSidebar.classList.contains('is-open')) {
          sidebarBackdrop.hidden = true;
        }
      }, 260);
    }
  }

  if (mobileMenuBtn && appSidebar && sidebarBackdrop) {
    mobileMenuBtn.addEventListener('click', function () {
      setMobileSidebarOpen(!appSidebar.classList.contains('is-open'));
    });
    if (sidebarCloseBtn) {
      sidebarCloseBtn.addEventListener('click', function () {
        setMobileSidebarOpen(false);
      });
    }
    sidebarBackdrop.addEventListener('click', function () {
      setMobileSidebarOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && appSidebar.classList.contains('is-open')) {
        setMobileSidebarOpen(false);
      }
    });
  }
})();
