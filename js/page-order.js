// Page logic for order.html (Thêm đơn / Thêm đơn nhanh / Gợi ý món / Tiền nghìn đồng)
(function () {
  const orders = window.DemoStore.loadOrders();
  const params = new URLSearchParams(window.location.search);
  const editId = params.get("edit");

  const form = document.getElementById("orderPageForm");
  const fName = document.getElementById("fName");
  const fItem = document.getElementById("fItem");
  const fPrice = document.getElementById("fPrice");
  const fCommission = document.getElementById("fCommission");
  const fPayIn = document.getElementById("fPayIn");
  const fDelIn = document.getElementById("fDelIn");
  const fNote = document.getElementById("fNote");
  const pricePreviewEl = document.getElementById("pricePreview");
  const chipsMountEl = document.getElementById("itemChips");
  const quickInputEl = document.getElementById("quickImportText");

  function updatePricePreview() {
    const val = Number(fPrice.value || 0);
    pricePreviewEl.textContent = "340 = 340.000₫ · Hiện tại: " + window.DemoStore.formatCurrency(Math.round(val * 1000));
  }

  fPrice.addEventListener("input", updatePricePreview);

  // Render chip gợi ý món
  const suggestions = window.ITEM_SUGGESTIONS || [];
  chipsMountEl.innerHTML = suggestions.map(function (item) {
    return '<button type="button" class="item-chip" data-chip="' + window.DemoStore.escapeHtml(item) + '">+ ' + window.DemoStore.escapeHtml(item) + '</button>';
  }).join("");

  chipsMountEl.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-chip]");
    if (!btn) return;
    const text = btn.getAttribute("data-chip");
    fItem.value = fItem.value.trim() ? fItem.value.trim() + ", " + text : text;
    fItem.focus();
  });

  // Phân tích nhanh ✦ Thêm Đơn Nhanh
  document.getElementById("parseQuickBtn").addEventListener("click", function () {
    const raw = quickInputEl.value.trim();
    if (!raw) {
      window.DemoShell.showToast("Hãy nhập nội dung đơn cần phân tích");
      return;
    }
    const parts = raw.split(/\s*[-–|]\s*/);
    if (parts[0]) fName.value = parts[0].trim();
    if (parts[1]) fItem.value = parts[1].trim();
    const numMatch = raw.match(/(\d+(?:[.,]\d+)?)\s*(k|nghìn)?/i);
    if (numMatch && parts.length >= 2) {
      const priceMatch = (parts[2] || raw).match(/\d+(?:[.,]\d+)?/);
      if (priceMatch) {
        let num = parseFloat(priceMatch[0].replace(",", "."));
        if (num >= 10000) num = num / 1000;
        fPrice.value = String(num);
      }
    }
    if (/ck|chuyển khoản/i.test(raw)) fPayIn.value = "CK";

    else if (/cod/i.test(raw)) fPayIn.value = "COD";
    else if (/chưa thanh toán/i.test(raw)) fPayIn.value = "Chưa thanh toán";

    if (/đã giao/i.test(raw)) fDelIn.value = "Đã giao";
    else if (/đã hủy/i.test(raw)) fDelIn.value = "Đã hủy";
    else if (/chưa giao/i.test(raw)) fDelIn.value = "Chưa giao";

    updatePricePreview();
    window.DemoShell.showToast("Đã điền thông tin từ Thêm Đơn Nhanh");
  });

  if (editId) {
    const target = orders.find(function (o) { return o.id === editId; });
    if (target) {
      document.getElementById("orderPageHeading").textContent = "Sửa đơn " + target.id;
      document.getElementById("saveOrderSubmitBtn").textContent = "Lưu thay đổi";
      fName.value = target.customer;
      fItem.value = target.items;
      fPrice.value = String(Number(target.amount || 0) / 1000);
      fCommission.value = String(Number(target.commission || 0) / 1000);
      if (!Array.from(fPayIn.options).some(option => option.value === target.payment)) fPayIn.add(new Option(target.payment));
      fPayIn.value = target.payment;
      fDelIn.value = target.status;
      fNote.value = target.note || "";
    }
  }

  updatePricePreview();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const customer = fName.value.trim();
    const items = fItem.value.trim();
    const amount = Math.round(Number(fPrice.value || 0) * 1000);
    const commission = Math.round(Number(fCommission.value || 0) * 1000);
    const payment = fPayIn.value;
    const status = fDelIn.value;
    const note = fNote.value.trim();

    if (!customer || !items) return;

    if (editId) {
      const target = orders.find(function (o) { return o.id === editId; });
      if (target) {
        target.customer = customer;
        target.items = items;
        target.amount = amount;
        target.commission = commission;
        target.payment = payment;
        target.status = status;
        target.note = note;
        window.DemoStore.saveOrders(orders);
        window.DemoShell.showToast("Đã cập nhật đơn " + target.id);
      }
    } else {
      const newId = "DH-" + (113 + orders.length);
      orders.unshift({
        id: newId,
        date: "2026-12-10",
        customer: customer,
        items: items,
        payment: payment,
        amount: amount,
        commission: commission,
        status: status,
        note: note
      });
      window.DemoStore.saveOrders(orders);
      window.DemoShell.showToast("Đã thêm đơn mới " + newId);
      form.reset();
      fCommission.value = "0";
      updatePricePreview();
    }
  });

  window.DemoShell.init({
    getOrders: function () { return orders; }
  });

  window.initSearchWidget({
    getOrders: function () { return orders; },
    onSelectSuggestion: function (q) {
      window.location.href = "./orders.html?q=" + encodeURIComponent(q);
    },
    onSubmit: function (q) {
      window.location.href = "./orders.html?q=" + encodeURIComponent(q);
    }
  });
})();
