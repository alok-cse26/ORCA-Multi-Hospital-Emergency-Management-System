/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   patients.js — Patient Registration, Severity, Demo Priority & Transfers
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const SEVERITIES = ['Critical', 'High', 'Moderate', 'Low'];
  const STATUSES = ['Admitted', 'In Transit', 'Under Observation', 'Discharged'];

  const viewState = {
    tab: 'patients', // 'patients' | 'transfers'
    search: '',
    severityFilter: 'ALL',
    statusFilter: 'ALL',
    sortKey: 'priority',
    sortDir: 'desc'
  };

  function openPatientForm(patient) {
    const isEdit = Boolean(patient);
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const p = patient || {
      name: '',
      age: 40,
      gender: 'Female',
      phone: '',
      diagnosis: '',
      severity: 'High',
      hospitalId: scope !== 'ALL' ? scope : (state.hospitals[0]?.id || 'HOSP-001'),
      doctorId: '',
      bedId: '',
      ambulanceRequired: false,
      status: 'Admitted',
      admittedAt: new Date().toISOString().split('T')[0]
    };
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: isEdit ? `Edit Patient — ${p.name}` : 'Register Emergency Patient',
      size: 'lg',
      bodyHtml: `
        <form id="patientForm" novalidate>
          <div class="alert-box info">
            <div><strong>Demonstration Priority Formula:</strong> Priority Score (1–100) is automatically calculated from severity, ambulance requirement, and age band for demonstration sorting only — not real clinical triage.</div>
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label for="ptName">Patient Full Name *</label>
              <input id="ptName" class="input" type="text" value="${esc(p.name)}" placeholder="e.g. Samuel Brooks" required />
            </div>
            <div class="form-field">
              <label for="ptPhone">Contact / Next of Kin Phone *</label>
              <input id="ptPhone" class="input" type="tel" value="${esc(p.phone)}" placeholder="+1 (555) 901-2233" required />
            </div>
            <div class="form-field">
              <label for="ptAge">Age *</label>
              <input id="ptAge" class="input" type="number" min="0" max="120" value="${p.age}" required />
            </div>
            <div class="form-field">
              <label for="ptGender">Gender</label>
              <select id="ptGender" class="select">
                ${['Female', 'Male', 'Non-Binary', 'Other'].map((g) => `<option value="${g}"${p.gender === g ? ' selected' : ''}>${g}</option>`).join('')}
              </select>
            </div>
            <div class="form-field full">
              <label for="ptDiag">Primary Emergency Diagnosis / Symptoms *</label>
              <input id="ptDiag" class="input" type="text" value="${esc(p.diagnosis)}" placeholder="e.g. Acute Coronary Syndrome / Severe Trauma" required />
            </div>
            <div class="form-field">
              <label for="ptSev">Emergency Severity *</label>
              <select id="ptSev" class="select">
                ${SEVERITIES.map((s) => `<option value="${s}"${p.severity === s ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="ptStatus">Patient Status</label>
              <select id="ptStatus" class="select">
                ${STATUSES.map((st) => `<option value="${st}"${p.status === st ? ' selected' : ''}>${st}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="ptHosp">Assigned Hospital *</label>
              <select id="ptHosp" class="select">${MHMS.UI.hospitalOptions(p.hospitalId, false)}</select>
            </div>
            <div class="form-field">
              <label for="ptDoc">Assigned Doctor</label>
              <select id="ptDoc" class="select"></select>
            </div>
            <div class="form-field">
              <label for="ptBed">Assigned Bed (Available in Selected Hospital)</label>
              <select id="ptBed" class="select"></select>
            </div>
            <div class="form-field" style="justify-content:center;padding-top:18px;">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input id="ptAmb" type="checkbox" ${p.ambulanceRequired ? 'checked' : ''} /> Ambulance Transport Required
              </label>
            </div>
          </div>
          <div id="ptErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="ptCancel">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save Patient Record' : 'Register Patient'}</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        const hospSel = body.querySelector('#ptHosp');
        const docSel = body.querySelector('#ptDoc');
        const bedSel = body.querySelector('#ptBed');

        function refreshHospitalDeps(keepSelection) {
          const hid = hospSel.value;
          const docs = state.doctors.filter((d) => d.hospitalId === hid);
          docSel.innerHTML = '<option value="">-- Unassigned --</option>' + docs.map((d) => `
            <option value="${esc(d.id)}"${keepSelection && p.doctorId === d.id ? ' selected' : ''}>${esc(d.name)} (${esc(d.specialty)} • ${esc(d.availability)})</option>
          `).join('');

          const beds = state.beds.filter((b) => b.hospitalId === hid && (b.status === 'Available' || (isEdit && b.id === p.bedId)));
          bedSel.innerHTML = '<option value="">-- No Bed Assigned --</option>' + beds.map((b) => `
            <option value="${esc(b.id)}"${keepSelection && p.bedId === b.id ? ' selected' : ''}>${esc(b.id)} — ${esc(b.type)} (${esc(b.ward)}, Rm ${esc(b.roomNumber)})</option>
          `).join('');
        }

        hospSel.addEventListener('change', () => refreshHospitalDeps(false));
        refreshHospitalDeps(true);

        body.querySelector('#ptCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#patientForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = body.querySelector('#ptName').value.trim();
          const phone = body.querySelector('#ptPhone').value.trim();
          const diagnosis = body.querySelector('#ptDiag').value.trim();
          const age = parseInt(body.querySelector('#ptAge').value, 10);

          if (name.length < 2 || !phone || !diagnosis || isNaN(age) || age < 0 || age > 120) {
            body.querySelector('#ptErr').textContent = 'Please enter valid Name, Age (0–120), Phone, and Diagnosis.';
            return;
          }

          const newHospId = hospSel.value;
          const newDocId = docSel.value || null;
          let newBedId = bedSel.value || null;
          const newStatus = body.querySelector('#ptStatus').value;

          // If patient is Discharged, automatically release their bed
          if (newStatus === 'Discharged') newBedId = null;

          const targetId = isEdit ? p.id : MHMS.Data.generateId('PAT', state.patients);

          // Sync old bed release
          if (isEdit && p.bedId && p.bedId !== newBedId) {
            const oldBed = state.beds.find((b) => b.id === p.bedId);
            if (oldBed) {
              oldBed.status = 'Available';
              oldBed.patientId = null;
            }
          }

          // Sync new bed occupation
          if (newBedId) {
            const newBed = state.beds.find((b) => b.id === newBedId);
            if (newBed) {
              newBed.status = 'Occupied';
              newBed.patientId = targetId;
            }
          }

          const payload = {
            name,
            age,
            gender: body.querySelector('#ptGender').value,
            phone,
            diagnosis,
            severity: body.querySelector('#ptSev').value,
            hospitalId: newHospId,
            doctorId: newDocId,
            bedId: newBedId,
            ambulanceRequired: body.querySelector('#ptAmb').checked,
            status: newStatus
          };

          if (isEdit) {
            Object.assign(state.patients.find((x) => x.id === p.id), payload);
            MHMS.Data.logActivity('Patient', `Updated patient record for ${name} (${payload.severity}).`);
            MHMS.UI.toast(`Patient "${name}" updated.`, 'success');
          } else {
            state.patients.unshift({
              id: targetId,
              admittedAt: new Date().toISOString().split('T')[0],
              ...payload
            });
            MHMS.Data.logActivity('Patient', `Registered ${payload.severity}-severity patient ${name} at ${MHMS.Data.getHospitalCode(newHospId)}.`);
            MHMS.UI.toast(`Patient "${name}" registered.`, 'success');
          }

          MHMS.Data.save();
          MHMS.UI.closeModal();
          MHMS.App.refresh();
        });
      }
    });
  }

  function dischargePatient(patientId) {
    const state = MHMS.Data.load();
    const p = state.patients.find((x) => x.id === patientId);
    if (!p) return;

    MHMS.UI.confirm({
      title: `Discharge ${p.name}?`,
      message: `Mark "${p.name}" as Discharged? ${p.bedId ? `Their assigned bed (${p.bedId}) will automatically be released to Available.` : ''}`,
      confirmText: 'Discharge Patient',
      confirmVariant: 'teal',
      onConfirm: () => {
        if (p.bedId) {
          const bed = state.beds.find((b) => b.id === p.bedId);
          if (bed) {
            bed.status = 'Available';
            bed.patientId = null;
          }
          p.bedId = null;
        }
        p.status = 'Discharged';
        MHMS.Data.save();
        MHMS.Data.logActivity('Patient', `Discharged patient ${p.name} and released bed.`);
        MHMS.UI.toast(`${p.name} discharged.`, 'success');
        MHMS.App.refresh();
      }
    });
  }

  function deletePatient(patientId) {
    const state = MHMS.Data.load();
    const p = state.patients.find((x) => x.id === patientId);
    if (!p) return;

    MHMS.UI.confirm({
      title: `Delete Patient ${p.name}?`,
      message: `Permanently delete patient record "${p.name}" from demo storage? Any occupied bed will be released.`,
      confirmText: 'Delete Patient',
      confirmVariant: 'danger',
      onConfirm: () => {
        if (p.bedId) {
          const bed = state.beds.find((b) => b.id === p.bedId);
          if (bed) { bed.status = 'Available'; bed.patientId = null; }
        }
        state.patients = state.patients.filter((x) => x.id !== patientId);
        MHMS.Data.save();
        MHMS.Data.logActivity('Patient', `Deleted patient record ${p.name}.`);
        MHMS.UI.toast(`Patient "${p.name}" deleted.`, 'success');
        MHMS.App.refresh();
      }
    });
  }

  function render(container) {
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const esc = MHMS.UI.esc;

    const scopedPatients = scope === 'ALL' ? state.patients : state.patients.filter((p) => p.hospitalId === scope);
    let filtered = scopedPatients.filter((p) => {
      const q = viewState.search.toLowerCase();
      const matchSearch = !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.diagnosis.toLowerCase().includes(q) ||
        MHMS.Data.getDoctorName(p.doctorId).toLowerCase().includes(q) ||
        MHMS.Data.getHospitalName(p.hospitalId).toLowerCase().includes(q);
      const matchSev = viewState.severityFilter === 'ALL' || p.severity === viewState.severityFilter;
      const matchSt = viewState.statusFilter === 'ALL' || p.status === viewState.statusFilter;
      return matchSearch && matchSev && matchSt;
    });

    filtered = MHMS.UI.sortList(filtered, viewState.sortKey, viewState.sortDir, (p) => {
      if (viewState.sortKey === 'priority') return MHMS.Data.calculateDemoPriority(p);
      return p[viewState.sortKey];
    });

    const criticalCount = scopedPatients.filter((p) => p.severity === 'Critical' && p.status !== 'Discharged').length;
    const admittedCount = scopedPatients.filter((p) => p.status !== 'Discharged').length;
    const ambReqCount = scopedPatients.filter((p) => p.ambulanceRequired && p.status !== 'Discharged').length;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Patient Management, Demo Priority &amp; Transfers</h2>
          <p class="section-subtitle">Register emergency patients, assign hospitals/doctors/beds, and track inter-hospital patient transfers</p>
        </div>
        <div class="action-bar">
          <button type="button" class="btn btn-teal" id="ptTransferBtn">${MHMS.UI.icon('transfer')} Transfer Patient</button>
          <button type="button" class="btn btn-primary" id="addPatientBtn">${MHMS.UI.icon('plus')} Register Patient</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card navy"><div class="kpi-label">Total Patients</div><div class="kpi-value">${scopedPatients.length}</div><div class="kpi-sub">${admittedCount} Currently Active</div></div>
        <div class="kpi-card danger"><div class="kpi-label">Critical Priority</div><div class="kpi-value">${criticalCount}</div><div class="kpi-sub">Highest Demo Priority Tier</div></div>
        <div class="kpi-card info"><div class="kpi-label">Ambulance Linked</div><div class="kpi-value">${ambReqCount}</div><div class="kpi-sub">Active EMS-required cases</div></div>
        <div class="kpi-card teal"><div class="kpi-label">Transfer Records</div><div class="kpi-value">${state.patientTransfers.length}</div><div class="kpi-sub">Completed inter-hospital moves</div></div>
      </div>

      <div class="tab-strip">
        <button type="button" class="tab-btn${viewState.tab === 'patients' ? ' active' : ''}" data-pttab="patients">Patient Registry (${scopedPatients.length})</button>
        <button type="button" class="tab-btn${viewState.tab === 'transfers' ? ' active' : ''}" data-pttab="transfers">Patient Transfer Records (${state.patientTransfers.length})</button>
      </div>

      ${viewState.tab === 'patients' ? `
        <div class="filter-bar">
          <div class="search-input-wrap">
            ${MHMS.UI.icon('search')}
            <input id="ptSearchInput" class="input" type="search" placeholder="Search patient name, ID, diagnosis, doctor, or hospital..." value="${esc(viewState.search)}" />
          </div>
          <select id="ptSevFilter" class="select">
            <option value="ALL"${viewState.severityFilter === 'ALL' ? ' selected' : ''}>All Severities</option>
            ${SEVERITIES.map((s) => `<option value="${s}"${viewState.severityFilter === s ? ' selected' : ''}>${s}</option>`).join('')}
          </select>
          <select id="ptStatusFilter" class="select">
            <option value="ALL"${viewState.statusFilter === 'ALL' ? ' selected' : ''}>All Statuses</option>
            ${STATUSES.map((st) => `<option value="${st}"${viewState.statusFilter === st ? ' selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Registered Patients &amp; Demonstration Priority Queue</h3>
              <p class="card-subtitle">Click column headers to sort • Demo Priority Score is a basic illustration formula (Severity + EMS + Age)</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th class="sortable" data-psort="priority">Demo Priority ${viewState.sortKey === 'priority' ? (viewState.sortDir === 'desc' ? '▼' : '▲') : ''}</th>
                  <th class="sortable" data-psort="name">Patient &amp; Diagnosis</th>
                  <th class="sortable" data-psort="severity">Severity</th>
                  <th>Hospital &amp; Bed</th>
                  <th>Assigned Doctor</th>
                  <th>EMS</th>
                  <th class="sortable" data-psort="status">Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.length === 0
                  ? '<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--slate-500);">No patients match the selected filters.</td></tr>'
                  : filtered.map((p) => {
                    const pri = MHMS.Data.calculateDemoPriority(p);
                    const priCls = pri >= 80 ? 'danger' : pri >= 60 ? 'warning' : pri >= 35 ? 'info' : 'neutral';
                    return `
                      <tr>
                        <td>
                          ${MHMS.UI.badge(`${pri} / 100`, priCls)}
                        </td>
                        <td>
                          <strong>${esc(p.name)}</strong> <span style="font-size:0.75rem;color:var(--slate-500);">(${p.age}y, ${esc(p.gender)})</span>
                          <div style="font-size:0.76rem;color:var(--slate-600);">${esc(p.diagnosis)}</div>
                          <div style="font-size:0.72rem;color:var(--slate-400);">${esc(p.id)} • Admitted ${esc(p.admittedAt)}</div>
                        </td>
                        <td>${MHMS.UI.statusBadge(p.severity)}</td>
                        <td>
                          <div style="font-weight:600;">${esc(MHMS.Data.getHospitalCode(p.hospitalId))}</div>
                          <div style="font-size:0.74rem;color:var(--slate-500);">${esc(MHMS.Data.getBedLabel(p.bedId))}</div>
                        </td>
                        <td>${esc(MHMS.Data.getDoctorName(p.doctorId))}</td>
                        <td>${p.ambulanceRequired ? MHMS.UI.badge('Yes', 'info') : MHMS.UI.badge('No', 'neutral')}</td>
                        <td>${MHMS.UI.statusBadge(p.status)}</td>
                        <td>
                          <div class="table-actions">
                            ${p.bedId && p.status !== 'Discharged'
                              ? `<button type="button" class="btn btn-teal btn-xs" data-tr-ptbed="${esc(p.bedId)}">Transfer</button>`
                              : ''}
                            ${p.status !== 'Discharged'
                              ? `<button type="button" class="btn btn-secondary btn-xs" data-disch-pt="${esc(p.id)}">Discharge</button>`
                              : ''}
                            <button type="button" class="btn btn-secondary btn-xs" data-edit-pt="${esc(p.id)}">Edit</button>
                            <button type="button" class="btn btn-danger btn-xs" data-del-pt="${esc(p.id)}">Delete</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Inter-Hospital Patient Transfer History</h3>
              <p class="card-subtitle">Complete log of patient reallocations between network hospitals</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Transfer ID</th><th>Patient</th><th>From Hospital / Bed</th><th>To Hospital / Bed</th><th>Ambulance</th><th>Reason</th><th>Date &amp; Status</th></tr></thead>
              <tbody>
                ${state.patientTransfers.map((t) => `
                  <tr>
                    <td><strong>${esc(t.id)}</strong></td>
                    <td><strong>${esc(t.patientName)}</strong></td>
                    <td>${esc(MHMS.Data.getHospitalName(t.fromHospitalId))}<div style="font-size:0.74rem;color:var(--slate-500);">Bed: ${esc(t.fromBedId)}</div></td>
                    <td>${esc(MHMS.Data.getHospitalName(t.toHospitalId))}<div style="font-size:0.74rem;color:var(--teal-700);font-weight:600;">Bed: ${esc(t.toBedId)}</div></td>
                    <td>${MHMS.UI.badge(t.ambulanceUsed || 'Standard', 'navy')}</td>
                    <td>${esc(t.reason)}</td>
                    <td><div>${esc(t.date)}</div>${MHMS.UI.statusBadge(t.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;

    container.querySelector('#addPatientBtn').addEventListener('click', () => openPatientForm(null));
    container.querySelector('#ptTransferBtn').addEventListener('click', () => MHMS.Beds.openTransferPatientModal(null));

    container.querySelectorAll('[data-pttab]').forEach((b) => {
      b.addEventListener('click', () => { viewState.tab = b.getAttribute('data-pttab'); render(container); });
    });

    const searchEl = container.querySelector('#ptSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        viewState.search = e.target.value;
        render(container);
        const r = container.querySelector('#ptSearchInput');
        if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
      });
    }
    const sevSel = container.querySelector('#ptSevFilter');
    if (sevSel) sevSel.addEventListener('change', (e) => { viewState.severityFilter = e.target.value; render(container); });
    const stSel = container.querySelector('#ptStatusFilter');
    if (stSel) stSel.addEventListener('change', (e) => { viewState.statusFilter = e.target.value; render(container); });

    container.querySelectorAll('[data-psort]').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.getAttribute('data-psort');
        if (viewState.sortKey === k) viewState.sortDir = viewState.sortDir === 'asc' ? 'desc' : 'asc';
        else { viewState.sortKey = k; viewState.sortDir = k === 'priority' ? 'desc' : 'asc'; }
        render(container);
      });
    });

    container.querySelectorAll('[data-tr-ptbed]').forEach((b) => b.addEventListener('click', () => MHMS.Beds.openTransferPatientModal(b.getAttribute('data-tr-ptbed'))));
    container.querySelectorAll('[data-disch-pt]').forEach((b) => b.addEventListener('click', () => dischargePatient(b.getAttribute('data-disch-pt'))));
    container.querySelectorAll('[data-edit-pt]').forEach((b) => {
      b.addEventListener('click', () => {
        const pt = state.patients.find((x) => x.id === b.getAttribute('data-edit-pt'));
        openPatientForm(pt);
      });
    });
    container.querySelectorAll('[data-del-pt]').forEach((b) => b.addEventListener('click', () => deletePatient(b.getAttribute('data-del-pt'))));
  }

  window.MHMS.Patients = { render };
})();
