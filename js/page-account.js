// Page logic for account.html (Tài khoản demo, Phạm vi thống kê, Hoa hồng theo ngày, Giao diện, Em Kem)
(function () {
  let settings = window.DemoStore.loadSettings();

  const authPanel = document.getElementById("authDemoPanel");
  const accountDetailsPanel = document.getElementById("accountDetailsPanel");
  const loginForm = document.getElementById("demoLoginForm");
  const logoutBtn = document.getElementById("demoLogoutBtn");
  const statsFromInput = document.getElementById("statsFromInput");
  const commToggleBtn = document.getElementById("commissionByDateToggle");
  const uiThemeGroup = document.getElementById("uiThemeGroup");
  const emKemToggleBtn = document.getElementById("emKemToggleBtn");
  const emKemStatusEl = document.getElementById("emKemStatusText");

  function syncUi() {
    settings = window.DemoStore.loadSettings();
    authPanel.hidden = settings.demoLoggedIn;
    accountDetailsPanel.hidden = !settings.demoLoggedIn;
    document.getElementById("memberNameText").textContent = "Tài khoản: " + (settings.demoUsername || "may") + " (Demo local)";

    statsFromInput.value = settings.statsFrom || "2026-11-13";

    commToggleBtn.setAttribute("aria-pressed", String(settings.commissionByDate));
    commToggleBtn.classList.toggle("is-active", settings.commissionByDate);
    commToggleBtn.textContent = settings.commissionByDate ? "Đang bật: Tính theo ngày nhận" : "Đang tắt: Tính theo ngày tạo đơn";

    uiThemeGroup.querySelectorAll("[data-ui-style]").forEach(function (btn) {
      const active = btn.getAttribute("data-ui-style") === settings.uiStyle;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("is-active", active);
    });

    emKemToggleBtn.setAttribute("aria-pressed", String(settings.emKemVisible));
    emKemToggleBtn.textContent = settings.emKemVisible ? "Ẩn Em Kem" : "Hiện Em Kem";
    emKemStatusEl.textContent = settings.emKemVisible ? "Em Kem đang hiển thị." : "Em Kem đang ẩn.";

    const fab = document.getElementById("emKemFab");
    if (fab) fab.hidden = !settings.emKemVisible;
  }

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("demoUsername").value.trim() || "may";
    window.DemoStore.saveSettings({ demoLoggedIn: true, demoUsername: user });
    syncUi();
    window.DemoShell.showToast("Đã đăng nhập chế độ Demo");
  });

  logoutBtn.addEventListener("click", function () {
    window.DemoStore.saveSettings({ demoLoggedIn: false });
    syncUi();
    window.DemoShell.showToast("Đã đăng xuất bản Demo");
  });

  document.getElementById("saveStatsFromBtn").addEventListener("click", function () {
    window.DemoStore.saveSettings({ statsFrom: statsFromInput.value || "2026-11-13" });
    window.DemoShell.showToast("Đã lưu phạm vi thống kê");
  });

  commToggleBtn.addEventListener("click", function () {
    window.DemoStore.saveSettings({ commissionByDate: !settings.commissionByDate });
    syncUi();
    window.DemoShell.showToast("Đã cập nhật cách tính hoa hồng");
  });

  uiThemeGroup.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-ui-style]");
    if (!btn) return;
    const style = btn.getAttribute("data-ui-style");
    window.DemoStore.saveSettings({ uiStyle: style });
    syncUi();
    window.DemoShell.showToast(style === "liquid" ? "Đã bật giao diện Liquid Glass" : "Đã chuyển giao diện Mặc định");
  });

  emKemToggleBtn.addEventListener("click", function () {
    window.DemoStore.saveSettings({ emKemVisible: !settings.emKemVisible });
    syncUi();
    window.DemoShell.showToast(settings.emKemVisible ? "Đã hiện Em Kem" : "Đã ẩn Em Kem");
  });

  document.getElementById("resetSampleBtn").addEventListener("click", function () {
    window.DemoStore.resetOrders();
    window.DemoShell.showToast("Đã khôi phục 12 đơn mẫu tiếng Việt");
  });

  window.DemoShell.init({
    getOrders: function () { return window.DemoStore.loadOrders(); }
  });

  window.initSearchWidget({
    getOrders: function () { return window.DemoStore.loadOrders(); },
    onSelectSuggestion: function (q) {
      window.location.href = "./orders.html?q=" + encodeURIComponent(q);
    },
    onSubmit: function (q) {
      window.location.href = "./orders.html?q=" + encodeURIComponent(q);
    }
  });

  syncUi();
})();
