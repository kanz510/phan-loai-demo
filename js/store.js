// Shared state store (localStorage, offline demo only - no Supabase)
window.DemoStore = (function () {
  const ORDERS_KEY = "may_demo_orders_v05";
  const SETTINGS_KEY = "may_demo_settings_v03";

  const DEFAULT_SETTINGS = {
    accent: "#0a84ff",
    accentRgb: "10, 132, 255",
    uiStyle: "liquid", // 'liquid' | 'default'
    statsFrom: "2026-11-13",
    commissionByDate: false,
    emKemVisible: true,
    demoLoggedIn: true,
    demoUsername: "may"
  };

  function cloneSampleOrders() {
    return (window.SAMPLE_ORDERS || []).map(function (o) {
      return Object.assign({}, o);
    });
  }

  function loadOrders() {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      if (!raw) {
        const init = cloneSampleOrders();
        saveOrders(init);
        return init;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : cloneSampleOrders();
    } catch (e) {
      return cloneSampleOrders();
    }
  }

  function saveOrders(list) {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function resetOrders() {
    const fresh = cloneSampleOrders();
    saveOrders(fresh);
    return fresh;
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return Object.assign({}, DEFAULT_SETTINGS);
      return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings(next) {
    const merged = Object.assign({}, loadSettings(), next);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    } catch (e) {}
    applySettingsToDom(merged);
    return merged;
  }

  function applySettingsToDom(s) {
    const root = document.documentElement;
    root.style.setProperty("--accent", s.accent);
    root.style.setProperty("--accent-rgb", s.accentRgb);
    root.style.setProperty("--accent-soft", "rgba(" + s.accentRgb + ", 0.14)");
    if (document.body) {
      document.body.classList.toggle("theme-default", s.uiStyle === "default");
    }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(num) {
    return Number(num || 0).toLocaleString("vi-VN") + "₫";
  }

  function formatDateVi(iso) {
    if (!iso || iso.indexOf("-") === -1) return iso || "";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function computeStats(orders) {
    let totalAmount = 0;
    let delivered = 0;
    let pending = 0;
    let cancelled = 0;
    let commissionReceived = 0;
    let commissionExpected = 0;

    orders.forEach(function (o) {
      const amt = Number(o.amount || 0);
      const comm = Number(o.commission || 0);
      if (o.status === "Đã hủy") {
        cancelled += 1;
        return;
      }
      totalAmount += amt;
      if (o.status === "Đã giao") delivered += 1;
      else pending += 1;
      commissionReceived += comm;
      commissionExpected += Math.round(amt * 0.14);
    });

    return {
      totalOrders: orders.length,
      totalAmount: totalAmount,
      delivered: delivered,
      pending: pending,
      cancelled: cancelled,
      commissionReceived: commissionReceived,
      commissionExpected: Math.max(commissionExpected, commissionReceived)
    };
  }

  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function csvEscape(val) {
    return '"' + String(val == null ? "" : val).replace(/"/g, '""') + '"';
  }

  function exportCsv(orders) {
    const header = ["Mã đơn", "Ngày tạo", "Tên khách", "Hàng mua", "Thanh toán", "Số tiền", "Hoa hồng đã nhận", "Trạng thái", "Ghi chú"];
    const rows = orders.map(function (o) {
      return [
        csvEscape(o.id),
        csvEscape(o.date),
        csvEscape(o.customer),
        csvEscape(o.items),
        csvEscape(o.payment),
        csvEscape(o.amount),
        csvEscape(o.commission || 0),
        csvEscape(o.status),
        csvEscape(o.note || "")
      ].join(",");
    });
    const csv = "\uFEFF" + [header.map(csvEscape).join(",")].concat(rows).join("\r\n");
    downloadBlob(csv, "don-hang-may-demo.csv", "text/csv;charset=utf-8;");
  }

  function exportJson(orders) {
    downloadBlob(JSON.stringify(orders, null, 2), "don-hang-may-demo.json", "application/json;charset=utf-8;");
  }

  function renderOrderCard(o, isExpanded, isSelected) {
    const badgeClass =
      o.status === "Đã giao" ? "is-delivered" :
      o.status === "Đã hủy" ? "is-cancelled" : "is-pending";
    const toggleText = isExpanded ? "Thu gọn ▴" : "Mở rộng ▾";
    const nextStatusText = o.status === "Đã giao" ? "Đánh dấu Chưa giao" : "Đánh dấu Đã giao";

    return (
      '<article class="order-card glass-card-lite ' + (isExpanded ? "is-expanded" : "") + '" data-id="' + escapeHtml(o.id) + '">' +
        '<div class="order-summary" data-toggle="' + escapeHtml(o.id) + '">' +
          '<div class="order-top-line">' +
            '<div class="order-left">' +
              '<label class="order-check-target"><input type="checkbox" class="order-check" data-check="' + escapeHtml(o.id) + '" ' + (isSelected ? "checked" : "") + ' aria-label="Chọn đơn ' + escapeHtml(o.customer) + '"></label>' +
              '<div class="order-customer">' + escapeHtml(o.customer) + '</div>' +
            '</div>' +
            '<span class="status-badge ' + badgeClass + '">' + escapeHtml(o.status) + '</span>' +
          '</div>' +
          '<div class="order-items-preview">' + escapeHtml(o.items) + '</div>' +
          '<div class="order-bottom-line">' +
            '<div class="order-meta-left">' +
              '<span class="payment-pill">' + escapeHtml(o.payment) + '</span>' +
              '<span class="order-amount">' + formatCurrency(o.amount) + '</span>' +
            '</div>' +
            '<button type="button" class="expand-toggle" data-toggle-btn="' + escapeHtml(o.id) + '" aria-expanded="' + String(isExpanded) + '">' + toggleText + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="order-details" ' + (isExpanded ? "" : "hidden") + '>' +
          '<div class="details-grid">' +
            '<div class="detail-field"><div class="detail-field-label">Ngày tạo</div><div class="detail-field-value">' + escapeHtml(formatDateVi(o.date)) + '</div></div>' +
            '<div class="detail-field"><div class="detail-field-label">Thanh toán</div><div class="detail-field-value">' + escapeHtml(o.payment) + '</div></div>' +
            '<div class="detail-field"><div class="detail-field-label">Số tiền</div><div class="detail-field-value">' + formatCurrency(o.amount) + '</div></div>' +
            '<div class="detail-field"><div class="detail-field-label">Hoa hồng đã nhận</div><div class="detail-field-value">' + formatCurrency(o.commission || 0) + '</div></div>' +
            '<div class="detail-field is-wide"><div class="detail-field-label">Món đã mua</div><div class="detail-field-value">' + escapeHtml(o.items) + '</div></div>' +
            '<div class="detail-field is-wide"><div class="detail-field-label">Ghi chú</div><div class="detail-field-value">' + (o.note ? escapeHtml(o.note) : "Không có ghi chú") + '</div></div>' +
          '</div>' +
          '<div class="order-card-actions">' +
            '<button type="button" class="glass-pill" data-card-act="toggle-status" data-id="' + escapeHtml(o.id) + '">' + nextStatusText + '</button>' +
            '<button type="button" class="glass-pill" data-card-act="edit" data-id="' + escapeHtml(o.id) + '">Sửa</button>' +
            '<button type="button" class="glass-pill" data-card-act="cancel-order" data-id="' + escapeHtml(o.id) + '">Hủy đơn</button>' +
            '<button type="button" class="glass-pill btn-danger-outline" data-card-act="delete" data-id="' + escapeHtml(o.id) + '">Xóa</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  applySettingsToDom(loadSettings());

  return {
    isUnreceived: function (order) { return order.status !== "Đã hủy" && Number(order.commission || 0) === 0; },
    loadOrders: loadOrders,
    saveOrders: saveOrders,
    resetOrders: resetOrders,
    loadSettings: loadSettings,
    saveSettings: saveSettings,
    applySettingsToDom: applySettingsToDom,
    escapeHtml: escapeHtml,
    formatCurrency: formatCurrency,
    formatDateVi: formatDateVi,
    computeStats: computeStats,
    exportCsv: exportCsv,
    exportJson: exportJson,
    renderOrderCard: renderOrderCard
  };
})();
