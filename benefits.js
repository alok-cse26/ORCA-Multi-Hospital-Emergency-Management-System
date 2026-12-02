/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   benefits.js — Payroll, Bonuses, Overtime, Insurance, Certifications,
                 Wellness & Emergency Assistance, and Leave Approval Workflow
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const viewState = {
    tab: 'leave' // 'leave' | 'payroll' | 'insurance' | 'training'
  };

  function openLeaveApplicationModal() {
    const state = MHMS.Data.load();
    const esc = MHMS.UI.esc;
    const today = new Date().toISOString().split('T')[0];

    MHMS.UI.openModal({
      title: 'Apply for Staff Leave',
      bodyHtml: `
        <form id="leaveForm" novalidate>
          <div class="form-grid">
            <div class="form-field full">
              <label for="lvStaff">Staff Member *</label>
              <select id="lvStaff" class="select">
                ${state.staff.map((s) => `
                  <option value="${esc(s.id)}">
                    ${esc(s.name)} (${esc(s.role)} • ${esc(MHMS.Data.getHospitalCode(s.hospitalId))}) — Paid Left: ${Math.max(0, s.paidLeaveTotal - s.paidLeaveUsed)}d | Sick Left: ${Math.max(0, s.sickLeaveTotal - s.sickLeaveUsed)}d
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="lvType">Leave Category *</label>
              <select id="lvType" class="select">
                <option value="Paid Leave">Paid Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Emergency Leave">Emergency Family Leave</option>
              </select>
            </div>
            <div class="form-field">
              <label for="lvDays">Total Days *</label>
              <input id="lvDays" class="input" type="number" min="1" max="30" value="2" required />
            </div>
            <div class="form-field">
              <label for="lvStart">Start Date *</label>
              <input id="lvStart" class="input" type="date" value="${today}" required />
            </div>
            <div class="form-field">
              <label for="lvEnd">End Date *</label>
              <input id="lvEnd" class="input" type="date" value="${today}" required />
            </div>
            <div class="form-field full">
              <label for="lvReason">Reason / Coverage Notes *</label>
              <textarea id="lvReason" class="textarea" placeholder="Describe leave reason and shift coverage plan..." required></textarea>
            </div>
          </div>
          <div id="lvErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="lvCancel">Cancel</button>
            <button type="submit" class="btn btn-teal">Submit Leave Application</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        const startEl = body.querySelector('#lvStart');
        const endEl = body.querySelector('#lvEnd');
        const daysEl = body.querySelector('#lvDays');
        function syncDays() {
          if (startEl.value && endEl.value) {
            const diff = Math.round((new Date(endEl.value) - new Date(startEl.value)) / (1000 * 60 * 60 * 24)) + 1;
            if (diff > 0) daysEl.value = diff;
          }
        }
        startEl.addEventListener('change', syncDays);
        endEl.addEventListener('change', syncDays);

        body.querySelector('#lvCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#leaveForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const staffId = body.querySelector('#lvStaff').value;
          const staff = state.staff.find((s) => s.id === staffId);
          const type = body.querySelector('#lvType').value;
          const startDate = startEl.value;
          const endDate = endEl.value;
          const days = Math.max(1, parseInt(daysEl.value, 10) || 1);
          const reason = body.querySelector('#lvReason').value.trim();

          if (!staff || !startDate || !endDate || !reason) {
            body.querySelector('#lvErr').textContent = 'Please complete all leave application fields.';
            return;
          }
          if (new Date(endDate) < new Date(startDate)) {
            body.querySelector('#lvErr').textContent = 'End date cannot be earlier than start date.';
            return;
          }

          state.leaveRequests.unshift({
            id: MHMS.Data.generateId('LV', state.leaveRequests),
            staffId: staff.id,
            staffName: staff.name,
            hospitalId: staff.hospitalId,
            type,
            startDate,
            endDate,
            days,
            reason,
            status: 'Pending',
            submittedAt: today
          });

          MHMS.Data.save();
          MHMS.Data.logActivity('Leave', `${staff.name} submitted a ${days}-day ${type} request.`);
          MHMS.UI.closeModal();
          MHMS.UI.toast(`Leave application submitted for ${staff.name}.`, 'success');
          MHMS.App.refresh();
        });
      }
    });
  }

  function processLeaveDecision(leaveId, decision) {
    const state = MHMS.Data.load();
    const lv = state.leaveRequests.find((l) => l.id === leaveId);
    if (!lv) return;

    lv.status = decision;
    if (decision === 'Approved') {
      const staff = state.staff.find((s) => s.id === lv.staffId);
      if (staff) {
        if (lv.type === 'Sick Leave') staff.sickLeaveUsed = Number(staff.sickLeaveUsed || 0) + Number(lv.days || 1);
        else staff.paidLeaveUsed = Number(staff.paidLeaveUsed || 0) + Number(lv.days || 1);
      }
    }
    MHMS.Data.save();
    MHMS.Data.logActivity('Leave', `${decision} ${lv.days}-day ${lv.type} request for ${lv.staffName}.`);
    MHMS.UI.toast(`Leave request ${decision.toLowerCase()} for ${lv.staffName}.`, decision === 'Approved' ? 'success' : 'warning');
    MHMS.App.refresh();
  }

  function openOvertimeBonusModal(staffId) {
    const state = MHMS.Data.load();
    const s = state.staff.find((x) => x.id === staffId);
    if (!s) return;
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: `Update Overtime & Bonus — ${s.name}`,
      bodyHtml: `
        <form id="otBonusForm" novalidate>
          <div class="form-grid">
            <div class="form-field">
              <label for="obSalary">Annual Base Salary ($)</label>
              <input id="obSalary" class="input" type="number" min="0" step="500" value="${s.salary}" />
            </div>
            <div class="form-field">
              <label for="obBonus">Annual Bonus ($)</label>
              <input id="obBonus" class="input" type="number" min="0" step="100" value="${s.bonus}" />
            </div>
            <div class="form-field">
              <label for="obAddOt">Add Overtime Hours</label>
              <input id="obAddOt" class="input" type="number" min="0" max="100" value="4" />
            </div>
            <div class="form-field">
              <label for="obRate">Overtime Rate ($/hr)</label>
              <input id="obRate" class="input" type="number" min="10" max="300" value="${s.overtimeRate}" />
            </div>
          </div>
          <p style="font-size:0.78rem;color:var(--slate-500);margin-top:8px;">Current MTD Overtime: <strong>${s.overtimeHours} hrs</strong> (${MHMS.UI.formatCurrency(s.overtimeHours * s.overtimeRate)}).</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="obCancel">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Payroll Update</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#obCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#otBonusForm').addEventListener('submit', (e) => {
          e.preventDefault();
          s.salary = Math.max(0, parseInt(body.querySelector('#obSalary').value, 10) || 0);
          s.bonus = Math.max(0, parseInt(body.querySelector('#obBonus').value, 10) || 0);
          const addHrs = Math.max(0, parseInt(body.querySelector('#obAddOt').value, 10) || 0);
          s.overtimeHours = Number(s.overtimeHours || 0) + addHrs;
          s.overtimeRate = Math.max(10, parseInt(body.querySelector('#obRate').value, 10) || s.overtimeRate);
          MHMS.Data.save();
          MHMS.Data.logActivity('Payroll', `Updated compensation & logged +${addHrs}h overtime for ${s.name}.`);
          MHMS.UI.closeModal();
          MHMS.UI.toast(`Payroll & overtime updated for ${s.name}.`, 'success');
          MHMS.App.refresh();
        });
      }
    });
  }

  function openAssistanceModal() {
    const state = MHMS.Data.load();
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: 'Request Staff Wellness / Emergency Assistance',
      bodyHtml: `
        <form id="assistForm" novalidate>
          <div class="form-grid">
            <div class="form-field full">
              <label for="astStaff">Staff Member *</label>
              <select id="astStaff" class="select">
                ${state.staff.map((s) => `<option value="${esc(s.id)}">${esc(s.name)} (${esc(s.role)} • ${esc(MHMS.Data.getHospitalCode(s.hospitalId))})</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="astCat">Assistance Category *</label>
              <select id="astCat" class="select">
                <option value="Emergency Commute & Shift Support">Emergency Commute &amp; Shift Support</option>
                <option value="Wellness & Burnout Counseling Grant">Wellness &amp; Burnout Counseling Grant</option>
                <option value="Family Medical Emergency Aid">Family Medical Emergency Aid</option>
                <option value="Childcare Emergency Stipend">Childcare Emergency Stipend</option>
              </select>
            </div>
            <div class="form-field">
              <label for="astAmount">Requested Amount ($) *</label>
              <input id="astAmount" class="input" type="number" min="50" max="5000" value="350" required />
            </div>
            <div class="form-field full">
              <label for="astDesc">Details *</label>
              <textarea id="astDesc" class="textarea" placeholder="Describe the emergency assistance or wellness support needed..." required></textarea>
            </div>
          </div>
          <div id="astErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="astCancel">Cancel</button>
            <button type="submit" class="btn btn-teal">Submit Assistance Request</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#astCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#assistForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const staff = state.staff.find((s) => s.id === body.querySelector('#astStaff').value);
          const amount = Math.max(0, parseInt(body.querySelector('#astAmount').value, 10) || 0);
          const description = body.querySelector('#astDesc').value.trim();
          if (!staff || amount <= 0 || !description) {
            body.querySelector('#astErr').textContent = 'Please select staff, enter a valid amount, and provide details.';
            return;
          }
          state.assistanceRequests.unshift({
            id: MHMS.Data.generateId('AST', state.assistanceRequests),
            staffId: staff.id,
            staffName: staff.name,
            category: body.querySelector('#astCat').value,
            amount,
            description,
            status: 'Pending',
            date: new Date().toISOString().split('T')[0]
          });
          MHMS.Data.save();
          MHMS.Data.logActivity('Wellness', `${staff.name} submitted a ${MHMS.UI.formatCurrency(amount)} wellness/assistance request.`);
          MHMS.UI.closeModal();
          MHMS.UI.toast('Assistance request submitted.', 'success');
          MHMS.App.refresh();
        });
      }
    });
  }

  function openAddCertModal() {
    const state = MHMS.Data.load();
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: 'Add Training & Certification Record',
      bodyHtml: `
        <form id="certForm" novalidate>
          <div class="form-grid">
            <div class="form-field full">
              <label for="ctStaff">Staff Member *</label>
              <select id="ctStaff" class="select">
                ${state.staff.map((s) => `<option value="${esc(s.id)}">${esc(s.name)} (${esc(s.role)})</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="ctName">Certification / Training Title *</label>
              <input id="ctName" class="input" type="text" placeholder="e.g. PALS Pediatric Life Support" required />
            </div>
            <div class="form-field">
              <label for="ctIssuer">Issuing Body *</label>
              <input id="ctIssuer" class="input" type="text" placeholder="e.g. AHA / AACN" required />
            </div>
            <div class="form-field">
              <label for="ctExpiry">Expiry Date *</label>
              <input id="ctExpiry" class="input" type="date" value="2028-06-30" required />
            </div>
          </div>
          <div id="ctErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="ctCancel">Cancel</button>
            <button type="submit" class="btn btn-primary">Add Certification</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#ctCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#certForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const staff = state.staff.find((s) => s.id === body.querySelector('#ctStaff').value);
          const name = body.querySelector('#ctName').value.trim();
          const issuer = body.querySelector('#ctIssuer').value.trim();
          const expiry = body.querySelector('#ctExpiry').value;
          if (!staff || !name || !issuer || !expiry) {
            body.querySelector('#ctErr').textContent = 'Please fill out all certification fields.';
            return;
          }
          const diffDays = Math.ceil((new Date(expiry) - new Date()) / (1000 * 60 * 60 * 24));
          const status = diffDays < 0 ? 'Expired' : diffDays <= 60 ? 'Expiring Soon' : 'Valid';
          staff.certifications = staff.certifications || [];
          staff.certifications.push({ name, issuer, expiry, status });
          MHMS.Data.save();
          MHMS.Data.logActivity('Training', `Added certification "${name}" for ${staff.name}.`);
          MHMS.UI.closeModal();
          MHMS.UI.toast(`Certification added for ${staff.name}.`, 'success');
          MHMS.App.refresh();
        });
      }
    });
  }

  function render(container) {
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const roleCfg = MHMS.App.getRoleConfig();
    const esc = MHMS.UI.esc;

    const scopedStaff = scope === 'ALL' ? state.staff : state.staff.filter((s) => s.hospitalId === scope);
    const scopedStaffIds = new Set(scopedStaff.map((s) => s.id));
    const scopedLeaves = scope === 'ALL' ? state.leaveRequests : state.leaveRequests.filter((l) => l.hospitalId === scope);
    const scopedAssist = scope === 'ALL' ? state.assistanceRequests : state.assistanceRequests.filter((a) => scopedStaffIds.has(a.staffId));

    const totalPayroll = scopedStaff.reduce((acc, s) => acc + Number(s.salary || 0) + Number(s.bonus || 0), 0);
    const totalOtPay = scopedStaff.reduce((acc, s) => acc + Number(s.overtimeHours || 0) * Number(s.overtimeRate || 0), 0);
    const pendingLeaves = scopedLeaves.filter((l) => l.status === 'Pending').length;
    const wellnessPct = scopedStaff.length ? Math.round((scopedStaff.filter((s) => s.wellnessEnrolled).length / scopedStaff.length) * 100) : 0;

    const allCerts = [];
    scopedStaff.forEach((s) => {
      (s.certifications || []).forEach((c) => {
        allCerts.push({ staffId: s.id, staffName: s.name, role: s.role, hospitalId: s.hospitalId, ...c });
      });
    });

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Staff Benefits, Compensation, Wellness &amp; Leave</h2>
          <p class="section-subtitle">Manage salaries, bonuses, overtime pay, medical insurance, certifications, emergency aid &amp; leave approvals</p>
        </div>
        <div class="action-bar">
          <button type="button" class="btn btn-teal" id="applyLeaveBtn">${MHMS.UI.icon('plus')} Apply for Leave</button>
          <button type="button" class="btn btn-secondary" id="applyAssistBtn">Emergency Assistance</button>
          <button type="button" class="btn btn-primary" id="addCertBtn">Add Certification</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card navy"><div class="kpi-label">Annual Payroll + Bonus</div><div class="kpi-value">${MHMS.UI.formatCurrency(totalPayroll)}</div><div class="kpi-sub">Across ${scopedStaff.length} staff members</div></div>
        <div class="kpi-card teal"><div class="kpi-label">Overtime Pay (MTD)</div><div class="kpi-value">${MHMS.UI.formatCurrency(totalOtPay)}</div><div class="kpi-sub">Calculated from logged OT hours</div></div>
        <div class="kpi-card warning"><div class="kpi-label">Pending Leave Requests</div><div class="kpi-value">${pendingLeaves}</div><div class="kpi-sub">${roleCfg.canApproveLeave ? 'Admin approval enabled' : 'View & submit mode'}</div></div>
        <div class="kpi-card success"><div class="kpi-label">Wellness &amp; Insurance</div><div class="kpi-value">${wellnessPct}%</div><div class="kpi-sub">100% Medical Insurance Active</div></div>
      </div>

      <div class="tab-strip">
        <button type="button" class="tab-btn${viewState.tab === 'leave' ? ' active' : ''}" data-bentab="leave">Leave Applications &amp; Approvals (${scopedLeaves.length})</button>
        <button type="button" class="tab-btn${viewState.tab === 'payroll' ? ' active' : ''}" data-bentab="payroll">Salary, Bonus &amp; Overtime</button>
        <button type="button" class="tab-btn${viewState.tab === 'insurance' ? ' active' : ''}" data-bentab="insurance">Insurance, Wellness &amp; Emergency Aid</button>
        <button type="button" class="tab-btn${viewState.tab === 'training' ? ' active' : ''}" data-bentab="training">Training &amp; Certifications (${allCerts.length})</button>
      </div>

      ${viewState.tab === 'leave' ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Leave Application &amp; Approval Queue</h3>
              <p class="card-subtitle">Approving a request automatically deducts from the staff member's Paid or Sick leave balance</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Staff Member</th>
                  <th>Hospital</th>
                  <th>Leave Type</th>
                  <th>Dates &amp; Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${scopedLeaves.length === 0
                  ? '<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--slate-500);">No leave requests found.</td></tr>'
                  : scopedLeaves.map((l) => `
                    <tr>
                      <td><strong>${esc(l.id)}</strong></td>
                      <td><strong>${esc(l.staffName)}</strong></td>
                      <td>${esc(MHMS.Data.getHospitalCode(l.hospitalId))}</td>
                      <td>${MHMS.UI.badge(l.type, 'navy')}</td>
                      <td>${esc(l.startDate)} → ${esc(l.endDate)} <strong>(${l.days}d)</strong></td>
                      <td>${esc(l.reason)}</td>
                      <td>${MHMS.UI.statusBadge(l.status)}</td>
                      <td>
                        <div class="table-actions">
                          ${l.status === 'Pending'
                            ? (roleCfg.canApproveLeave
                              ? `<button type="button" class="btn btn-success btn-xs" data-approve-lv="${esc(l.id)}">Approve</button>
                                 <button type="button" class="btn btn-danger btn-xs" data-reject-lv="${esc(l.id)}">Reject</button>`
                              : '<span style="font-size:0.75rem;color:var(--slate-500);">Awaiting Admin</span>')
                            : '<span style="font-size:0.76rem;color:var(--slate-400);">Processed</span>'}
                        </div>
                      </td>
                    </tr>
                  `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      ${viewState.tab === 'payroll' ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Compensation, Bonus &amp; Overtime Ledger</h3>
              <p class="card-subtitle">Annual base salary, performance bonus, and month-to-date overtime records</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Role &amp; Hospital</th>
                  <th>Base Salary</th>
                  <th>Bonus</th>
                  <th>Overtime (MTD)</th>
                  <th>Overtime Pay</th>
                  <th>Leave Balance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${scopedStaff.map((s) => `
                  <tr>
                    <td><strong>${esc(s.name)}</strong></td>
                    <td>${esc(s.role)} • ${esc(MHMS.Data.getHospitalCode(s.hospitalId))}</td>
                    <td><strong>${MHMS.UI.formatCurrency(s.salary)}</strong></td>
                    <td style="color:var(--teal-700);font-weight:700;">+${MHMS.UI.formatCurrency(s.bonus)}</td>
                    <td>${s.overtimeHours} hrs @ $${s.overtimeRate}/hr</td>
                    <td><strong>${MHMS.UI.formatCurrency(s.overtimeHours * s.overtimeRate)}</strong></td>
                    <td>Paid: ${Math.max(0, s.paidLeaveTotal - s.paidLeaveUsed)}d • Sick: ${Math.max(0, s.sickLeaveTotal - s.sickLeaveUsed)}d</td>
                    <td><button type="button" class="btn btn-teal btn-xs" data-ot-staff="${esc(s.id)}">Log OT / Bonus</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      ${viewState.tab === 'insurance' ? `
        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Medical Insurance &amp; Staff Wellness Enrollment</h3>
                <p class="card-subtitle">Active hospital healthcare coverage and mental wellness programs</p>
              </div>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Staff</th><th>Insurance Plan</th><th>Coverage</th><th>Wellness</th></tr></thead>
                <tbody>
                  ${scopedStaff.map((s) => `
                    <tr>
                      <td><strong>${esc(s.name)}</strong><div style="font-size:0.74rem;color:var(--slate-500);">${esc(s.role)}</div></td>
                      <td>${esc(s.insurancePlan)}</td>
                      <td>${MHMS.UI.statusBadge(s.insuranceStatus)}</td>
                      <td>
                        <button type="button" class="btn btn-xs ${s.wellnessEnrolled ? 'btn-teal' : 'btn-secondary'}" data-toggle-well="${esc(s.id)}">
                          ${s.wellnessEnrolled ? 'Enrolled ✓' : 'Enroll Now'}
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Emergency Assistance &amp; Wellness Grants</h3>
                <p class="card-subtitle">Rapid financial &amp; counseling aid for frontline medical staff</p>
              </div>
              <button type="button" class="btn btn-teal btn-xs" id="inlineAssistBtn">New Request</button>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Staff</th><th>Program</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  ${scopedAssist.length === 0
                    ? '<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--slate-500);">No emergency assistance claims.</td></tr>'
                    : scopedAssist.map((a) => `
                      <tr>
                        <td><strong>${esc(a.staffName)}</strong><div style="font-size:0.73rem;color:var(--slate-500);">${esc(a.date)}</div></td>
                        <td>${esc(a.category)}<div style="font-size:0.73rem;color:var(--slate-500);">${esc(a.description)}</div></td>
                        <td><strong>${MHMS.UI.formatCurrency(a.amount)}</strong></td>
                        <td>${MHMS.UI.statusBadge(a.status)}</td>
                        <td>
                          ${a.status === 'Pending'
                            ? `<button type="button" class="btn btn-success btn-xs" data-approve-ast="${esc(a.id)}">Approve</button>`
                            : '—'}
                        </td>
                      </tr>
                    `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ` : ''}

      ${viewState.tab === 'training' ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Clinical Training &amp; Certification Tracker</h3>
              <p class="card-subtitle">Monitor ACLS, BLS, TNCC, ICU, and Pharmacy credentials across staff</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Staff Member</th><th>Role &amp; Hospital</th><th>Certification</th><th>Issuer</th><th>Expiry Date</th><th>Status</th></tr></thead>
              <tbody>
                ${allCerts.map((c) => `
                  <tr>
                    <td><strong>${esc(c.staffName)}</strong></td>
                    <td>${esc(c.role)} • ${esc(MHMS.Data.getHospitalCode(c.hospitalId))}</td>
                    <td><strong>${esc(c.name)}</strong></td>
                    <td>${esc(c.issuer)}</td>
                    <td>${esc(c.expiry)}</td>
                    <td>${MHMS.UI.statusBadge(c.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;

    container.querySelector('#applyLeaveBtn').addEventListener('click', openLeaveApplicationModal);
    container.querySelector('#applyAssistBtn').addEventListener('click', openAssistanceModal);
    container.querySelector('#addCertBtn').addEventListener('click', openAddCertModal);
    const inlineAst = container.querySelector('#inlineAssistBtn');
    if (inlineAst) inlineAst.addEventListener('click', openAssistanceModal);

    container.querySelectorAll('[data-bentab]').forEach((b) => {
      b.addEventListener('click', () => {
        viewState.tab = b.getAttribute('data-bentab');
        render(container);
      });
    });

    container.querySelectorAll('[data-approve-lv]').forEach((b) => b.addEventListener('click', () => processLeaveDecision(b.getAttribute('data-approve-lv'), 'Approved')));
    container.querySelectorAll('[data-reject-lv]').forEach((b) => b.addEventListener('click', () => processLeaveDecision(b.getAttribute('data-reject-lv'), 'Rejected')));
    container.querySelectorAll('[data-ot-staff]').forEach((b) => b.addEventListener('click', () => openOvertimeBonusModal(b.getAttribute('data-ot-staff'))));

    container.querySelectorAll('[data-toggle-well]').forEach((b) => {
      b.addEventListener('click', () => {
        const s = state.staff.find((x) => x.id === b.getAttribute('data-toggle-well'));
        if (!s) return;
        s.wellnessEnrolled = !s.wellnessEnrolled;
        MHMS.Data.save();
        MHMS.UI.toast(`${s.name} ${s.wellnessEnrolled ? 'enrolled in' : 'removed from'} Staff Wellness Program.`, 'info');
        MHMS.App.refresh();
      });
    });

    container.querySelectorAll('[data-approve-ast]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = state.assistanceRequests.find((x) => x.id === b.getAttribute('data-approve-ast'));
        if (!a) return;
        a.status = 'Approved';
        MHMS.Data.save();
        MHMS.Data.logActivity('Wellness', `Approved ${MHMS.UI.formatCurrency(a.amount)} emergency assistance for ${a.staffName}.`);
        MHMS.UI.toast(`Emergency assistance approved for ${a.staffName}.`, 'success');
        MHMS.App.refresh();
      });
    });
  }

  window.MHMS.Benefits = { render };
})();
