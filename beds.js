/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   beds.js — Multi-Type Bed Inventory, Assignment, Release & Hospital Transfers
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const BED_TYPES = ['General', 'ICU', 'Emergency', 'Private', 'Pediatric', 'Isolation'];
  const BED_STATUSES = ['Available', 'Occupied', 'Reserved'];

  const viewState = {
    mode: 'board', // 'board' | 'table'
    search: '',
    typeFilter: 'ALL',
    statusFilter: 'ALL',
    hospitalFilter: 'SCOPE', // 'SCOPE' uses global scope, or explicit hospitalId
    sortKey: 'id',
    sortDir: 'asc'
  };

  function openBedForm(bed) {
    const isEdit = Boolean(bed);
    const scope = MHMS.App.getHospitalScope();
    const state = MHMS.Data.load();
    const b = bed || {
      hospitalId: scope !== 'ALL' ? scope : (state.hospitals[0]?.id || 'HOSP-001'),
      ward: '',
      roomNumber: '',
      type: 'ICU',
      status: 'Available',
      ventilator: false,
      oxygen: true
    };
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: isEdit ? `Edit Bed ${b.id}` : 'Add New Hospital Bed',
      bodyHtml: `
        <form id="bedForm" novalidate>
          <div class="form-grid">
            <div class="form-field">
              <label for="bedHospital">Hospital *</label>
              <select id="bedHospital" class="select">${MHMS.UI.hospitalOptions(b.hospitalId, false)}</select>
            </div>
            <div class="form-field">
              <label for="bedType">Bed Category *</label>
              <select id="bedType" class="select">
                ${BED_TYPES.map((t) => `<option value="${t}"${b.type === t ? ' selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="bedWard">Ward / Unit Name *</label>
              <input id="bedWard" class="input" type="text" value="${esc(b.ward)}" placeholder="e.g. ICU-A, ER-Bay, PICU" required />
            </div>
            <div class="form-field">
              <label for="bedRoom">Room / Bay Number *</label>
              <input id="bedRoom" class="input" type="text" value="${esc(b.roomNumber)}" placeholder="e.g. 104A" required />
            </div>
            <div class="form-field">
              <label for="bedStatus">Status</label>
              <select id="bedStatus" class="select" ${b.patientId ? 'disabled title="Release patient before changing status manually"' : ''}>
                ${BED_STATUSES.map((s) => `<option value="${s}"${b.status === s ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-field" style="justify-content:center;gap:10px;padding-top:16px;">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input id="bedVent" type="checkbox" ${b.ventilator ? 'checked' : ''} /> Ventilator Equipped
              </label>
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input id="bedOxy" type="checkbox" ${b.oxygen ? 'checked' : ''} /> Piped Oxygen Line
              </label>
            </div>
          </div>
          <div id="bedFormErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="bedCancelBtn">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save Bed' : 'Create Bed'}</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#bedCancelBtn').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#bedForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const ward = body.querySelector('#bedWard').value.trim();
          const roomNumber = body.querySelector('#bedRoom').value.trim();
          if (!ward || !roomNumber) {
            body.querySelector('#bedFormErr').textContent = 'Ward name and room/bay number are required.';
            return;
          }
          const payload = {
            hospitalId: body.querySelector('#bedHospital').value,
            type: body.querySelector('#bedType').value,
            ward,
            roomNumber,
            status: b.patientId ? b.status : body.querySelector('#bedStatus').value,
            ventilator: body.querySelector('#bedVent').checked,
            oxygen: body.querySelector('#bedOxy').checked
          };
          if (isEdit) {
            Object.assign(state.beds.find((x) => x.id === b.id), payload);
            MHMS.Data.logActivity('Bed', `Updated bed ${b.id} (${payload.type}) at ${MHMS.Data.getHospitalCode(payload.hospitalId)}.`);
            MHMS.UI.toast(`Bed ${b.id} updated.`, 'success');
          } else {
            const newBed = {
              id: MHMS.Data.generateId('BED', state.beds),
              patientId: null,
              ...payload
            };
            state.beds.push(newBed);
            MHMS.Data.logActivity('Bed', `Added new ${payload.type} bed ${newBed.id} at ${MHMS.Data.getHospitalCode(payload.hospitalId)}.`);
            MHMS.UI.toast(`Bed ${newBed.id} added.`, 'success');
          }
          MHMS.Data.save();
          MHMS.UI.closeModal();
          MHMS.App.refresh();
        });
      }
    });
  }

  function openAssignBedModal(bedId) {
    const state = MHMS.Data.load();
    const bed = state.beds.find((b) => b.id === bedId);
    if (!bed) return;
    const esc = MHMS.UI.esc;

    // Show active patients without a bed first, plus other active patients
    const activePatients = state.patients.filter((p) => p.status !== 'Discharged');
    const sortedPatients = [...activePatients].sort((a, b) => Number(Boolean(a.bedId)) - Number(Boolean(b.bedId)));

    MHMS.UI.openModal({
      title: `Assign Bed ${bed.id} (${bed.type} — ${MHMS.Data.getHospitalCode(bed.hospitalId)})`,
      bodyHtml: `
        <form id="assignBedForm" novalidate>
          <div class="alert-box info">
            <div>Assigning a patient to <strong>${esc(bed.id)}</strong> (${esc(bed.ward)}, Room ${esc(bed.roomNumber)}) will automatically mark the bed as <strong>Occupied</strong> and update the patient's hospital and bed link.</div>
          </div>
          <div class="form-grid">
            <div class="form-field full">
              <label for="assignPatientSel">Select Patient *</label>
              <select id="assignPatientSel" class="select">
                <option value="">-- Choose an active patient --</option>
                ${sortedPatients.map((p) => `
                  <option value="${esc(p.id)}">
                    ${esc(p.name)} (${esc(p.severity)}) — ${p.bedId ? `Currently in ${esc(p.bedId)} at ${esc(MHMS.Data.getHospitalCode(p.hospitalId))}` : 'No Bed Assigned'}
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="form-field full">
              <label for="assignStatusSel">Or Change Status Without Patient</label>
              <select id="assignStatusSel" class="select">
                <option value="Occupied">Assign Selected Patient (Occupied)</option>
                <option value="Reserved">Mark Bed as Reserved (Hold)</option>
              </select>
            </div>
          </div>
          <div id="assignErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="assignCancelBtn">Cancel</button>
            <button type="submit" class="btn btn-teal">Confirm Assignment</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#assignCancelBtn').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#assignBedForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const mode = body.querySelector('#assignStatusSel').value;
          const pid = body.querySelector('#assignPatientSel').value;

          if (mode === 'Reserved') {
            bed.status = 'Reserved';
            bed.patientId = null;
            MHMS.Data.save();
            MHMS.Data.logActivity('Bed', `Bed ${bed.id} at ${MHMS.Data.getHospitalCode(bed.hospitalId)} marked Reserved.`);
            MHMS.UI.closeModal();
            MHMS.UI.toast(`Bed ${bed.id} marked as Reserved.`, 'info');
            MHMS.App.refresh();
            return;
          }

          if (!pid) {
            body.querySelector('#assignErr').textContent = 'Please select a patient to assign to this bed.';
            return;
          }

          const patient = state.patients.find((p) => p.id === pid);
          if (!patient) return;

          // Release patient's old bed if they had one
          if (patient.bedId && patient.bedId !== bed.id) {
            const oldBed = state.beds.find((x) => x.id === patient.bedId);
            if (oldBed) {
              oldBed.status = 'Available';
              oldBed.patientId = null;
            }
          }

          bed.status = 'Occupied';
          bed.patientId = patient.id;
          patient.bedId = bed.id;
          patient.hospitalId = bed.hospitalId;
          if (patient.status === 'In Transit') patient.status = 'Admitted';

          MHMS.Data.save();
          MHMS.Data.logActivity('Bed', `Assigned ${patient.name} to ${bed.id} (${bed.type}) at ${MHMS.Data.getHospitalCode(bed.hospitalId)}.`);
          MHMS.UI.closeModal();
          MHMS.UI.toast(`Bed ${bed.id} assigned to ${patient.name}.`, 'success');
          MHMS.App.refresh();
        });
      }
    });
  }

  function releaseBed(bedId) {
    const state = MHMS.Data.load();
    const bed = state.beds.find((b) => b.id === bedId);
    if (!bed) return;
    const patName = bed.patientId ? MHMS.Data.getPatientName(bed.patientId) : null;

    MHMS.UI.confirm({
      title: `Release Bed ${bed.id}?`,
      message: patName
        ? `Release ${bed.id} (${bed.ward}) from patient ${patName}? The bed will immediately become Available.`
        : `Release reservation on ${bed.id} and return it to Available status?`,
      confirmText: 'Release Bed',
      confirmVariant: 'teal',
      onConfirm: () => {
        if (bed.patientId) {
          const p = state.patients.find((x) => x.id === bed.patientId);
          if (p && p.bedId === bed.id) p.bedId = null;
        }
        bed.patientId = null;
        bed.status = 'Available';
        MHMS.Data.save();
        MHMS.Data.logActivity('Bed', `Released bed ${bed.id} at ${MHMS.Data.getHospitalCode(bed.hospitalId)} (now Available).`);
        MHMS.UI.toast(`Bed ${bed.id} released and available.`, 'success');
        MHMS.App.refresh();
      }
    });
  }

  function openTransferPatientModal(preselectedBedId) {
    const state = MHMS.Data.load();
    const esc = MHMS.UI.esc;
    const occupiedBeds = state.beds.filter((b) => b.status === 'Occupied' && b.patientId);

    if (occupiedBeds.length === 0) {
      MHMS.UI.toast('No occupied beds with patients available to transfer.', 'warning');
      return;
    }

    const availBeds = state.beds.filter((b) => b.status === 'Available');
    if (availBeds.length === 0) {
      MHMS.UI.toast('No available destination beds found across hospitals. Add or release a bed first.', 'warning');
      return;
    }

    MHMS.UI.openModal({
      title: 'Transfer Patient Between Hospitals',
      bodyHtml: `
        <form id="transferBedForm" novalidate>
          <div class="alert-box info">
            <div>Inter-hospital transfer releases the source bed, occupies the selected destination bed, updates the patient's assigned hospital, and appends an audit record to Patient Transfers.</div>
          </div>
          <div class="form-grid">
            <div class="form-field full">
              <label for="trSourceBed">Patient &amp; Current Bed *</label>
              <select id="trSourceBed" class="select">
                ${occupiedBeds.map((b) => `
                  <option value="${esc(b.id)}"${preselectedBedId === b.id ? ' selected' : ''}>
                    ${esc(MHMS.Data.getPatientName(b.patientId))} — ${esc(b.id)} (${esc(b.type)}) at ${esc(MHMS.Data.getHospitalName(b.hospitalId))}
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="trDestHosp">Destination Hospital *</label>
              <select id="trDestHosp" class="select">${MHMS.UI.hospitalOptions('', false)}</select>
            </div>
            <div class="form-field">
              <label for="trDestBed">Available Destination Bed *</label>
              <select id="trDestBed" class="select"></select>
            </div>
            <div class="form-field">
              <label for="trAmb">Ambulance Unit (Optional)</label>
              <select id="trAmb" class="select">
                <option value="None">Internal / Standard Transport</option>
                ${state.ambulances.map((a) => `<option value="${esc(a.unitCode)}">${esc(a.unitCode)} (${esc(a.type)} • ${esc(a.status)})</option>`).join('')}
              </select>
            </div>
            <div class="form-field full">
              <label for="trReason">Clinical Transfer Reason *</label>
              <input id="trReason" class="input" type="text" placeholder="e.g. Requires Level I Neuro-ICU or Isolation Unit" required />
            </div>
          </div>
          <div id="trErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="trCancelBtn">Cancel</button>
            <button type="submit" class="btn btn-primary">Execute Transfer</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        const srcSel = body.querySelector('#trSourceBed');
        const destHospSel = body.querySelector('#trDestHosp');
        const destBedSel = body.querySelector('#trDestBed');

        function populateDestBeds() {
          const hid = destHospSel.value;
          const free = state.beds.filter((b) => b.hospitalId === hid && b.status === 'Available');
          if (free.length === 0) {
            destBedSel.innerHTML = '<option value="">No available beds in this hospital</option>';
          } else {
            destBedSel.innerHTML = free.map((b) => `<option value="${esc(b.id)}">${esc(b.id)} — ${esc(b.type)} (${esc(b.ward)}, Rm ${esc(b.roomNumber)})</option>`).join('');
          }
        }

        // Pre-pick a different hospital from source
        function syncDefaultDestHosp() {
          const srcBed = state.beds.find((b) => b.id === srcSel.value);
          if (srcBed) {
            const other = state.hospitals.find((h) => h.id !== srcBed.hospitalId && state.beds.some((b) => b.hospitalId === h.id && b.status === 'Available'));
            if (other) destHospSel.value = other.id;
          }
          populateDestBeds();
        }

        srcSel.addEventListener('change', syncDefaultDestHosp);
        destHospSel.addEventListener('change', populateDestBeds);
        syncDefaultDestHosp();

        body.querySelector('#trCancelBtn').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#transferBedForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const srcBed = state.beds.find((b) => b.id === srcSel.value);
          const destBed = state.beds.find((b) => b.id === destBedSel.value);
          const reason = body.querySelector('#trReason').value.trim();
          const errEl = body.querySelector('#trErr');

          if (!srcBed || !srcBed.patientId) {
            errEl.textContent = 'Invalid source bed selected.';
            return;
          }
          if (!destBed) {
            errEl.textContent = 'Please choose a destination hospital that has an available bed.';
            return;
          }
          if (srcBed.id === destBed.id) {
            errEl.textContent = 'Source and destination beds must be different.';
            return;
          }
          if (!reason) {
            errEl.textContent = 'Please provide a reason for the patient transfer.';
            return;
          }

          const patient = state.patients.find((p) => p.id === srcBed.patientId);
          const fromHospId = srcBed.hospitalId;
          const toHospId = destBed.hospitalId;

          // Update beds
          srcBed.status = 'Available';
          srcBed.patientId = null;
          destBed.status = 'Occupied';
          destBed.patientId = patient.id;

          // Update patient
          patient.hospitalId = toHospId;
          patient.bedId = destBed.id;
          // Reassign doctor if doctor belongs to another hospital
          const destDoc = state.doctors.find((d) => d.hospitalId === toHospId && d.availability !== 'On Leave');
          if (destDoc && fromHospId !== toHospId) {
            patient.doctorId = destDoc.id;
          }

          const now = new Date();
          const stamp = now.toISOString().split('T')[0] + ' ' + now.toTimeString().slice(0, 5);
          state.patientTransfers.unshift({
            id: MHMS.Data.generateId('PTR', state.patientTransfers),
            patientId: patient.id,
            patientName: patient.name,
            fromHospitalId: fromHospId,
            toHospitalId: toHospId,
            fromBedId: srcBed.id,
            toBedId: destBed.id,
            reason,
            ambulanceUsed: body.querySelector('#trAmb').value,
            date: stamp,
            status: 'Completed'
          });

          MHMS.Data.save();
          MHMS.Data.logActivity('Transfer', `Transferred ${patient.name} from ${MHMS.Data.getHospitalCode(fromHospId)} (${srcBed.id}) to ${MHMS.Data.getHospitalCode(toHospId)} (${destBed.id}).`);
          MHMS.UI.closeModal();
          MHMS.UI.toast(`Patient ${patient.name} transferred to ${MHMS.Data.getHospitalCode(toHospId)} (${destBed.id}).`, 'success');
          MHMS.App.refresh();
        });
      }
    });
  }

  function deleteBed(bedId) {
    const state = MHMS.Data.load();
    const bed = state.beds.find((b) => b.id === bedId);
    if (!bed) return;
    if (bed.status === 'Occupied' && bed.patientId) {
      MHMS.UI.toast('Please release or transfer the patient before deleting an occupied bed.', 'warning');
      return;
    }

    MHMS.UI.confirm({
      title: `Delete Bed ${bed.id}?`,
      message: `Remove ${bed.type} bed ${bed.id} (${bed.ward}, Room ${bed.roomNumber}) from ${MHMS.Data.getHospitalName(bed.hospitalId)}?`,
      confirmText: 'Delete Bed',
      confirmVariant: 'danger',
      onConfirm: () => {
        state.beds = state.beds.filter((b) => b.id !== bedId);
        MHMS.Data.save();
        MHMS.Data.logActivity('Bed', `Deleted bed ${bed.id}.`);
        MHMS.UI.toast(`Bed ${bed.id} deleted.`, 'success');
        MHMS.App.refresh();
      }
    });
  }

  function render(container) {
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const esc = MHMS.UI.esc;

    const scopedBeds = scope === 'ALL' ? state.beds : state.beds.filter((b) => b.hospitalId === scope);
    let filtered = scopedBeds.filter((b) => {
      const q = viewState.search.toLowerCase();
      const patName = b.patientId ? MHMS.Data.getPatientName(b.patientId).toLowerCase() : '';
      const hospName = MHMS.Data.getHospitalName(b.hospitalId).toLowerCase();
      const matchSearch = !q ||
        b.id.toLowerCase().includes(q) ||
        b.ward.toLowerCase().includes(q) ||
        b.roomNumber.toLowerCase().includes(q) ||
        b.type.toLowerCase().includes(q) ||
        patName.includes(q) ||
        hospName.includes(q);
      const matchType = viewState.typeFilter === 'ALL' || b.type === viewState.typeFilter;
      const matchStatus = viewState.statusFilter === 'ALL' || b.status === viewState.statusFilter;
      return matchSearch && matchType && matchStatus;
    });

    filtered = MHMS.UI.sortList(filtered, viewState.sortKey, viewState.sortDir);

    const total = scopedBeds.length;
    const avail = scopedBeds.filter((b) => b.status === 'Available').length;
    const occ = scopedBeds.filter((b) => b.status === 'Occupied').length;
    const res = scopedBeds.filter((b) => b.status === 'Reserved').length;
    const icuFree = scopedBeds.filter((b) => b.type === 'ICU' && b.status === 'Available').length;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Bed Allocation &amp; Inter-Hospital Transfers</h2>
          <p class="section-subtitle">Track General, ICU, Emergency, Private, Pediatric &amp; Isolation beds across ${esc(MHMS.Data.getHospitalName(scope))}</p>
        </div>
        <div class="action-bar">
          <button type="button" class="btn btn-teal" id="transferPatientBtn">${MHMS.UI.icon('transfer')} Transfer Patient</button>
          <button type="button" class="btn btn-primary" id="addBedBtn">${MHMS.UI.icon('plus')} Add Bed</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card navy"><div class="kpi-label">Total Beds</div><div class="kpi-value">${total}</div><div class="kpi-sub">${Math.round((occ / (total || 1)) * 100)}% Current Occupancy</div></div>
        <div class="kpi-card success"><div class="kpi-label">Available</div><div class="kpi-value">${avail}</div><div class="kpi-sub">${icuFree} ICU Beds Ready</div></div>
        <div class="kpi-card danger"><div class="kpi-label">Occupied</div><div class="kpi-value">${occ}</div><div class="kpi-sub">Active Patient Assignments</div></div>
        <div class="kpi-card warning"><div class="kpi-label">Reserved</div><div class="kpi-value">${res}</div><div class="kpi-sub">Held for Incoming Cases</div></div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <div class="tab-strip" style="margin-bottom:0;">
          <button type="button" class="tab-btn${viewState.mode === 'board' ? ' active' : ''}" data-bmode="board">Visual Bed Board</button>
          <button type="button" class="tab-btn${viewState.mode === 'table' ? ' active' : ''}" data-bmode="table">Detailed Table</button>
        </div>
        <span style="font-size:0.8rem;color:var(--slate-500);">Showing <strong>${filtered.length}</strong> of ${total} beds</span>
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          ${MHMS.UI.icon('search')}
          <input id="bedSearchInput" class="input" type="search" placeholder="Search by Bed ID, ward, room, hospital, or patient..." value="${esc(viewState.search)}" />
        </div>
        <select id="bedTypeFilter" class="select">
          <option value="ALL"${viewState.typeFilter === 'ALL' ? ' selected' : ''}>All Bed Types</option>
          ${BED_TYPES.map((t) => `<option value="${t}"${viewState.typeFilter === t ? ' selected' : ''}>${t}</option>`).join('')}
        </select>
        <select id="bedStatusFilter" class="select">
          <option value="ALL"${viewState.statusFilter === 'ALL' ? ' selected' : ''}>All Statuses</option>
          ${BED_STATUSES.map((s) => `<option value="${s}"${viewState.statusFilter === s ? ' selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>

      ${viewState.mode === 'board' ? `
        <div class="bed-board-grid">
          ${filtered.length === 0
            ? '<div class="empty-state" style="grid-column:1/-1;"><h3>No beds match your filter</h3><p>Try clearing filters or add a new bed.</p></div>'
            : filtered.map((b) => {
              const cls = 'status-' + b.status.toLowerCase();
              const pat = b.patientId ? MHMS.Data.getPatientName(b.patientId) : null;
              return `
                <div class="bed-tile ${cls}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <strong style="color:var(--navy-900);font-size:0.92rem;">${esc(b.id)}</strong>
                    ${MHMS.UI.statusBadge(b.status)}
                  </div>
                  <div style="font-size:0.8rem;color:var(--slate-600);">
                    ${MHMS.UI.badge(b.type, 'navy')}
                    <span style="margin-left:4px;font-weight:600;">${esc(MHMS.Data.getHospitalCode(b.hospitalId))}</span>
                  </div>
                  <div style="font-size:0.78rem;color:var(--slate-500);">
                    Ward: <strong>${esc(b.ward)}</strong> • Rm ${esc(b.roomNumber)}
                  </div>
                  <div style="font-size:0.78rem;color:${pat ? 'var(--navy-900)' : 'var(--slate-400)'};font-weight:${pat ? '700' : '500'};">
                    ${pat ? `Patient: ${esc(pat)}` : (b.status === 'Reserved' ? 'Held for Incoming Referral' : 'Ready for Assignment')}
                  </div>
                  <div style="font-size:0.72rem;color:var(--slate-500);">
                    ${b.ventilator ? '✓ Ventilator ' : ''}${b.oxygen ? '✓ Piped O₂' : ''}
                  </div>
                  <div class="table-actions" style="margin-top:auto;padding-top:6px;border-top:1px solid var(--slate-100);">
                    ${b.status === 'Available'
                      ? `<button type="button" class="btn btn-teal btn-xs" data-assign-bed="${esc(b.id)}">Assign</button>`
                      : `<button type="button" class="btn btn-secondary btn-xs" data-release-bed="${esc(b.id)}">Release</button>`}
                    ${b.status === 'Occupied'
                      ? `<button type="button" class="btn btn-primary btn-xs" data-transfer-bed="${esc(b.id)}">Transfer</button>`
                      : ''}
                    <button type="button" class="btn btn-secondary btn-xs" data-edit-bed="${esc(b.id)}">Edit</button>
                    <button type="button" class="btn btn-danger btn-xs" data-del-bed="${esc(b.id)}">Del</button>
                  </div>
                </div>
              `;
            }).join('')}
        </div>
      ` : `
        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th class="sortable" data-bsort="id">Bed ID</th>
                  <th class="sortable" data-bsort="hospitalId">Hospital</th>
                  <th class="sortable" data-bsort="type">Type</th>
                  <th>Ward / Room</th>
                  <th>Equipment</th>
                  <th>Patient</th>
                  <th class="sortable" data-bsort="status">Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((b) => `
                  <tr>
                    <td><strong>${esc(b.id)}</strong></td>
                    <td>${esc(MHMS.Data.getHospitalName(b.hospitalId))}</td>
                    <td>${MHMS.UI.badge(b.type, 'navy')}</td>
                    <td>${esc(b.ward)} • Rm ${esc(b.roomNumber)}</td>
                    <td>${b.ventilator ? 'Ventilator, ' : ''}${b.oxygen ? 'O₂' : 'Standard'}</td>
                    <td>${b.patientId ? `<strong>${esc(MHMS.Data.getPatientName(b.patientId))}</strong>` : '—'}</td>
                    <td>${MHMS.UI.statusBadge(b.status)}</td>
                    <td>
                      <div class="table-actions">
                        ${b.status === 'Available'
                          ? `<button type="button" class="btn btn-teal btn-xs" data-assign-bed="${esc(b.id)}">Assign</button>`
                          : `<button type="button" class="btn btn-secondary btn-xs" data-release-bed="${esc(b.id)}">Release</button>`}
                        ${b.status === 'Occupied'
                          ? `<button type="button" class="btn btn-primary btn-xs" data-transfer-bed="${esc(b.id)}">Transfer</button>`
                          : ''}
                        <button type="button" class="btn btn-secondary btn-xs" data-edit-bed="${esc(b.id)}">Edit</button>
                        <button type="button" class="btn btn-danger btn-xs" data-del-bed="${esc(b.id)}">Delete</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;

    // Wire events
    container.querySelector('#addBedBtn').addEventListener('click', () => openBedForm(null));
    container.querySelector('#transferPatientBtn').addEventListener('click', () => openTransferPatientModal(null));

    container.querySelectorAll('[data-bmode]').forEach((b) => {
      b.addEventListener('click', () => {
        viewState.mode = b.getAttribute('data-bmode');
        render(container);
      });
    });

    const searchEl = container.querySelector('#bedSearchInput');
    searchEl.addEventListener('input', (e) => {
      viewState.search = e.target.value;
      render(container);
      const r = container.querySelector('#bedSearchInput');
      if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
    });

    container.querySelector('#bedTypeFilter').addEventListener('change', (e) => {
      viewState.typeFilter = e.target.value;
      render(container);
    });
    container.querySelector('#bedStatusFilter').addEventListener('change', (e) => {
      viewState.statusFilter = e.target.value;
      render(container);
    });

    container.querySelectorAll('[data-bsort]').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.getAttribute('data-bsort');
        if (viewState.sortKey === k) viewState.sortDir = viewState.sortDir === 'asc' ? 'desc' : 'asc';
        else { viewState.sortKey = k; viewState.sortDir = 'asc'; }
        render(container);
      });
    });

    container.querySelectorAll('[data-assign-bed]').forEach((b) => b.addEventListener('click', () => openAssignBedModal(b.getAttribute('data-assign-bed'))));
    container.querySelectorAll('[data-release-bed]').forEach((b) => b.addEventListener('click', () => releaseBed(b.getAttribute('data-release-bed'))));
    container.querySelectorAll('[data-transfer-bed]').forEach((b) => b.addEventListener('click', () => openTransferPatientModal(b.getAttribute('data-transfer-bed'))));
    container.querySelectorAll('[data-edit-bed]').forEach((b) => {
      b.addEventListener('click', () => {
        const bed = state.beds.find((x) => x.id === b.getAttribute('data-edit-bed'));
        openBedForm(bed);
      });
    });
    container.querySelectorAll('[data-del-bed]').forEach((b) => b.addEventListener('click', () => deleteBed(b.getAttribute('data-del-bed'))));
  }

  window.MHMS.Beds = { render, openTransferPatientModal };
})();
