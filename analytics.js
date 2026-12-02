/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   analytics.js — Interactive Pure JS + SVG/HTML/CSS Hospital Network Charts
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  function buildDonutSVG(items, centerTitle, centerSubtitle) {
    const total = items.reduce((s, i) => s + i.value, 0) || 1;
    const radius = 64;
    const circ = 2 * Math.PI * radius;
    let offset = 0;

    const segs = items.map((item) => {
      const frac = item.value / total;
      const dash = frac * circ;
      const svg = item.value > 0 ? `
        <circle
          class="donut-segment"
          cx="90" cy="90" r="${radius}"
          fill="transparent"
          stroke="${item.color}"
          stroke-width="24"
          stroke-dasharray="${dash} ${circ - dash}"
          stroke-dashoffset="${-offset}"
          transform="rotate(-90 90 90)"
          data-tooltip="${MHMS.UI.esc(item.label)}: ${item.value} (${Math.round(frac * 100)}%)"
        />
      ` : '';
      offset += dash;
      return svg;
    }).join('');

    return `
      <div class="donut-wrap">
        <svg class="donut-svg" viewBox="0 0 180 180">
          <circle cx="90" cy="90" r="${radius}" fill="transparent" stroke="#E2E8F0" stroke-width="24"/>
          ${segs}
          <text x="90" y="86" text-anchor="middle" font-size="22" font-weight="800" fill="#0B2545">${MHMS.UI.esc(centerTitle)}</text>
          <text x="90" y="105" text-anchor="middle" font-size="11" font-weight="600" fill="#64748B">${MHMS.UI.esc(centerSubtitle)}</text>
        </svg>
        <div style="display:flex;flex-direction:column;gap:7px;min-width:155px;">
          ${items.map((item) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:0.82rem;">
              <span class="chart-legend-item"><span class="chart-swatch" style="background:${item.color};"></span>${MHMS.UI.esc(item.label)}</span>
              <strong style="color:var(--navy-900);">${item.value}</strong>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function exportReportJSON(state) {
    const summary = {
      generatedAt: new Date().toISOString(),
      disclaimer: 'Simulated demo data exported from browser LocalStorage.',
      totals: {
        hospitals: state.hospitals.length,
        beds: state.beds.length,
        availableBeds: state.beds.filter((b) => b.status === 'Available').length,
        occupiedBeds: state.beds.filter((b) => b.status === 'Occupied').length,
        doctors: state.doctors.length,
        staff: state.staff.length,
        ambulances: state.ambulances.length,
        availableAmbulances: state.ambulances.filter((a) => a.status === 'Available').length,
        patients: state.patients.length,
        medicinesSKUs: state.medicines.length
      },
      hospitals: state.hospitals.map((h) => ({
        code: h.code,
        name: h.name,
        status: h.status,
        oxygenSupplyPct: h.oxygenSupplyPct,
        ventilatorsAvailable: h.ventilatorsAvailable,
        bedsTotal: state.beds.filter((b) => b.hospitalId === h.id).length,
        bedsAvailable: state.beds.filter((b) => b.hospitalId === h.id && b.status === 'Available').length
      }))
    };

    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mhms-network-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    MHMS.UI.toast('Exported network analytics summary JSON.', 'success');
  }

  function render(container) {
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const esc = MHMS.UI.esc;

    const hospitals = scope === 'ALL' ? state.hospitals : state.hospitals.filter((h) => h.id === scope);
    const beds = scope === 'ALL' ? state.beds : state.beds.filter((b) => b.hospitalId === scope);
    const doctors = scope === 'ALL' ? state.doctors : state.doctors.filter((d) => d.hospitalId === scope);
    const staff = scope === 'ALL' ? state.staff : state.staff.filter((s) => s.hospitalId === scope);
    const ambulances = scope === 'ALL' ? state.ambulances : state.ambulances.filter((a) => a.hospitalId === scope);
    const patients = scope === 'ALL' ? state.patients : state.patients.filter((p) => p.hospitalId === scope);
    const medicines = scope === 'ALL' ? state.medicines : state.medicines.filter((m) => m.hospitalId === scope);

    // Chart 1: Bed Category Breakdown Donut
    const bedTypeColors = {
      General: '#1D4478',
      ICU: '#DC2626',
      Emergency: '#D97706',
      Private: '#0D9488',
      Pediatric: '#0284C7',
      Isolation: '#7C3AED'
    };
    const bedTypeItems = Object.keys(bedTypeColors).map((t) => ({
      label: t,
      value: beds.filter((b) => b.type === t).length,
      color: bedTypeColors[t]
    }));

    // Chart 2: Ambulance Readiness Donut
    const ambStatusItems = [
      { label: 'Available', value: ambulances.filter((a) => a.status === 'Available').length, color: '#059669' },
      { label: 'Dispatched', value: ambulances.filter((a) => a.status === 'Dispatched').length, color: '#0284C7' },
      { label: 'On-the-Way', value: ambulances.filter((a) => a.status === 'On-the-Way').length, color: '#D97706' },
      { label: 'Maintenance', value: ambulances.filter((a) => a.status === 'Maintenance').length, color: '#64748B' }
    ];

    // Chart 3: Hospital Bed Utilization SVG Column Chart
    const maxBeds = Math.max(1, ...hospitals.map((h) => state.beds.filter((b) => b.hospitalId === h.id).length));
    const colWidth = 100 / Math.max(1, hospitals.length);

    // Chart 4: Doctor Workload Bars
    const docRows = doctors.map((d) => {
      const load = state.patients.filter((p) => p.doctorId === d.id && p.status !== 'Discharged').length;
      const pct = Math.min(100, Math.round((load / (d.maxPatients || 1)) * 100));
      const color = pct >= 85 ? '#DC2626' : pct >= 65 ? '#D97706' : '#0D9488';
      return { name: d.name, code: MHMS.Data.getHospitalCode(d.hospitalId), load, max: d.maxPatients, pct, color };
    }).sort((a, b) => b.pct - a.pct);

    // Chart 5: Pharmacy Stock Health by Hospital
    const pharmHospitalRows = hospitals.map((h) => {
      const hm = state.medicines.filter((m) => m.hospitalId === h.id);
      const low = hm.filter((m) => MHMS.Data.getMedicineStatus(m).isLowStock).length;
      const exp = hm.filter((m) => { const s = MHMS.Data.getMedicineStatus(m); return s.isExpired || s.isExpiringSoon; }).length;
      const healthy = Math.max(0, hm.length - Math.min(hm.length, low + exp));
      const tot = hm.length || 1;
      return {
        name: h.name,
        code: h.code,
        total: hm.length,
        low,
        exp,
        healthy,
        healthyPct: Math.round((healthy / tot) * 100),
        expPct: Math.round((exp / tot) * 100),
        lowPct: Math.max(0, 100 - Math.round((healthy / tot) * 100) - Math.round((exp / tot) * 100))
      };
    });

    // Chart 6: Emergency Severity Horizontal Bars
    const activePts = patients.filter((p) => p.status !== 'Discharged');
    const sevData = [
      { label: 'Critical', count: activePts.filter((p) => p.severity === 'Critical').length, color: '#DC2626' },
      { label: 'High', count: activePts.filter((p) => p.severity === 'High').length, color: '#D97706' },
      { label: 'Moderate', count: activePts.filter((p) => p.severity === 'Moderate').length, color: '#0284C7' },
      { label: 'Low', count: activePts.filter((p) => p.severity === 'Low').length, color: '#0D9488' }
    ];
    const maxSev = Math.max(1, ...sevData.map((s) => s.count));

    const totalPayroll = staff.reduce((acc, s) => acc + Number(s.salary || 0) + Number(s.bonus || 0), 0);
    const availBeds = beds.filter((b) => b.status === 'Available').length;
    const occBeds = beds.filter((b) => b.status === 'Occupied').length;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Multi-Hospital Network Analytics &amp; Resource Charts</h2>
          <p class="section-subtitle">Interactive HTML/CSS/SVG analytics across ${esc(MHMS.Data.getHospitalName(scope))} — hover any bar or slice for details</p>
        </div>
        <div class="action-bar">
          <button type="button" class="btn btn-teal" id="exportAnalyticsBtn">Export Summary Report (JSON)</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card navy"><div class="kpi-label">Bed Occupancy Rate</div><div class="kpi-value">${Math.round((occBeds / (beds.length || 1)) * 100)}%</div><div class="kpi-sub">${occBeds} Occupied • ${availBeds} Free</div></div>
        <div class="kpi-card teal"><div class="kpi-label">Fleet Readiness</div><div class="kpi-value">${Math.round((ambulances.filter((a) => a.status === 'Available').length / (ambulances.length || 1)) * 100)}%</div><div class="kpi-sub">${ambulances.filter((a) => a.status === 'Available').length} of ${ambulances.length} Ready</div></div>
        <div class="kpi-card info"><div class="kpi-label">Active Workforce</div><div class="kpi-value">${doctors.length + staff.length}</div><div class="kpi-sub">Staff Payroll: ${MHMS.UI.formatCurrency(totalPayroll)}</div></div>
        <div class="kpi-card warning"><div class="kpi-label">Pharmacy SKUs</div><div class="kpi-value">${medicines.length}</div><div class="kpi-sub">${medicines.filter((m) => MHMS.Data.getMedicineStatus(m).isLowStock).length} Low-Stock Alert(s)</div></div>
      </div>

      <!-- Row 1: Column Chart + Bed Type Donut -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Hospital Capacity Comparison (Beds by Hospital)</h3>
              <p class="card-subtitle">Total vs. Occupied vs. Available beds across network hubs</p>
            </div>
          </div>
          <div class="card-body">
            <div style="display:flex;align-items:flex-end;justify-content:space-around;height:210px;padding:16px 8px 6px;border-bottom:1px solid var(--slate-200);gap:10px;">
              ${hospitals.map((h) => {
                const hb = state.beds.filter((b) => b.hospitalId === h.id);
                const occ = hb.filter((b) => b.status === 'Occupied').length;
                const avail = hb.filter((b) => b.status === 'Available').length;
                const occH = Math.round((occ / maxBeds) * 155);
                const availH = Math.round((avail / maxBeds) * 155);
                return `
                  <div style="flex:1;max-width:${Math.max(52, colWidth)}%;display:flex;flex-direction:column;align-items:center;gap:6px;">
                    <div style="display:flex;align-items:flex-end;gap:5px;height:165px;">
                      <div style="width:20px;height:${Math.max(6, occH)}px;background:#DC2626;border-radius:6px 6px 0 0;cursor:pointer;" data-tooltip="${esc(h.name)}: ${occ} Occupied beds"></div>
                      <div style="width:20px;height:${Math.max(6, availH)}px;background:#0D9488;border-radius:6px 6px 0 0;cursor:pointer;" data-tooltip="${esc(h.name)}: ${avail} Available beds"></div>
                    </div>
                    <span style="font-size:0.76rem;font-weight:700;color:var(--navy-900);">${esc(h.code)}</span>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="chart-legend" style="justify-content:center;">
              <span class="chart-legend-item"><span class="chart-swatch" style="background:#DC2626;"></span>Occupied Beds</span>
              <span class="chart-legend-item"><span class="chart-swatch" style="background:#0D9488;"></span>Available Beds</span>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Bed Distribution by Ward Type</h3>
              <p class="card-subtitle">General, ICU, Emergency, Private, Pediatric &amp; Isolation mix</p>
            </div>
          </div>
          <div class="card-body">
            ${buildDonutSVG(bedTypeItems, beds.length, 'Total Beds')}
          </div>
        </div>
      </div>

      <!-- Row 2: Ambulance Readiness Donut + Patient Severity Bars -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Ambulance Fleet Status Breakdown</h3>
              <p class="card-subtitle">Simulated EMS readiness across BLS, ALS, ICU &amp; Neonatal units</p>
            </div>
          </div>
          <div class="card-body">
            ${buildDonutSVG(ambStatusItems, ambulances.length, 'Fleet Units')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Active Patient Emergency Severity</h3>
              <p class="card-subtitle">Distribution of active admissions by triage severity</p>
            </div>
          </div>
          <div class="card-body">
            ${sevData.map((s) => {
              const pct = Math.round((s.count / maxSev) * 100);
              return `
                <div class="bar-chart-row">
                  <div class="bar-chart-meta">
                    <span>${s.label} Severity</span>
                    <span><strong>${s.count}</strong> patient${s.count === 1 ? '' : 's'}</span>
                  </div>
                  <div class="progress-track" style="height:16px;">
                    <div class="progress-fill" style="width:${pct}%;background:${s.color};cursor:pointer;" data-tooltip="${s.label}: ${s.count} active patients"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Row 3: Doctor Workload + Pharmacy Stock Health -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Doctor Caseload Utilization</h3>
              <p class="card-subtitle">Assigned active patients vs. maximum capacity per physician</p>
            </div>
          </div>
          <div class="card-body">
            ${docRows.slice(0, 8).map((d) => `
              <div class="bar-chart-row">
                <div class="bar-chart-meta">
                  <span>${esc(d.name)} <span style="color:var(--slate-400);">(${esc(d.code)})</span></span>
                  <span>${d.load}/${d.max} pts (${d.pct}%)</span>
                </div>
                <div class="progress-track" style="height:12px;">
                  <div class="progress-fill" style="width:${Math.max(4, d.pct)}%;background:${d.color};cursor:pointer;" data-tooltip="${esc(d.name)}: ${d.load} of ${d.max} patients (${d.pct}%)"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Hospital Pharmacy Inventory Health</h3>
              <p class="card-subtitle">Healthy stock vs. Expiring/Expired vs. Low-Stock items per hospital</p>
            </div>
          </div>
          <div class="card-body">
            ${pharmHospitalRows.map((r) => `
              <div class="bar-chart-row">
                <div class="bar-chart-meta">
                  <span>${esc(r.name)} (${esc(r.code)})</span>
                  <span>${r.total} SKUs • ${r.low} Low • ${r.exp} Exp</span>
                </div>
                <div class="stacked-bar">
                  <div class="stacked-seg" style="width:${r.healthyPct}%;background:#059669;" data-tooltip="${esc(r.code)}: ${r.healthy} healthy medicine SKUs"></div>
                  <div class="stacked-seg" style="width:${r.expPct}%;background:#D97706;" data-tooltip="${esc(r.code)}: ${r.exp} expiring or expired SKUs"></div>
                  <div class="stacked-seg" style="width:${r.lowPct}%;background:#DC2626;" data-tooltip="${esc(r.code)}: ${r.low} low-stock SKUs"></div>
                </div>
              </div>
            `).join('')}
            <div class="chart-legend">
              <span class="chart-legend-item"><span class="chart-swatch" style="background:#059669;"></span>Healthy</span>
              <span class="chart-legend-item"><span class="chart-swatch" style="background:#D97706;"></span>Expiring / Expired</span>
              <span class="chart-legend-item"><span class="chart-swatch" style="background:#DC2626;"></span>Low Stock</span>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#exportAnalyticsBtn').addEventListener('click', () => exportReportJSON(state));
  }

  window.MHMS.Analytics = { render };
})();
