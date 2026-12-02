/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   auth.js — Simulated Client-Side Authentication & Role-Based Views
   DISCLAIMER: Authentication is simulated in browser LocalStorage for demo only.
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const ROLES = [
    {
      name: 'Super Admin',
      badge: 'Network Command',
      description: 'Full multi-hospital access, resource reallocation, approvals, and analytics.',
      defaultEmail: 'superadmin@mhms.demo',
      defaultView: 'dashboard',
      allowedViews: ['dashboard', 'hospitals', 'beds', 'doctors', 'staff', 'benefits', 'ambulances', 'pharmacy', 'patients', 'analytics'],
      canApproveLeave: true,
      canManageHospitals: true,
      canDeleteRecords: true
    },
    {
      name: 'Hospital Admin',
      badge: 'Facility Director',
      description: 'Hospital-level bed allocation, doctor rosters, staff HR, and inter-hospital transfers.',
      defaultEmail: 'admin@mhms.demo',
      defaultView: 'dashboard',
      allowedViews: ['dashboard', 'hospitals', 'beds', 'doctors', 'staff', 'benefits', 'ambulances', 'pharmacy', 'patients', 'analytics'],
      canApproveLeave: true,
      canManageHospitals: true,
      canDeleteRecords: true
    },
    {
      name: 'Doctor',
      badge: 'Clinical Lead',
      description: 'Patient triage & priority queue, bed assignment, clinical transfers, and duty roster.',
      defaultEmail: 'doctor@mhms.demo',
      defaultView: 'dashboard',
      allowedViews: ['dashboard', 'patients', 'beds', 'doctors', 'hospitals', 'pharmacy', 'ambulances', 'analytics'],
      canApproveLeave: false,
      canManageHospitals: false,
      canDeleteRecords: false
    },
    {
      name: 'Nurse',
      badge: 'Ward & ICU Ops',
      description: 'Bed status monitoring, patient care coordination, shift benefits, and leave requests.',
      defaultEmail: 'nurse@mhms.demo',
      defaultView: 'dashboard',
      allowedViews: ['dashboard', 'beds', 'patients', 'doctors', 'staff', 'benefits', 'pharmacy', 'hospitals'],
      canApproveLeave: false,
      canManageHospitals: false,
      canDeleteRecords: false
    },
    {
      name: 'Ambulance Driver',
      badge: 'EMS Dispatch',
      description: 'Simulated fleet tracking, emergency pickups, trip completion, and hospital routing.',
      defaultEmail: 'driver@mhms.demo',
      defaultView: 'dashboard',
      allowedViews: ['dashboard', 'ambulances', 'hospitals', 'patients', 'beds', 'benefits'],
      canApproveLeave: false,
      canManageHospitals: false,
      canDeleteRecords: false
    },
    {
      name: 'Pharmacist',
      badge: 'Pharmacy Ops',
      description: 'Hospital medicine inventory, low-stock & expiry alerts, and inter-hospital stock transfers.',
      defaultEmail: 'pharmacist@mhms.demo',
      defaultView: 'dashboard',
      allowedViews: ['dashboard', 'pharmacy', 'hospitals', 'benefits', 'staff', 'analytics'],
      canApproveLeave: false,
      canManageHospitals: false,
      canDeleteRecords: false
    }
  ];

  function getRoleConfig(roleName) {
    return ROLES.find((r) => r.name === roleName) || ROLES[0];
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(MHMS.Data.SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      const state = MHMS.Data.load();
      const freshUser = state.users.find((u) => u.id === session.userId);
      if (!freshUser) return null;
      return freshUser;
    } catch (err) {
      return null;
    }
  }

  function setSession(user) {
    const payload = {
      userId: user.id,
      role: user.role,
      loggedInAt: new Date().toISOString()
    };
    localStorage.setItem(MHMS.Data.SESSION_KEY, JSON.stringify(payload));
  }

  function login(email, password) {
    const state = MHMS.Data.load();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!user) {
      return { ok: false, message: 'Invalid demo email or password. Try one of the quick demo role buttons below.' };
    }
    setSession(user);
    MHMS.Data.logActivity('Auth', `${user.name} (${user.role}) signed in (Simulated Demo Session).`);
    return { ok: true, user };
  }

  function quickLoginByRole(roleName) {
    const state = MHMS.Data.load();
    const user = state.users.find((u) => u.role === roleName);
    if (!user) return { ok: false, message: 'Demo role account not found.' };
    setSession(user);
    MHMS.Data.logActivity('Auth', `${user.name} (${user.role}) entered via Quick Demo Role Login.`);
    return { ok: true, user };
  }

  function register({ name, email, password, role, hospitalId, phone }) {
    const state = MHMS.Data.load();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim();

    if (cleanName.length < 2) {
      return { ok: false, message: 'Please enter your full name (at least 2 characters).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 4) {
      return { ok: false, message: 'Demo password must be at least 4 characters long.' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'An account with this email already exists in LocalStorage.' };
    }

    const initials = cleanName
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const newUser = {
      id: MHMS.Data.generateId('USR', state.users),
      name: cleanName,
      email: cleanEmail,
      password,
      role: role || 'Doctor',
      hospitalId: role === 'Super Admin' ? 'ALL' : (hospitalId || state.hospitals[0]?.id || 'HOSP-001'),
      phone: phone || '+1 (555) 100-9999',
      department: getRoleConfig(role).badge,
      avatarInitials: initials || 'US'
    };

    state.users.push(newUser);
    MHMS.Data.save();
    setSession(newUser);
    MHMS.Data.logActivity('Auth', `New demo user ${newUser.name} registered as ${newUser.role}.`);
    return { ok: true, user: newUser };
  }

  function updateProfile(userId, updates) {
    const state = MHMS.Data.load();
    const user = state.users.find((u) => u.id === userId);
    if (!user) return { ok: false, message: 'User profile not found.' };

    const cleanName = String(updates.name || '').trim();
    const cleanEmail = String(updates.email || '').trim().toLowerCase();
    if (cleanName.length < 2) {
      return { ok: false, message: 'Full name must be at least 2 characters.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, message: 'Please provide a valid email address.' };
    }
    const emailTaken = state.users.some((u) => u.id !== userId && u.email.toLowerCase() === cleanEmail);
    if (emailTaken) {
      return { ok: false, message: 'Another demo user already uses that email.' };
    }

    user.name = cleanName;
    user.email = cleanEmail;
    user.phone = String(updates.phone || '').trim() || user.phone;
    user.department = String(updates.department || '').trim() || user.department;
    if (updates.hospitalId) user.hospitalId = updates.hospitalId;
    if (updates.newPassword && updates.newPassword.length >= 4) {
      user.password = updates.newPassword;
    }
    user.avatarInitials = cleanName
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    MHMS.Data.save();
    setSession(user);
    MHMS.Data.logActivity('Profile', `${user.name} updated their profile details.`);
    return { ok: true, user };
  }

  function logout() {
    const current = getSession();
    if (current) {
      MHMS.Data.logActivity('Auth', `${current.name} signed out.`);
    }
    localStorage.removeItem(MHMS.Data.SESSION_KEY);
    window.location.href = 'login.html';
  }

  function requireAuth() {
    const user = getSession();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    return user;
  }

  // Login page controller (executes automatically on login.html)
  function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    // Ensure demo data exists so hospitals list is populated
    const state = MHMS.Data.load();

    // Populate hospitals dropdown in registration form
    const regHospitalSelect = document.getElementById('regHospital');
    if (regHospitalSelect) {
      regHospitalSelect.innerHTML = state.hospitals
        .map((h) => `<option value="${h.id}">${h.name} (${h.code})</option>`)
        .join('');
    }

    // Tab switching
    const tabBtns = document.querySelectorAll('.auth-tab-btn');
    const panels = document.querySelectorAll('.auth-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('active', p.id === target));
        clearFeedback();
      });
    });

    // Role change toggles hospital dropdown in Register
    const regRole = document.getElementById('regRole');
    const regHospitalWrap = document.getElementById('regHospitalWrap');
    if (regRole && regHospitalWrap) {
      const syncHospitalVisibility = () => {
        regHospitalWrap.style.display = regRole.value === 'Super Admin' ? 'none' : 'block';
      };
      regRole.addEventListener('change', syncHospitalVisibility);
      syncHospitalVisibility();
    }

    const feedbackBox = document.getElementById('authFeedback');
    function showFeedback(type, msg) {
      if (!feedbackBox) return;
      feedbackBox.className = `auth-feedback show ${type}`;
      feedbackBox.textContent = msg;
    }
    function clearFeedback() {
      if (!feedbackBox) return;
      feedbackBox.className = 'auth-feedback';
      feedbackBox.textContent = '';
    }

    // Standard demo login
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFeedback();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      const res = login(email, password);
      if (!res.ok) {
        showFeedback('error', res.message);
        return;
      }
      showFeedback('success', `Welcome back, ${res.user.name}! Redirecting to ${res.user.role} dashboard...`);
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 400);
    });

    // Registration
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearFeedback();
        const res = register({
          name: document.getElementById('regName').value,
          email: document.getElementById('regEmail').value,
          password: document.getElementById('regPassword').value,
          role: document.getElementById('regRole').value,
          hospitalId: document.getElementById('regHospital').value,
          phone: document.getElementById('regPhone').value
        });
        if (!res.ok) {
          showFeedback('error', res.message);
          return;
        }
        showFeedback('success', `Demo account created for ${res.user.name} (${res.user.role}). Launching workspace...`);
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 450);
      });
    }

    // Quick Demo Role Cards
    const quickGrid = document.getElementById('demoRoleGrid');
    if (quickGrid) {
      quickGrid.innerHTML = ROLES.map((r) => `
        <button type="button" class="demo-role-card" data-role="${r.name}">
          <div class="demo-role-top">
            <span class="demo-role-name">${r.name}</span>
            <span class="demo-role-badge">${r.badge}</span>
          </div>
          <p class="demo-role-desc">${r.description}</p>
          <span class="demo-role-creds">${r.defaultEmail} / demo123</span>
        </button>
      `).join('');

      quickGrid.querySelectorAll('.demo-role-card').forEach((card) => {
        card.addEventListener('click', () => {
          const role = card.getAttribute('data-role');
          const res = quickLoginByRole(role);
          if (res.ok) {
            showFeedback('success', `Entering Demo as ${res.user.name} (${role})...`);
            setTimeout(() => {
              window.location.href = 'index.html';
            }, 300);
          } else {
            showFeedback('error', res.message);
          }
        });
      });
    }

    // Reset Demo Data button on login page
    const resetBtn = document.getElementById('resetLoginDemoBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        MHMS.Data.resetDemoData();
        showFeedback('success', 'All 5-hospital demo records and default demo accounts have been restored.');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initLoginPage);

  window.MHMS.Auth = {
    ROLES,
    getRoleConfig,
    getSession,
    login,
    quickLoginByRole,
    register,
    updateProfile,
    logout,
    requireAuth
  };
})();
