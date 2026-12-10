// Shared shell across 4 pages: header, sticky nav + search, theme picker, bottom sheet, modals & Em Kem bubble
window.DemoShell = (function () {
  let toastTimer = null;
  let pendingDeleteIds = [];
  let deleteConfirmCallback = null;
  let editSaveCallback = null;
  let activeOrdersProvider = function () { return window.DemoStore.loadOrders(); };
  let activeSelectedProvider = function () { return []; };
  let activeDeleteHandler = null;

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2400);
  }

  function injectSharedOverlays() {
    if (document.getElementById("actionsSheet")) return;
    const html =
      '<button type="button" id="emKemFab" class="em-kem-fab glass-surface theme-glow" aria-label="Mở trò chuyện với Em Kem">' +
        '<img src="./assets/em-kem-poodle.webp" alt="Em Kem" width="36" height="36">' +
        '<span>Em Kem</span>' +
      '</button>' +
      '<div id="actionsBackdrop" class="sheet-backdrop" hidden></div>' +
      '<section id="actionsSheet" class="bottom-sheet glass-surface theme-glow" role="dialog" aria-modal="true" aria-label="Menu thao tác" hidden>' +
        '<div class="sheet-grabber" aria-hidden="true"></div>' +
        '<h2 class="sheet-title">Thao tác nhanh</h2>' +
        '<div class="sheet-list">' +
          '<button type="button" class="sheet-item" data-action="copy"><span>Copy tóm tắt danh sách</span><span aria-hidden="true">⌘C</span></button>' +
          '<button type="button" class="sheet-item" data-action="share"><span>Share danh sách</span><span aria-hidden="true">↗</span></button>' +
          '<button type="button" class="sheet-item" data-action="export-csv"><span>Export CSV (Excel)</span><span aria-hidden="true">CSV</span></button>' +
          '<button type="button" class="sheet-item" data-action="export-json"><span>Export JSON</span><span aria-hidden="true">JSON</span></button>' +
          '<div class="menu-divider"></div>' +
          '<button type="button" class="sheet-item is-danger" data-action="delete"><span>Delete (Xóa đơn đã chọn)</span><span aria-hidden="true">✕</span></button>' +
        '</div>' +
        '<button type="button" id="closeSheetBtn" class="glass-pill sheet-cancel">Đóng</button>' +
      '</section>' +
      '<dialog id="confirmDeleteModal" class="glass-modal liquid-dialog" aria-labelledby="confirmDeleteTitle">' +
        '<div class="modal-header"><h2 id="confirmDeleteTitle">Xác nhận xóa đơn hàng</h2></div>' +
        '<div id="confirmDeleteBody" class="confirm-delete-body"></div>' +
        '<div class="modal-footer">' +
          '<button type="button" id="cancelDeleteBtn" class="glass-pill">Hủy</button>' +
          '<button type="button" id="confirmDeleteBtn" class="glass-pill is-danger-solid">Xóa chắc chắn</button>' +
        '</div>' +
      '</dialog>' +
      '<dialog id="editOrderModal" class="glass-modal liquid-dialog" aria-labelledby="editModalTitle">' +
        '<form id="editOrderForm" method="dialog">' +
          '<div class="modal-header">' +
            '<h2 id="editModalTitle">Sửa đơn hàng</h2>' +
            '<button type="button" id="closeEditModalBtn" class="glass-pill" style="min-height:44px;">Đóng</button>' +
          '</div>' +
          '<div class="form-grid">' +
            '<div class="form-field"><label for="editCustomer">Tên khách *</label><input id="editCustomer" type="text" required></div>' +
            '<div class="form-field"><label for="editItems">Hàng mua *</label><textarea id="editItems" rows="2" required></textarea></div>' +
            '<div class="form-row-2">' +
              '<div class="form-field"><label for="editPriceK">Số tiền (nghìn ₫) *</label><input id="editPriceK" type="number" step="0.001" min="0" required><p class="form-hint">340 = 340.000₫</p></div>' +
              '<div class="form-field"><label for="editCommK">Hoa hồng (nghìn ₫)</label><input id="editCommK" type="number" step="0.001" min="0" value="0"></div>' +
            '</div>' +
            '<div class="form-row-2">' +
              '<div class="form-field"><label for="editPayment">Thanh toán</label><select id="editPayment"><option>COD</option><option>CK</option><option>Ví MoMo</option><option>Thẻ</option><option>Tiền mặt</option><option>Chưa rõ</option></select></div>' +
              '<div class="form-field"><label for="editStatus">Trạng thái</label><select id="editStatus"><option>Chưa giao</option><option>Đã giao</option><option>Đã hủy</option><option>Chưa rõ</option></select></div>' +
            '</div>' +
            '<div class="form-field"><label for="editNote">Ghi chú</label><input id="editNote" type="text" placeholder="Quà tặng, thời gian giao..."></div>' +
          '</div>' +
          '<div class="modal-footer">' +
            '<button type="button" id="cancelEditModalBtn" class="glass-pill">Hủy</button>' +
            '<button type="submit" class="glass-pill is-primary">Lưu thay đổi</button>' +
          '</div>' +
        '</form>' +
      '</dialog>' +
      '<dialog id="emKemModal" class="glass-modal liquid-dialog" aria-labelledby="emKemModalTitle">' +
        '<div class="modal-header">' +
          '<h2 id="emKemModalTitle">Trò chuyện với Em Kem</h2>' +
          '<button type="button" id="closeEmKemBtn" class="glass-pill">Đóng</button>' +
        '</div>' +
        '<div class="confirm-delete-body">' +
          '<div class="confirm-order-box">' +
            '<strong>Em Kem Poodle</strong>' +
            '<span>Gâu! Em Kem đang ở chế độ Demo local. May muốn xem nhanh đơn chưa giao hay thống kê hôm nay ạ?</span>' +
          '</div>' +
          '<div class="modal-footer" style="justify-content:flex-start;flex-wrap:wrap;">' +
            '<a class="glass-pill is-primary" href="./orders.html?status=Chưa%20giao">Xem đơn Chưa giao</a>' +
            '<a class="glass-pill" href="./order.html">+ Thêm đơn mới</a>' +
          '</div>' +
        '</div>' +
      '</dialog>' +
      '<div id="toast" class="toast glass-surface theme-glow" role="status" aria-live="polite"></div>';

    document.body.insertAdjacentHTML("beforeend", html);
  }

  function initThemePicker() {
    const wrap = document.getElementById("themePickerWrap");
    const btn = document.getElementById("themeBtn");
    const popover = document.getElementById("themePopover");
    const swatches = document.getElementById("themeSwatches");
    if (!wrap || !btn || !popover || !swatches) return;

    const current = window.DemoStore.loadSettings();
    swatches.querySelectorAll(".swatch-btn").forEach(function (el) {
      el.classList.toggle("is-selected", el.getAttribute("data-accent") === current.accent);
    });

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      const willOpen = popover.hidden;
      popover.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
    });

    swatches.addEventListener("click", function (e) {
      const sw = e.target.closest(".swatch-btn");
      if (!sw) return;
      const accent = sw.getAttribute("data-accent");
      const rgb = sw.getAttribute("data-rgb");
      window.DemoStore.saveSettings({ accent: accent, accentRgb: rgb });
      swatches.querySelectorAll(".swatch-btn").forEach(function (el) {
        el.classList.toggle("is-selected", el === sw);
      });
      showToast("Đã đổi màu giao diện");
    });

    document.addEventListener("click", function (e) {
      if (!wrap.contains(e.target)) {
        popover.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function initBottomSheet() {
    const btn = document.getElementById("actionsBtn");
    const sheet = document.getElementById("actionsSheet");
    const backdrop = document.getElementById("actionsBackdrop");
    const closeBtn = document.getElementById("closeSheetBtn");
    if (!btn || !sheet) return;

    function openSheet() {
      backdrop.hidden = false;
      sheet.hidden = false;
      btn.setAttribute("aria-expanded", "true");
    }

    function closeSheet() {
      backdrop.hidden = true;
      sheet.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", function () {
      if (sheet.hidden) openSheet();
      else closeSheet();
    });
    backdrop.addEventListener("click", closeSheet);
    closeBtn.addEventListener("click", closeSheet);

    sheet.addEventListener("click", async function (e) {
      const item = e.target.closest("[data-action]");
      if (!item) return;
      const act = item.getAttribute("data-action");
      const orders = activeOrdersProvider();

      if (act === "copy" || act === "share") {
        const total = orders.reduce(function (s, o) { return s + (o.status === "Đã hủy" ? 0 : Number(o.amount || 0)); }, 0);
        const text = "Danh sách (" + orders.length + " đơn · Tổng " + window.DemoStore.formatCurrency(total) + "):\n" +
          orders.map(function (o) {
            return "- " + o.customer + " | " + o.items + " | " + o.payment + " | " + window.DemoStore.formatCurrency(o.amount) + " | " + o.status;
          }).join("\n");
        closeSheet();
        if (act === "share" && navigator.share) {
          try {
            await navigator.share({ title: "Quản lý đơn hàng của May", text: text });
            return;
          } catch (error) {
            if (error.name === "AbortError") return;
          }
        }
        try {
          await navigator.clipboard.writeText(text);
          showToast(act === "share" ? "Đã sao chép nội dung chia sẻ!" : "Đã sao chép tóm tắt " + orders.length + " đơn!");
        } catch {
          showToast("Không thể sao chép nội dung.");
        }
      } else if (act === "export-csv") {
        window.DemoStore.exportCsv(orders);
        showToast("Đã xuất file don-hang-may-demo.csv");
        closeSheet();
      } else if (act === "export-json") {
        window.DemoStore.exportJson(orders);
        showToast("Đã xuất file don-hang-may-demo.json");
        closeSheet();
      } else if (act === "delete") {
        closeSheet();
        const ids = activeSelectedProvider();
        if (!ids || ids.length === 0) {
          showToast("Hãy tick chọn đơn trước khi xóa");
          return;
        }
        requestDeleteConfirmation(ids, function (confirmedIds) {
          if (activeDeleteHandler) activeDeleteHandler(confirmedIds);
        });
      }
    });
  }

  function requestDeleteConfirmation(ids, onConfirm) {
    const modal = document.getElementById("confirmDeleteModal");
    const body = document.getElementById("confirmDeleteBody");
    const orders = window.DemoStore.loadOrders();
    const targets = orders.filter(function (o) { return ids.indexOf(o.id) !== -1; });
    if (targets.length === 0) return;

    pendingDeleteIds = targets.map(function (o) { return o.id; });
    deleteConfirmCallback = onConfirm;

    if (targets.length === 1) {
      const o = targets[0];
      body.innerHTML =
        '<p style="margin:0;">Bạn có chắc chắn muốn xóa đơn hàng này?</p>' +
        '<div class="confirm-order-box">' +
          '<strong>' + window.DemoStore.escapeHtml(o.customer) + '</strong>' +
          '<span>' + window.DemoStore.escapeHtml(o.items) + '</span>' +
          '<strong style="color:var(--danger);">' + window.DemoStore.formatCurrency(o.amount) + '</strong>' +
        '</div>';
    } else {
      const names = targets.slice(0, 3).map(function (o) { return window.DemoStore.escapeHtml(o.customer); }).join(", ");
      const more = targets.length > 3 ? " và " + (targets.length - 3) + " đơn khác" : "";
      body.innerHTML =
        '<p style="margin:0;">Bạn sắp xóa <strong>' + targets.length + ' đơn hàng</strong> đã chọn:</p>' +
        '<div class="confirm-order-box"><span>' + names + more + '</span></div>';
    }
    modal.showModal();
  }

  function openEditModal(orderId, onSaved) {
    const orders = window.DemoStore.loadOrders();
    const target = orders.find(function (o) { return o.id === orderId; });
    if (!target) return;
    editSaveCallback = onSaved;

    const modal = document.getElementById("editOrderModal");
    document.getElementById("editModalTitle").textContent = "Sửa đơn " + target.id;
    document.getElementById("editCustomer").value = target.customer;
    document.getElementById("editItems").value = target.items;
    document.getElementById("editPriceK").value = String(Number(target.amount || 0) / 1000);
    document.getElementById("editCommK").value = String(Number(target.commission || 0) / 1000);
    document.getElementById("editPayment").value = target.payment || "COD";
    document.getElementById("editStatus").value = target.status || "Chưa giao";
    document.getElementById("editNote").value = target.note || "";
    modal.setAttribute("data-edit-id", orderId);
    modal.showModal();
  }

  function initModalsAndEmKem() {
    const delModal = document.getElementById("confirmDeleteModal");
    document.getElementById("cancelDeleteBtn").addEventListener("click", function () {
      pendingDeleteIds = [];
      delModal.close();
    });
    document.getElementById("confirmDeleteBtn").addEventListener("click", function () {
      const ids = pendingDeleteIds.slice();
      pendingDeleteIds = [];
      delModal.close();
      if (ids.length > 0 && deleteConfirmCallback) deleteConfirmCallback(ids);
    });

    const editModal = document.getElementById("editOrderModal");
    document.getElementById("closeEditModalBtn").addEventListener("click", function () { editModal.close(); });
    document.getElementById("cancelEditModalBtn").addEventListener("click", function () { editModal.close(); });
    document.getElementById("editOrderForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const id = editModal.getAttribute("data-edit-id");
      const orders = window.DemoStore.loadOrders();
      const target = orders.find(function (o) { return o.id === id; });
      if (target) {
        target.customer = document.getElementById("editCustomer").value.trim();
        target.items = document.getElementById("editItems").value.trim();
        target.amount = Math.round(Number(document.getElementById("editPriceK").value || 0) * 1000);
        target.commission = Math.round(Number(document.getElementById("editCommK").value || 0) * 1000);
        target.payment = document.getElementById("editPayment").value;
        target.status = document.getElementById("editStatus").value;
        target.note = document.getElementById("editNote").value.trim();
        window.DemoStore.saveOrders(orders);
      }
      editModal.close();
      showToast("Đã cập nhật đơn " + id);
      if (editSaveCallback) editSaveCallback();
    });

    const emKemFab = document.getElementById("emKemFab");
    const emKemModal = document.getElementById("emKemModal");
    const settings = window.DemoStore.loadSettings();
    emKemFab.hidden = !settings.emKemVisible;

    emKemFab.addEventListener("click", function () { emKemModal.showModal(); });
    const openChatBtn = document.getElementById("openEmKemChatBtn");
    if (openChatBtn) {
      openChatBtn.addEventListener("click", function () { emKemModal.showModal(); });
    }
    document.getElementById("closeEmKemBtn").addEventListener("click", function () { emKemModal.close(); });
  }

  function init(options) {
    const opts = options || {};
    if (opts.getOrders) activeOrdersProvider = opts.getOrders;
    if (opts.getSelectedIds) activeSelectedProvider = opts.getSelectedIds;
    if (opts.onDeleteConfirmed) activeDeleteHandler = opts.onDeleteConfirmed;

    injectSharedOverlays();
    initThemePicker();
    initBottomSheet();
    initModalsAndEmKem();
  }

  return {
    init: init,
    showToast: showToast,
    requestDeleteConfirmation: requestDeleteConfirmation,
    openEditModal: openEditModal
  };
})();
