/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   pharmacy.js — Hospital Pharmacy Inventory, Alerts & Inter-Hospital Transfers
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const CATEGORIES = ['Emergency', 'Cardiac', 'Antibiotic', 'Analgesic', 'IV Fluid', 'Respiratory', 'Pediatric', 'Antiseptic'];

  const viewState = {
    tab: 'inventory', // 'inventory' | 'transfers'
    search: '',
    categoryFilter: 'ALL',
    alertFilter: 'ALL', // 'ALL' | 'LOW' | 'EXPIRING' | 'EXPIRED'
    sortKey: 'name',
    sortDir: 'asc'
  };

  function openMedicineForm(med) {
    const isEdit = Boolean(med);
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const m = med || {
      name: '',
      category: 'Emergency',
      hospitalId: scope !== 'ALL' ? scope : (state.hospitals[0]?.id || 'HOSP-001'),
      quantity: 100,
      minThreshold: 30,
      unit: 'vials',
      batch: 'BCH-' + Math.floor(100 + Math.random() * 900),
      expiryDate: '2027-09-30'
    };
    const esc = MHMS.UI.esc;

    MHMS.UI.openModal({
      title: isEdit ? `Edit Medicine — ${m.name}` : 'Add Medicine to Hospital Pharmacy',
      bodyHtml: `
        <form id="medForm" novalidate>
          <div class="form-grid">
            <div class="form-field full">
              <label for="medName">Medicine Name &amp; Dosage *</label>
              <input id="medName" class="input" type="text" value="${esc(m.name)}" placeholder="e.g. Atropine Sulfate 1mg/mL" required />
            </div>
            <div class="form-field">
              <label for="medCat">Category *</label>
              <select id="medCat" class="select">
                ${CATEGORIES.map((c) => `<option value="${c}"${m.category === c ? ' selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="medHosp">Hospital *</label>
              <select id="medHosp" class="select">${MHMS.UI.hospitalOptions(m.hospitalId, false)}</select>
            </div>
            <div class="form-field">
              <label for="medQty">Quantity in Stock *</label>
              <input id="medQty" class="input" type="number" min="0" value="${m.quantity}" required />
            </div>
            <div class="form-field">
              <label for="medMin">Low-Stock Alert Threshold *</label>
              <input id="medMin" class="input" type="number" min="1" value="${m.minThreshold}" required />
            </div>
            <div class="form-field">
              <label for="medUnit">Unit *</label>
              <input id="medUnit" class="input" type="text" value="${esc(m.unit)}" placeholder="vials, ampoules, bags, boxes" required />
            </div>
            <div class="form-field">
              <label for="medBatch">Batch Code *</label>
              <input id="medBatch" class="input" type="text" value="${esc(m.batch)}" required />
            </div>
            <div class="form-field full">
              <label for="medExpiry">Expiry Date *</label>
              <input id="medExpiry" class="input" type="date" value="${esc(m.expiryDate)}" required />
            </div>
          </div>
          <div id="medErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="medCancel">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Save Medicine' : 'Add Medicine'}</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        body.querySelector('#medCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#medForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = body.querySelector('#medName').value.trim();
          const unit = body.querySelector('#medUnit').value.trim();
          const batch = body.querySelector('#medBatch').value.trim().toUpperCase();
          const expiryDate = body.querySelector('#medExpiry').value;
          const quantity = parseInt(body.querySelector('#medQty').value, 10);
          const minThreshold = parseInt(body.querySelector('#medMin').value, 10);

          if (!name || !unit || !batch || !expiryDate || isNaN(quantity) || quantity < 0 || isNaN(minThreshold) || minThreshold < 1) {
            body.querySelector('#medErr').textContent = 'Please fill in all fields with valid positive values.';
            return;
          }

          const payload = {
            name,
            category: body.querySelector('#medCat').value,
            hospitalId: body.querySelector('#medHosp').value,
            quantity,
            minThreshold,
            unit,
            batch,
            expiryDate
          };

          if (isEdit) {
            Object.assign(state.medicines.find((x) => x.id === m.id), payload);
            MHMS.Data.logActivity('Pharmacy', `Updated inventory for ${name} at ${MHMS.Data.getHospitalCode(payload.hospitalId)}.`);
            MHMS.UI.toast(`Updated "${name}".`, 'success');
          } else {
            const newMed = { id: MHMS.Data.generateId('MED', state.medicines), ...payload };
            state.medicines.push(newMed);
            MHMS.Data.logActivity('Pharmacy', `Added ${quantity} ${unit} of ${name} to ${MHMS.Data.getHospitalCode(payload.hospitalId)}.`);
            MHMS.UI.toast(`Added "${name}" to pharmacy inventory.`, 'success');
          }
          MHMS.Data.save();
          MHMS.UI.closeModal();
          MHMS.App.refresh();
        });
      }
    });
  }

  function openTransferMedicineModal(preselectedMedId) {
    const state = MHMS.Data.load();
    const esc = MHMS.UI.esc;
    const transferable = state.medicines.filter((m) => Number(m.quantity) > 0 && !MHMS.Data.getMedicineStatus(m).isExpired);

    if (transferable.length === 0) {
      MHMS.UI.toast('No non-expired medicine stock available to transfer.', 'warning');
      return;
    }

    MHMS.UI.openModal({
      title: 'Transfer Medicine Stock Between Hospitals',
      bodyHtml: `
        <form id="medTransferForm" novalidate>
          <div class="alert-box info">
            <div>Deducts quantity from the source hospital pharmacy and adds it to the destination hospital inventory, logging a transfer record.</div>
          </div>
          <div class="form-grid">
            <div class="form-field full">
              <label for="mtSource">Source Medicine &amp; Hospital *</label>
              <select id="mtSource" class="select">
                ${transferable.map((m) => `
                  <option value="${esc(m.id)}"${preselectedMedId === m.id ? ' selected' : ''}>
                    ${esc(m.name)} — ${esc(MHMS.Data.getHospitalName(m.hospitalId))} (${m.quantity} ${esc(m.unit)} avail)
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="mtDestHosp">Destination Hospital *</label>
              <select id="mtDestHosp" class="select">${MHMS.UI.hospitalOptions('', false)}</select>
            </div>
            <div class="form-field">
              <label for="mtQty">Quantity to Transfer *</label>
              <input id="mtQty" class="input" type="number" min="1" value="15" required />
            </div>
            <div class="form-field full">
              <label for="mtReason">Transfer Reason *</label>
              <input id="mtReason" class="input" type="text" placeholder="e.g. Urgent low-stock emergency replenishment" required />
            </div>
          </div>
          <div id="mtErr" class="form-error"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="mtCancel">Cancel</button>
            <button type="submit" class="btn btn-teal">Execute Stock Transfer</button>
          </div>
        </form>
      `,
      onReady: (body) => {
        const srcSel = body.querySelector('#mtSource');
        const destSel = body.querySelector('#mtDestHosp');

        function pickDifferentDest() {
          const src = state.medicines.find((m) => m.id === srcSel.value);
          if (src) {
            const other = state.hospitals.find((h) => h.id !== src.hospitalId);
            if (other) destSel.value = other.id;
          }
        }
        srcSel.addEventListener('change', pickDifferentDest);
        pickDifferentDest();

        body.querySelector('#mtCancel').addEventListener('click', MHMS.UI.closeModal);
        body.querySelector('#medTransferForm').addEventListener('submit', (e) => {
          e.preventDefault();
          const src = state.medicines.find((m) => m.id === srcSel.value);
          const destHospId = destSel.value;
          const qty = parseInt(body.querySelector('#mtQty').value, 10);
          const reason = body.querySelector('#mtReason').value.trim();
          const errEl = body.querySelector('#mtErr');

          if (!src) { errEl.textContent = 'Invalid source medicine.'; return; }
          if (src.hospitalId === destHospId) { errEl.textContent = 'Source and destination hospitals must be different.'; return; }
          if (isNaN(qty) || qty < 1 || qty > src.quantity) {
            errEl.textContent = `Enter a valid transfer quantity between 1 and ${src.quantity} ${src.unit}.`;
            return;
          }
          if (!reason) { errEl.textContent = 'Please provide a reason for the transfer.'; return; }

          src.quantity -= qty;
          const existingDest = state.medicines.find((m) => m.hospitalId === destHospId && m.name.toLowerCase() === src.name.toLowerCase());
          if (existingDest) {
            existingDest.quantity = Number(existingDest.quantity) + qty;
          } else {
            state.medicines.push({
              id: MHMS.Data.generateId('MED', state.medicines),
              name: src.name,
              category: src.category,
              hospitalId: destHospId,
              quantity: qty,
              minThreshold: src.minThreshold,
              unit: src.unit,
              batch: src.batch,
              expiryDate: src.expiryDate
            });
          }

          const user = MHMS.App.getCurrentUser();
          const now = new Date();
          const stamp = now.toISOString().split('T')[0] + ' ' + now.toTimeString().slice(0, 5);
          state.medicineTransfers.unshift({
            id: MHMS.Data.generateId('MTR', state.medicineTransfers),
            medicineName: src.name,
            fromHospitalId: src.hospitalId,
            toHospitalId: destHospId,
            quantity: qty,
            unit: src.unit,
            transferredBy: user ? user.name : 'Pharmacist',
            date: stamp,
            reason
          });

          MHMS.Data.save();
          MHMS.Data.logActivity('Pharmacy', `Transferred ${qty} ${src.unit} of ${src.name} from ${MHMS.Data.getHospitalCode(src.hospitalId)} to ${MHMS.Data.getHospitalCode(destHospId)}.`);
          MHMS.UI.closeModal();
          MHMS.UI.toast(`Transferred ${qty} ${src.unit} of ${src.name} to ${MHMS.Data.getHospitalCode(destHospId)}.`, 'success');
          MHMS.App.refresh();
        });
      }
    });
  }

  function quickRestock(medId) {
    const state = MHMS.Data.load();
    const med = state.medicines.find((m) => m.id === medId);
    if (!med) return;
    const addAmt = Math.max(25, Number(med.minThreshold || 25));
    med.quantity = Number(med.quantity) + addAmt;
    MHMS.Data.save();
    MHMS.Data.logActivity('Pharmacy', `Restocked +${addAmt} ${med.unit} of ${med.name} at ${MHMS.Data.getHospitalCode(med.hospitalId)}.`);
    MHMS.UI.toast(`Restocked +${addAmt} ${med.unit} of ${med.name}.`, 'success');
    MHMS.App.refresh();
  }

  function deleteMedicine(medId) {
    const state = MHMS.Data.load();
    const m = state.medicines.find((x) => x.id === medId);
    if (!m) return;
    MHMS.UI.confirm({
      title: `Delete ${m.name}?`,
      message: `Remove "${m.name}" (${m.quantity} ${m.unit}) from ${MHMS.Data.getHospitalName(m.hospitalId)} pharmacy inventory?`,
      confirmText: 'Delete Medicine',
      confirmVariant: 'danger',
      onConfirm: () => {
        state.medicines = state.medicines.filter((x) => x.id !== medId);
        MHMS.Data.save();
        MHMS.Data.logActivity('Pharmacy', `Deleted medicine record ${m.name} from ${MHMS.Data.getHospitalCode(m.hospitalId)}.`);
        MHMS.UI.toast(`Deleted "${m.name}".`, 'success');
        MHMS.App.refresh();
      }
    });
  }

  function render(container) {
    const state = MHMS.Data.load();
    const scope = MHMS.App.getHospitalScope();
    const esc = MHMS.UI.esc;

    const scopedMeds = scope === 'ALL' ? state.medicines : state.medicines.filter((m) => m.hospitalId === scope);
    const lowStockList = scopedMeds.filter((m) => MHMS.Data.getMedicineStatus(m).isLowStock);
    const expiringList = scopedMeds.filter((m) => MHMS.Data.getMedicineStatus(m).isExpiringSoon);
    const expiredList = scopedMeds.filter((m) => MHMS.Data.getMedicineStatus(m).isExpired);
    const totalUnits = scopedMeds.reduce((sum, m) => sum + Number(m.quantity || 0), 0);

    let filtered = scopedMeds.filter((m) => {
      const q = viewState.search.toLowerCase();
      const st = MHMS.Data.getMedicineStatus(m);
      const matchSearch = !q ||
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.batch.toLowerCase().includes(q) ||
        MHMS.Data.getHospitalName(m.hospitalId).toLowerCase().includes(q);
      const matchCat = viewState.categoryFilter === 'ALL' || m.category === viewState.categoryFilter;
      const matchAlert =
        viewState.alertFilter === 'ALL' ||
        (viewState.alertFilter === 'LOW' && st.isLowStock) ||
        (viewState.alertFilter === 'EXPIRING' && st.isExpiringSoon) ||
        (viewState.alertFilter === 'EXPIRED' && st.isExpired);
      return matchSearch && matchCat && matchAlert;
    });

    filtered = MHMS.UI.sortList(filtered, viewState.sortKey, viewState.sortDir);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">Medicine &amp; Multi-Hospital Pharmacy Management</h2>
          <p class="section-subtitle">Track hospital-wise inventory, low-stock &amp; expiry notifications, and inter-hospital medicine transfers</p>
        </div>
        <div class="action-bar">
          <button type="button" class="btn btn-teal" id="transferMedBtn">${MHMS.UI.icon('transfer')} Transfer Stock</button>
          <button type="button" class="btn btn-primary" id="addMedBtn">${MHMS.UI.icon('plus')} Add Medicine</button>
        </div>
      </div>

      ${(lowStockList.length > 0 || expiredList.length > 0 || expiringList.length > 0) ? `
        <div class="alert-box ${expiredList.length > 0 || lowStockList.length > 0 ? 'danger' : 'warning'}">
          <div>${MHMS.UI.icon('alert')}</div>
          <div>
            <strong>Pharmacy Attention Required:</strong>
            ${lowStockList.length > 0 ? `<strong>${lowStockList.length}</strong> medicine(s) below minimum threshold. ` : ''}
            ${expiredList.length > 0 ? `<strong>${expiredList.length}</strong> batch(es) EXPIRED and should be removed. ` : ''}
            ${expiringList.length > 0 ? `<strong>${expiringList.length}</strong> batch(es) expiring within 60 days.` : ''}
          </div>
        </div>
      ` : ''}

      <div class="kpi-grid">
        <div class="kpi-card navy"><div class="kpi-label">Total Stock Units</div><div class="kpi-value">${totalUnits.toLocaleString()}</div><div class="kpi-sub">${scopedMeds.length} Medicine SKUs</div></div>
        <div class="kpi-card danger"><div class="kpi-label">Low-Stock Alerts</div><div class="kpi-value">${lowStockList.length}</div><div class="kpi-sub">At or below min threshold</div></div>
        <div class="kpi-card warning"><div class="kpi-label">Expiring (&le;60d)</div><div class="kpi-value">${expiringList.length}</div><div class="kpi-sub">${expiredList.length} Expired batch(es)</div></div>
        <div class="kpi-card teal"><div class="kpi-label">Stock Transfers</div><div class="kpi-value">${state.medicineTransfers.length}</div><div class="kpi-sub">Inter-hospital transfers logged</div></div>
      </div>

      <div class="tab-strip">
        <button type="button" class="tab-btn${viewState.tab === 'inventory' ? ' active' : ''}" data-ptab="inventory">Hospital Inventory (${scopedMeds.length})</button>
        <button type="button" class="tab-btn${viewState.tab === 'transfers' ? ' active' : ''}" data-ptab="transfers">Transfer History (${state.medicineTransfers.length})</button>
      </div>

      ${viewState.tab === 'inventory' ? `
        <div class="filter-bar">
          <div class="search-input-wrap">
            ${MHMS.UI.icon('search')}
            <input id="medSearchInput" class="input" type="search" placeholder="Search medicine name, batch, category, or hospital..." value="${esc(viewState.search)}" />
          </div>
          <select id="medCatFilter" class="select">
            <option value="ALL"${viewState.categoryFilter === 'ALL' ? ' selected' : ''}>All Categories</option>
            ${CATEGORIES.map((c) => `<option value="${c}"${viewState.categoryFilter === c ? ' selected' : ''}>${c}</option>`).join('')}
          </select>
          <select id="medAlertFilter" class="select">
            <option value="ALL"${viewState.alertFilter === 'ALL' ? ' selected' : ''}>All Stock Health</option>
            <option value="LOW"${viewState.alertFilter === 'LOW' ? ' selected' : ''}>Low Stock Only</option>
            <option value="EXPIRING"${viewState.alertFilter === 'EXPIRING' ? ' selected' : ''}>Expiring Within 60 Days</option>
            <option value="EXPIRED"${viewState.alertFilter === 'EXPIRED' ? ' selected' : ''}>Expired Batches</option>
          </select>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th class="sortable" data-msort="name">Medicine &amp; Batch</th>
                  <th class="sortable" data-msort="category">Category</th>
                  <th class="sortable" data-msort="hospitalId">Hospital</th>
                  <th class="sortable" data-msort="quantity">Quantity / Min</th>
                  <th class="sortable" data-msort="expiryDate">Expiry Date</th>
                  <th>Health Alerts</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.length === 0
                  ? '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--slate-500);">No medicines match your current filter.</td></tr>'
                  : filtered.map((m) => {
                    const st = MHMS.Data.getMedicineStatus(m);
                    return `
                      <tr>
                        <td>
                          <strong>${esc(m.name)}</strong>
                          <div style="font-size:0.74rem;color:var(--slate-500);">${esc(m.id)} • Batch ${esc(m.batch)}</div>
                        </td>
                        <td>${MHMS.UI.badge(m.category, 'navy')}</td>
                        <td>${esc(MHMS.Data.getHospitalName(m.hospitalId))}</td>
                        <td>
                          <strong style="color:${st.isLowStock ? 'var(--danger-600)' : 'var(--navy-900)'};">${m.quantity}</strong> ${esc(m.unit)}
                          <div style="font-size:0.73rem;color:var(--slate-500);">Min threshold: ${m.minThreshold}</div>
                        </td>
                        <td>
                          <div>${esc(m.expiryDate)}</div>
                          <div style="font-size:0.73rem;color:${st.isExpired ? 'var(--danger-600)' : st.isExpiringSoon ? 'var(--warning-600)' : 'var(--slate-500)'};">
                            ${st.isExpired ? `Expired ${Math.abs(st.diffDays)}d ago` : `${st.diffDays} days left`}
                          </div>
                        </td>
                        <td>
                          <div style="display:flex;gap:4px;flex-wrap:wrap;">
                            ${st.isLowStock ? MHMS.UI.statusBadge('Low Stock') : ''}
                            ${st.isExpired ? MHMS.UI.statusBadge('Expired') : (st.isExpiringSoon ? MHMS.UI.statusBadge('Expiring Soon') : '')}
                            ${(!st.isLowStock && !st.isExpired && !st.isExpiringSoon) ? MHMS.UI.badge('Healthy', 'success') : ''}
                          </div>
                        </td>
                        <td>
                          <div class="table-actions">
                            <button type="button" class="btn btn-teal btn-xs" data-restock-med="${esc(m.id)}">+Restock</button>
                            <button type="button" class="btn btn-primary btn-xs" data-tr-med="${esc(m.id)}">Transfer</button>
                            <button type="button" class="btn btn-secondary btn-xs" data-edit-med="${esc(m.id)}">Edit</button>
                            <button type="button" class="btn btn-danger btn-xs" data-del-med="${esc(m.id)}">Delete</button>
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
              <h3 class="card-title">Inter-Hospital Medicine Transfer Log</h3>
              <p class="card-subtitle">Emergency inventory balancing across network pharmacies</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Transfer ID</th><th>Medicine</th><th>From</th><th>To</th><th>Qty</th><th>Reason</th><th>By / Date</th></tr></thead>
              <tbody>
                ${state.medicineTransfers.map((t) => `
                  <tr>
                    <td><strong>${esc(t.id)}</strong></td>
                    <td><strong>${esc(t.medicineName)}</strong></td>
                    <td>${esc(MHMS.Data.getHospitalName(t.fromHospitalId))}</td>
                    <td>${esc(MHMS.Data.getHospitalName(t.toHospitalId))}</td>
                    <td><strong>${t.quantity}</strong> ${esc(t.unit)}</td>
                    <td>${esc(t.reason)}</td>
                    <td>${esc(t.transferredBy)}<div style="font-size:0.73rem;color:var(--slate-500);">${esc(t.date)}</div></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;

    container.querySelector('#addMedBtn').addEventListener('click', () => openMedicineForm(null));
    container.querySelector('#transferMedBtn').addEventListener('click', () => openTransferMedicineModal(null));

    container.querySelectorAll('[data-ptab]').forEach((b) => {
      b.addEventListener('click', () => { viewState.tab = b.getAttribute('data-ptab'); render(container); });
    });

    const searchEl = container.querySelector('#medSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        viewState.search = e.target.value;
        render(container);
        const r = container.querySelector('#medSearchInput');
        if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
      });
    }
    const catSel = container.querySelector('#medCatFilter');
    if (catSel) catSel.addEventListener('change', (e) => { viewState.categoryFilter = e.target.value; render(container); });
    const alSel = container.querySelector('#medAlertFilter');
    if (alSel) alSel.addEventListener('change', (e) => { viewState.alertFilter = e.target.value; render(container); });

    container.querySelectorAll('[data-msort]').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.getAttribute('data-msort');
        if (viewState.sortKey === k) viewState.sortDir = viewState.sortDir === 'asc' ? 'desc' : 'asc';
        else { viewState.sortKey = k; viewState.sortDir = 'asc'; }
        render(container);
      });
    });

    container.querySelectorAll('[data-restock-med]').forEach((b) => b.addEventListener('click', () => quickRestock(b.getAttribute('data-restock-med'))));
    container.querySelectorAll('[data-tr-med]').forEach((b) => b.addEventListener('click', () => openTransferMedicineModal(b.getAttribute('data-tr-med'))));
    container.querySelectorAll('[data-edit-med]').forEach((b) => {
      b.addEventListener('click', () => {
        const med = state.medicines.find((x) => x.id === b.getAttribute('data-edit-med'));
        openMedicineForm(med);
      });
    });
    container.querySelectorAll('[data-del-med]').forEach((b) => b.addEventListener('click', () => deleteMedicine(b.getAttribute('data-del-med'))));
  }

  window.MHMS.Pharmacy = { render };
})();
