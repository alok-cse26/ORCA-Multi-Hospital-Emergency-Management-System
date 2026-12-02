/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   script.js — Core Controller, Router, Shared UI Helpers, Modals & Toasts
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  // Inline SVG Icon Library (Zero external dependencies)
  const ICONS = {
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    hospitals: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M12 8v6M9 11h6"/></svg>',
    beds: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7v11M21 18v-5a4 4 0 0 0-4-4H7v9M3 14h18"/><circle cx="7" cy="10" r="1.5"/></svg>',
    doctors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 12 0V4a2 2 0 0 0-2-2h-1"/><path d="M8 15v1a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/></svg>',
    staff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    benefits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    ambulances: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 17h4V5H2v12h3m15 0h2v-5l-3-4h-5v9h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M6 9h4M8 7v4"/></svg>',
    pharmacy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.5 20.5L19 12a4.95 4.95 0 1 0-7-7l-8.5 8.5a4.95 4.95 0 1 0 7 7z"/><path d="M8.5 8.5l7 7"/></svg>',
    patients: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/><path d="M12 11v4M10 13h4"/></svg>',
    analytics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    transfer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
  };

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function icon(name) {
    return ICONS[name] || '';
  }

  function badge(text, variant) {
    return `<span class="badge badge-${variant || 'neutral'}">${esc(text)}</span>`;
  }

  function statusBadge(status) {
    const map = {
      Available: 'success',
      Operational: 'success',
      Active: 'success',
      Approved: 'success',
      Valid: 'success',
      Completed: 'success',
      Discharged: 'success',
      'High Reserve': 'success',
      Adequate: 'teal',
      'On Duty': 'teal',
      Admitted: 'info',
      Dispatched: 'info',
      'On-the-Way': 'warning',
      'In Transit': 'warning',
      Reserved: 'warning',
      Pending: 'warning',
      Moderate: 'warning',
      'Under Observation': 'info',
      'On Leave': 'warning',
      Maintenance: 'neutral',
      'Expiring Soon': 'warning',
      'High Load': 'warning',
      'Low O-Neg': 'danger',
      Occupied: 'danger',
      Critical: 'danger',
      High: 'warning',
      Low: 'neutral',
      'In Surgery': 'navy',
      Rejected: 'danger',
      Expired: 'danger',
      'Low Stock': 'danger'
    };
    return badge(status, map[status] || 'neutral');
  }

  function formatCurrency(num) {
    return '$' + Number(num || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  function hospitalOptions(selectedId, includeAll) {
    const hospitals = MHMS.Data.load().hospitals;
    let html = includeAll ? `<option value="ALL"${selectedId === 'ALL' ? ' selected' : ''}>All Hospitals (5-Hospital Network)</option>` : '';
    html += hospitals
      .map((h) => `<option value="${esc(h.id)}"${selectedId === h.id ? ' selected' : ''}>${esc(h.name)} (${esc(h.code)})</option>`)
      .join('');
    return html;
  }

  function sortList(list, key, dir, customGetter) {
    const mult = dir === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
      const va = customGetter ? customGetter(a) : a[key];
      const vb = customGetter ? customGetter(b) : b[key];
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * mult;
      return String(va || '').localeCompare(String(vb || '')) * mult;
    });
  }

  // Modal System
  let activeModalCleanup = null;

  function openModal({ title, bodyHtml, size, onReady }) {
    const overlay = document.getElementById('appModal');
    const dialog = document.getElementById('appModalDialog');
    const titleEl = document.getElementById('appModalTitle');
    const bodyEl = document.getElementById('appModalBody');

    if (activeModalCleanup) {
      activeModalCleanup();
      activeModalCleanup = null;
    }

    dialog.className = 'modal-dialog' + (size ? ` modal-${size}` : '');
    titleEl.textContent = title || 'Details';
    bodyEl.innerHTML = bodyHtml || '';
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    if (typeof onReady === 'function') {
      const cleanup = onReady(bodyEl);
      if (typeof cleanup === 'function') activeModalCleanup = cleanup;
    }
  }

  function closeModal() {
    const overlay = document.getElementById('appModal');
    if (activeModalCleanup) {
      activeModalCleanup();
      activeModalCleanup = null;
    }
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  // Confirmation Dialog
  let confirmCallback = null;

  function confirm({ title, message, confirmText, confirmVariant, onConfirm }) {
    const overlay = document.getElementById('confirmModal');
    document.getElementById('confirmModalTitle').textContent = title || 'Confirm Action';
    document.getElementById('confirmModalMessage').textContent = message || 'Are you sure you want to continue?';
    const okBtn = document.getElementById('confirmOkBtn');
    okBtn.textContent = confirmText || 'Confirm';
    okBtn.className = `btn btn-${confirmVariant || 'danger'}`;
    confirmCallback = onConfirm;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function closeConfirm() {
    const overlay = document.getElementById('confirmModal');
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    confirmCallback = null;
  }

  // Toast Notifications
  function toast(message, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type || 'info'}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  // Interactive Tooltips for SVG / CSS Charts
  function bindTooltips(container) {
    const tip = document.getElementById('chartTooltip');
    if (!tip || !container) return;
    container.querySelectorAll('[data-tooltip]').forEach((el) => {
      el.addEventListener('mouseenter', (e) => {
        tip.textContent = el.getAttribute('data-tooltip');
        tip.classList.add('show');
        moveTooltip(e);
      });
      el.addEventListener('mousemove', moveTooltip);
      el.addEventListener('mouseleave', () => {
        tip.classList.remove('show');
      });
    });

    function moveTooltip(e) {
      const pad = 14;
      let x = e.clientX + pad;
      let y = e.clientY - 36;
      if (x + 220 > window.innerWidth) x = e.clientX - 220;
      if (y < 10) y = e.clientY + pad;
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    }
  }

  window.MHMS.UI = {
    esc,
    icon,
    badge,
    statusBadge,
    formatCurrency,
    hospitalOptions,
    sortList,
    openModal,
    closeModal,
    confirm,
    toast,
    bindTooltips
  };

  /* ========================================================================
     Core Application Controller (MHMS.App)
     ======================================================================== */

  const NAV_ITEMS = [
    { group: 'Command Overview', id: 'dashboard', label: 'Dashboard', title: 'Executive & Role Dashboard', icon: 'dashboard' },
    { group: 'Command Overview', id: 'analytics', label: 'Analytics & Charts', title: 'Network Analytics & Charts', icon: 'analytics' },
    { group: 'Hospital Resources', id: 'hospitals', label: 'Hospitals', title: 'Multi-Hospital Management', icon: 'hospitals' },
    { group: 'Hospital Resources', id: 'beds', label: 'Bed Management', title: 'Bed Allocation & Transfers', icon: 'beds' },
    { group: 'Hospital Resources', id: 'patients', label: 'Patients & Triage', title: 'Patient Management & Priority', icon: 'patients' },
    { group: 'Hospital Resources', id: 'ambulances', label: 'Ambulance Fleet', title: 'Ambulance Dispatch (Simulated)', icon: 'ambulances' },
    { group: 'Hospital Resources', id: 'pharmacy', label: 'Pharmacy & Stock', title: 'Medicine & Pharmacy Inventory', icon: 'pharmacy' },
    { group: 'Clinical & HR Ops', id: 'doctors', label: 'Doctors & Shifts', title: 'Doctor Roster & Workload', icon: 'doctors' },
    { group: 'Clinical & HR Ops', id: 'staff', label: 'Staff Directory', title: 'Hospital Staff Management', icon: 'staff' },
    { group: 'Clinical & HR Ops', id: 'benefits', label: 'Benefits & Leave', title: 'Staff Benefits, Payroll & Leave', icon: 'benefits' }
  ];

  let currentView = 'dashboard';
  let hospitalScope = 'ALL';

  function getCurrentUser() {
    return MHMS.Auth.getSession();
  }

  function getRoleConfig() {
    const user = getCurrentUser();
    return MHMS.Auth.getRoleConfig(user ? user.role : 'Super Admin');
  }

  function getHospitalScope() {
    return hospitalScope;
  }

  function setHospitalScope(id) {
    hospitalScope = id || 'ALL';
    const select = document.getElementById('globalHospitalSelect');
    if (select) select.value = hospitalScope;
    refresh();
  }

  function computeSystemAlerts() {
    const state = MHMS.Data.load();
    const alerts = [];

    state.medicines.forEach((m) => {
      const st = MHMS.Data.getMedicineStatus(m);
      if (st.isExpired) {
        alerts.push({ level: 'danger', view: 'pharmacy', title: 'Expired Medicine', detail: `${m.name} at ${MHMS.Data.getHospitalCode(m.hospitalId)} expired on ${m.expiryDate}.` });
      } else if (st.isExpiringSoon) {
        alerts.push({ level: 'warning', view: 'pharmacy', title: 'Expiring Soon', detail: `${m.name} at ${MHMS.Data.getHospitalCode(m.hospitalId)} expires in ${st.diffDays} days.` });
      }
      if (st.isLowStock) {
        alerts.push({ level: 'danger', view: 'pharmacy', title: 'Low Stock', detail: `${m.name} at ${MHMS.Data.getHospitalCode(m.hospitalId)} has only ${m.quantity} ${m.unit} left.` });
      }
    });

    const criticalCount = state.patients.filter((p) => p.severity === 'Critical' && p.status !== 'Discharged').length;
    if (criticalCount > 0) {
      alerts.push({ level: 'danger', view: 'patients', title: 'Critical Patients Active', detail: `${criticalCount} critical-priority patients currently require intensive monitoring.` });
    }

    const pendingLeaves = state.leaveRequests.filter((l) => l.status === 'Pending').length;
    if (pendingLeaves > 0) {
      alerts.push({ level: 'warning', view: 'benefits', title: 'Pending Leave Approvals', detail: `${pendingLeaves} staff leave applications are awaiting review.` });
    }

    const highLoadHosp = state.hospitals.filter((h) => h.status === 'High Load');
    highLoadHosp.forEach((h) => {
      alerts.push({ level: 'warning', view: 'hospitals', title: 'High Hospital Load', detail: `${h.name} is operating under High Load status (${h.bloodBankStatus}).` });
    });

    return alerts;
  }

  function renderSidebar() {
    const user = getCurrentUser();
    const roleCfg = getRoleConfig();
    const state = MHMS.Data.load();

    // Sidebar Role Card
    const roleCard = document.getElementById('sidebarRoleCard');
    if (roleCard && user) {
      roleCard.innerHTML = `
        <div class="sidebar-role-label">Active Role View</div>
        <div class="sidebar-role-value">${esc(user.role)}</div>
        <div class="sidebar-role-scope">${esc(MHMS.Data.getHospitalName(user.hospitalId))}</div>
      `;
    }

    // Badge counts
    const lowOrExpMeds = state.medicines.filter((m) => {
      const st = MHMS.Data.getMedicineStatus(m);
      return st.isLowStock || st.isExpired || st.isExpiringSoon;
    }).length;
    const criticalPatients = state.patients.filter((p) => p.severity === 'Critical' && p.status !== 'Discharged').length;
    const pendingLeaves = state.leaveRequests.filter((l) => l.status === 'Pending').length;
    const activeDispatches = state.ambulances.filter((a) => a.status === 'Dispatched' || a.status === 'On-the-Way').length;

    const badgeMap = {
      patients: criticalPatients ? { count: criticalPatients, cls: 'alert' } : null,
      pharmacy: lowOrExpMeds ? { count: lowOrExpMeds, cls: 'alert' } : null,
      benefits: pendingLeaves ? { count: pendingLeaves, cls: 'warn' } : null,
      ambulances: activeDispatches ? { count: activeDispatches, cls: '' } : null
    };

    const allowed = roleCfg.allowedViews;
    const groups = [...new Set(NAV_ITEMS.map((i) => i.group))];
    const navEl = document.getElementById('sidebarNav');
    if (!navEl) return;

    navEl.innerHTML = groups.map((groupName) => {
      const items = NAV_ITEMS.filter((i) => i.group === groupName && allowed.includes(i.id));
      if (!items.length) return '';
      return `
        <div class="nav-section-title">${esc(groupName)}</div>
        ${items.map((item) => {
          const b = badgeMap[item.id];
          return `
            <button type="button" class="nav-link${currentView === item.id ? ' active' : ''}" data-view="${item.id}">
              ${icon(item.icon)}
              <span>${esc(item.label)}</span>
              ${b ? `<span class="nav-badge ${b.cls}">${b.count}</span>` : ''}
            </button>
          `;
        }).join('')}
      `;
    }).join('');

    navEl.querySelectorAll('.nav-link').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate(btn.getAttribute('data-view'));
        closeMobileSidebar();
      });
    });
  }

  function renderTopbar() {
    const user = getCurrentUser();
    if (!user) return;

    const navItem = NAV_ITEMS.find((i) => i.id === currentView);
    document.getElementById('topbarTitle').textContent = navItem ? navItem.title : 'Dashboard';
    document.getElementById('topbarAvatar').textContent = user.avatarInitials || 'US';
    document.getElementById('topbarUserName').textContent = user.name;
    document.getElementById('topbarUserRole').textContent = user.role;

    // Global Hospital Scope Select
    const scopeSel = document.getElementById('globalHospitalSelect');
    if (scopeSel) {
      scopeSel.innerHTML = hospitalOptions(hospitalScope, true);
    }

    // Quick Role Switcher Select
    const roleSel = document.getElementById('quickRoleSwitch');
    if (roleSel) {
      roleSel.innerHTML = MHMS.Auth.ROLES.map(
        (r) => `<option value="${esc(r.name)}"${user.role === r.name ? ' selected' : ''}>Role: ${esc(r.name)}</option>`
      ).join('');
    }

    // Alerts count
    const alerts = computeSystemAlerts();
    const badgeEl = document.getElementById('alertsBadge');
    if (badgeEl) {
      badgeEl.textContent = alerts.length;
      badgeEl.style.display = alerts.length > 0 ? 'flex' : 'none';
    }
  }

  function openAlertsModal() {
    const alerts = computeSystemAlerts();
    const html = alerts.length === 0
      ? '<div class="empty-state"><h3>All Systems Normal</h3><p>No active low-stock, expiry, or critical alerts at this time.</p></div>'
      : `
        <div class="activity-list">
          ${alerts.map((a) => `
            <div class="activity-item">
              <div>${badge(a.title, a.level === 'danger' ? 'danger' : 'warning')}</div>
              <div style="flex:1;">
                <div style="font-size:0.85rem;color:var(--slate-800);font-weight:500;">${esc(a.detail)}</div>
              </div>
              <button type="button" class="btn btn-secondary btn-xs" data-goto="${a.view}">View</button>
            </div>
          `).join('')}
        </div>
      `;

    openModal({
      title: `Active Network Alerts (${alerts.length})`,
      bodyHtml: html,
      onReady: (body) => {
        body.querySelectorAll('[data-goto]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-goto');
            closeModal();
            navigate(target);
          });
        });
      }
    });
  }

  function openProfileModal() {
    const user = getCurrentUser();
    if (!user) return;

    const bodyHtml = `
      <div class="alert-box info">
        <div><strong>Simulated Profile Management:</strong> Profile changes are saved in your browser's LocalStorage. Password changes do not connect to an external authentication server.</div>
      </div>
      <form id="profileForm" novalidate>
        <div class="form-grid">
          <div class="form-field">
            <label for="profName">Full Name</label>
            <input id="profName" class="input" type="text" value="${esc(user.name)}" required />
          </div>
          <div class="form-field">
            <label for="profEmail">Email Address</label>
            <input id="profEmail" class="input" type="email" value="${esc(user.email)}" required />
          </div>
          <div class="form-field">
            <label for="profPhone">Phone</label>
            <input id="profPhone" class="input" type="tel" value="${esc(user.phone || '')}" />
          </div>
          <div class="form-field">
            <label for="profDept">Department</label>
            <input id="profDept" class="input" type="text" value="${esc(user.department || '')}" />
          </div>
          <div class="form-field">
            <label for="profHospital">Primary Hospital</label>
            <select id="profHospital" class="select">${hospitalOptions(user.hospitalId, user.role === 'Super Admin')}</select>
          </div>
          <div class="form-field">
            <label for="profPassword">New Demo Password (Optional)</label>
            <input id="profPassword" class="input" type="password" placeholder="Leave blank to keep current" />
          </div>
        </div>
        <div id="profileError" class="form-error"></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-danger" id="modalLogoutBtn" style="margin-right:auto;">Sign Out</button>
          <button type="button" class="btn btn-secondary" id="profileCancelBtn">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Profile</button>
        </div>
      </form>
    `;

    openModal({
      title: `My Profile — ${user.role}`,
      bodyHtml,
      onReady: (body) => {
        body.querySelector('#profileCancelBtn').addEventListener('click', closeModal);
        body.querySelector('#modalLogoutBtn').addEventListener('click', () => {
          closeModal();
          MHMS.Auth.logout();
        });
        body.querySelector('#profileForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const res = MHMS.Auth.updateProfile(user.id, {
            name: body.querySelector('#profName').value,
            email: body.querySelector('#profEmail').value,
            phone: body.querySelector('#profPhone').value,
            department: body.querySelector('#profDept').value,
            hospitalId: body.querySelector('#profHospital').value,
            newPassword: body.querySelector('#profPassword').value
          });
          if (!res.ok) {
            body.querySelector('#profileError').textContent = res.message;
            return;
          }
          closeModal();
          toast('Profile updated successfully.', 'success');
          refresh();
        });
      }
    });
  }

  function navigate(viewName) {
    const roleCfg = getRoleConfig();
    if (!roleCfg.allowedViews.includes(viewName)) {
      toast(`The ${roleCfg.name} view defaults to its assigned modules. Switching to Dashboard.`, 'warning');
      viewName = 'dashboard';
    }
    // Stop ambulance auto-sim if leaving ambulances view
    if (currentView === 'ambulances' && viewName !== 'ambulances' && MHMS.Ambulances && MHMS.Ambulances.stopAutoSim) {
      MHMS.Ambulances.stopAutoSim();
    }
    currentView = viewName;
    if (window.location.hash !== '#' + viewName) {
      history.replaceState(null, '', '#' + viewName);
    }
    renderCurrentView();
  }

  function renderCurrentView() {
    renderSidebar();
    renderTopbar();

    const container = document.getElementById('mainContent');
    if (!container) return;

    const moduleMap = {
      dashboard: MHMS.Dashboard,
      hospitals: MHMS.Hospitals,
      beds: MHMS.Beds,
      doctors: MHMS.Doctors,
      staff: MHMS.Staff,
      benefits: MHMS.Benefits,
      ambulances: MHMS.Ambulances,
      pharmacy: MHMS.Pharmacy,
      patients: MHMS.Patients,
      analytics: MHMS.Analytics
    };

    const mod = moduleMap[currentView];
    if (mod && typeof mod.render === 'function') {
      mod.render(container);
      bindTooltips(container);
    } else {
      container.innerHTML = `<div class="empty-state"><h3>View unavailable</h3><p>Module "${esc(currentView)}" could not be loaded.</p></div>`;
    }
  }

  function refresh() {
    renderCurrentView();
  }

  // Mobile sidebar helpers
  function openMobileSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarBackdrop').classList.add('open');
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('open');
  }

  function initApp() {
    // Only initialize on index.html (where #mainContent exists)
    if (!document.getElementById('mainContent')) return;

    const user = MHMS.Auth.requireAuth();
    if (!user) return;

    // Default hospital scope for hospital-specific roles (still switchable to All Hospitals)
    hospitalScope = user.hospitalId && user.hospitalId !== 'ALL' ? user.hospitalId : 'ALL';

    // Wire Global Controls
    document.getElementById('menuToggleBtn').addEventListener('click', openMobileSidebar);
    document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

    document.getElementById('brandHomeLink').addEventListener('click', (e) => {
      e.preventDefault();
      navigate('dashboard');
    });

    document.getElementById('globalHospitalSelect').addEventListener('change', (e) => {
      hospitalScope = e.target.value;
      refresh();
    });

    document.getElementById('quickRoleSwitch').addEventListener('change', (e) => {
      const nextRole = e.target.value;
      const res = MHMS.Auth.quickLoginByRole(nextRole);
      if (res.ok) {
        hospitalScope = res.user.hospitalId && res.user.hospitalId !== 'ALL' ? res.user.hospitalId : 'ALL';
        const roleCfg = MHMS.Auth.getRoleConfig(res.user.role);
        if (!roleCfg.allowedViews.includes(currentView)) {
          currentView = 'dashboard';
        }
        toast(`Switched to ${res.user.role} view (${res.user.name}).`, 'info');
        refresh();
      }
    });

    document.getElementById('alertsBtn').addEventListener('click', openAlertsModal);
    document.getElementById('profileBtn').addEventListener('click', openProfileModal);

    document.getElementById('sidebarLogoutBtn').addEventListener('click', () => {
      confirm({
        title: 'Sign Out of Demo Session',
        message: 'Sign out and return to the login / role selection page? Your LocalStorage demo changes will remain saved.',
        confirmText: 'Sign Out',
        confirmVariant: 'danger',
        onConfirm: () => MHMS.Auth.logout()
      });
    });

    document.getElementById('resetDemoBtn').addEventListener('click', () => {
      confirm({
        title: 'Restore Default Sample Data',
        message: 'This will reset all 5 hospitals, beds, doctors, staff, ambulances, medicines, and patients back to the original sample dataset. Continue?',
        confirmText: 'Reset Demo Data',
        confirmVariant: 'danger',
        onConfirm: () => {
          MHMS.Data.resetDemoData();
          hospitalScope = 'ALL';
          toast('Sample 5-hospital demo dataset restored.', 'success');
          refresh();
        }
      });
    });

    document.getElementById('dismissSimBannerBtn').addEventListener('click', () => {
      document.getElementById('simBanner').classList.add('hidden');
    });

    // Modal closers
    document.getElementById('appModalClose').addEventListener('click', closeModal);
    document.getElementById('appModal').addEventListener('click', (e) => {
      if (e.target.id === 'appModal') closeModal();
    });

    document.getElementById('confirmModalClose').addEventListener('click', closeConfirm);
    document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirm);
    document.getElementById('confirmModal').addEventListener('click', (e) => {
      if (e.target.id === 'confirmModal') closeConfirm();
    });
    document.getElementById('confirmOkBtn').addEventListener('click', () => {
      const cb = confirmCallback;
      closeConfirm();
      if (typeof cb === 'function') cb();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeConfirm();
      }
    });

    // Respect URL hash on load
    const hashView = (window.location.hash || '').replace('#', '');
    if (hashView && NAV_ITEMS.some((i) => i.id === hashView)) {
      const roleCfg = getRoleConfig();
      currentView = roleCfg.allowedViews.includes(hashView) ? hashView : 'dashboard';
    }

    renderCurrentView();
  }

  document.addEventListener('DOMContentLoaded', initApp);

  window.MHMS.App = {
    navigate,
    refresh,
    getHospitalScope,
    setHospitalScope,
    getCurrentUser,
    getRoleConfig
  };
})();
