// Page logic for index.html (Tổng quan)
(function () {
  let orders = window.DemoStore.loadOrders();
  const notifications = (window.SAMPLE_NOTIFICATIONS || []).slice();
  let searchQuery = "";
  let expandedOrderId = null;
  const selectedIds = new Set();
  let notiExpanded = false;

  const notiSectionEl = document.getElementById("notiSection");
  const notiStackEl = document.getElementById("notiStack");
  const quickListEl = document.getElementById("indexOrdersList");

  function getFiltered() {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(function (o) {
      return (
        o.customer.toLowerCase().includes(q) ||
        o.items.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q)
      );
    });
  }

  function renderStats() {
    const filtered = getFiltered();
    const s = window.DemoStore.computeStats(filtered);
    const settings = window.DemoStore.loadSettings();

    document.getElementById("statsRangeBadge").textContent = "Từ " + window.DemoStore.formatDateVi(settings.statsFrom);
    document.getElementById("statTotalOrders").textContent = String(s.totalOrders);
    document.getElementById("statTotalAmount").textContent = window.DemoStore.formatCurrency(s.totalAmount);
    document.getElementById("statDelivered").textContent = String(s.delivered);
    document.getElementById("statPending").textContent = String(s.pending);
    document.getElementById("statCancelled").textContent = String(s.cancelled);
    document.getElementById("statCommission").textContent = window.DemoStore.formatCurrency(s.commissionReceived);
    document.getElementById("statCommissionExpected").textContent = "Tổng hoa hồng dự kiến: " + window.DemoStore.formatCurrency(s.commissionExpected);
  }

  function renderNotifications() {
    if (notifications.length === 0) {
      notiSectionEl.hidden = true;
      notiStackEl.innerHTML = "";
      return;
    }
    notiSectionEl.hidden = false;
    const list = notiExpanded ? notifications : notifications.slice(0, 1);
    const cardsHtml = list.map(function (n) {
      return (
        '<div class="noti-card glass-surface">' +
          '<div><strong>' + window.DemoStore.escapeHtml(n.title) + '</strong> · <span>' + window.DemoStore.escapeHtml(n.detail) + '</span></div>' +
          '<small style="color:var(--muted);white-space:nowrap;">' + window.DemoStore.escapeHtml(n.time) + '</small>' +
        '</div>'
      );
    }).join("");

    let pill = "";
    if (notifications.length > 1) {
      pill =
        '<div class="noti-summary-pill glass-card-lite">' +
          '<span>' + (notiExpanded ? "Đang hiện đủ " + notifications.length + " thông báo" : "Còn " + (notifications.length - 1) + " thông báo mới khác") + '</span>' +
          '<span>' + (notiExpanded ? "Thu gọn ▴" : "Chạm để mở ▾") + '</span>' +
        '</div>';
    }
    notiStackEl.innerHTML = cardsHtml + pill;
  }

  function renderQuickOrders() {
    const filtered = getFiltered();
    renderStats();

    if (filtered.length === 0) {
      quickListEl.innerHTML = '<div class="empty-state glass-card-lite">Không tìm thấy đơn hàng phù hợp.</div>';
      return;
    }

    const slice = searchQuery.trim() ? filtered : filtered.slice(0, 6);
    quickListEl.innerHTML = slice.map(function (o) {
      return window.DemoStore.renderOrderCard(o, o.id === expandedOrderId, selectedIds.has(o.id));
    }).join("");
  }

  notiStackEl.addEventListener("click", function () {
    if (notifications.length <= 1) return;
    notiExpanded = !notiExpanded;
    notiStackEl.setAttribute("aria-expanded", String(notiExpanded));
    renderNotifications();
  });

  quickListEl.addEventListener("click", function (e) {
    const check = e.target.closest("[data-check]");
    if (check) {
      e.stopPropagation();
      const id = check.getAttribute("data-check");
      if (check.checked) selectedIds.add(id);
      else selectedIds.delete(id);
      return;
    }

    if (e.target.closest(".order-check-target")) return;

    const actBtn = e.target.closest("[data-card-act]");
    if (actBtn) {
      e.stopPropagation();
      const id = actBtn.getAttribute("data-id");
      const act = actBtn.getAttribute("data-card-act");
      if (act === "toggle-status") {
        const t = orders.find(function (o) { return o.id === id; });
        if (t) {
          t.status = t.status === "Đã giao" ? "Chưa giao" : "Đã giao";
          window.DemoStore.saveOrders(orders);
          renderQuickOrders();
          window.DemoShell.showToast("Đã chuyển sang " + t.status);
        }
      } else if (act === "cancel-order") {
        const t = orders.find(function (o) { return o.id === id; });
        if (t) {
          t.status = "Đã hủy";
          window.DemoStore.saveOrders(orders);
          renderQuickOrders();
          window.DemoShell.showToast("Đã chuyển đơn sang Đã hủy");
        }
      } else if (act === "edit") {
        window.DemoShell.openEditModal(id, function () {
          orders = window.DemoStore.loadOrders();
          renderQuickOrders();
        });
      } else if (act === "delete") {
        window.DemoShell.requestDeleteConfirmation([id], function (ids) {
          orders = orders.filter(function (o) { return ids.indexOf(o.id) === -1; });
          window.DemoStore.saveOrders(orders);
          selectedIds.delete(id);
          if (expandedOrderId === id) expandedOrderId = null;
          renderQuickOrders();
          window.DemoShell.showToast("Đã xóa 1 đơn hàng");
        });
      }
      return;
    }

    const toggleEl = e.target.closest("[data-toggle], [data-toggle-btn]");
    if (toggleEl) {
      const id = toggleEl.getAttribute("data-toggle") || toggleEl.getAttribute("data-toggle-btn");
      expandedOrderId = expandedOrderId === id ? null : id;
      renderQuickOrders();
    }
  });

  window.DemoShell.init({
    getOrders: getFiltered,
    getSelectedIds: function () { return Array.from(selectedIds); },
    onDeleteConfirmed: function (ids) {
      orders = orders.filter(function (o) { return ids.indexOf(o.id) === -1; });
      window.DemoStore.saveOrders(orders);
      ids.forEach(function (id) { selectedIds.delete(id); });
      if (ids.indexOf(expandedOrderId) !== -1) expandedOrderId = null;
      renderQuickOrders();
      window.DemoShell.showToast("Đã xóa " + ids.length + " đơn hàng");
    }
  });

  window.initSearchWidget({
    getOrders: function () { return orders; },
    onSearchChange: function (q) {
      searchQuery = q;
      renderQuickOrders();
    }
  });

  renderNotifications();
  renderQuickOrders();
})();
