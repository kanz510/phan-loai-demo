// Bottom Sheet thao tác chạm cho iPhone (Copy, Share, Export CSV/JSON, Delete)
window.initActionsWidget = function initActionsWidget(config) {
  const btn = document.getElementById("actionsBtn");
  const sheet = document.getElementById("actionsSheet");
  const backdrop = document.getElementById("actionsBackdrop");
  const closeBtn = document.getElementById("closeSheetBtn");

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

  sheet.addEventListener("click", function (e) {
    const item = e.target.closest("[data-action]");
    if (!item) return;
    const act = item.getAttribute("data-action");
    if (act === "copy") {
      handleCopy();
      closeSheet();
    } else if (act === "share") {
      handleShare();
      closeSheet();
    } else if (act === "export-csv") {
      handleExportCsv();
      closeSheet();
    } else if (act === "export-json") {
      handleExportJson();
      closeSheet();
    } else if (act === "delete") {
      config.onDeleteSelected();
      closeSheet();
    }
  });

  function buildSummaryText(orders) {
    const total = orders.reduce(function (sum, o) { return sum + o.amount; }, 0);
    const lines = orders.map(function (o) {
      return "- " + o.customer + " | " + o.items + " | " + o.payment + " | " + config.formatCurrency(o.amount) + " | " + (o.delivered ? "Đã giao" : "Chưa giao");
    });
    return "Danh sách đơn (" + orders.length + " đơn · Tổng " + config.formatCurrency(total) + "):\n" + lines.join("\n");
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        config.showToast(okMsg);
      }).catch(function () {
        config.showToast(okMsg);
      });
    } else {
      config.showToast(okMsg);
    }
  }

  function handleCopy() {
    const orders = config.getFilteredOrders();
    copyText(buildSummaryText(orders), "Đã copy tóm tắt " + orders.length + " đơn!");
  }

  function handleShare() {
    const orders = config.getFilteredOrders();
    const text = buildSummaryText(orders);
    if (navigator.share) {
      navigator.share({ title: "Phân loại đơn hàng", text: text }).catch(function () {});
    } else {
      copyText(text, "Đã copy nội dung chia sẻ!");
    }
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
    const s = String(val == null ? "" : val).replace(/"/g, '""');
    return '"' + s + '"';
  }

  function handleExportCsv() {
    const orders = config.getFilteredOrders();
    const header = ["Mã đơn", "Tên khách", "Món đã mua", "Phương thức thanh toán", "Số tiền", "Trạng thái"];
    const rows = orders.map(function (o) {
      return [
        csvEscape(o.id),
        csvEscape(o.customer),
        csvEscape(o.items),
        csvEscape(o.payment),
        csvEscape(o.amount),
        csvEscape(o.delivered ? "Đã giao" : "Chưa giao")
      ].join(",");
    });
    const csv = "\uFEFF" + [header.map(csvEscape).join(",")].concat(rows).join("\r\n");
    downloadBlob(csv, "don-hang-demo.csv", "text/csv;charset=utf-8;");
    config.showToast("Đã xuất file don-hang-demo.csv");
  }

  function handleExportJson() {
    const orders = config.getFilteredOrders();
    downloadBlob(JSON.stringify(orders, null, 2), "don-hang-demo.json", "application/json;charset=utf-8;");
    config.showToast("Đã xuất file don-hang-demo.json");
  }
};
