/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   dashboard.js — Role-Based Dashboard, KPIs, Interactive Charts & Feeds
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  function getRoleQuickActions(role) {
    const map = {
      'Super Admin': [
        { label: 'Compare Hospitals', view: 'hospitals', cls: 'btn-teal' },
        { label: 'Register Emergency Patient', view: 'patients', cls: 'btn-secondary' },
        { label: 'Review Analytics', view: 'analytics', cls: 'btn-secondary' }
      ],
      'Hospital Admin': [
        { label: 'Manage Beds & Transfers', view: 'beds', cls: 'btn-teal' },
        { label: 'Approve Staff Leaves', view: 'benefits', cls: 'btn-secondary' },
        { label: 'Hospital Comparison', view: 'hospitals', cls: 'btn-secondary' }
      ],
      Doctor: [
        { label: 'Patient Priority Queue', view: 'patients', cls: 'btn-teal' },
        { label: 'Assign / Check Beds', view: 'beds', cls: 'btn-secondary' },
        { label: 'Doctor Duty Roster', view: 'doctors', cls: 'btn-secondary' }
      ],
      Nurse: [
        { label: 'Live Bed Board', view: 'beds', cls: 'btn-teal' },
        { label: 'Patient Monitoring', view: 'patients', cls: 'btn-secondary' },
        { label: 'My Leave & Benefits', view: 'benefits', cls: 'btn-secondary' }
      ],
      'Ambulance Driver': [
        { label: 'Open Simulated Fleet Radar', view: 'ambulances', cls: 'btn-teal' },
        { label: 'Hospital Availability', view: 'hospitals', cls: 'btn-secondary' },
        { label: 'Emergency Patients', view: 'patients', cls: 'btn-secondary' }
      ],
      Pharmacist: [
        { label: 'Pharmacy Alerts & Stock', view: 'pharmacy', cls: 'btn-teal' },
        { label: 'Transfer Medicines', view: 'pharmacy', cls: 'btn-secondary' },
        { label: 'Benefits & Leave', view: 'benefits', cls: 'btn-secondary' }
      ]
    };
    return map[role] || map['Super Admin'];
  }

  function renderBedOccupancyChart(hospitals, beds) {
    const esc = MHMS.UI.esc;
    return hospitals.map((h) => {
      const hb = beds.filter((b) => b.hospitalId === h.id);
      const total = hb.length || 1;
      const avail = hb.filter((b) => b.status === 'Available').length;
      const occ = hb.filter((b) => b.status === 'Occupied').length;
      const res = hb.filter((b) => b.status === 'Reserved').length;

      const availPct = Math.round((avail / total) * 100);
      const occPct = Math.round((occ / total) * 100);
      const resPct = Math.max(0, 100 - availPct - occPct);

      return `
        <div class="bar-chart-row">
          <div class="bar-chart-meta">
            <span>${esc(h.name)} <span style="color:var(--slate-400);font-weight:500;">(${esc(h.code)})</span></span>
            <span>${occ}/${hb.length} Occupied • ${avail} Free</span>
          </div>
          <div class="stacked-bar">
            <div class="stacked-seg" style="width:${occPct}%;background:#DC2626;" data-tooltip="${esc(h.code)}: ${occ} Occupied beds (${occPct}%)"></div>
            <div class="stacked-seg" style="width:${resPct}%;background:#D97706;" data-tooltip="${esc(h.code)}: ${res} Reserved beds (${resPct}%)"></div>
            <div class="stacked-seg" style="width:${availPct}%;background:#0D9488;" data-tooltip="${esc(h.code)}: ${avail} Available beds (${availPct}%)"></div>
          </div>
        </div>
      `;
    }).join('') + `
      <div class="chart-legend">
        <span class="chart-legend-item"><span class="chart-swatch" style="background:#DC2626;"></span>Occupied</span>
        <span class="chart-legend-item"><span class="chart-swatch" style="background:#D97706;"></span>Reserved</span>
        <span class="chart-legend-item"><span class="chart-swatch" style="background:#0D9488;"></span>Available</span>
      </div>
    `;
  }

  function renderSeverityDonut(patients) {
    const active = patients.filter((p) => p.status !== 'Discharged');
    const counts = [
      { label: 'Critical', count: active.filter((p) => p.severity === 'Critical').length, color: '#DC2626' },
      { label: 'High', count: active.filter((p) => p.severity === 'High').length, color: '#D97706' },
      { label: 'Moderate', count: active.filter((p) => p.severity === 'Moderate').length, color: '#0284C7' },
      { label: 'Low', count: active.filter((p) => p.severity === 'Low').length, color: '#0D9488' }
    ];
    const total = active.length || 1;
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const circles = counts.map((item) => {
      const frac = item.count / total;
      const dash = frac * circumference;
      const svgSeg = item.count > 0 ? `
        <circle
          class="donut-segment"
          cx="90" cy="90" r="${radius}"
          fill="transparent"
          stroke="${item.color}"
          stroke-width="24"
          stroke-dasharray="${dash} ${circumference - dash}"
          stroke-dashoffset="${-offset}"
          transform="rotate(-90 90 90)"
          data-tooltip="${item.label}: ${item.count} active patients (${Math.round(frac * 100)}%)"
        />
      ` : '';
      offset += dash;
      return svgSeg;
    }).join('');

    return `
      <div class="donut-wrap">
        <svg class="donut-svg" viewBox="0 0 180 180" aria-label="Patient severity distribution chart">
          <circle cx="90" cy="90" r="${radius}" fill="transparent" stroke="#E2E8F0" stroke-width="24"/>
          ${circles}
          <text x="90" y="86" text-anchor="middle" font-size="24" font-weight="800" fill="#0B2545">${active.length}</text>
          <text x="90" y="106" text-anchor="middle" font-size="11" font-weight="600" fill="#64748B">Active Cases</text>
        </svg>
        <div style="display:flex;flex-direction:column;gap:8px;min-width:140px;">
          ${counts.map((c) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:0.84rem;">
              <span class="chart-legend-item"><span class="chart-swatch" style="background:${c.color};"></span>${c.label}</span>
              <strong style="color:var(--navy-900);">${c.count}</strong>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderRoleSpotlight(user, state, scope) {
    const esc = MHMS.UI.esc;
    const inScope = (hid) => scope === 'ALL' || hid === scope;

    if (user.role === 'Pharmacist') {
      const urgentMeds = state.medicines
        .filter((m) => inScope(m.hospitalId))
        .map((m) => ({ ...m, st: MHMS.Data.getMedicineStatus(m) }))
        .filter((m) => m.st.isLowStock || m.st.isExpired || m.st.isExpiringSoon)
        .slice(0, 5);

      return `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Pharmacist Spotlight: Urgent Stock &amp; Expiry Alerts</h3>
              <p class="card-subtitle">Medicines needing immediate restocking or inter-hospital transfer</p>
            </div>
            <button type="button" class="btn btn-teal btn-sm" data-nav="pharmacy">Manage Pharmacy</button>
          </div>
          <div class="card-body">
            ${urgentMeds.length === 0 ? '<p class="card-subtitle">No urgent pharmacy alerts in the current scope.</p>' : `
              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Medicine</th><th>Hospital</th><th>Qty / Min</th><th>Expiry</th><th>Alert</th></tr></thead>
                  <tbody>
                    ${urgentMeds.map((m) => `
                      <tr>
                        <td><strong>${esc(m.name)}</strong></td>
                        <td>${esc(MHMS.Data.getHospitalCode(m.hospitalId))}</td>
                        <td>${m.quantity} / ${m.minThreshold} ${esc(m.unit)}</td>
                        <td>${esc(m.expiryDate)}</td>
                        <td>
                          ${m.st.isLowStock ? MHMS.UI.statusBadge('Low Stock') : ''}
                          ${m.st.isExpired ? MHMS.UI.statusBadge('Expired') : (m.st.isExpiringSoon ? MHMS.UI.statusBadge('Expiring Soon') : '')}
                        </td>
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

    if (user.role === 'Ambulance Driver') {
      const fleet = state.ambulances.filter((a) => inScope(a.hospitalId));
      return `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">EMS Driver Spotlight: Active Fleet Assignments (Simulated)</h3>
              <p class="card-subtitle">Simulated ambulance routes and current dispatch status</p>
            </div>
            <button type="button" class="btn btn-teal btn-sm" data-nav="ambulances">Open Fleet Dispatch</button>
          </div>
          <div class="card-body">
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Unit</th><th>Type</th><th>Driver</th><th>Pickup / Location</th><th>Destination</th><th>Status</th></tr></thead>
                <tbody>
                  ${fleet.map((a) => `
                    <tr>
                      <td><strong>${esc(a.unitCode)}</strong></td>
                      <td>${MHMS.UI.badge(a.type, 'navy')}</td>
                      <td>${esc(a.driverName)}</td>
                      <td>${esc(a.pickupLocation)}</td>
                      <td>${esc(MHMS.Data.getHospitalCode(a.destinationHospitalId))}</td>
                      <td>${MHMS.UI.statusBadge(a.status)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    if (user.role === 'Doctor' || user.role === 'Nurse') {
      const relevantPatients = state.patients
        .filter((p) => p.status !== 'Discharged' && inScope(p.hospitalId))
        .map((p) => ({ ...p, priority: MHMS.Data.calculateDemoPriority(p) }))
        .sort((a, b) => b.priority - a.priority)
        .slice(0, 5);

      return `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${esc(user.role)} Clinical Spotlight: Top Priority Patients</h3>
              <p class="card-subtitle">Ranked by Demonstration Priority Score (not a clinical medical tool)</p>
            </div>
            <button type="button" class="btn btn-teal btn-sm" data-nav="patients">Open Patient Queue</button>
          </div>
          <div class="card-body">
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Patient</th><th>Diagnosis</th><th>Hospital</th><th>Bed</th><th>Doctor</th><th>Severity</th><th>Demo Priority</th></tr></thead>
                <tbody>
                  ${relevantPatients.map((p) => `
                    <tr>
                      <td><strong>${esc(p.name)}</strong> (${p.age}y)</td>
                      <td>${esc(p.diagnosis)}</td>
                      <td>${esc(MHMS.Data.getHospitalCode(p.hospitalId))}</td>
                      <td>${esc(p.bedId || 'Unassigned')}</td>
                      <td>${esc(MHMS.Data.getDoctorName(p.doctorId))}</td>
                      <td>${MHMS.UI.statusBadge(p.severity)}</td>
                      <td><strong>${p.priority}/100</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    // Super Admin & Hospital Admin Spotlight: Pending Leave Approvals + High Load Summary
    const pendingLeaves = state.leaveRequests.filter((l) => l.status === 'Pending' && inScope(l.hospitalId));
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Administrative Action Queue</h3>
            <p class="card-subtitle">Pending staff leave applications &amp; multi-hospital coordination</p>
          </div>
          <button type="button" class="btn btn-teal btn-sm" data-nav="benefits">Open Benefits &amp; Leave</button>
        </div>
        <div class="card-body">
          ${pendingLeaves.length === 0
            ? '<p class="card-subtitle">All staff leave applications in this scope have been reviewed.</p>'
            : `
              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Staff Member</th><th>Hospital</th><th>Leave Type</th><th>Dates</th><th>Days</th><th>Status</th></tr></thead>
                  <tbody>
                    ${pendingLeaves.map((l) => `
                      <tr>
                        <td><strong>${esc(l.staffName)}</strong></td>
                        <td>${esc(MHMS.Data.getHospitalCode(l.hospitalId))}</td>
                        <td>${esc(l.type)}</td>
                        <td>${esc(l.startDate)} → ${esc(l.endDate)}</td>
                        <td>${l.days}</td>
                        <td>${MHMS.UI.statusBadge(l.status)}</td>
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
    const user = MHMS.App.getCurrentUser();
    const scope = MHMS.App.getHospitalScope();
    const esc = MHMS.UI.esc;

    const hospitals = scope === 'ALL' ? state.hospitals : state.hospitals.filter((h) => h.id === scope);
    const beds = scope === 'ALL' ? state.beds : state.beds.filter((b) => b.hospitalId === scope);
    const doctors = scope === 'ALL' ? state.doctors : state.doctors.filter((d) => d.hospitalId === scope);
    const staff = scope === 'ALL' ? state.staff : state.staff.filter((s) => s.hospitalId === scope);
    const ambulances = scope === 'ALL' ? state.ambulances : state.ambulances.filter((a) => a.hospitalId === scope);
    const patients = scope === 'ALL' ? state.patients : state.patients.filter((p) => p.hospitalId === scope);
    const medicines = scope === 'ALL' ? state.medicines : state.medicines.filter((m) => m.hospitalId === scope);

    const availBeds = beds.filter((b) => b.status === 'Available').length;
    const occBeds = beds.filter((b) => b.status === 'Occupied').length;
    const availAmb = ambulances.filter((a) => a.status === 'Available').length;
    const activeAmb = ambulances.filter((a) => a.status === 'Dispatched' || a.status === 'On-the-Way').length;
    const totalMedUnits = medicines.reduce((sum, m) => sum + Number(m.quantity || 0), 0);
    const lowStockMeds = medicines.filter((m) => MHMS.Data.getMedicineStatus(m).isLowStock).length;
    const criticalPatients = patients.filter((p) => p.severity === 'Critical' && p.status !== 'Discharged').length;

    const topPriorityPatients = patients
      .filter((p) => p.status !== 'Discharged')
      .map((p) => ({ ...p, priority: MHMS.Data.calculateDemoPriority(p) }))
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 6);

    const quickActions = getRoleQuickActions(user.role);

    container.innerHTML = `
      <!-- Role-Based Welcome Banner -->
      <section class="role-banner">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            ${MHMS.UI.badge(user.role + ' View', 'teal')}
            <span style="font-size:0.78rem;color:#99F6E4;font-weight:600;">Scope: ${esc(MHMS.Data.getHospitalName(scope))}</span>
          </div>
          <h2>Welcome back, ${esc(user.name)}</h2>
          <p>${esc(MHMS.Auth.getRoleConfig(user.role).description)}</p>
        </div>
        <div class="action-bar">
          ${quickActions.map((a) => `<button type="button" class="btn ${a.cls}" data-nav="${a.view}">${esc(a.label)}</button>`).join('')}
        </div>
      </section>

      <!-- Core KPI Cards -->
      <section class="kpi-grid">
        <div class="kpi-card navy">
          <div class="kpi-top">
            <span class="kpi-label">Hospitals</span>
            <span class="kpi-icon">${MHMS.UI.icon('hospitals')}</span>
          </div>
          <div class="kpi-value">${hospitals.length}</div>
          <div class="kpi-sub">${hospitals.filter((h) => h.status === 'Operational').length} Operational • ${hospitals.filter((h) => h.status === 'High Load').length} High Load</div>
        </div>

        <div class="kpi-card teal">
          <div class="kpi-top">
            <span class="kpi-label">Doctors &amp; Staff</span>
            <span class="kpi-icon">${MHMS.UI.icon('doctors')}</span>
          </div>
          <div class="kpi-value">${doctors.length + staff.length}</div>
          <div class="kpi-sub">${doctors.length} Doctors • ${staff.length} Clinical &amp; Support Staff</div>
        </div>

        <div class="kpi-card success">
          <div class="kpi-top">
            <span class="kpi-label">Beds (Avail / Occ)</span>
            <span class="kpi-icon">${MHMS.UI.icon('beds')}</span>
          </div>
          <div class="kpi-value">${availBeds} <span style="font-size:1.05rem;color:var(--slate-400);font-weight:700;">/ ${occBeds}</span></div>
          <div class="kpi-sub">${beds.length} Total Beds (${Math.round((occBeds / (beds.length || 1)) * 100)}% Occupied)</div>
        </div>

        <div class="kpi-card info">
          <div class="kpi-top">
            <span class="kpi-label">Available Ambulances</span>
            <span class="kpi-icon">${MHMS.UI.icon('ambulances')}</span>
          </div>
          <div class="kpi-value">${availAmb} <span style="font-size:1rem;color:var(--slate-400);font-weight:700;">/ ${ambulances.length}</span></div>
          <div class="kpi-sub">${activeAmb} Active Dispatches (Simulated)</div>
        </div>

        <div class="kpi-card danger">
          <div class="kpi-top">
            <span class="kpi-label">Registered Patients</span>
            <span class="kpi-icon">${MHMS.UI.icon('patients')}</span>
          </div>
          <div class="kpi-value">${patients.length}</div>
          <div class="kpi-sub">${criticalPatients} Critical Severity Cases</div>
        </div>

        <div class="kpi-card warning">
          <div class="kpi-top">
            <span class="kpi-label">Available Medicines</span>
            <span class="kpi-icon">${MHMS.UI.icon('pharmacy')}</span>
          </div>
          <div class="kpi-value">${totalMedUnits.toLocaleString()}</div>
          <div class="kpi-sub">${medicines.length} SKUs • ${lowStockMeds} Low-Stock Alert${lowStockMeds === 1 ? '' : 's'}</div>
        </div>
      </section>

      <!-- Role-Specific Focus Panel -->
      ${renderRoleSpotlight(user, state, scope)}

      <!-- Charts Row -->
      <section class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Bed Occupancy Across Hospitals</h3>
              <p class="card-subtitle">Hover segments for live breakdown</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="beds">Bed Board</button>
          </div>
          <div class="card-body">
            ${renderBedOccupancyChart(hospitals, beds)}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Active Patient Severity Distribution</h3>
              <p class="card-subtitle">Emergency triage mix across selected scope</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="analytics">Full Analytics</button>
          </div>
          <div class="card-body">
            ${renderSeverityDonut(patients)}
          </div>
        </div>
      </section>

      <!-- Bottom Operational Row -->
      <section class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Emergency Priority Queue (Demo Formula)</h3>
              <p class="card-subtitle">Basic demonstration priority score — not for clinical triage</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="patients">View All</button>
          </div>
          <div class="card-body" style="padding:0;">
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Hospital</th>
                    <th>Severity</th>
                    <th>Ambulance</th>
                    <th>Priority</th>
                  </tr>
                </thead>
                <tbody>
                  ${topPriorityPatients.length === 0
                    ? '<tr><td colspan="5" style="text-align:center;color:var(--slate-500);padding:20px;">No active patients in selected scope.</td></tr>'
                    : topPriorityPatients.map((p) => `
                      <tr>
                        <td><strong>${esc(p.name)}</strong><div style="font-size:0.75rem;color:var(--slate-500);">${esc(p.diagnosis)}</div></td>
                        <td>${esc(MHMS.Data.getHospitalCode(p.hospitalId))}</td>
                        <td>${MHMS.UI.statusBadge(p.severity)}</td>
                        <td>${p.ambulanceRequired ? MHMS.UI.badge('Required', 'info') : MHMS.UI.badge('No', 'neutral')}</td>
                        <td><strong>${p.priority}</strong>/100</td>
                      </tr>
                    `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Recent Network Activity Log</h3>
              <p class="card-subtitle">Recorded locally in browser LocalStorage</p>
            </div>
          </div>
          <div class="card-body">
            <div class="activity-list">
              ${state.activityLog.slice(0, 6).map((a) => `
                <div class="activity-item">
                  ${MHMS.UI.badge(a.category, a.category === 'Emergency' ? 'danger' : a.category === 'Pharmacy' ? 'warning' : 'teal')}
                  <div style="font-size:0.83rem;color:var(--slate-700);flex:1;">${esc(a.message)}</div>
                  <span class="activity-time">${esc(a.time)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>
    `;

    container.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => MHMS.App.navigate(btn.getAttribute('data-nav')));
    });
  }

  window.MHMS.Dashboard = { render };
})();
