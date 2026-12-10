(function () {
  function renderStats() {
    const filtered = window.DemoStore.loadOrders();
    const s = window.DemoStore.computeStats(filtered);
    document.getElementById("unreceivedCount").textContent = filtered.filter(window.DemoStore.isUnreceived).length + " đơn";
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

  window.DemoShell.init({getOrders: window.DemoStore.loadOrders});
  const search = document.getElementById("searchInput");
  search.addEventListener("keydown", function (event) {
    if (event.key === "Enter") location.href = "./orders.html?q=" + encodeURIComponent(search.value);
  });
  window.addEventListener("pageshow", renderStats);
  renderStats();
})();
