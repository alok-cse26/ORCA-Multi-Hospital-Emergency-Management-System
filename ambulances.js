/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   ambulances.js — Ambulance Fleet, Dispatch, Trip History & Simulated Map
   DISCLAIMER: Locations & movement are simulated locally — NOT real GPS.
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const AMB_TYPES = ['BLS', 'ALS', 'ICU', 'Neonatal'];
  const AMB_STATUSES = ['Available', 'Dispatched', 'On-the-Way', 'Maintenance'];

  const viewState = {
    tab: 'fleet', // 'fleet' | 'trips'
    search: '',
    typeFilter: 'ALL',
    statusFilter: 'ALL',
    autoSim: false
  };

  let simTimer = null;

  function stopAutoSim() {
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
    }
    viewState.autoSim = false;
  }

  function stepSimulation(silent) {
    const state = MHMS.Data.load();
    let moved = 0;

    state.ambulances.forEach((a) => {
      if (a.status === 'Dispatched' || a.status === 'On-the-Way') {
        const destHosp = state.hospitals.find((h) => h.id === a.destinationHospitalId) || state.hospitals[0];
        const tx = destHosp ? destHosp.mapX : 50;
        const ty = destHosp ? destHosp.mapY : 50;
        a.targetX = tx;
        a.targetY = ty;

        const dx = tx - a.simX;
        const dy = ty - a.simY;
        const dist = Math.hypot(dx, dy);

        if (dist > 2.2) {
          const step = Math.min(4.5, dist);
          a.simX = +(a.simX + (dx / dist) * step).toFixed(1);
          a.simY = +(a.simY + (dy / dist) * step).toFixed(1);
          a.etaMinutes = Math.max(1, Math.round(dist / 3));
          if (a.status === 'Dispatched') a.status = 'On-the-Way';
          moved++;
        } else {
          a.simX = tx;
          a.simY = ty;
          a.etaMinutes = 0;
        }
      }
    });

    MHMS.Data.save();
    drawSimulatedMap();
    if (!silent) {
      MHMS.UI.toast(moved > 0 ? `Advanced ${moved} active ambulance(s) along simulated routes.` : 'All active units have arrived at simulated hospital coordinates.', 'info');
    }
  }

  function drawSimulatedMap() {
    const canvas = document.getElementById('simAmbCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const state = MHMS.Data.load();

    // HiDPI crisp scaling
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width || 640);
    const h = 310;
    canvas.width = w * window.devicePixelRatio;
    canvas.height = h * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Background grid
    ctx.fillStyle = '#071B33';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(45, 212, 191, 0.09)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Subtle simulated city roads
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.48); ctx.lineTo(w, h * 0.48);
    ctx.moveTo(w * 0.48, 0); ctx.lineTo(w * 0.48, h);
    ctx.moveTo(w * 0.18, h * 0.66); ctx.lineTo(w * 0.78, h * 0.32);
    ctx.stroke();

    const toPxX = (pct) => (pct / 100) * (w - 80) + 40;
    const toPxY = (pct) => (pct / 100) * (h - 70) + 35;

    // Draw dashed routes for dispatched/on-the-way ambulances
    state.ambulances.forEach((a) => {
      if (a.status === 'Dispatched' || a.status === 'On-the-Way') {
        const dest = state.hospitals.find((x) => x.id === a.destinationHospitalId);
        if (!dest) return;
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = a.status === 'On-the-Way' ? '#F59E0B' : '#38BDF8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(toPxX(a.simX), toPxY(a.simY));
        ctx.lineTo(toPxX(dest.mapX), toPxY(dest.mapY));
        ctx.stroke();
        ctx.restore();
      }
    });

    // Draw Hospitals
    state.hospitals.forEach((hosp) => {
      const x = toPxX(hosp.mapX);
      const y = toPxY(hosp.mapY);
      ctx.fillStyle = '#0D9488';
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#CCFBF1';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Cross icon
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x - 1.5, y - 5, 3, 10);
      ctx.fillRect(x - 5, y - 1.5, 10, 3);

      // Label
      ctx.font = '700 11px -apple-system, sans-serif';
      ctx.fillStyle = '#E2EEF9';
      ctx.fillText(hosp.code, x + 13, y + 4);
    });

    // Draw Ambulances
    state.ambulances.forEach((a) => {
      const x = toPxX(a.simX);
      const y = toPxY(a.simY);
      const colorMap = {
        Available: '#10B981',
        Dispatched: '#38BDF8',
        'On-the-Way': '#F59E0B',
        Maintenance: '#94A3B8'
      };
      const col = colorMap[a.status] || '#FFFFFF';

      if (a.status === 'On-the-Way' || a.status === 'Dispatched') {
        ctx.fillStyle = a.status === 'On-the-Way' ? 'rgba(245, 158, 11, 0.28)' : 'rgba(56, 189, 248, 0.25)';
        ctx.beginPath();
        ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#071B33';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = '600 10px ui-monospace, monospace';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(a.unitCode + (a.etaMinutes ? ` (${a.etaMinutes}m)` : ''), x - 18, y - 10);
    });

    // Watermark label inside map
    ctx.font = '600 11px -apple-system, sans-serif';
    ctx.fillStyle = 'rgba(203, 217, 232, 0.65)';
    ctx.fillText('SIMULATED FLEET COORDINATES — DEMONSTRATION ONLY (NOT REAL GPS)', 14, h - 12);
  }

  function openAmbulanceForm(amb) {
    const isEdit = Boolean(amb);
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const a = amb || {
      unitCode: `EMS-${100 + state.ambulances.length + 1}`,
      plate: '',
      type: 'ALS',
      hospitalId: scope !== 'ALL' ? scope : (state.hospitals[0]?.id || 'HOSP-001'),
      driverName: '',
      driverPhone: '',
      driverLicense: '',
      status: 'Available',
      pickupLocation: 'Base Station',
      destinationHospitalId: scope !== 'ALL' ? scope : (state.hospitals[0]?.id || 'HOSP-001'),
      fuelPct: 95
    };
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: isEdit ? `Edit Ambulance ${a.unitCode}` : 'Register New Ambulance Unit',
      bodyHtml: `
        <form id="ambForm" novalidate>
          <div class="form-grid">
            <div class="form-field">
              <label for="ambCode">Unit Code *</label>
              <input id="ambCode" class="input" type="text" value="${esc(a.unitCode)}" placeholder="e.g. EMS-502" required />
            </div>
            <div class="form-field">
              <label for="ambPlate">License Plate *</label>
              <input id="ambPlate" class="input" type="text" value="${esc(a.plate)}" placeholder="e.g. MED-9012" required />
            </div>
            <div class="form-field">
              <label for="ambType">Ambulance Type *</label>
              <select id="ambType" class="select">
                ${AMB_TYPES.map((t) => `<option value="${t}"${a.type === t ? ' selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="ambHosp">Base Hospital *</label>
              <select id="ambHosp" class="select">${MHMS.UI.hospitalOptions(a.hospitalId, false)}</select>
            </div>
            <div class="form-field">
              <label for="ambDriver">Driver Name *</label>
              <input id="ambDriver" class="input" type="text" value="${esc(a.driverName)}" placeholder="e.g. Alex Morgan" required />
            </div>
            <div class="form-field">
              <label for="ambPhone">Driver Phone *</label>
              <input id="ambPhone" class="input" type="tel" value="${esc(a.driverPhone)}" placeholder="+1 (555) 210-8099" required />
            </div>
            <div class="form-field">
              <label for="ambLic">EMT / Driver License *</label>
              <input id="ambLic" class="input" type="text" value="${esc(a.driverLicense)}" placeholder="e.g. EMT-P-82011" required />
            </div>
            <div class="form-field">
              <label for="ambStatus">Status</label>
              <select id="ambStatus" class="select">
                ${AMB_STATUSES.map((s) => `<option value="${s}"${a.status === s ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="ambFuel">Fuel Level (%)</label>
              <input id="ambFuel" class="input" type="number" min="5" max="100" value="${a.fuelPct}" />
            </div>
          </div>
          <div id="ambErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="ambCancel">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save Unit' : 'Add Ambulance'}</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#ambCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#ambForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const unitCode = body.querySelector('#ambCode').value.trim().toUpperCase();
          const plate = body.querySelector('#ambPlate').value.trim().toUpperCase();
          const driverName = body.querySelector('#ambDriver').value.trim();
          const driverPhone = body.querySelector('#ambPhone').value.trim();
          const driverLicense = body.querySelector('#ambLic').value.trim();

          if (!unitCode || !plate || !driverName || !driverPhone || !driverLicense) {
            body.querySelector('#ambErr').textContent = 'Please fill out all required ambulance and driver fields.';
            return;
          }

          const baseHospId = body.querySelector('#ambHosp').value;
          const baseHosp = state.hospitals.find((h) => h.id === baseHospId);
          const payload = {
            unitCode,
            plate,
            type: body.querySelector('#ambType').value,
            hospitalId: baseHospId,
            driverName,
            driverPhone,
            driverLicense,
            status: body.querySelector('#ambStatus').value,
            fuelPct: Math.min(100, Math.max(5, parseInt(body.querySelector('#ambFuel').value, 10) || 90))
          };

          if (isEdit) {
            Object.assign(state.ambulances.find((x) => x.id === a.id), payload);
            MHMS.Data.logActivity('Emergency', `Updated ambulance unit ${unitCode} (${driverName}).`);
            MHMS.UI.toast(`Ambulance ${unitCode} updated.`, 'success');
          } else {
            const newAmb = {
              id: MHMS.Data.generateId('AMB', state.ambulances),
              pickupLocation: `Base Bay — ${baseHosp ? baseHosp.code : 'HQ'}`,
              destinationHospitalId: baseHospId,
              assignedPatientId: null,
              etaMinutes: 0,
              simX: baseHosp ? baseHosp.mapX + 1 : 50,
              simY: baseHosp ? baseHosp.mapY + 1 : 50,
              targetX: baseHosp ? baseHosp.mapX : 50,
              targetY: baseHosp ? baseHosp.mapY : 50,
              ...payload
            };
            state.ambulances.push(newAmb);
            MHMS.Data.logActivity('Emergency', `Added new ${payload.type} ambulance ${unitCode} (${driverName}).`);
            MHMS.UI.toast(`Ambulance ${unitCode} added to fleet.`, 'success');
          }
          MHMS.Data.save();
          MHMS.UI.closeModal();
          MHMS.App.refresh();
        });
      }
    });
  }

  function openDispatchModal(ambulanceId) {
    const state = MHMS.Data.load();
    const amb = state.ambulances.find((a) => a.id === ambulanceId);
    if (!amb) return;
    const esc = MHMS.UI.esc;
    const activePatients = state.patients.filter((p) => p.status !== 'Discharged');

    MHMS.UI.openModal({
      title: `Dispatch Ambulance ${amb.unitCode} (${amb.type}) — Simulated`,
      bodyHtml: `
        <form id="dispatchForm" novalidate>
          <div class="alert-box info">
            <div><strong>Simulated Dispatch:</strong> Places ${esc(amb.unitCode)} (${esc(amb.driverName)}) at a simulated pickup point and routes it to the selected destination hospital.</div>
          </div>
          <div class="form-grid">
            <div class="form-field full">
              <label for="dpPickup">Patient Pickup Location *</label>
              <input id="dpPickup" class="input" type="text" placeholder="e.g. 5th Ave & Pine St — Cardiac Emergency" required />
            </div>
            <div class="form-field">
              <label for="dpDest">Destination Hospital *</label>
              <select id="dpDest" class="select">${MHMS.UI.hospitalOptions(amb.hospitalId, false)}</select>
            </div>
            <div class="form-field">
              <label for="dpPatient">Link Patient (Optional)</label>
              <select id="dpPatient" class="select">
                <option value="">-- Unregistered / Walk-in Emergency --</option>
                ${activePatients.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.severity)})</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="dpEta">Initial Simulated ETA (min)</label>
              <input id="dpEta" class="input" type="number" min="2" max="45" value="10" />
            </div>
            <div class="form-field">
              <label for="dpStatus">Dispatch Status</label>
              <select id="dpStatus" class="select">
                <option value="Dispatched">Dispatched</option>
                <option value="On-the-Way">On-the-Way</option>
              </select>
            </div>
          </div>
          <div id="dpErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="dpCancel">Cancel</button>
            <button type="submit" class="btn btn-teal">Dispatch Unit</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#dpCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#dispatchForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const pickup = body.querySelector('#dpPickup').value.trim();
          if (!pickup) {
            body.querySelector('#dpErr').textContent = 'Please enter a pickup address or incident location.';
            return;
          }
          const destId = body.querySelector('#dpDest').value;
          const destHosp = state.hospitals.find((h) => h.id === destId);
          amb.status = body.querySelector('#dpStatus').value;
          amb.pickupLocation = pickup;
          amb.destinationHospitalId = destId;
          amb.assignedPatientId = body.querySelector('#dpPatient').value || null;
          amb.etaMinutes = Math.max(2, parseInt(body.querySelector('#dpEta').value, 10) || 10);
          // Place at a simulated pickup offset away from destination hospital
          amb.simX = Math.min(92, Math.max(8, (destHosp ? destHosp.mapX : 50) + (Math.random() > 0.5 ? 24 : -24)));
          amb.simY = Math.min(88, Math.max(12, (destHosp ? destHosp.mapY : 50) + (Math.random() > 0.5 ? 18 : -18)));
          amb.targetX = destHosp ? destHosp.mapX : 50;
          amb.targetY = destHosp ? destHosp.mapY : 50;

          MHMS.Data.save();
          MHMS.Data.logActivity('Emergency', `Dispatched ${amb.unitCode} (${amb.driverName}) to "${pickup}" → ${MHMS.Data.getHospitalCode(destId)}.`);
          MHMS.UI.closeModal();
          MHMS.UI.toast(`Ambulance ${amb.unitCode} dispatched (Simulated).`, 'success');
          MHMS.App.refresh();
        });
      }
    });
  }

  function completeTrip(ambulanceId) {
    const state = MHMS.Data.load();
    const amb = state.ambulances.find((a) => a.id === ambulanceId);
    if (!amb) return;

    const destHosp = state.hospitals.find((h) => h.id === amb.destinationHospitalId);
    const patName = amb.assignedPatientId ? MHMS.Data.getPatientName(amb.assignedPatientId) : 'Emergency Pickup Patient';
    const now = new Date();
    const stamp = now.toISOString().split('T')[0] + ' ' + now.toTimeString().slice(0, 5);

    state.ambulanceTrips.unshift({
      id: MHMS.Data.generateId('TRP', state.ambulanceTrips),
      ambulanceId: amb.id,
      unitCode: amb.unitCode,
      driverName: amb.driverName,
      patientName: patName,
      pickup: amb.pickupLocation,
      destinationHospitalId: amb.destinationHospitalId,
      distanceKm: +(4 + Math.random() * 11).toFixed(1),
      durationMin: Math.max(6, Number(amb.etaMinutes || 10) + 5),
      completedAt: stamp,
      notes: 'Simulated emergency handoff completed at ER bay.'
    });

    amb.status = 'Available';
    amb.pickupLocation = `Base Bay — ${destHosp ? destHosp.code : 'HQ'}`;
    amb.assignedPatientId = null;
    amb.etaMinutes = 0;
    if (destHosp) {
      amb.simX = destHosp.mapX + 1;
      amb.simY = destHosp.mapY + 1;
    }

    MHMS.Data.save();
    MHMS.Data.logActivity('Emergency', `Completed trip for ${amb.unitCode} at ${destHosp ? destHosp.code : 'Hospital'}; unit now Available.`);
    MHMS.UI.toast(`Trip completed for ${amb.unitCode} and logged to Trip History.`, 'success');
    MHMS.App.refresh();
  }

  function deleteAmbulance(ambulanceId) {
    const state = MHMS.Data.load();
    const a = state.ambulances.find((x) => x.id === ambulanceId);
    if (!a) return;
    MHMS.UI.confirm({
      title: `Delete Ambulance ${a.unitCode}?`,
      message: `Remove ${a.unitCode} (${a.type}, Driver: ${a.driverName}) from the fleet?`,
      confirmText: 'Delete Unit',
      confirmVariant: 'danger',
      onConfirm: () => {
        state.ambulances = state.ambulances.filter((x) => x.id !== ambulanceId);
        MHMS.Data.save();
        MHMS.Data.logActivity('Emergency', `Removed ambulance ${a.unitCode} from fleet.`);
        MHMS.UI.toast(`Ambulance ${a.unitCode} deleted.`, 'success');
        MHMS.App.refresh();
      }
    });
  }

  function render(container) {
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const esc = MHMS.UI.esc;

    const scopedFleet = scope === 'ALL' ? state.ambulances : state.ambulances.filter((a) => a.hospitalId === scope || a.destinationHospitalId === scope);
    const filtered = scopedFleet.filter((a) => {
      const q = viewState.search.toLowerCase();
      const matchSearch = !q ||
        a.unitCode.toLowerCase().includes(q) ||
        a.driverName.toLowerCase().includes(q) ||
        a.plate.toLowerCase().includes(q) ||
        a.pickupLocation.toLowerCase().includes(q);
      const matchType = viewState.typeFilter === 'ALL' || a.type === viewState.typeFilter;
      const matchStatus = viewState.statusFilter === 'ALL' || a.status === viewState.statusFilter;
      return matchSearch && matchType && matchStatus;
    });

    const avail = scopedFleet.filter((a) => a.status === 'Available').length;
    const dispatched = scopedFleet.filter((a) => a.status === 'Dispatched').length;
    const enRoute = scopedFleet.filter((a) => a.status === 'On-the-Way').length;
    const maint = scopedFleet.filter((a) => a.status === 'Maintenance').length;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Ambulance Fleet &amp; Simulated Dispatch Center</h2>
          <p class="section-subtitle">Manage BLS, ALS, ICU &amp; Neonatal units, driver assignments, trip history &amp; simulated fleet locations</p>
        </div>
        <div class="action-bar">
          <button type="button" class="btn btn-primary" id="addAmbBtn">${MHMS.UI.icon('plus')} Add Ambulance</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card success"><div class="kpi-label">Available Units</div><div class="kpi-value">${avail}</div><div class="kpi-sub">Ready for immediate dispatch</div></div>
        <div class="kpi-card info"><div class="kpi-label">Dispatched</div><div class="kpi-value">${dispatched}</div><div class="kpi-sub">Heading to pickup</div></div>
        <div class="kpi-card warning"><div class="kpi-label">On-the-Way</div><div class="kpi-value">${enRoute}</div><div class="kpi-sub">Transporting to ER</div></div>
        <div class="kpi-card navy"><div class="kpi-label">Maintenance</div><div class="kpi-value">${maint}</div><div class="kpi-sub">${state.ambulanceTrips.length} Completed Trips Logged</div></div>
      </div>

      <!-- Simulated Live Fleet Map -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Simulated Ambulance Location Radar (Demo Only — Not Real GPS)</h3>
            <p class="card-subtitle">Visualizes relative ambulance positions across the 5-hospital network using simulated map coordinates</p>
          </div>
          <div class="action-bar">
            <button type="button" class="btn btn-secondary btn-sm" id="stepSimBtn">Step Simulated Movement</button>
            <button type="button" class="btn ${viewState.autoSim ? 'btn-danger' : 'btn-teal'} btn-sm" id="toggleAutoSimBtn">
              ${viewState.autoSim ? 'Stop Auto-Simulation' : 'Start Auto-Simulation'}
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="sim-map-wrap">
            <canvas id="simAmbCanvas" class="sim-map-canvas"></canvas>
            <div class="sim-map-legend">
              <span><span class="legend-dot" style="background:#0D9488;"></span>Hospital Hub</span>
              <span><span class="legend-dot" style="background:#10B981;"></span>Available</span>
              <span><span class="legend-dot" style="background:#38BDF8;"></span>Dispatched</span>
              <span><span class="legend-dot" style="background:#F59E0B;"></span>On-the-Way</span>
              <span><span class="legend-dot" style="background:#94A3B8;"></span>Maintenance</span>
            </div>
          </div>
        </div>
      </div>

      <div class="tab-strip">
        <button type="button" class="tab-btn${viewState.tab === 'fleet' ? ' active' : ''}" data-atab="fleet">Active Fleet (${scopedFleet.length})</button>
        <button type="button" class="tab-btn${viewState.tab === 'trips' ? ' active' : ''}" data-atab="trips">Trip History (${state.ambulanceTrips.length})</button>
      </div>

      ${viewState.tab === 'fleet' ? `
        <div class="filter-bar">
          <div class="search-input-wrap">
            ${MHMS.UI.icon('search')}
            <input id="ambSearchInput" class="input" type="search" placeholder="Search unit code, driver, plate, or pickup location..." value="${esc(viewState.search)}" />
          </div>
          <select id="ambTypeFilter" class="select">
            <option value="ALL"${viewState.typeFilter === 'ALL' ? ' selected' : ''}>All Types</option>
            ${AMB_TYPES.map((t) => `<option value="${t}"${viewState.typeFilter === t ? ' selected' : ''}>${t}</option>`).join('')}
          </select>
          <select id="ambStatusFilter" class="select">
            <option value="ALL"${viewState.statusFilter === 'ALL' ? ' selected' : ''}>All Statuses</option>
            ${AMB_STATUSES.map((s) => `<option value="${s}"${viewState.statusFilter === s ? ' selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Unit &amp; Plate</th>
                  <th>Type</th>
                  <th>Driver Details</th>
                  <th>Pickup / Current Location</th>
                  <th>Destination</th>
                  <th>Status &amp; Sim ETA</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.length === 0
                  ? '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--slate-500);">No ambulances match your filters.</td></tr>'
                  : filtered.map((a) => `
                    <tr>
                      <td>
                        <strong>${esc(a.unitCode)}</strong>
                        <div style="font-size:0.74rem;color:var(--slate-500);">${esc(a.plate)} • Fuel ${a.fuelPct}%</div>
                      </td>
                      <td>${MHMS.UI.badge(a.type, 'navy')}</td>
                      <td>
                        <strong>${esc(a.driverName)}</strong>
                        <div style="font-size:0.74rem;color:var(--slate-500);">${esc(a.driverPhone)} • ${esc(a.driverLicense)}</div>
                      </td>
                      <td>
                        <div style="font-size:0.82rem;">${esc(a.pickupLocation)}</div>
                        ${a.assignedPatientId ? `<div style="font-size:0.74rem;color:var(--teal-700);font-weight:600;">Patient: ${esc(MHMS.Data.getPatientName(a.assignedPatientId))}</div>` : ''}
                      </td>
                      <td>${esc(MHMS.Data.getHospitalName(a.destinationHospitalId))}</td>
                      <td>
                        ${MHMS.UI.statusBadge(a.status)}
                        ${a.etaMinutes > 0 ? `<div style="font-size:0.73rem;color:var(--slate-600);margin-top:3px;">Sim ETA: <strong>${a.etaMinutes} min</strong></div>` : ''}
                      </td>
                      <td>
                        <div class="table-actions">
                          ${a.status === 'Available'
                            ? `<button type="button" class="btn btn-teal btn-xs" data-dispatch-amb="${esc(a.id)}">Dispatch</button>`
                            : ''}
                          ${a.status === 'Dispatched' || a.status === 'On-the-Way'
                            ? `<button type="button" class="btn btn-success btn-xs" data-complete-amb="${esc(a.id)}">Complete Trip</button>`
                            : ''}
                          <button type="button" class="btn btn-secondary btn-xs" data-edit-amb="${esc(a.id)}">Edit</button>
                          <button type="button" class="btn btn-danger btn-xs" data-del-amb="${esc(a.id)}">Delete</button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Completed Ambulance Trip History</h3>
              <p class="card-subtitle">Simulated dispatch records stored in LocalStorage</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Trip ID</th>
                  <th>Unit &amp; Driver</th>
                  <th>Patient</th>
                  <th>Pickup Location</th>
                  <th>Destination</th>
                  <th>Distance / Time</th>
                  <th>Completed</th>
                </tr>
              </thead>
              <tbody>
                ${state.ambulanceTrips.map((t) => `
                  <tr>
                    <td><strong>${esc(t.id)}</strong></td>
                    <td><strong>${esc(t.unitCode)}</strong><div style="font-size:0.74rem;color:var(--slate-500);">${esc(t.driverName)}</div></td>
                    <td>${esc(t.patientName)}</td>
                    <td>${esc(t.pickup)}<div style="font-size:0.73rem;color:var(--slate-500);">${esc(t.notes)}</div></td>
                    <td>${esc(MHMS.Data.getHospitalName(t.destinationHospitalId))}</td>
                    <td>${t.distanceKm} km • ${t.durationMin} min</td>
                    <td>${esc(t.completedAt)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;

    // Draw simulated canvas
    drawSimulatedMap();

    container.querySelector('#addAmbBtn').addEventListener('click', () => openAmbulanceForm(null));
    container.querySelector('#stepSimBtn').addEventListener('click', () => stepSimulation(false));
    container.querySelector('#toggleAutoSimBtn').addEventListener('click', () => {
      if (viewState.autoSim) {
        stopAutoSim();
        MHMS.UI.toast('Auto-simulation paused.', 'info');
      } else {
        viewState.autoSim = true;
        simTimer = setInterval(() => stepSimulation(true), 1400);
        MHMS.UI.toast('Simulated ambulance movement active (Not real GPS).', 'info');
      }
      render(container);
    });

    container.querySelectorAll('[data-atab]').forEach((b) => {
      b.addEventListener('click', () => {
        viewState.tab = b.getAttribute('data-atab');
        render(container);
      });
    });

    const searchEl = container.querySelector('#ambSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        viewState.search = e.target.value;
        render(container);
        const r = container.querySelector('#ambSearchInput');
        if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
      });
    }
    const typeSel = container.querySelector('#ambTypeFilter');
    if (typeSel) typeSel.addEventListener('change', (e) => { viewState.typeFilter = e.target.value; render(container); });
    const stSel = container.querySelector('#ambStatusFilter');
    if (stSel) stSel.addEventListener('change', (e) => { viewState.statusFilter = e.target.value; render(container); });

    container.querySelectorAll('[data-dispatch-amb]').forEach((b) => b.addEventListener('click', () => openDispatchModal(b.getAttribute('data-dispatch-amb'))));
    container.querySelectorAll('[data-complete-amb]').forEach((b) => b.addEventListener('click', () => completeTrip(b.getAttribute('data-complete-amb'))));
    container.querySelectorAll('[data-edit-amb]').forEach((b) => {
      b.addEventListener('click', () => {
        const amb = state.ambulances.find((x) => x.id === b.getAttribute('data-edit-amb'));
        openAmbulanceForm(amb);
      });
    });
    container.querySelectorAll('[data-del-amb]').forEach((b) => b.addEventListener('click', () => deleteAmbulance(b.getAttribute('data-del-amb'))));
  }

  window.MHMS.Ambulances = { render, stopAutoSim };
})();
