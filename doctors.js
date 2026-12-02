/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   doctors.js — Doctor Roster, Specialties, Duty Schedules & Workload Tracking
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const SPECIALTIES = [
    'Emergency Medicine', 'Trauma Surgery', 'Cardiology', 'Neurology',
    'Pediatrics', 'Pulmonology', 'Internal Medicine', 'Orthopedics', 'Infectious Disease'
  ];
  const AVAILABILITY = ['Available', 'On Duty', 'In Surgery', 'On Leave'];
  const SHIFTS = [
    'Morning (07:00 - 15:00)',
    'Evening (15:00 - 23:00)',
    'Night (23:00 - 07:00)',
    'On-Call 24h Rotation'
  ];

  const viewState = {
    search: '',
    specialtyFilter: 'ALL',
    availFilter: 'ALL',
    sortKey: 'name',
    sortDir: 'asc'
  };

  function getDoctorWorkload(doctorId, state) {
    return state.patients.filter((p) => p.doctorId === doctorId && p.status !== 'Discharged');
  }

  function openDoctorForm(doc) {
    const isEdit = Boolean(doc);
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const d = doc || {
      name: '',
      specialty: 'Emergency Medicine',
      hospitalId: scope !== 'ALL' ? scope : (state.hospitals[0]?.id || 'HOSP-001'),
      availability: 'Available',
      shift: SHIFTS[0],
      dutyDays: 'Mon - Fri',
      phone: '',
      email: '',
      maxPatients: 5,
      experienceYears: 8
    };
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: isEdit ? `Edit Doctor — ${d.name}` : 'Add Doctor to Roster',
      bodyHtml: `
        <form id="docForm" novalidate>
          <div class="form-grid">
            <div class="form-field">
              <label for="docName">Doctor Name *</label>
              <input id="docName" class="input" type="text" value="${esc(d.name)}" placeholder="e.g. Dr. Rachel Kim" required />
            </div>
            <div class="form-field">
              <label for="docSpecialty">Specialty *</label>
              <select id="docSpecialty" class="select">
                ${SPECIALTIES.map((s) => `<option value="${s}"${d.specialty === s ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="docHospital">Assigned Hospital *</label>
              <select id="docHospital" class="select">${MHMS.UI.hospitalOptions(d.hospitalId, false)}</select>
            </div>
            <div class="form-field">
              <label for="docAvail">Availability Status</label>
              <select id="docAvail" class="select">
                ${AVAILABILITY.map((a) => `<option value="${a}"${d.availability === a ? ' selected' : ''}>${a}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="docShift">Duty Shift</label>
              <select id="docShift" class="select">
                ${SHIFTS.map((s) => `<option value="${s}"${d.shift === s ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="docDays">Duty Days *</label>
              <input id="docDays" class="input" type="text" value="${esc(d.dutyDays)}" placeholder="e.g. Mon - Fri" required />
            </div>
            <div class="form-field">
              <label for="docPhone">Phone *</label>
              <input id="docPhone" class="input" type="tel" value="${esc(d.phone)}" placeholder="+1 (555) 210-1199" required />
            </div>
            <div class="form-field">
              <label for="docEmail">Email *</label>
              <input id="docEmail" class="input" type="email" value="${esc(d.email)}" placeholder="doctor@hospital.demo" required />
            </div>
            <div class="form-field">
              <label for="docMax">Max Concurrent Patients</label>
              <input id="docMax" class="input" type="number" min="1" max="20" value="${d.maxPatients}" />
            </div>
            <div class="form-field">
              <label for="docExp">Experience (Years)</label>
              <input id="docExp" class="input" type="number" min="1" max="50" value="${d.experienceYears}" />
            </div>
          </div>
          <div id="docFormErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="docCancelBtn">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save Doctor' : 'Add Doctor'}</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#docCancelBtn').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#docForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = body.querySelector('#docName').value.trim();
          const phone = body.querySelector('#docPhone').value.trim();
          const email = body.querySelector('#docEmail').value.trim();
          const dutyDays = body.querySelector('#docDays').value.trim();
          if (name.length < 3 || !phone || !email || !dutyDays) {
            body.querySelector('#docFormErr').textContent = 'Please fill in Name, Duty Days, Phone, and Email.';
            return;
          }
          const payload = {
            name,
            specialty: body.querySelector('#docSpecialty').value,
            hospitalId: body.querySelector('#docHospital').value,
            availability: body.querySelector('#docAvail').value,
            shift: body.querySelector('#docShift').value,
            dutyDays,
            phone,
            email,
            maxPatients: Math.max(1, parseInt(body.querySelector('#docMax').value, 10) || 5),
            experienceYears: Math.max(1, parseInt(body.querySelector('#docExp').value, 10) || 5)
          };
          if (isEdit) {
            Object.assign(state.doctors.find((x) => x.id === d.id), payload);
            MHMS.Data.logActivity('Doctor', `Updated schedule & profile for ${name}.`);
            MHMS.UI.toast(`Doctor "${name}" updated.`, 'success');
          } else {
            const newDoc = { id: MHMS.Data.generateId('DOC', state.doctors), ...payload };
            state.doctors.push(newDoc);
            MHMS.Data.logActivity('Doctor', `Added ${name} (${payload.specialty}) to ${MHMS.Data.getHospitalCode(payload.hospitalId)}.`);
            MHMS.UI.toast(`Doctor "${name}" added.`, 'success');
          }
          MHMS.Data.save();
          MHMS.UI.closeModal();
          MHMS.App.refresh();
        });
      }
    });
  }

  function openAssignDoctorModal(doctorId) {
    const state = MHMS.Data.load();
    const doc = state.doctors.find((d) => d.id === doctorId);
    if (!doc) return;
    const esc = MHMS.UI.esc;
    const activePatients = state.patients.filter((p) => p.status !== 'Discharged');
    const assigned = getDoctorWorkload(doc.id, state);

    MHMS.UI.openModal({
      title: `Assign Patient to ${doc.name}`,
      bodyHtml: `
        <div class="alert-box ${assigned.length >= doc.maxPatients ? 'warning' : 'info'}">
          <div>
            <strong>${esc(doc.name)}</strong> (${esc(doc.specialty)} at ${esc(MHMS.Data.getHospitalCode(doc.hospitalId))}) currently manages
            <strong>${assigned.length} / ${doc.maxPatients}</strong> active patients.
            ${assigned.length >= doc.maxPatients ? ' Workload is at or above recommended capacity.' : ''}
          </div>
        </div>
        <form id="assignDocForm" novalidate>
          <div class="form-field full">
            <label for="assignDocPat">Select Active Patient *</label>
            <select id="assignDocPat" class="select">
              <option value="">-- Choose a patient --</option>
              ${activePatients.map((p) => `
                <option value="${esc(p.id)}">
                  ${esc(p.name)} (${esc(p.severity)}) — ${esc(MHMS.Data.getHospitalCode(p.hospitalId))} • Current Dr: ${esc(MHMS.Data.getDoctorName(p.doctorId))}
                </option>
              `).join('')}
            </select>
          </div>
          <div id="assignDocErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="assignDocCancel">Cancel</button>
            <button type="submit" class="btn btn-teal">Assign Doctor</button>
          </div>
        </form>
        ${assigned.length > 0 ? `
          <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--slate-200);">
            <h4 style="font-size:0.84rem;color:var(--navy-900);margin-bottom:8px;">Currently Assigned Patients (${assigned.length})</h4>
            <ul style="list-style:none;display:flex;flex-direction:column;gap:6px;">
              ${assigned.map((p) => `<li style="font-size:0.82rem;padding:6px 10px;background:var(--slate-50);border-radius:7px;display:flex;justify-content:space-between;"><span><strong>${esc(p.name)}</strong> — ${esc(p.diagnosis)}</span>${MHMS.UI.statusBadge(p.severity)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      `,
      onReady: (body) => {
        body.querySelector('#assignDocCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#assignDocForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const pid = body.querySelector('#assignDocPat').value;
          if (!pid) {
            body.querySelector('#assignDocErr').textContent = 'Please select a patient.';
            return;
          }
          const patient = state.patients.find((p) => p.id === pid);
          patient.doctorId = doc.id;
          if (doc.availability === 'Available') doc.availability = 'On Duty';
          MHMS.Data.save();
          MHMS.Data.logActivity('Doctor', `Assigned ${doc.name} to patient ${patient.name}.`);
          MHMS.UI.closeModal();
          MHMS.UI.toast(`${doc.name} assigned to ${patient.name}.`, 'success');
          MHMS.App.refresh();
        });
      }
    });
  }

  function deleteDoctor(doctorId) {
    const state = MHMS.Data.load();
    const doc = state.doctors.find((d) => d.id === doctorId);
    if (!doc) return;
    MHMS.UI.confirm({
      title: `Remove ${doc.name}?`,
      message: `Delete ${doc.name} (${doc.specialty}) from the roster? Any patients assigned to them will be marked Unassigned.`,
      confirmText: 'Remove Doctor',
      confirmVariant: 'danger',
      onConfirm: () => {
        state.patients.forEach((p) => { if (p.doctorId === doctorId) p.doctorId = null; });
        state.doctors = state.doctors.filter((d) => d.id !== doctorId);
        MHMS.Data.save();
        MHMS.Data.logActivity('Doctor', `Removed ${doc.name} from network roster.`);
        MHMS.UI.toast(`Doctor "${doc.name}" removed.`, 'success');
        MHMS.App.refresh();
      }
    });
  }

  function render(container) {
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const esc = MHMS.UI.esc;

    const scopedDocs = scope === 'ALL' ? state.doctors : state.doctors.filter((d) => d.hospitalId === scope);
    let filtered = scopedDocs.filter((d) => {
      const q = viewState.search.toLowerCase();
      const matchSearch = !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.shift.toLowerCase().includes(q) ||
        MHMS.Data.getHospitalName(d.hospitalId).toLowerCase().includes(q);
      const matchSpec = viewState.specialtyFilter === 'ALL' || d.specialty === viewState.specialtyFilter;
      const matchAvail = viewState.availFilter === 'ALL' || d.availability === viewState.availFilter;
      return matchSearch && matchSpec && matchAvail;
    });

    filtered = MHMS.UI.sortList(filtered, viewState.sortKey, viewState.sortDir, (d) => {
      if (viewState.sortKey === 'workload') return getDoctorWorkload(d.id, state).length / (d.maxPatients || 1);
      return d[viewState.sortKey];
    });

    const onDutyCount = scopedDocs.filter((d) => d.availability === 'On Duty' || d.availability === 'Available').length;
    const inSurgery = scopedDocs.filter((d) => d.availability === 'In Surgery').length;
    const avgLoadPct = scopedDocs.length
      ? Math.round(scopedDocs.reduce((acc, d) => acc + (getDoctorWorkload(d.id, state).length / (d.maxPatients || 1)) * 100, 0) / scopedDocs.length)
      : 0;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Doctor Roster, Duty Schedules &amp; Workload</h2>
          <p class="section-subtitle">Manage physicians across specialties, assign patients, and monitor caseload capacity</p>
        </div>
        <div class="action-bar">
          <button type="button" class="btn btn-primary" id="addDoctorBtn">${MHMS.UI.icon('plus')} Add Doctor</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card navy"><div class="kpi-label">Total Doctors</div><div class="kpi-value">${scopedDocs.length}</div><div class="kpi-sub">${new Set(scopedDocs.map((d) => d.specialty)).size} Active Specialties</div></div>
        <div class="kpi-card success"><div class="kpi-label">Ready / On Duty</div><div class="kpi-value">${onDutyCount}</div><div class="kpi-sub">Available for assignment</div></div>
        <div class="kpi-card warning"><div class="kpi-label">In Surgery</div><div class="kpi-value">${inSurgery}</div><div class="kpi-sub">Operating suite active</div></div>
        <div class="kpi-card teal"><div class="kpi-label">Avg Workload</div><div class="kpi-value">${avgLoadPct}%</div><div class="kpi-sub">Active cases vs. max capacity</div></div>
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          ${MHMS.UI.icon('search')}
          <input id="docSearchInput" class="input" type="search" placeholder="Search doctor by name, specialty, shift, or hospital..." value="${esc(viewState.search)}" />
        </div>
        <select id="docSpecFilter" class="select">
          <option value="ALL"${viewState.specialtyFilter === 'ALL' ? ' selected' : ''}>All Specialties</option>
          ${SPECIALTIES.map((s) => `<option value="${s}"${viewState.specialtyFilter === s ? ' selected' : ''}>${s}</option>`).join('')}
        </select>
        <select id="docAvailFilter" class="select">
          <option value="ALL"${viewState.availFilter === 'ALL' ? ' selected' : ''}>All Availability</option>
          ${AVAILABILITY.map((a) => `<option value="${a}"${viewState.availFilter === a ? ' selected' : ''}>${a}</option>`).join('')}
        </select>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th class="sortable" data-dsort="name">Doctor</th>
                <th class="sortable" data-dsort="specialty">Specialty</th>
                <th>Hospital</th>
                <th>Duty Schedule</th>
                <th class="sortable" data-dsort="availability">Status</th>
                <th class="sortable" data-dsort="workload">Workload</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0
                ? '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--slate-500);">No doctors match the current filters.</td></tr>'
                : filtered.map((d) => {
                  const assigned = getDoctorWorkload(d.id, state);
                  const pct = Math.min(100, Math.round((assigned.length / (d.maxPatients || 1)) * 100));
                  const barCls = pct >= 90 ? 'danger' : pct >= 70 ? 'warn' : '';
                  return `
                    <tr>
                      <td>
                        <strong>${esc(d.name)}</strong>
                        <div style="font-size:0.74rem;color:var(--slate-500);">${d.experienceYears} yrs exp • ${esc(d.phone)}</div>
                      </td>
                      <td>${MHMS.UI.badge(d.specialty, 'navy')}</td>
                      <td>${esc(MHMS.Data.getHospitalName(d.hospitalId))}</td>
                      <td>
                        <div style="font-weight:600;font-size:0.8rem;">${esc(d.shift)}</div>
                        <div style="font-size:0.74rem;color:var(--slate-500);">${esc(d.dutyDays)}</div>
                      </td>
                      <td>${MHMS.UI.statusBadge(d.availability)}</td>
                      <td style="min-width:140px;">
                        <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:4px;">
                          <span><strong>${assigned.length}</strong> / ${d.maxPatients} pts</span>
                          <span>${pct}%</span>
                        </div>
                        <div class="progress-track"><div class="progress-fill ${barCls}" style="width:${pct}%;"></div></div>
                      </td>
                      <td>
                        <div class="table-actions">
                          <button type="button" class="btn btn-teal btn-xs" data-assign-doc="${esc(d.id)}">Assign Patient</button>
                          <button type="button" class="btn btn-secondary btn-xs" data-edit-doc="${esc(d.id)}">Edit</button>
                          <button type="button" class="btn btn-danger btn-xs" data-del-doc="${esc(d.id)}">Delete</button>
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

    container.querySelector('#addDoctorBtn').addEventListener('click', () => openDoctorForm(null));

    const searchEl = container.querySelector('#docSearchInput');
    searchEl.addEventListener('input', (e) => {
      viewState.search = e.target.value;
      render(container);
      const r = container.querySelector('#docSearchInput');
      if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
    });

    container.querySelector('#docSpecFilter').addEventListener('change', (e) => {
      viewState.specialtyFilter = e.target.value;
      render(container);
    });
    container.querySelector('#docAvailFilter').addEventListener('change', (e) => {
      viewState.availFilter = e.target.value;
      render(container);
    });

    container.querySelectorAll('[data-dsort]').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.getAttribute('data-dsort');
        if (viewState.sortKey === k) viewState.sortDir = viewState.sortDir === 'asc' ? 'desc' : 'asc';
        else { viewState.sortKey = k; viewState.sortDir = 'asc'; }
        render(container);
      });
    });

    container.querySelectorAll('[data-assign-doc]').forEach((b) => b.addEventListener('click', () => openAssignDoctorModal(b.getAttribute('data-assign-doc'))));
    container.querySelectorAll('[data-edit-doc]').forEach((b) => {
      b.addEventListener('click', () => {
        const doc = state.doctors.find((x) => x.id === b.getAttribute('data-edit-doc'));
        openDoctorForm(doc);
      });
    });
    container.querySelectorAll('[data-del-doc]').forEach((b) => b.addEventListener('click', () => deleteDoctor(b.getAttribute('data-del-doc'))));
  }

  window.MHMS.Doctors = { render };
})();
