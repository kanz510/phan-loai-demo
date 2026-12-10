// Core app state, rendering, CRUD modal, theme picker & stacked notifications
(function () {
  let orders = (window.SAMPLE_ORDERS || []).map(function (item) {
    return Object.assign({}, item);
  });
  let notifications = (window.SAMPLE_NOTIFICATIONS || []).slice();

  let currentFilter = "all"; // 'all' | 'delivered' | 'pending'
  let searchQuery = "";
  let expandedOrderId = null;
  let selectedIds = new Set();
  let editingId = null;

  const ordersListEl = document.getElementById("ordersList");
  const filterPillsEl = document.getElementById("filterPills");
  const resultCountEl = document.getElementById("resultCount");
  const overviewSubtitleEl = document.getElementById("overviewSubtitle");
  const statTotalOrdersEl = document.getElementById("statTotalOrders");
  const statTotalAmountEl = document.getElementById("statTotalAmount");
  const statDeliveredEl = document.getElementById("statDelivered");
  const statPendingEl = document.getElementById("statPending");

  const orderModal = document.getElementById("orderModal");
  const orderForm = document.getElementById("orderForm");
  const modalTitleEl = document.getElementById("modalTitle");
  const fieldCustomer = document.getElementById("fieldCustomer");
  const fieldItems = document.getElementById("fieldItems");
  const fieldPayment = document.getElementById("fieldPayment");
  const fieldAmount = document.getElementById("fieldAmount");
  const fieldStatus = document.getElementById("fieldStatus");

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(num) {
    return Number(num || 0).toLocaleString("vi-VN") + "đ";
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  function getFilteredOrders() {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter(function (o) {
      if (currentFilter === "delivered" && !o.delivered) return false;
      if (currentFilter === "pending" && o.delivered) return false;
      if (q) {
        const hit =
          o.customer.toLowerCase().includes(q) ||
          o.items.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }

  function updateOverview(filtered) {
    const totalAmount = filtered.reduce(function (sum, o) { return sum + Number(o.amount || 0); }, 0);
    const deliveredCount = filtered.filter(function (o) { return o.delivered; }).length;
    const pendingCount = filtered.length - deliveredCount;

    statTotalOrdersEl.textContent = String(filtered.length);
    statTotalAmountEl.textContent = formatCurrency(totalAmount);
    statDeliveredEl.textContent = String(deliveredCount);
    statPendingEl.textContent = String(pendingCount);

    const filterLabel =
      currentFilter === "delivered" ? "Đã giao" :
      currentFilter === "pending" ? "Chưa giao" : "Tất cả đơn";
    overviewSubtitleEl.textContent = searchQuery.trim()
      ? filterLabel + ' · Lọc "' + searchQuery.trim() + '"'
      : filterLabel;
    resultCountEl.textContent = filtered.length + " đơn hàng";
  }

  function renderOrders() {
    const filtered = getFilteredOrders();
    updateOverview(filtered);

    if (filtered.length === 0) {
      ordersListEl.innerHTML = '<div class="empty-state glass-card-lite">Không có đơn hàng nào khớp bộ lọc hiện tại.</div>';
      return;
    }

    ordersListEl.innerHTML = filtered.map(function (o) {
      const isExpanded = o.id === expandedOrderId;
      const isChecked = selectedIds.has(o.id);
      const badgeClass = o.delivered ? "is-delivered" : "is-pending";
      const badgeText = o.delivered ? "Đã giao" : "Chưa giao";

      return (
        '<article class="order-card glass-card-lite ' + (isExpanded ? "is-expanded" : "") + '" data-id="' + escapeHtml(o.id) + '">' +
          '<div class="order-summary" data-toggle="' + escapeHtml(o.id) + '">' +
            '<div class="order-top-line">' +
              '<div class="order-left">' +
                '<input type="checkbox" class="order-check" data-check="' + escapeHtml(o.id) + '" ' + (isChecked ? "checked" : "") + ' aria-label="Chọn đơn ' + escapeHtml(o.customer) + '">' +
                '<div class="order-customer">' + escapeHtml(o.customer) + '</div>' +
              '</div>' +
              '<span class="status-badge ' + badgeClass + '">' + badgeText + '</span>' +
            '</div>' +
            '<div class="order-bottom-line">' +
              '<div class="order-items-preview">' + escapeHtml(o.items) + '</div>' +
              '<div class="order-amount">' + formatCurrency(o.amount) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="order-details">' +
            '<div class="order-details-inner">' +
              '<div class="details-grid">' +
                '<div class="detail-field"><div class="detail-field-label">Tên khách</div><div class="detail-field-value">' + escapeHtml(o.customer) + '</div></div>' +
                '<div class="detail-field"><div class="detail-field-label">Phương thức thanh toán</div><div class="detail-field-value">' + escapeHtml(o.payment) + '</div></div>' +
                '<div class="detail-field"><div class="detail-field-label">Số tiền &amp; Trạng thái</div><div class="detail-field-value">' + formatCurrency(o.amount) + ' · ' + badgeText + '</div></div>' +
              '</div>' +
              '<div class="detail-field" style="margin-top:10px;"><div class="detail-field-label">Món đã mua</div><div class="detail-field-value">' + escapeHtml(o.items) + '</div></div>' +
              '<div class="order-card-actions">' +
                '<button type="button" class="glass-pill" data-card-act="toggle-status" data-id="' + escapeHtml(o.id) + '">' + (o.delivered ? "Đánh dấu Chưa giao" : "Đánh dấu Đã giao") + '</button>' +
                '<button type="button" class="glass-pill" data-card-act="edit" data-id="' + escapeHtml(o.id) + '">Sửa</button>' +
                '<button type="button" class="glass-pill btn-danger-outline" data-card-act="delete" data-id="' + escapeHtml(o.id) + '">Xóa</button>' +
                '<button type="button" class="glass-pill" data-card-act="collapse" data-id="' + escapeHtml(o.id) + '">Thu gọn</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join("");
  }

  // Click trên danh sách đơn (mở/thu gọn, checkbox, sửa, xóa, đổi trạng thái)
  ordersListEl.addEventListener("click", function (e) {
    const check = e.target.closest("[data-check]");
    if (check) {
      e.stopPropagation();
      const id = check.getAttribute("data-check");
      if (check.checked) selectedIds.add(id);
      else selectedIds.delete(id);
      return;
    }

    const actBtn = e.target.closest("[data-card-act]");
    if (actBtn) {
      e.stopPropagation();
      const id = actBtn.getAttribute("data-id");
      const act = actBtn.getAttribute("data-card-act");
      if (act === "toggle-status") {
        const target = orders.find(function (o) { return o.id === id; });
        if (target) {
          target.delivered = !target.delivered;
          renderOrders();
          showToast(target.delivered ? "Đã chuyển sang Đã giao" : "Đã chuyển sang Chưa giao");
        }
      } else if (act === "edit") {
        openEditModal(id);
      } else if (act === "delete") {
        deleteOrderByIds([id]);
      } else if (act === "collapse") {
        expandedOrderId = null;
        renderOrders();
      }
      return;
    }

    const summary = e.target.closest("[data-toggle]");
    if (summary) {
      const id = summary.getAttribute("data-toggle");
      expandedOrderId = expandedOrderId === id ? null : id;
      renderOrders();
    }
  });

  function deleteOrderByIds(ids) {
    const idSet = new Set(ids);
    const before = orders.length;
    orders = orders.filter(function (o) { return !idSet.has(o.id); });
    ids.forEach(function (id) { selectedIds.delete(id); });
    if (idSet.has(expandedOrderId)) expandedOrderId = null;
    renderOrders();
    showToast("Đã xóa " + (before - orders.length) + " đơn hàng");
  }

  // Bộ lọc Đã giao / Chưa giao
  filterPillsEl.addEventListener("click", function (e) {
    const pill = e.target.closest("[data-filter]");
    if (!pill) return;
    currentFilter = pill.getAttribute("data-filter");
    filterPillsEl.querySelectorAll(".glass-pill").forEach(function (el) {
      el.classList.toggle("is-active", el === pill);
    });
    renderOrders();
  });

  // Modal Thêm / Sửa đơn
  function openAddModal() {
    editingId = null;
    modalTitleEl.textContent = "Thêm đơn hàng mới";
    fieldCustomer.value = "";
    fieldItems.value = "";
    fieldPayment.value = "COD";
    fieldAmount.value = "";
    fieldStatus.value = "false";
    orderModal.showModal();
  }

  function openEditModal(id) {
    const target = orders.find(function (o) { return o.id === id; });
    if (!target) return;
    editingId = id;
    modalTitleEl.textContent = "Sửa đơn " + target.id;
    fieldCustomer.value = target.customer;
    fieldItems.value = target.items;
    fieldPayment.value = target.payment;
    fieldAmount.value = String(target.amount);
    fieldStatus.value = String(target.delivered);
    orderModal.showModal();
  }

  document.getElementById("addOrderBtn").addEventListener("click", openAddModal);
  document.getElementById("closeModalBtn").addEventListener("click", function () { orderModal.close(); });
  document.getElementById("cancelModalBtn").addEventListener("click", function () { orderModal.close(); });

  orderForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const customer = fieldCustomer.value.trim();
    const items = fieldItems.value.trim();
    const payment = fieldPayment.value;
    const amount = Number(fieldAmount.value || 0);
    const delivered = fieldStatus.value === "true";

    if (!customer || !items) return;

    if (editingId) {
      const target = orders.find(function (o) { return o.id === editingId; });
      if (target) {
        target.customer = customer;
        target.items = items;
        target.payment = payment;
        target.amount = amount;
        target.delivered = delivered;
        showToast("Đã cập nhật đơn " + target.id);
      }
    } else {
      const newId = "DH-" + (113 + orders.length);
      orders.unshift({
        id: newId,
        customer: customer,
        items: items,
        payment: payment,
        amount: amount,
        delivered: delivered
      });
      expandedOrderId = newId;
      showToast("Đã thêm đơn mới " + newId);
    }

    orderModal.close();
    renderOrders();
  });

  // Widget 5: Đổi màu theme & glow
  const themeWrap = document.getElementById("themePickerWrap");
  const themeBtn = document.getElementById("themeBtn");
  const themePopover = document.getElementById("themePopover");
  const themeSwatches = document.getElementById("themeSwatches");

  themeBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    const willOpen = themePopover.hidden;
    themePopover.hidden = !willOpen;
    themeBtn.setAttribute("aria-expanded", String(willOpen));
  });

  themeSwatches.addEventListener("click", function (e) {
    const sw = e.target.closest(".swatch-btn");
    if (!sw) return;
    const accent = sw.getAttribute("data-accent");
    const rgb = sw.getAttribute("data-rgb");

    document.documentElement.style.setProperty("--accent", accent);
    document.documentElement.style.setProperty("--accent-rgb", rgb);
    document.documentElement.style.setProperty("--accent-soft", "rgba(" + rgb + ", 0.14)");

    themeSwatches.querySelectorAll(".swatch-btn").forEach(function (el) {
      el.classList.toggle("is-selected", el === sw);
    });
    showToast("Đã đổi màu giao diện");
  });

  document.addEventListener("click", function (e) {
    if (!themeWrap.contains(e.target)) {
      themePopover.hidden = true;
      themeBtn.setAttribute("aria-expanded", "false");
    }
  });

  // Widget 6: Thông báo xếp chồng
  const notiStack = document.getElementById("notiStack");
  function renderNotifications() {
    notiStack.innerHTML = notifications.map(function (n) {
      return (
        '<div class="noti-card glass-surface">' +
          '<div><strong>' + escapeHtml(n.title) + '</strong> · <span>' + escapeHtml(n.detail) + '</span></div>' +
          '<small style="color:var(--muted);white-space:nowrap;">' + escapeHtml(n.time) + '</small>' +
        '</div>'
      );
    }).join("");
  }

  function toggleNotiStack() {
    const expanded = notiStack.classList.toggle("is-expanded");
    notiStack.setAttribute("aria-expanded", String(expanded));
  }
  notiStack.addEventListener("click", toggleNotiStack);
  notiStack.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleNotiStack();
    }
  });

  // Khởi tạo Search & Actions widgets
  window.initSearchWidget({
    getOrders: function () { return orders; },
    onSearchChange: function (q) {
      searchQuery = q;
      renderOrders();
    },
    escapeHtml: escapeHtml,
    formatCurrency: formatCurrency
  });

  window.initActionsWidget({
    getFilteredOrders: getFilteredOrders,
    onDeleteSelected: function () {
      if (selectedIds.size > 0) {
        deleteOrderByIds(Array.from(selectedIds));
      } else if (expandedOrderId) {
        deleteOrderByIds([expandedOrderId]);
      } else {
        showToast("Hãy tick chọn đơn hoặc mở 1 đơn trước khi xóa");
      }
    },
    showToast: showToast,
    formatCurrency: formatCurrency
  });

  renderNotifications();
  renderOrders();
})();
