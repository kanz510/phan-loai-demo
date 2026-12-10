// Page logic for orders.html (Đơn hàng: bảng + thẻ mở rộng, phân trang 10 đơn/trang, lọc thời gian, bộ lọc, xuất CSV)
(function () {
  const PAGE_SIZE = 10;
  let orders = window.DemoStore.loadOrders();

  const params = new URLSearchParams(window.location.search);
  let statusFilter = params.get("status") || (params.get("commission") === "unreceived" ? "unreceived" : "all");
  let searchQuery = params.get("q") || "";
  let sortMode = "newest";
  let dateMode = "all";
  let filterMonth = "";
  let filterYear = "";
  let filterFrom = "";
  let filterTo = "";
  let currentPage = 1;
  let expandedOrderId = null;
  const selectedIds = new Set();

  const searchInput = document.getElementById("searchInput");
  const searchClear = document.getElementById("searchClear");
  if (searchInput && searchQuery) {
    searchInput.value = searchQuery;
    if (searchClear) searchClear.hidden = false;
  }

  const filterToggleBtn = document.getElementById("filterToggleBtn");
  const filterPanel = document.getElementById("filterPanel");
  const statusPillsEl = document.getElementById("statusPills");
  const cardsListEl = document.getElementById("ordersCardsList");
  const tableBodyEl = document.getElementById("ordersTableBody");
  const resultSummaryEl = document.getElementById("resultSummary");
  const pageInfoEl = document.getElementById("pageInfo");
  const prevPageBtn = document.getElementById("prevPageBtn");
  const nextPageBtn = document.getElementById("nextPageBtn");

  function getFilteredAndSorted() {
    const q = searchQuery.trim().toLowerCase();
    const list = orders.filter(function (o) {
      if (statusFilter === "unreceived" && !window.DemoStore.isUnreceived(o)) return false;
      if (statusFilter !== "unreceived" && statusFilter !== "all" && o.status !== statusFilter) return false;
      if (q) {
        const hit =
          o.customer.toLowerCase().includes(q) ||
          o.items.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (dateMode === "month") {
        const d = o.date || "";
        if (filterYear && !d.startsWith(filterYear)) return false;
        if (filterMonth && d.slice(5, 7) !== filterMonth) return false;
      } else if (dateMode === "range") {
        if (filterFrom && o.date < filterFrom) return false;
        if (filterTo && o.date > filterTo) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (sortMode === "oldest") return String(a.date).localeCompare(String(b.date));
      if (sortMode === "amount-asc") return Number(a.amount) - Number(b.amount);
      if (sortMode === "amount-desc") return Number(b.amount) - Number(a.amount);
      return String(b.date).localeCompare(String(a.date));
    });
    return list;
  }

  function renderTableRow(o) {
    const badgeClass =
      o.status === "Đã giao" ? "is-delivered" :
      o.status === "Đã hủy" ? "is-cancelled" : "is-pending";
    const nextStatusText = o.status === "Đã giao" ? "Chưa giao" : "Đã giao";

    return (
      '<tr data-id="' + window.DemoStore.escapeHtml(o.id) + '">' +
        '<td><strong>' + window.DemoStore.escapeHtml(o.customer) + '</strong><br><small style="color:var(--muted);">' + window.DemoStore.escapeHtml(o.items) + '</small></td>' +
        '<td>' + window.DemoStore.escapeHtml(window.DemoStore.formatDateVi(o.date)) + '</td>' +
        '<td>' + window.DemoStore.escapeHtml(o.payment) + '</td>' +
        '<td><strong>' + window.DemoStore.formatCurrency(o.amount) + '</strong></td>' +
        '<td>' + window.DemoStore.formatCurrency(o.commission || 0) + '</td>' +
        '<td><span class="status-badge ' + badgeClass + '">' + window.DemoStore.escapeHtml(o.status) + '</span></td>' +
        '<td>' + window.DemoStore.escapeHtml(o.note || "—") + '</td>' +
        '<td><div class="table-actions-cell">' +
          '<button type="button" class="glass-pill" data-card-act="toggle-status" data-id="' + window.DemoStore.escapeHtml(o.id) + '">Đánh dấu ' + nextStatusText + '</button>' +
          '<button type="button" class="glass-pill" data-card-act="edit" data-id="' + window.DemoStore.escapeHtml(o.id) + '">Sửa</button>' +
          '<button type="button" class="glass-pill" data-card-act="cancel-order" data-id="' + window.DemoStore.escapeHtml(o.id) + '">Hủy đơn</button>' +
          '<button type="button" class="glass-pill btn-danger-outline" data-card-act="delete" data-id="' + window.DemoStore.escapeHtml(o.id) + '">Xóa</button>' +
        '</div></td>' +
      '</tr>'
    );
  }

  function render() {
    const filtered = getFilteredAndSorted();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);
    const totalMoney = filtered.reduce(function (s, o) {
      return s + (o.status === "Đã hủy" ? 0 : Number(o.amount || 0));
    }, 0);

    resultSummaryEl.textContent = filtered.length + " đơn · Tổng " + window.DemoStore.formatCurrency(totalMoney);
    pageInfoEl.textContent = "Trang " + currentPage + " / " + totalPages;
    prevPageBtn.disabled = currentPage <= 1;
    nextPageBtn.disabled = currentPage >= totalPages;

    statusPillsEl.querySelectorAll("[data-status]").forEach(function (el) {
      const key = el.dataset.status;
      const count = orders.filter(o => key === "all" || (key === "unreceived" ? window.DemoStore.isUnreceived(o) : o.status === key)).length;
      el.textContent = (key === "all" ? "Tất cả" : key === "unreceived" ? "Chưa Hoa Hồng" : key) + " " + count;
      el.classList.toggle("is-active", el.getAttribute("data-status") === statusFilter);
    });

    document.getElementById("deliveryFilter").value = statusFilter === "unreceived" ? "all" : statusFilter;
    if (pageItems.length === 0) {
      cardsListEl.innerHTML = '<div class="empty-state glass-card-lite">Không có đơn hàng nào khớp bộ lọc.</div>';
      tableBodyEl.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:24px;">Không có đơn hàng nào khớp bộ lọc.</td></tr>';
      return;
    }

    cardsListEl.innerHTML = pageItems.map(function (o) {
      return window.DemoStore.renderOrderCard(o, o.id === expandedOrderId, selectedIds.has(o.id));
    }).join("");
    tableBodyEl.innerHTML = pageItems.map(renderTableRow).join("");
  }

  function handleActionClick(e) {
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
          render();
          window.DemoShell.showToast("Đã chuyển sang " + t.status);
        }
      } else if (act === "cancel-order") {
        const t = orders.find(function (o) { return o.id === id; });
        if (t) {
          t.status = "Đã hủy";
          window.DemoStore.saveOrders(orders);
          render();
          window.DemoShell.showToast("Đã chuyển đơn sang Đã hủy");
        }
      } else if (act === "edit") {
        window.DemoShell.openEditModal(id, function () {
          orders = window.DemoStore.loadOrders();
          render();
        });
      } else if (act === "delete") {
        window.DemoShell.requestDeleteConfirmation([id], function (ids) {
          orders = orders.filter(function (o) { return ids.indexOf(o.id) === -1; });
          window.DemoStore.saveOrders(orders);
          selectedIds.delete(id);
          if (expandedOrderId === id) expandedOrderId = null;
          render();
          window.DemoShell.showToast("Đã xóa 1 đơn hàng");
        });
      }
      return;
    }

    const toggleEl = e.target.closest("[data-toggle], [data-toggle-btn]");
    if (toggleEl) {
      const id = toggleEl.getAttribute("data-toggle") || toggleEl.getAttribute("data-toggle-btn");
      expandedOrderId = expandedOrderId === id ? null : id;
      render();
    }
  }

  cardsListEl.addEventListener("click", handleActionClick);
  tableBodyEl.addEventListener("click", handleActionClick);

  statusPillsEl.addEventListener("click", function (e) {
    const pill = e.target.closest("[data-status]");
    if (!pill) return;
    statusFilter = pill.getAttribute("data-status");
    currentPage = 1;
    render();
  });

  document.getElementById("deliveryFilter").onchange = function () { statusFilter = this.value; currentPage = 1; render(); };

  filterToggleBtn.addEventListener("click", function () {
    filterPanel.hidden = !filterPanel.hidden;
    filterToggleBtn.classList.toggle("is-active", !filterPanel.hidden);
  });

  document.getElementById("fSort").addEventListener("change", function (e) {
    sortMode = e.target.value;
    currentPage = 1;
    render();
  });

  document.getElementById("fDateMode").addEventListener("change", function (e) {
    dateMode = e.target.value;
    document.getElementById("monthFilterBox").hidden = dateMode !== "month";
    document.getElementById("rangeFilterBox").hidden = dateMode !== "range";
    currentPage = 1;
    render();
  });

  document.getElementById("fMonth").addEventListener("change", function (e) { filterMonth = e.target.value; currentPage = 1; render(); });
  document.getElementById("fYear").addEventListener("input", function (e) { filterYear = e.target.value.trim(); currentPage = 1; render(); });
  document.getElementById("fFrom").addEventListener("change", function (e) { filterFrom = e.target.value; currentPage = 1; render(); });
  document.getElementById("fTo").addEventListener("change", function (e) { filterTo = e.target.value; currentPage = 1; render(); });

  document.getElementById("exportAllCsvBtn").addEventListener("click", function () {
    const list = getFilteredAndSorted();
    window.DemoStore.exportCsv(list);
    window.DemoShell.showToast("Đã xuất " + list.length + " đơn ra file CSV");
  });

  prevPageBtn.addEventListener("click", function () {
    if (currentPage > 1) { currentPage -= 1; render(); }
  });
  nextPageBtn.addEventListener("click", function () {
    currentPage += 1;
    render();
  });

  window.DemoShell.init({
    getOrders: getFilteredAndSorted,
    getSelectedIds: function () { return Array.from(selectedIds); },
    onDeleteConfirmed: function (ids) {
      orders = orders.filter(function (o) { return ids.indexOf(o.id) === -1; });
      window.DemoStore.saveOrders(orders);
      ids.forEach(function (id) { selectedIds.delete(id); });
      if (ids.indexOf(expandedOrderId) !== -1) expandedOrderId = null;
      render();
      window.DemoShell.showToast("Đã xóa " + ids.length + " đơn hàng");
    }
  });

  window.initSearchWidget({
    getOrders: function () { return orders; },
    onSearchChange: function (q) {
      searchQuery = q;
      currentPage = 1;
      render();
    }
  });

  render();
})();
