/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   staff.js — Nurses, Pharmacists, Technicians & Clinical Support Directory
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const STAFF_ROLES = [
    'Nurse', 'Pharmacist', 'Lab Technician', 'Radiology Technician',
    'Biomedical Technician', 'Paramedic Support', 'Ward Coordinator'
  ];
  const SHIFTS = [
    'Morning (07:00 - 15:00)',
    'Evening (15:00 - 23:00)',
    'Night (23:00 - 07:00)',
    'On-Call'
  ];
  const INSURANCE_PLANS = ['Platinum Family PPO', 'Gold Comprehensive', 'Silver Health Plus'];

  const viewState = {
    search: '',
    roleFilter: 'ALL',
    statusFilter: 'ALL',
    sortKey: 'name',
    sortDir: 'asc'
  };

  function openStaffForm(member) {
    const isEdit = Boolean(member);
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const s = member || {
      name: '',
      role: 'Nurse',
      department: 'Emergency Triage',
      hospitalId: scope !== 'ALL' ? scope : (state.hospitals[0]?.id || 'HOSP-001'),
      shift: SHIFTS[0],
      status: 'Active',
      phone: '',
      salary: 72000,
      bonus: 3000,
      overtimeHours: 0,
      overtimeRate: 48,
      insurancePlan: INSURANCE_PLANS[0],
      insuranceStatus: 'Active',
      paidLeaveTotal: 20,
      paidLeaveUsed: 0,
      sickLeaveTotal: 12,
      sickLeaveUsed: 0,
      wellnessEnrolled: true,
      certifications: []
    };
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: isEdit ? `Edit Staff Member — ${s.name}` : 'Add Hospital Staff Member',
      size: 'lg',
      bodyHtml: `
        <form id="staffForm" novalidate>
          <div class="form-grid">
            <div class="form-field">
              <label for="stName">Full Name *</label>
              <input id="stName" class="input" type="text" value="${esc(s.name)}" placeholder="e.g. Jordan Rivera" required />
            </div>
            <div class="form-field">
              <label for="stRole">Staff Role *</label>
              <select id="stRole" class="select">
                ${STAFF_ROLES.map((r) => `<option value="${r}"${s.role === r ? ' selected' : ''}>${r}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="stDept">Department *</label>
              <input id="stDept" class="input" type="text" value="${esc(s.department)}" placeholder="e.g. ICU Nursing" required />
            </div>
            <div class="form-field">
              <label for="stHosp">Hospital *</label>
              <select id="stHosp" class="select">${MHMS.UI.hospitalOptions(s.hospitalId, false)}</select>
            </div>
            <div class="form-field">
              <label for="stShift">Shift</label>
              <select id="stShift" class="select">
                ${SHIFTS.map((sh) => `<option value="${sh}"${s.shift === sh ? ' selected' : ''}>${sh}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="stStatus">Status</label>
              <select id="stStatus" class="select">
                ${['Active', 'On Leave', 'Training'].map((st) => `<option value="${st}"${s.status === st ? ' selected' : ''}>${st}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="stPhone">Phone *</label>
              <input id="stPhone" class="input" type="tel" value="${esc(s.phone)}" placeholder="+1 (555) 210-2099" required />
            </div>
            <div class="form-field">
              <label for="stIns">Medical Insurance Plan</label>
              <select id="stIns" class="select">
                ${INSURANCE_PLANS.map((p) => `<option value="${p}"${s.insurancePlan === p ? ' selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="stSalary">Annual Base Salary ($)</label>
              <input id="stSalary" class="input" type="number" min="20000" step="500" value="${s.salary}" />
            </div>
            <div class="form-field">
              <label for="stBonus">Annual Bonus ($)</label>
              <input id="stBonus" class="input" type="number" min="0" step="100" value="${s.bonus}" />
            </div>
            <div class="form-field">
              <label for="stOtHrs">Overtime Hours (MTD)</label>
              <input id="stOtHrs" class="input" type="number" min="0" max="200" value="${s.overtimeHours}" />
            </div>
            <div class="form-field">
              <label for="stOtRate">Overtime Hourly Rate ($)</label>
              <input id="stOtRate" class="input" type="number" min="15" max="300" value="${s.overtimeRate}" />
            </div>
            <div class="form-field">
              <label for="stPaidTotal">Paid Leave Entitlement (Days)</label>
              <input id="stPaidTotal" class="input" type="number" min="0" max="60" value="${s.paidLeaveTotal}" />
            </div>
            <div class="form-field">
              <label for="stSickTotal">Sick Leave Entitlement (Days)</label>
              <input id="stSickTotal" class="input" type="number" min="0" max="60" value="${s.sickLeaveTotal}" />
            </div>
            <div class="form-field full">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input id="stWellness" type="checkbox" ${s.wellnessEnrolled ? 'checked' : ''} /> Enrolled in Staff Wellness &amp; Mental Health Program
              </label>
            </div>
          </div>
          <div id="staffFormErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="stCancelBtn">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save Staff Record' : 'Add Staff Member'}</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#stCancelBtn').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#staffForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = body.querySelector('#stName').value.trim();
          const department = body.querySelector('#stDept').value.trim();
          const phone = body.querySelector('#stPhone').value.trim();
          if (name.length < 2 || !department || !phone) {
            body.querySelector('#staffFormErr').textContent = 'Name, Department, and Phone are required.';
            return;
          }

          const payload = {
            name,
            role: body.querySelector('#stRole').value,
            department,
            hospitalId: body.querySelector('#stHosp').value,
            shift: body.querySelector('#stShift').value,
            status: body.querySelector('#stStatus').value,
            phone,
            insurancePlan: body.querySelector('#stIns').value,
            insuranceStatus: 'Active',
            salary: Math.max(0, parseInt(body.querySelector('#stSalary').value, 10) || 0),
            bonus: Math.max(0, parseInt(body.querySelector('#stBonus').value, 10) || 0),
            overtimeHours: Math.max(0, parseInt(body.querySelector('#stOtHrs').value, 10) || 0),
            overtimeRate: Math.max(0, parseInt(body.querySelector('#stOtRate').value, 10) || 0),
            paidLeaveTotal: Math.max(0, parseInt(body.querySelector('#stPaidTotal').value, 10) || 20),
            sickLeaveTotal: Math.max(0, parseInt(body.querySelector('#stSickTotal').value, 10) || 12),
            wellnessEnrolled: body.querySelector('#stWellness').checked
          };

          if (isEdit) {
            Object.assign(state.staff.find((x) => x.id === s.id), payload);
            MHMS.Data.logActivity('Staff', `Updated staff profile for ${name} (${payload.role}).`);
            MHMS.UI.toast(`Staff record for "${name}" updated.`, 'success');
          } else {
            const newStaff = {
              id: MHMS.Data.generateId('STF', state.staff),
              paidLeaveUsed: 0,
              sickLeaveUsed: 0,
              certifications: [{ name: 'BLS Healthcare Provider', issuer: 'AHA', expiry: '2027-06-01', status: 'Valid' }],
              ...payload
            };
            state.staff.push(newStaff);
            MHMS.Data.logActivity('Staff', `Added ${name} (${payload.role}) to ${MHMS.Data.getHospitalCode(payload.hospitalId)}.`);
            MHMS.UI.toast(`Staff member "${name}" added.`, 'success');
          }
          MHMS.Data.save();
          MHMS.UI.closeModal();
          MHMS.App.refresh();
        });
      }
    });
  }

  function deleteStaff(staffId) {
    const state = MHMS.Data.load();
    const s = state.staff.find((x) => x.id === staffId);
    if (!s) return;
    MHMS.UI.confirm({
      title: `Remove ${s.name}?`,
      message: `Delete staff member "${s.name}" (${s.role}) from LocalStorage?`,
      confirmText: 'Remove Staff',
      confirmVariant: 'danger',
      onConfirm: () => {
        state.staff = state.staff.filter((x) => x.id !== staffId);
        MHMS.Data.save();
        MHMS.Data.logActivity('Staff', `Removed staff member ${s.name}.`);
        MHMS.UI.toast(`Staff member "${s.name}" removed.`, 'success');
        MHMS.App.refresh();
      }
    });
  }

  function render(container) {
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const esc = MHMS.UI.esc;

    const scopedStaff = scope === 'ALL' ? state.staff : state.staff.filter((s) => s.hospitalId === scope);
    let filtered = scopedStaff.filter((s) => {
      const q = viewState.search.toLowerCase();
      const matchSearch = !q ||
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        MHMS.Data.getHospitalName(s.hospitalId).toLowerCase().includes(q);
      const matchRole = viewState.roleFilter === 'ALL' || s.role === viewState.roleFilter;
      const matchStatus = viewState.statusFilter === 'ALL' || s.status === viewState.statusFilter;
      return matchSearch && matchRole && matchStatus;
    });

    filtered = MHMS.UI.sortList(filtered, viewState.sortKey, viewState.sortDir);

    const nursesCount = scopedStaff.filter((s) => s.role === 'Nurse').length;
    const pharmCount = scopedStaff.filter((s) => s.role === 'Pharmacist').length;
    const techCount = scopedStaff.filter((s) => s.role.includes('Technician')).length;
    const totalOT = scopedStaff.reduce((acc, s) => acc + Number(s.overtimeHours || 0), 0);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Hospital Staff Management Directory</h2>
          <p class="section-subtitle">Manage nurses, pharmacists, lab/radiology/biomedical technicians, shifts &amp; compensation</p>
        </div>
        <div class="action-bar">
          <button type="button" class="btn btn-teal" id="openBenefitsShortcut">Benefits, Wellness &amp; Leave</button>
          <button type="button" class="btn btn-primary" id="addStaffBtn">${MHMS.UI.icon('plus')} Add Staff</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card navy"><div class="kpi-label">Total Staff</div><div class="kpi-value">${scopedStaff.length}</div><div class="kpi-sub">${scopedStaff.filter((s) => s.status === 'Active').length} Active on roster</div></div>
        <div class="kpi-card teal"><div class="kpi-label">Nurses</div><div class="kpi-value">${nursesCount}</div><div class="kpi-sub">ICU, ER &amp; Ward Nursing</div></div>
        <div class="kpi-card info"><div class="kpi-label">Pharmacists &amp; Techs</div><div class="kpi-value">${pharmCount + techCount}</div><div class="kpi-sub">${pharmCount} Pharm • ${techCount} Techs</div></div>
        <div class="kpi-card warning"><div class="kpi-label">Overtime (MTD)</div><div class="kpi-value">${totalOT} hrs</div><div class="kpi-sub">Tracked for overtime pay</div></div>
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          ${MHMS.UI.icon('search')}
          <input id="staffSearchInput" class="input" type="search" placeholder="Search staff by name, role, department, or hospital..." value="${esc(viewState.search)}" />
        </div>
        <select id="staffRoleFilter" class="select">
          <option value="ALL"${viewState.roleFilter === 'ALL' ? ' selected' : ''}>All Roles</option>
          ${STAFF_ROLES.map((r) => `<option value="${r}"${viewState.roleFilter === r ? ' selected' : ''}>${r}</option>`).join('')}
        </select>
        <select id="staffStatusFilter" class="select">
          <option value="ALL"${viewState.statusFilter === 'ALL' ? ' selected' : ''}>All Statuses</option>
          <option value="Active"${viewState.statusFilter === 'Active' ? ' selected' : ''}>Active</option>
          <option value="On Leave"${viewState.statusFilter === 'On Leave' ? ' selected' : ''}>On Leave</option>
          <option value="Training"${viewState.statusFilter === 'Training' ? ' selected' : ''}>Training</option>
        </select>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th class="sortable" data-ssort="name">Staff Member</th>
                <th class="sortable" data-ssort="role">Role &amp; Dept</th>
                <th>Hospital &amp; Shift</th>
                <th class="sortable" data-ssort="salary">Compensation</th>
                <th>Leave Balance</th>
                <th>Insurance &amp; Certs</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0
                ? '<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--slate-500);">No staff records match your search.</td></tr>'
                : filtered.map((s) => {
                  const paidLeft = Math.max(0, s.paidLeaveTotal - s.paidLeaveUsed);
                  const sickLeft = Math.max(0, s.sickLeaveTotal - s.sickLeaveUsed);
                  return `
                    <tr>
                      <td>
                        <strong>${esc(s.name)}</strong>
                        <div style="font-size:0.74rem;color:var(--slate-500);">${esc(s.id)} • ${esc(s.phone)}</div>
                      </td>
                      <td>
                        ${MHMS.UI.badge(s.role, 'navy')}
                        <div style="font-size:0.74rem;color:var(--slate-500);margin-top:3px;">${esc(s.department)}</div>
                      </td>
                      <td>
                        <div style="font-weight:600;">${esc(MHMS.Data.getHospitalCode(s.hospitalId))}</div>
                        <div style="font-size:0.74rem;color:var(--slate-500);">${esc(s.shift)}</div>
                      </td>
                      <td>
                        <strong>${MHMS.UI.formatCurrency(s.salary)}</strong>/yr
                        <div style="font-size:0.74rem;color:var(--teal-700);">+${MHMS.UI.formatCurrency(s.bonus)} bonus • ${s.overtimeHours}h OT</div>
                      </td>
                      <td>
                        <div style="font-size:0.78rem;">Paid: <strong>${paidLeft}</strong>/${s.paidLeaveTotal}d</div>
                        <div style="font-size:0.76rem;color:var(--slate-500);">Sick: <strong>${sickLeft}</strong>/${s.sickLeaveTotal}d</div>
                      </td>
                      <td>
                        <div style="font-size:0.76rem;font-weight:600;">${esc(s.insurancePlan)}</div>
                        <div style="font-size:0.73rem;color:var(--slate-500);">${(s.certifications || []).length} cert(s) • ${s.wellnessEnrolled ? 'Wellness ✓' : 'Not enrolled'}</div>
                      </td>
                      <td>${MHMS.UI.statusBadge(s.status)}</td>
                      <td>
                        <div class="table-actions">
                          <button type="button" class="btn btn-secondary btn-xs" data-edit-staff="${esc(s.id)}">Edit</button>
                          <button type="button" class="btn btn-danger btn-xs" data-del-staff="${esc(s.id)}">Delete</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#addStaffBtn').addEventListener('click', () => openStaffForm(null));
    container.querySelector('#openBenefitsShortcut').addEventListener('click', () => MHMS.App.navigate('benefits'));

    const searchEl = container.querySelector('#staffSearchInput');
    searchEl.addEventListener('input', (e) => {
      viewState.search = e.target.value;
      render(container);
      const r = container.querySelector('#staffSearchInput');
      if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
    });

    container.querySelector('#staffRoleFilter').addEventListener('change', (e) => {
      viewState.roleFilter = e.target.value;
      render(container);
    });
    container.querySelector('#staffStatusFilter').addEventListener('change', (e) => {
      viewState.statusFilter = e.target.value;
      render(container);
    });

    container.querySelectorAll('[data-ssort]').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.getAttribute('data-ssort');
        if (viewState.sortKey === k) viewState.sortDir = viewState.sortDir === 'asc' ? 'desc' : 'asc';
        else { viewState.sortKey = k; viewState.sortDir = 'asc'; }
        render(container);
      });
    });

    container.querySelectorAll('[data-edit-staff]').forEach((b) => {
      b.addEventListener('click', () => {
        const member = state.staff.find((x) => x.id === b.getAttribute('data-edit-staff'));
        openStaffForm(member);
      });
    });
    container.querySelectorAll('[data-del-staff]').forEach((b) => b.addEventListener('click', () => deleteStaff(b.getAttribute('data-del-staff'))));
  }

  window.MHMS.Staff = { render };
})();
