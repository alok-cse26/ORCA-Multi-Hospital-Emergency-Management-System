/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   hospitals.js — Multi-Hospital CRUD, Resource Inspection & Side-by-Side Compare
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const viewState = {
    tab: 'directory', // 'directory' | 'table' | 'compare'
    search: '',
    statusFilter: 'ALL',
    sortKey: 'name',
    sortDir: 'asc',
    compareIds: ['HOSP-001', 'HOSP-002', 'HOSP-004']
  };

  function computeHospitalMetrics(hospital, state) {
    const beds = state.beds.filter((b) => b.hospitalId === hospital.id);
    const availBeds = beds.filter((b) => b.status === 'Available').length;
    const occBeds = beds.filter((b) => b.status === 'Occupied').length;
    const icuTotal = beds.filter((b) => b.type === 'ICU').length;
    const icuAvail = beds.filter((b) => b.type === 'ICU' && b.status === 'Available').length;
    const doctors = state.doctors.filter((d) => d.hospitalId === hospital.id);
    const availDoctors = doctors.filter((d) => d.availability === 'Available' || d.availability === 'On Duty').length;
    const staff = state.staff.filter((s) => s.hospitalId === hospital.id);
    const ambulances = state.ambulances.filter((a) => a.hospitalId === hospital.id);
    const availAmb = ambulances.filter((a) => a.status === 'Available').length;
    const patients = state.patients.filter((p) => p.hospitalId === hospital.id && p.status !== 'Discharged');
    const meds = state.medicines.filter((m) => m.hospitalId === hospital.id);
    const lowStock = meds.filter((m) => MHMS.Data.getMedicineStatus(m).isLowStock).length;

    return {
      totalBeds: beds.length,
      availBeds,
      occBeds,
      occupancyPct: beds.length ? Math.round((occBeds / beds.length) * 100) : 0,
      icuTotal,
      icuAvail,
      totalDoctors: doctors.length,
      availDoctors,
      totalStaff: staff.length,
      totalAmb: ambulances.length,
      availAmb,
      activePatients: patients.length,
      totalMeds: meds.length,
      lowStock
    };
  }

  function openHospitalForm(hospital) {
    const isEdit = Boolean(hospital);
    const h = hospital || {
      name: '',
      code: '',
      city: '',
      address: '',
      phone: '',
      emergencyPhone: '',
      email: '',
      director: '',
      traumaLevel: 'Level I Trauma',
      status: 'Operational',
      ventilatorsTotal: 25,
      ventilatorsAvailable: 10,
      oxygenSupplyPct: 90,
      operatingRooms: 6,
      bloodBankStatus: 'Adequate',
      mapX: 50,
      mapY: 50
    };
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: isEdit ? `Edit Hospital — ${h.name}` : 'Add New Hospital to Network',
      size: 'lg',
      bodyHtml: `
        <form id="hospitalForm" novalidate>
          <div class="form-grid">
            <div class="form-field">
              <label for="hName">Hospital Name *</label>
              <input id="hName" class="input" type="text" value="${esc(h.name)}" placeholder="e.g. Harborview Medical Center" required />
            </div>
            <div class="form-field">
              <label for="hCode">Short Code (3-6 chars) *</label>
              <input id="hCode" class="input" type="text" value="${esc(h.code)}" placeholder="e.g. HVMC" maxlength="6" required />
            </div>
            <div class="form-field">
              <label for="hCity">District / City *</label>
              <input id="hCity" class="input" type="text" value="${esc(h.city)}" placeholder="e.g. East Harbor" required />
            </div>
            <div class="form-field">
              <label for="hDirector">Medical Director *</label>
              <input id="hDirector" class="input" type="text" value="${esc(h.director)}" placeholder="e.g. Dr. Elena Vance" required />
            </div>
            <div class="form-field full">
              <label for="hAddress">Street Address *</label>
              <input id="hAddress" class="input" type="text" value="${esc(h.address)}" placeholder="123 Medical Plaza Blvd" required />
            </div>
            <div class="form-field">
              <label for="hPhone">Main Phone *</label>
              <input id="hPhone" class="input" type="tel" value="${esc(h.phone)}" placeholder="+1 (555) 200-3000" required />
            </div>
            <div class="form-field">
              <label for="hEmergencyPhone">Emergency Hotline *</label>
              <input id="hEmergencyPhone" class="input" type="tel" value="${esc(h.emergencyPhone)}" placeholder="+1 (555) 200-9111" required />
            </div>
            <div class="form-field">
              <label for="hEmail">Dispatch Email *</label>
              <input id="hEmail" class="input" type="email" value="${esc(h.email)}" placeholder="dispatch@hospital.demo" required />
            </div>
            <div class="form-field">
              <label for="hTrauma">Trauma &amp; Specialty Level</label>
              <select id="hTrauma" class="select">
                ${['Level I Trauma', 'Level I Cardiac & Trauma', 'Level I Neuro & Burn', 'Level II Pediatric & Trauma', 'Level II Isolation & Specialty', 'Community Emergency Hospital']
                  .map((t) => `<option value="${t}"${h.traumaLevel === t ? ' selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="hStatus">Operational Status</label>
              <select id="hStatus" class="select">
                ${['Operational', 'High Load', 'Diversion Alert']
                  .map((s) => `<option value="${s}"${h.status === s ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="hBlood">Blood Bank Reserve</label>
              <select id="hBlood" class="select">
                ${['High Reserve', 'Adequate', 'Low O-Neg', 'Critical Shortage']
                  .map((b) => `<option value="${b}"${h.bloodBankStatus === b ? ' selected' : ''}>${b}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="hVentTotal">Total Ventilators</label>
              <input id="hVentTotal" class="input" type="number" min="0" max="500" value="${h.ventilatorsTotal}" />
            </div>
            <div class="form-field">
              <label for="hVentAvail">Available Ventilators</label>
              <input id="hVentAvail" class="input" type="number" min="0" max="500" value="${h.ventilatorsAvailable}" />
            </div>
            <div class="form-field">
              <label for="hOxy">Oxygen Supply (%)</label>
              <input id="hOxy" class="input" type="number" min="0" max="100" value="${h.oxygenSupplyPct}" />
            </div>
            <div class="form-field">
              <label for="hOR">Operating Rooms</label>
              <input id="hOR" class="input" type="number" min="0" max="100" value="${h.operatingRooms}" />
            </div>
          </div>
          <div id="hospitalFormErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="hCancelBtn">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save Hospital Changes' : 'Add Hospital'}</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#hCancelBtn').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#hospitalForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = body.querySelector('#hName').value.trim();
          const code = body.querySelector('#hCode').value.trim().toUpperCase();
          const city = body.querySelector('#hCity').value.trim();
          const address = body.querySelector('#hAddress').value.trim();
          const phone = body.querySelector('#hPhone').value.trim();
          const emergencyPhone = body.querySelector('#hEmergencyPhone').value.trim();
          const email = body.querySelector('#hEmail').value.trim();
          const director = body.querySelector('#hDirector').value.trim();
          const ventTotal = parseInt(body.querySelector('#hVentTotal').value, 10) || 0;
          const ventAvail = parseInt(body.querySelector('#hVentAvail').value, 10) || 0;
          const oxyPct = Math.min(100, Math.max(0, parseInt(body.querySelector('#hOxy').value, 10) || 0));
          const orRooms = parseInt(body.querySelector('#hOR').value, 10) || 0;

          const errEl = body.querySelector('#hospitalFormErr');
          if (name.length < 3 || code.length < 2 || !city || !address || !phone || !email) {
            errEl.textContent = 'Please complete all required hospital fields (Name, Code, City, Address, Phone, Email).';
            return;
          }
          if (ventAvail > ventTotal) {
            errEl.textContent = 'Available ventilators cannot exceed total ventilators.';
            return;
          }

          const state = MHMS.Data.load();
          const payload = {
            name,
            code,
            city,
            address,
            phone,
            emergencyPhone: emergencyPhone || phone,
            email,
            director: director || 'Medical Director',
            traumaLevel: body.querySelector('#hTrauma').value,
            status: body.querySelector('#hStatus').value,
            bloodBankStatus: body.querySelector('#hBlood').value,
            ventilatorsTotal: ventTotal,
            ventilatorsAvailable: ventAvail,
            oxygenSupplyPct: oxyPct,
            operatingRooms: orRooms
          };

          if (isEdit) {
            Object.assign(state.hospitals.find((x) => x.id === h.id), payload);
            MHMS.Data.logActivity('Hospital', `Updated hospital profile for ${name} (${code}).`);
            MHMS.UI.toast(`Hospital "${name}" updated.`, 'success');
          } else {
            const newHosp = {
              id: MHMS.Data.generateId('HOSP', state.hospitals),
              ...payload,
              mapX: 20 + Math.floor(Math.random() * 60),
              mapY: 20 + Math.floor(Math.random() * 60)
            };
            state.hospitals.push(newHosp);
            MHMS.Data.logActivity('Hospital', `Added new hospital ${name} (${code}) to network.`);
            MHMS.UI.toast(`Hospital "${name}" added to network.`, 'success');
          }
          MHMS.Data.save();
          MHMS.UI.closeModal();
          MHMS.App.refresh();
        });
      }
    });
  }

  function openHospitalDetails(hospitalId) {
    const state = MHMS.Data.load();
    const h = state.hospitals.find((x) => x.id === hospitalId);
    if (!h) return;
    const m = computeHospitalMetrics(h, state);
    const esc = MHMS.UI.esc;

    const bedTypes = ['General', 'ICU', 'Emergency', 'Private', 'Pediatric', 'Isolation'];
    const typeRows = bedTypes.map((t) => {
      const subset = state.beds.filter((b) => b.hospitalId === h.id && b.type === t);
      const avail = subset.filter((b) => b.status === 'Available').length;
      return `<tr><td>${t}</td><td>${subset.length}</td><td>${avail}</td><td>${subset.length - avail}</td></tr>`;
    }).join('');

    MHMS.UI.openModal({
      title: `${h.name} (${h.code})`,
      size: 'lg',
      bodyHtml: `
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <div style="font-size:0.86rem;color:var(--slate-600);">${esc(h.address)} • ${esc(h.city)}</div>
            <div style="font-size:0.82rem;color:var(--slate-500);margin-top:3px;">Director: <strong>${esc(h.director)}</strong> • Hotline: <strong>${esc(h.emergencyPhone)}</strong></div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${MHMS.UI.badge(h.traumaLevel, 'navy')}
            ${MHMS.UI.statusBadge(h.status)}
          </div>
        </div>

        <div class="kpi-grid" style="margin-bottom:14px;">
          <div class="kpi-card teal"><div class="kpi-label">Beds Free</div><div class="kpi-value">${m.availBeds}/${m.totalBeds}</div><div class="kpi-sub">ICU Free: ${m.icuAvail}/${m.icuTotal}</div></div>
          <div class="kpi-card info"><div class="kpi-label">Ventilators</div><div class="kpi-value">${h.ventilatorsAvailable}/${h.ventilatorsTotal}</div><div class="kpi-sub">Oxygen: ${h.oxygenSupplyPct}%</div></div>
          <div class="kpi-card success"><div class="kpi-label">Doctors / Staff</div><div class="kpi-value">${m.totalDoctors} / ${m.totalStaff}</div><div class="kpi-sub">${m.availDoctors} Doctors Ready</div></div>
          <div class="kpi-card warning"><div class="kpi-label">Ambulances</div><div class="kpi-value">${m.availAmb}/${m.totalAmb}</div><div class="kpi-sub">Blood Bank: ${esc(h.bloodBankStatus)}</div></div>
        </div>

        <h4 style="font-size:0.9rem;color:var(--navy-900);margin-bottom:8px;">Bed Inventory by Category</h4>
        <div class="table-wrap" style="margin-bottom:14px;">
          <table class="data-table">
            <thead><tr><th>Bed Type</th><th>Total</th><th>Available</th><th>Occupied / Reserved</th></tr></thead>
            <tbody>${typeRows}</tbody>
          </table>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" id="scopeToHospBtn">Filter Dashboard to This Hospital</button>
          <button type="button" class="btn btn-primary" id="closeDetailBtn">Close</button>
        </div>
      `,
      onReady: (body) => {
        body.querySelector('#closeDetailBtn').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#scopeToHospBtn').addEventListener('click', () => {
          MHMS.UI.closeModal();
          MHMS.App.setHospitalScope(h.id);
          MHMS.UI.toast(`Workspace scoped to ${h.name}.`, 'info');
        });
      }
    });
  }

  function deleteHospital(hospitalId) {
    const state = MHMS.Data.load();
    if (state.hospitals.length <= 1) {
      MHMS.UI.toast('At least one hospital must remain in the network.', 'warning');
      return;
    }
    const h = state.hospitals.find((x) => x.id === hospitalId);
    if (!h) return;

    MHMS.UI.confirm({
      title: `Delete ${h.name}?`,
      message: `Are you sure you want to remove "${h.name}" (${h.code})? Its associated demo beds and medicine records will also be removed from LocalStorage.`,
      confirmText: 'Delete Hospital',
      confirmVariant: 'danger',
      onConfirm: () => {
        state.hospitals = state.hospitals.filter((x) => x.id !== hospitalId);
        state.beds = state.beds.filter((b) => b.hospitalId !== hospitalId);
        state.medicines = state.medicines.filter((m) => m.hospitalId !== hospitalId);
        viewState.compareIds = viewState.compareIds.filter((id) => id !== hospitalId);
        MHMS.Data.logActivity('Hospital', `Deleted hospital ${h.name} (${h.code}).`);
        MHMS.Data.save();
        if (MHMS.App.getHospitalScope() === hospitalId) {
          MHMS.App.setHospitalScope('ALL');
        } else {
          MHMS.App.refresh();
        }
        MHMS.UI.toast(`Hospital "${h.name}" deleted.`, 'success');
      }
    });
  }

  function renderComparisonView(state) {
    const esc = MHMS.UI.esc;
    // Keep compareIds valid
    viewState.compareIds = viewState.compareIds.filter((id) => state.hospitals.some((h) => h.id === id));
    if (viewState.compareIds.length < 2 && state.hospitals.length >= 2) {
      viewState.compareIds = state.hospitals.slice(0, 3).map((h) => h.id);
    }

    const selectedHospitals = state.hospitals.filter((h) => viewState.compareIds.includes(h.id));
    const metricsMap = {};
    selectedHospitals.forEach((h) => {
      metricsMap[h.id] = computeHospitalMetrics(h, state);
    });

    const rows = [
      { label: 'Operational Status', render: (h) => MHMS.UI.statusBadge(h.status) },
      { label: 'Trauma & Specialty', render: (h) => MHMS.UI.badge(h.traumaLevel, 'navy') },
      { label: 'Location / District', render: (h) => esc(h.city) },
      {
        label: 'Available / Total Beds',
        render: (h) => {
          const m = metricsMap[h.id];
          return `<strong>${m.availBeds}</strong> / ${m.totalBeds} <span style="color:var(--slate-500);">(${m.occupancyPct}% occ)</span>`;
        }
      },
      {
        label: 'ICU Beds Free',
        render: (h) => {
          const m = metricsMap[h.id];
          return `${m.icuAvail > 0 ? MHMS.UI.badge(m.icuAvail + ' Free', 'success') : MHMS.UI.badge('0 Free', 'danger')} <span style="color:var(--slate-500);">of ${m.icuTotal}</span>`;
        }
      },
      {
        label: 'Ventilators Available',
        render: (h) => `<strong>${h.ventilatorsAvailable}</strong> / ${h.ventilatorsTotal}`
      },
      {
        label: 'Oxygen Reserve',
        render: (h) => `
          <div style="min-width:110px;">
            <div style="font-weight:700;font-size:0.8rem;margin-bottom:4px;">${h.oxygenSupplyPct}%</div>
            <div class="progress-track"><div class="progress-fill ${h.oxygenSupplyPct < 80 ? 'warn' : ''}" style="width:${h.oxygenSupplyPct}%;"></div></div>
          </div>
        `
      },
      { label: 'Blood Bank Status', render: (h) => MHMS.UI.statusBadge(h.bloodBankStatus) },
      { label: 'Operating Rooms', render: (h) => `${h.operatingRooms} Suites` },
      {
        label: 'Doctors (Ready / Total)',
        render: (h) => {
          const m = metricsMap[h.id];
          return `<strong>${m.availDoctors}</strong> / ${m.totalDoctors}`;
        }
      },
      {
        label: 'Ambulances Ready',
        render: (h) => {
          const m = metricsMap[h.id];
          return `<strong>${m.availAmb}</strong> / ${m.totalAmb}`;
        }
      },
      {
        label: 'Active Patients',
        render: (h) => `${metricsMap[h.id].activePatients} Patients`
      },
      {
        label: 'Pharmacy Stock Alerts',
        render: (h) => {
          const m = metricsMap[h.id];
          return m.lowStock > 0 ? MHMS.UI.badge(`${m.lowStock} Low Stock`, 'danger') : MHMS.UI.badge('All Stocked', 'success');
        }
      },
      { label: 'Emergency Hotline', render: (h) => `<span style="font-weight:600;">${esc(h.emergencyPhone)}</span>` }
    ];

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Select Hospitals to Compare Side-by-Side</h3>
            <p class="card-subtitle">Toggle any hospitals below to evaluate bed capacity, ventilators, doctors, and ambulance readiness</p>
          </div>
        </div>
        <div class="card-body">
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px;">
            ${state.hospitals.map((h) => {
              const checked = viewState.compareIds.includes(h.id);
              return `
                <label style="display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:9px;border:1.5px solid ${checked ? 'var(--teal-600)' : 'var(--slate-200)'};background:${checked ? 'var(--teal-50)' : 'var(--white)'};cursor:pointer;font-size:0.83rem;font-weight:600;">
                  <input type="checkbox" class="compare-checkbox" value="${esc(h.id)}" ${checked ? 'checked' : ''} />
                  <span>${esc(h.name)} (${esc(h.code)})</span>
                </label>
              `;
            }).join('')}
          </div>

          ${selectedHospitals.length < 2
            ? '<div class="alert-box warning">Please select at least <strong>2 hospitals</strong> above to display the comparison matrix.</div>'
            : `
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th style="width:200px;">Resource Metric</th>
                      ${selectedHospitals.map((h) => `<th>${esc(h.name)} <div style="font-size:0.7rem;color:var(--teal-700);font-weight:700;">${esc(h.code)}</div></th>`).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    ${rows.map((r) => `
                      <tr>
                        <td style="font-weight:700;color:var(--navy-900);background:var(--slate-50);">${r.label}</td>
                        ${selectedHospitals.map((h) => `<td>${r.render(h)}</td>`).join('')}
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
        </div>
      </div>
    `;
  }

  function render(container) {
    const state = MHMS.Data.load();
    const esc = MHMS.UI.esc;
    const roleCfg = MHMS.App.getRoleConfig();

    let list = state.hospitals.filter((h) => {
      const q = viewState.search.toLowerCase();
      const matchSearch = !q ||
        h.name.toLowerCase().includes(q) ||
        h.code.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.traumaLevel.toLowerCase().includes(q);
      const matchStatus = viewState.statusFilter === 'ALL' || h.status === viewState.statusFilter;
      return matchSearch && matchStatus;
    });

    list = MHMS.UI.sortList(list, viewState.sortKey, viewState.sortDir, (h) => {
      if (viewState.sortKey === 'availBeds') return computeHospitalMetrics(h, state).availBeds;
      if (viewState.sortKey === 'oxygenSupplyPct') return h.oxygenSupplyPct;
      return h[viewState.sortKey];
    });

    const totalVentAvail = state.hospitals.reduce((s, h) => s + Number(h.ventilatorsAvailable || 0), 0);
    const totalOR = state.hospitals.reduce((s, h) => s + Number(h.operatingRooms || 0), 0);
    const avgOxygen = Math.round(state.hospitals.reduce((s, h) => s + Number(h.oxygenSupplyPct || 0), 0) / (state.hospitals.length || 1));

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Multi-Hospital Network Directory</h2>
          <p class="section-subtitle">Manage emergency capacity, contact centers, and compare resources across connected hospitals (Demo Data)</p>
        </div>
        <div class="action-bar">
          <button type="button" class="btn btn-primary" id="addHospitalBtn">${MHMS.UI.icon('plus')} Add Hospital</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card navy"><div class="kpi-label">Total Hospitals</div><div class="kpi-value">${state.hospitals.length}</div><div class="kpi-sub">Regional Emergency Network</div></div>
        <div class="kpi-card teal"><div class="kpi-label">Available Ventilators</div><div class="kpi-value">${totalVentAvail}</div><div class="kpi-sub">Across all trauma centers</div></div>
        <div class="kpi-card success"><div class="kpi-label">Avg Oxygen Supply</div><div class="kpi-value">${avgOxygen}%</div><div class="kpi-sub">Network tank telemetry (Sim)</div></div>
        <div class="kpi-card info"><div class="kpi-label">Operating Rooms</div><div class="kpi-value">${totalOR}</div><div class="kpi-sub">Active surgical suites</div></div>
      </div>

      <div class="tab-strip">
        <button type="button" class="tab-btn${viewState.tab === 'directory' ? ' active' : ''}" data-htab="directory">Hospital Cards</button>
        <button type="button" class="tab-btn${viewState.tab === 'table' ? ' active' : ''}" data-htab="table">Sortable Table</button>
        <button type="button" class="tab-btn${viewState.tab === 'compare' ? ' active' : ''}" data-htab="compare">Compare Hospitals &amp; Resources</button>
      </div>

      ${viewState.tab !== 'compare' ? `
        <div class="filter-bar">
          <div class="search-input-wrap">
            ${MHMS.UI.icon('search')}
            <input id="hospSearchInput" class="input" type="search" placeholder="Search hospitals by name, code, city, or trauma level..." value="${esc(viewState.search)}" />
          </div>
          <select id="hospStatusFilter" class="select">
            <option value="ALL"${viewState.statusFilter === 'ALL' ? ' selected' : ''}>All Statuses</option>
            <option value="Operational"${viewState.statusFilter === 'Operational' ? ' selected' : ''}>Operational</option>
            <option value="High Load"${viewState.statusFilter === 'High Load' ? ' selected' : ''}>High Load</option>
            <option value="Diversion Alert"${viewState.statusFilter === 'Diversion Alert' ? ' selected' : ''}>Diversion Alert</option>
          </select>
        </div>
      ` : ''}

      ${viewState.tab === 'compare' ? renderComparisonView(state) : ''}

      ${viewState.tab === 'directory' ? `
        <div class="hospital-cards-grid">
          ${list.length === 0 ? '<div class="empty-state"><h3>No matching hospitals</h3><p>Try adjusting your search or status filter.</p></div>' : list.map((h) => {
            const m = computeHospitalMetrics(h, state);
            return `
              <article class="hospital-card">
                <div class="hospital-card-head">
                  <div>
                    <span class="hospital-code-chip">${esc(h.code)} • ${esc(h.traumaLevel)}</span>
                    <h3 style="font-size:1.02rem;color:var(--navy-900);font-weight:800;">${esc(h.name)}</h3>
                    <div style="font-size:0.8rem;color:var(--slate-500);margin-top:2px;">${esc(h.address)}, ${esc(h.city)}</div>
                  </div>
                  ${MHMS.UI.statusBadge(h.status)}
                </div>

                <div class="hospital-stats-mini">
                  <div><span class="mini-stat-val">${m.availBeds}/${m.totalBeds}</span><span class="mini-stat-lbl">Beds Free</span></div>
                  <div><span class="mini-stat-val">${m.availDoctors}/${m.totalDoctors}</span><span class="mini-stat-lbl">Doctors Ready</span></div>
                  <div><span class="mini-stat-val">${m.availAmb}/${m.totalAmb}</span><span class="mini-stat-lbl">Ambulances</span></div>
                </div>

                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:4px;">
                    <span style="color:var(--slate-600);font-weight:600;">Oxygen: ${h.oxygenSupplyPct}% • Ventilators: ${h.ventilatorsAvailable}/${h.ventilatorsTotal}</span>
                    <span style="font-weight:700;color:var(--navy-900);">${m.occupancyPct}% Bed Occ.</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill ${m.occupancyPct >= 80 ? 'danger' : m.occupancyPct >= 60 ? 'warn' : ''}" style="width:${m.occupancyPct}%;"></div>
                  </div>
                </div>

                <div style="font-size:0.78rem;color:var(--slate-600);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
                  <span>Hotline: <strong>${esc(h.emergencyPhone)}</strong></span>
                  <span>Blood: ${MHMS.UI.statusBadge(h.bloodBankStatus)}</span>
                </div>

                <div class="table-actions" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--slate-100);">
                  <button type="button" class="btn btn-teal btn-sm" data-view-hosp="${esc(h.id)}">Resources</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-edit-hosp="${esc(h.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-hosp="${esc(h.id)}" ${roleCfg.canDeleteRecords ? '' : 'title="Available in Demo"'}>Delete</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : ''}

      ${viewState.tab === 'table' ? `
        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th class="sortable" data-hsort="name">Hospital ${viewState.sortKey === 'name' ? (viewState.sortDir === 'asc' ? '▲' : '▼') : ''}</th>
                  <th class="sortable" data-hsort="city">Location</th>
                  <th>Contact &amp; Hotline</th>
                  <th class="sortable" data-hsort="availBeds">Beds (Free/Total)</th>
                  <th class="sortable" data-hsort="oxygenSupplyPct">Oxygen / Vents</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${list.map((h) => {
                  const m = computeHospitalMetrics(h, state);
                  return `
                    <tr>
                      <td><strong>${esc(h.name)}</strong><div style="font-size:0.75rem;color:var(--slate-500);">${esc(h.code)} • ${esc(h.traumaLevel)}</div></td>
                      <td>${esc(h.city)}<div style="font-size:0.74rem;color:var(--slate-500);">${esc(h.address)}</div></td>
                      <td>${esc(h.phone)}<div style="font-size:0.74rem;color:var(--danger-600);font-weight:600;">ER: ${esc(h.emergencyPhone)}</div></td>
                      <td><strong>${m.availBeds}</strong> / ${m.totalBeds} (${m.icuAvail} ICU free)</td>
                      <td>${h.oxygenSupplyPct}% O2 • ${h.ventilatorsAvailable}/${h.ventilatorsTotal} Vents</td>
                      <td>${MHMS.UI.statusBadge(h.status)}</td>
                      <td>
                        <div class="table-actions">
                          <button type="button" class="btn btn-teal btn-xs" data-view-hosp="${esc(h.id)}">Inspect</button>
                          <button type="button" class="btn btn-secondary btn-xs" data-edit-hosp="${esc(h.id)}">Edit</button>
                          <button type="button" class="btn btn-danger btn-xs" data-del-hosp="${esc(h.id)}">Delete</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;

    // Wire events
    container.querySelector('#addHospitalBtn').addEventListener('click', () => openHospitalForm(null));

    container.querySelectorAll('[data-htab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        viewState.tab = btn.getAttribute('data-htab');
        render(container);
      });
    });

    const searchInput = container.querySelector('#hospSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        viewState.search = e.target.value;
        render(container);
        const refocus = container.querySelector('#hospSearchInput');
        if (refocus) {
          refocus.focus();
          refocus.setSelectionRange(refocus.value.length, refocus.value.length);
        }
      });
    }

    const statusSelect = container.querySelector('#hospStatusFilter');
    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => {
        viewState.statusFilter = e.target.value;
        render(container);
      });
    }

    container.querySelectorAll('[data-hsort]').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.getAttribute('data-hsort');
        if (viewState.sortKey === key) {
          viewState.sortDir = viewState.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          viewState.sortKey = key;
          viewState.sortDir = 'asc';
        }
        render(container);
      });
    });

    container.querySelectorAll('.compare-checkbox').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.value;
        if (cb.checked) {
          if (!viewState.compareIds.includes(id)) viewState.compareIds.push(id);
        } else {
          viewState.compareIds = viewState.compareIds.filter((x) => x !== id);
        }
        render(container);
      });
    });

    container.querySelectorAll('[data-view-hosp]').forEach((b) => {
      b.addEventListener('click', () => openHospitalDetails(b.getAttribute('data-view-hosp')));
    });
    container.querySelectorAll('[data-edit-hosp]').forEach((b) => {
      b.addEventListener('click', () => {
        const h = state.hospitals.find((x) => x.id === b.getAttribute('data-edit-hosp'));
        openHospitalForm(h);
      });
    });
    container.querySelectorAll('[data-del-hosp]').forEach((b) => {
      b.addEventListener('click', () => deleteHospital(b.getAttribute('data-del-hosp')));
    });
  }

  window.MHMS.Hospitals = { render };
})();
