// Widget 1: Ô tìm kiếm Liquid Glass nở ra, gợi ý tức thì và lọc danh sách
window.initSearchWidget = function initSearchWidget(config) {
  const wrap = document.getElementById("searchWrap");
  const input = document.getElementById("searchInput");
  const clearBtn = document.getElementById("searchClear");
  const dropdown = document.getElementById("searchDropdown");

  function renderSuggestions(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      dropdown.hidden = true;
      dropdown.innerHTML = "";
      return;
    }

    const orders = config.getOrders();
    const matches = orders.filter(function (o) {
      return (
        o.customer.toLowerCase().includes(q) ||
        o.items.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q)
      );
    }).slice(0, 6);

    if (matches.length === 0) {
      dropdown.innerHTML = '<div class="search-suggestion" style="cursor:default;color:var(--muted);">Không tìm thấy đơn phù hợp</div>';
      dropdown.hidden = false;
      return;
    }

    dropdown.innerHTML = matches.map(function (o) {
      return (
        '<button type="button" class="search-suggestion" role="option" data-pick="' + config.escapeHtml(o.customer) + '">' +
        '<span><strong>' + config.escapeHtml(o.customer) + '</strong><br><small>' + config.escapeHtml(o.items) + '</small></span>' +
        '<span>' + config.formatCurrency(o.amount) + '</span>' +
        '</button>'
      );
    }).join("");
    dropdown.hidden = false;
  }

  input.addEventListener("focus", function () {
    wrap.classList.add("is-expanded");
    if (input.value.trim()) {
      renderSuggestions(input.value);
    }
  });

  input.addEventListener("input", function () {
    const val = input.value;
    clearBtn.hidden = val.length === 0;
    config.onSearchChange(val);
    renderSuggestions(val);
  });

  clearBtn.addEventListener("click", function () {
    input.value = "";
    clearBtn.hidden = true;
    dropdown.hidden = true;
    config.onSearchChange("");
    input.focus();
  });

  dropdown.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-pick]");
    if (!btn) return;
    const picked = btn.getAttribute("data-pick");
    input.value = picked;
    clearBtn.hidden = false;
    dropdown.hidden = true;
    config.onSearchChange(picked);
  });

  document.addEventListener("click", function (e) {
    if (!wrap.contains(e.target)) {
      dropdown.hidden = true;
      if (!input.value.trim()) {
        wrap.classList.remove("is-expanded");
      }
    }
  });
};
