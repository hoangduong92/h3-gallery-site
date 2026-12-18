/* H3 Gallery: điều khiển trang tĩnh — lọc, chi tiết, lưu, chép prompt. Mở bằng file://, không cần máy chủ. */
(function () {
  "use strict";

  var catalog = window.H3G_CATALOG;
  var strings = window.H3G_STRINGS;
  var logic = window.H3GLogic;

  var els = {};
  var state = logic.defaultState();
  var entries = [];
  var byId = Object.create(null);
  var favorites = loadFavorites();
  var currentList = [];
  var visibleCount = 0;
  var currentDetailId = null;
  var lastFocus = null;
  var toastTimer = null;
  var filtersPanelOpen = false;
  var initialized = false;

  function $(id) {
    return document.getElementById(id);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function svgIcon(symbolId, extraClass) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "icon" + (extraClass ? " " + extraClass : ""));
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#" + symbolId);
    svg.appendChild(use);
    return svg;
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString("vi-VN");
  }

  function setPressed(button, pressed) {
    button.setAttribute("aria-pressed", pressed ? "true" : "false");
  }

  function formatDate(value) {
    var m = /^(\d{4}-\d{2}-\d{2})/.exec(String(value || ""));
    return m ? m[1] : String(value || "");
  }

  /* ---------- Lưu danh sách đã lưu trong máy ---------- */

  function loadFavorites() {
    try {
      var raw = window.localStorage.getItem("h3g:favorites:ids:v1");
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (id) {
        return typeof id === "string";
      });
    } catch (e) {
      return [];
    }
  }

  function saveFavorites() {
    try {
      window.localStorage.setItem("h3g:favorites:ids:v1", JSON.stringify(favorites));
    } catch (e) {}
  }

  function isFav(id) {
    return favorites.indexOf(id) !== -1;
  }

  /* ---------- Nền tĩnh: nhãn, ô chọn, chân trang ---------- */

  function fillSelect(select, options) {
    select.replaceChildren();
    options.forEach(function (pair) {
      var opt = document.createElement("option");
      opt.value = pair[0];
      opt.textContent = pair[1];
      select.appendChild(opt);
    });
  }

  function applyThemeLabel() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var label = dark ? strings.theme.toLight : strings.theme.toDark;
    els.themeToggle.setAttribute("aria-label", label);
    els.themeToggle.title = label;
    els.themeIconUse.setAttribute("href", dark ? "#i-sun" : "#i-moon");
  }

  function buildFooter() {
    var host = els.footerInner;
    host.replaceChildren();
    var date = catalog && catalog.snapshot_date ? catalog.snapshot_date : "2026-12-18";
    host.appendChild(el("p", null, strings.footer.credits(date)));
    host.appendChild(el("p", null, strings.footer.localNote));
    if (catalog && catalog.stats) {
      host.appendChild(
        el(
          "p",
          null,
          strings.footer.counts(
            formatNum(catalog.stats.total),
            formatNum(catalog.stats.with_prompt),
            formatNum(catalog.stats.local_24gb)
          )
        )
      );
    }
    var dl = el("p");
    var dlLink = el("a", "footer-link", strings.footer.download);
    dlLink.href = "data/catalog.json";
    dlLink.setAttribute("download", "h3-gallery-catalog.json");
    dl.appendChild(dlLink);
    host.appendChild(dl);
  }

  function setupStaticChrome() {
    document.title = strings.documentTitle;
    els.skipLink.textContent = strings.skipToGrid;
    els.wordmark.textContent = strings.wordmark;
    els.searchLabel.textContent = strings.search.label;
    els.search.placeholder = strings.search.placeholder;
    els.search.setAttribute("aria-label", strings.search.label);
    els.searchClear.setAttribute("aria-label", strings.search.clear);
    els.searchClear.title = strings.search.clear;
    els.chipPrompt.textContent = strings.chips.withPrompt;
    els.chipPick.textContent = strings.chips.pick;
    els.chipHiRes.textContent = strings.chips.hiRes;
    els.tabLocalLabel.textContent = strings.tabs.local;
    els.tabExtendedLabel.textContent = strings.tabs.extended;
    els.tabsGroup.setAttribute("aria-label", strings.tabs.groupLabel);
    els.filtersToggleLabel.textContent = strings.filters.toggleOpen;
    els.filtersPanel.setAttribute("aria-label", strings.filters.groupLabel);
    els.savedToggleLabel.textContent = strings.savedToggle;
    els.copyShortlist.textContent = strings.favorites.copyList;
    els.clearFavorites.textContent = strings.favorites.clear;
    els.clearFilters.textContent = strings.filters.clear;
    els.loadMore.textContent = strings.state.loadMore;
    els.grid.setAttribute("aria-label", strings.gridLabel);
    els.lblCategory.textContent = strings.filters.selects.category;
    els.lblMode.textContent = strings.filters.selects.mode;
    els.lblAsset.textContent = strings.filters.selects.asset;
    els.lblLibrary.textContent = strings.filters.selects.library;
    els.lblSort.textContent = strings.filters.selects.sort;
    fillSelect(
      els.selCategory,
      [["all", strings.filters.all]].concat(
        Object.keys(strings.categories).map(function (key) {
          return [key, strings.categories[key]];
        })
      )
    );
    fillSelect(els.selMode, strings.modeOptions);
    fillSelect(els.selAsset, strings.assetOptions);
    fillSelect(els.selLibrary, strings.libraryOptions);
    fillSelect(els.selSort, strings.sortOptions);
    applyThemeLabel();
    buildFooter();
  }

  function cacheElements() {
    els.skipLink = $("skip-link");
    els.wordmark = $("wordmark");
    els.search = $("search");
    els.searchLabel = $("search-label");
    els.searchClear = $("search-clear");
    els.savedToggle = $("saved-toggle");
    els.savedToggleLabel = $("saved-toggle-label");
    els.savedCount = $("saved-count");
    els.themeToggle = $("theme-toggle");
    els.themeIconUse = $("theme-icon-use");
    els.filtersBar = $("filters-bar");
    els.filtersPanel = $("filters-panel");
    els.tabsGroup = $("tabs-group");
    els.tabLocal = $("tab-local");
    els.tabExtended = $("tab-extended");
    els.tabLocalLabel = $("tab-local-label");
    els.tabExtendedLabel = $("tab-extended-label");
    els.tabLocalCount = $("tab-local-count");
    els.tabExtendedCount = $("tab-extended-count");
    els.tabHint = $("tab-hint");
    els.filtersToggle = $("filters-toggle");
    els.filtersToggleLabel = $("filters-toggle-label");
    els.chipPrompt = $("chip-prompt");
    els.chipPick = $("chip-pick");
    els.chipHiRes = $("chip-hires");
    els.lblCategory = $("lbl-category");
    els.selCategory = $("sel-category");
    els.lblMode = $("lbl-mode");
    els.selMode = $("sel-mode");
    els.lblAsset = $("lbl-asset");
    els.selAsset = $("sel-asset");
    els.lblLibrary = $("lbl-library");
    els.selLibrary = $("sel-library");
    els.lblSort = $("lbl-sort");
    els.selSort = $("sel-sort");
    els.resultCount = $("result-count");
    els.copyShortlist = $("copy-shortlist");
    els.clearFavorites = $("clear-favorites");
    els.clearFilters = $("clear-filters");
    els.stateSlot = $("state-slot");
    els.grid = $("grid");
    els.loadMoreWrap = $("load-more-wrap");
    els.loadMore = $("load-more");
    els.footerInner = $("footer-inner");
    els.detailDialog = $("detail-dialog");
    els.toast = $("toast");
  }

  /* ---------- Thông báo nổi và chép chữ ---------- */

  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 2200);
  }

  function selectNodeText(node) {
    if (!node) return false;
    try {
      var range = document.createRange();
      range.selectNodeContents(node);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      return true;
    } catch (e) {
      return false;
    }
  }

  function legacyCopyText(text, fallbackNode, onOk, onFail) {
    var prevActive = document.activeElement;
    // Khi <dialog> modal đang mở, body bị inert nên textarea phải nằm trong dialog mới nhận được focus + copy.
    var host = document.querySelector("dialog[open]") || document.body;
    var ok = false;
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.className = "copy-buffer";
      host.appendChild(ta);
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand("copy");
      host.removeChild(ta);
    } catch (e) {
      ok = false;
    }
    if (prevActive && typeof prevActive.focus === "function") {
      try {
        prevActive.focus({ preventScroll: true });
      } catch (e) {}
    }
    if (ok) {
      onOk();
      return;
    }
    selectNodeText(fallbackNode);
    onFail();
  }

  function copyText(text, fallbackNode, onOk, onFail) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(onOk, function () {
        legacyCopyText(text, fallbackNode, onOk, onFail);
      });
    } else {
      legacyCopyText(text, fallbackNode, onOk, onFail);
    }
  }

  /* ---------- Trạng thái: đang tải, rỗng, lỗi, có dữ liệu ---------- */

  function renderLoadingState() {
    els.grid.hidden = true;
    els.loadMoreWrap.hidden = true;
    els.stateSlot.hidden = false;
    els.stateSlot.replaceChildren();
    var wrap = el("div", "state state-loading");
    var note = el("p", "state-loading-text", strings.state.loading);
    note.setAttribute("role", "status");
    wrap.appendChild(note);
    var sk = el("div", "skeleton-grid");
    sk.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 8; i++) {
      var card = el("div", "skeleton-card");
      card.appendChild(el("div", "skeleton-media"));
      card.appendChild(el("div", "skeleton-line"));
      card.appendChild(el("div", "skeleton-line short"));
      sk.appendChild(card);
    }
    wrap.appendChild(sk);
    els.stateSlot.appendChild(wrap);
  }

  function renderErrorState() {
    els.grid.hidden = true;
    els.loadMoreWrap.hidden = true;
    els.stateSlot.hidden = false;
    els.stateSlot.replaceChildren();
    var wrap = el("div", "state state-error");
    wrap.appendChild(el("h2", "state-title", strings.state.errorTitle));
    wrap.appendChild(el("p", "state-body", strings.state.errorBody));
    var actions = el("div", "state-actions");
    var btn = el("button", "btn btn-primary", strings.state.errorReload);
    btn.type = "button";
    btn.addEventListener("click", function () {
      window.location.reload();
    });
    actions.appendChild(btn);
    wrap.appendChild(actions);
    els.stateSlot.appendChild(wrap);
  }

  function renderEmptyState() {
    var savedEmpty = state.favoritesOnly && favorites.length === 0;
    var wrap = el("div", "state state-empty");
    wrap.appendChild(el("h2", "state-title", savedEmpty ? strings.state.emptySavedTitle : strings.state.emptyTitle));
    wrap.appendChild(
      el("p", "state-body", savedEmpty ? strings.state.emptySavedBody : strings.state.emptyBody(logic.describeState(state, strings)))
    );
    if (!savedEmpty) wrap.appendChild(el("p", "state-body", strings.state.emptyHint));
    var actions = el("div", "state-actions");
    var btn = el("button", "btn btn-primary", savedEmpty ? strings.state.emptySavedAction : strings.filters.clear);
    btn.type = "button";
    btn.addEventListener(
      "click",
      savedEmpty
        ? function () {
            applyState({ favoritesOnly: false });
          }
        : clearFilters
    );
    actions.appendChild(btn);
    wrap.appendChild(actions);
    els.stateSlot.hidden = false;
    els.stateSlot.replaceChildren(wrap);
  }

  /* ---------- Điều khiển bộ lọc và lưới ---------- */

  function isDefaultState() {
    var d = logic.defaultState();
    return Object.keys(d).every(function (key) {
      return state[key] === d[key];
    });
  }

  function syncFiltersToggle() {
    els.filtersBar.classList.toggle("is-open", filtersPanelOpen);
    els.filtersToggle.setAttribute("aria-expanded", filtersPanelOpen ? "true" : "false");
    els.filtersToggleLabel.textContent = filtersPanelOpen ? strings.filters.toggleClose : strings.filters.toggleOpen;
  }

  function applyState(patch) {
    Object.assign(state, patch);
    render();
  }

  function clearFilters() {
    state = logic.defaultState();
    filtersPanelOpen = false;
    syncFiltersToggle();
    render();
  }

  function refreshFavButtons(favSet) {
    var buttons = els.grid.querySelectorAll(".card-fav");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var card = btn.closest(".card");
      if (!card) continue;
      var id = card.getAttribute("data-id");
      var entry = byId[id];
      if (!entry) continue;
      var pressed = favSet.has(id);
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
      btn.setAttribute("aria-label", pressed ? strings.card.unsaveAria(entry.title) : strings.card.saveAria(entry.title));
    }
  }

  function updateDetailFavButton() {
    if (!els.detailDialog) return;
    var btn = els.detailDialog.querySelector("#detail-fav-btn");
    if (!btn || !currentDetailId || !byId[currentDetailId]) return;
    var pressed = isFav(currentDetailId);
    var entry = byId[currentDetailId];
    btn.setAttribute("aria-pressed", pressed ? "true" : "false");
    btn.setAttribute("aria-label", (pressed ? strings.detail.unsave : strings.detail.save) + " " + entry.title);
    var text = btn.querySelector(".detail-fav-text");
    if (text) text.textContent = pressed ? strings.detail.saved : strings.detail.save;
  }

  function refreshFavoritesUi() {
    var favSet = new Set(favorites);
    els.savedCount.textContent = formatNum(favorites.length);
    els.savedToggle.setAttribute("aria-label", strings.savedToggleAria(favorites.length));
    refreshFavButtons(favSet);
    updateDetailFavButton();
  }

  function toggleFavorite(id) {
    if (!byId[id]) return;
    var i = favorites.indexOf(id);
    if (i === -1) favorites.push(id);
    else favorites.splice(i, 1);
    saveFavorites();
    if (state.favoritesOnly) render();
    else refreshFavoritesUi();
  }

  function clearFavorites() {
    if (!favorites.length) return;
    if (!window.confirm(strings.favorites.clearConfirm(favorites.length))) return;
    favorites = [];
    saveFavorites();
    toast(strings.favorites.cleared);
    render();
  }

  function copyShortlist() {
    var list = favorites
      .map(function (id) {
        return byId[id];
      })
      .filter(Boolean);
    if (!list.length) return;
    var md = logic.shortlistMarkdown(list, strings);
    copyText(
      md,
      null,
      function () {
        toast(strings.favorites.copiedList);
      },
      function () {
        toast(strings.favorites.copyListFail);
      }
    );
  }

  function syncControls(favSet) {
    var tabs = logic.countTabs(entries, state, favSet);
    setPressed(els.tabLocal, state.tab === "local");
    setPressed(els.tabExtended, state.tab === "extended");
    els.tabLocalCount.textContent = formatNum(tabs.local);
    els.tabExtendedCount.textContent = formatNum(tabs.extended);
    els.tabHint.textContent = state.tab === "local" ? strings.tabs.localHint : strings.tabs.extendedHint;
    setPressed(els.chipPrompt, state.withPrompt);
    setPressed(els.chipPick, state.pickOnly);
    setPressed(els.chipHiRes, state.hiResOnly);
    els.selCategory.value = state.category;
    els.selMode.value = state.mode;
    els.selAsset.value = state.asset;
    els.selLibrary.value = state.library;
    els.selSort.value = state.sort;
    if (els.search.value !== state.query) els.search.value = state.query;
    els.searchClear.hidden = !els.search.value;
    setPressed(els.savedToggle, state.favoritesOnly);
    els.savedCount.textContent = formatNum(favorites.length);
    els.savedToggle.setAttribute("aria-label", strings.savedToggleAria(favorites.length));
    var showSavedActions = state.favoritesOnly && favorites.length > 0;
    els.copyShortlist.hidden = !showSavedActions;
    els.clearFavorites.hidden = !showSavedActions;
    els.clearFilters.hidden = isDefaultState();
    els.resultCount.textContent = state.favoritesOnly
      ? strings.counts.savedView(currentList.length)
      : strings.counts.result(currentList.length);
    refreshFavButtons(favSet);
    updateDetailFavButton();
  }

  function buildCard(entry, favSet) {
    var card = el("article", "card");
    card.setAttribute("data-id", entry.id);
    var link = el("a", "card-link");
    link.href = "#/entry/" + encodeURIComponent(entry.id);
    link.setAttribute("aria-label", strings.card.openAria(entry.title));

    var media = el("div", "card-media");
    var fallback = el("div", "media-fallback");
    fallback.appendChild(svgIcon("i-film"));
    fallback.appendChild(el("span", null, strings.card.mediaFallback));
    media.appendChild(fallback);
    if (entry.media && entry.media.poster_url && !(typeof navigator !== "undefined" && navigator.onLine === false)) {
      var img = document.createElement("img");
      img.className = "card-img";
      img.alt = strings.card.posterAlt(entry.title);
      img.loading = "lazy";
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      img.src = entry.media.poster_url;
      media.insertBefore(img, media.firstChild);
    } else {
      media.classList.add("is-fallback");
    }
    link.appendChild(media);

    var body = el("div", "card-body");
    body.appendChild(el("h3", "card-title", entry.title));
    var meta = el("p", "card-meta");
    if (entry.duration_sec != null) meta.appendChild(el("span", "meta-duration", strings.detail.meta.seconds(entry.duration_sec)));
    meta.appendChild(el("span", "meta-mode", logic.modeLabel(entry.mode, strings)));
    meta.appendChild(el("span", "meta-cat", strings.categories[entry.category] || entry.category));
    body.appendChild(meta);

    var badges = el("div", "badges");
    badges.appendChild(el("span", "badge badge-neutral", strings.assetNeeds[entry.asset_need] || strings.assetNeeds.unknown));
    var pb = logic.promptBadge(entry, strings);
    badges.appendChild(el("span", "badge badge-" + pb.tone, pb.text));
    if (entry.local_24gb !== true) {
      var reason = logic.extendedReasonText(entry, strings);
      if (reason) badges.appendChild(el("span", "badge badge-warn", reason));
    }
    if (entry.source_hi_res === true) badges.appendChild(el("span", "badge badge-neutral", strings.card.hiResBadge));
    body.appendChild(badges);
    link.appendChild(body);
    card.appendChild(link);

    var fav = el("button", "fav-btn card-fav");
    fav.type = "button";
    fav.setAttribute("data-id", entry.id);
    var pressed = favSet.has(entry.id);
    fav.setAttribute("aria-pressed", pressed ? "true" : "false");
    fav.setAttribute("aria-label", pressed ? strings.card.unsaveAria(entry.title) : strings.card.saveAria(entry.title));
    fav.appendChild(svgIcon("i-star", "icon-star"));
    fav.appendChild(svgIcon("i-star-fill", "icon-star-fill"));
    card.appendChild(fav);
    return card;
  }

  function updateLoadMore() {
    var more = visibleCount < currentList.length;
    els.loadMore.hidden = !more;
    els.loadMoreWrap.hidden = !more;
  }

  function appendNextCards() {
    var slice = currentList.slice(visibleCount, visibleCount + logic.PAGE_SIZE);
    var favSet = new Set(favorites);
    var frag = document.createDocumentFragment();
    slice.forEach(function (entry) {
      frag.appendChild(buildCard(entry, favSet));
    });
    els.grid.appendChild(frag);
    visibleCount += slice.length;
    updateLoadMore();
  }

  function render() {
    var favSet = new Set(favorites);
    currentList = logic.filterEntries(entries, state, favSet);
    syncControls(favSet);
    els.loadMore.hidden = true;
    els.loadMoreWrap.hidden = true;
    if (!currentList.length) {
      els.grid.hidden = true;
      els.grid.replaceChildren();
      renderEmptyState();
      return;
    }
    els.stateSlot.hidden = true;
    els.stateSlot.replaceChildren();
    els.grid.hidden = false;
    els.grid.replaceChildren();
    visibleCount = 0;
    appendNextCards();
  }

  /* ---------- Khung chi tiết ---------- */

  function parseDetailHash() {
    var h = window.location.hash || "";
    var m = /^#\/entry\/(.+)$/.exec(h);
    if (!m) return null;
    try {
      return decodeURIComponent(m[1]);
    } catch (e) {
      return m[1];
    }
  }

  function buildMediaFallback(entry) {
    var fallback = el("div", "detail-media-fallback");
    fallback.hidden = true;
    fallback.appendChild(svgIcon("i-film"));
    fallback.appendChild(el("p", null, strings.detail.mediaFallback));
    if (entry.source && entry.source.url) {
      var a = el("a", "btn", strings.detail.mediaFallbackLink);
      a.href = entry.source.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      fallback.appendChild(a);
    }
    return fallback;
  }

  function fillDetailMedia(container, entry) {
    var media = entry.media || {};
    var fallback = buildMediaFallback(entry);
    container.appendChild(fallback);
    function showFallback() {
      fallback.hidden = false;
      var v = container.querySelector("video");
      if (v) v.hidden = true;
    }
    if (!media.video_url || (typeof navigator !== "undefined" && navigator.onLine === false)) {
      showFallback();
      return;
    }
    var video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    if (media.poster_url) video.poster = media.poster_url;
    video.src = media.video_url;
    video.setAttribute("aria-label", entry.title);
    video.addEventListener("error", showFallback);
    container.insertBefore(video, fallback);
  }

  function buildPromptBox(entry) {
    var sec = el("section", "detail-box prompt-box");
    var head = el("div", "prompt-head");
    head.appendChild(el("h3", "box-title", strings.detail.promptTitle));
    var kindText = !entry.prompt && entry.prompt_external_url
      ? strings.card.promptExternal
      : strings.detail.promptKind[entry.prompt_kind || "none"];
    head.appendChild(el("span", "prompt-kind", kindText));
    var pre = null;
    if (entry.prompt) {
      head.appendChild(el("span", "prompt-chars", strings.detail.promptChars(entry.prompt.length)));
      var copyBtn = el("button", "btn btn-primary copy-prompt");
      copyBtn.type = "button";
      copyBtn.appendChild(svgIcon("i-copy"));
      copyBtn.appendChild(el("span", null, strings.detail.copyPrompt));
      pre = el("pre", "prompt-text", entry.prompt);
      pre.tabIndex = 0;
      copyBtn.addEventListener("click", function () {
        copyText(
          entry.prompt,
          pre,
          function () {
            toast(strings.detail.copied);
          },
          function () {
            toast(strings.detail.copyFallback);
          }
        );
      });
      head.appendChild(copyBtn);
    }
    sec.appendChild(head);
    if (pre) {
      sec.appendChild(pre);
    } else {
      var empty = el("div", "prompt-empty");
      empty.appendChild(el("p", null, entry.prompt_external_url ? strings.detail.promptExternal : strings.detail.promptEmpty));
      if (entry.prompt_external_url) {
        var a = el("a", "btn", strings.detail.promptExternalButton);
        a.href = entry.prompt_external_url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        empty.appendChild(a);
      }
      sec.appendChild(empty);
    }
    if (entry.prompt_visibility && strings.detail.promptVisibility[entry.prompt_visibility]) {
      sec.appendChild(el("p", "prompt-note", strings.detail.promptVisibility[entry.prompt_visibility]));
    }
    if (entry.prompt_flags) {
      if (entry.prompt_flags.mentions_image) sec.appendChild(el("p", "prompt-note", strings.detail.promptFlagImage));
      if (entry.prompt_flags.mentions_audio || entry.prompt_flags.mentions_video) {
        sec.appendChild(el("p", "prompt-note", strings.detail.promptFlagMedia));
      }
    }
    if (entry.prompt && entry.prompt_source_url && entry.prompt_source_url !== (entry.source && entry.source.url)) {
      var wrap = el("p", "prompt-note");
      var link = el("a", null, strings.detail.promptSourceLink);
      link.href = entry.prompt_source_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      wrap.appendChild(link);
      sec.appendChild(wrap);
    }
    return sec;
  }

  function buildSourceBox(entry) {
    var sec = el("section", "detail-box source-box");
    sec.appendChild(el("h3", "box-title", strings.detail.sourceTitle));
    var dl = el("dl", "meta-grid");
    function row(label, value) {
      if (value == null || value === "") return;
      var r = el("div", "meta-row");
      r.appendChild(el("dt", null, label));
      r.appendChild(el("dd", null, String(value)));
      dl.appendChild(r);
    }
    row(strings.detail.meta.author, entry.source && entry.source.author ? entry.source.author : strings.detail.meta.authorUnknown);
    row(
      strings.detail.meta.duration,
      entry.duration_sec != null ? strings.detail.meta.seconds(entry.duration_sec) : strings.detail.meta.durationUnknown
    );
    row(strings.detail.meta.mode, logic.modeLabel(entry.mode, strings));
    row(strings.detail.meta.aspect, entry.aspect_ratio || strings.detail.meta.aspectUnknown);
    row(strings.detail.meta.resolution, entry.resolution || strings.detail.meta.resolutionUnknown);
    row(strings.detail.meta.category, strings.categories[entry.category] || entry.category);
    row(
      strings.detail.meta.libraries,
      (entry.libraries || [])
        .map(function (lib) {
          return strings.libraries[lib] || lib;
        })
        .join(", ")
    );
    row(strings.detail.meta.promptKind, strings.detail.promptKind[entry.prompt_kind || "none"]);
    if (entry.source && entry.source.published_at) row(strings.detail.meta.published, formatDate(entry.source.published_at));
    if (entry.source_categories && entry.source_categories.length) {
      row(strings.detail.meta.sourceCats, entry.source_categories.join(", "));
    }
    sec.appendChild(dl);

    var list = el("ul", "source-links");
    function addLink(href, label) {
      if (!href) return;
      var li = el("li");
      var a = el("a", "source-link");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.appendChild(el("span", null, label));
      a.appendChild(svgIcon("i-external"));
      a.setAttribute("aria-label", label + " " + strings.detail.links.newTab);
      li.appendChild(a);
      list.appendChild(li);
    }
    if (entry.source && entry.source.url) {
      if (entry.source.platform === "official") addLink(entry.source.url, strings.detail.links.official);
      else addLink(entry.source.url, strings.detail.links.x);
    }
    var links = entry.links || {};
    addLink(links.beatapi, strings.detail.links.beatapi);
    addLink(links.sky, strings.detail.links.sky);
    addLink(links.apimodels, strings.detail.links.apimodels);
    if (list.childNodes.length) sec.appendChild(list);
    return sec;
  }

  function buildNotFound() {
    var wrap = el("div", "state state-empty");
    var h2 = el("h2", "state-title", strings.state.notFoundTitle);
    h2.id = "detail-title";
    wrap.appendChild(h2);
    wrap.appendChild(el("p", "state-body", strings.state.notFoundBody));
    var actions = el("div", "state-actions");
    var btn = el("button", "btn btn-primary", strings.state.backToList);
    btn.type = "button";
    btn.addEventListener("click", function () {
      els.detailDialog.close();
    });
    actions.appendChild(btn);
    wrap.appendChild(actions);
    return wrap;
  }

  function buildDetailContent(entry) {
    var dlg = els.detailDialog;
    dlg.replaceChildren();
    var shell = el("div", "detail-shell");
    var bar = el("header", "detail-bar");
    var closeBtn = el("button", "btn btn-quiet detail-close");
    closeBtn.type = "button";
    closeBtn.appendChild(svgIcon("i-arrow-left"));
    closeBtn.appendChild(el("span", null, strings.detail.close));
    closeBtn.addEventListener("click", function () {
      dlg.close();
    });
    bar.appendChild(closeBtn);

    if (!entry) {
      shell.appendChild(bar);
      var bodyWrap = el("div", "detail-body");
      bodyWrap.appendChild(buildNotFound());
      shell.appendChild(bodyWrap);
      dlg.appendChild(shell);
      return;
    }

    var favBtn = el("button", "btn btn-quiet detail-fav");
    favBtn.type = "button";
    favBtn.id = "detail-fav-btn";
    favBtn.setAttribute("aria-pressed", "false");
    favBtn.appendChild(svgIcon("i-star"));
    favBtn.appendChild(el("span", "detail-fav-text", strings.detail.save));
    favBtn.addEventListener("click", function () {
      toggleFavorite(entry.id);
    });
    bar.appendChild(favBtn);
    shell.appendChild(bar);

    var scroll = el("div", "detail-scroll");
    var media = el("div", "detail-media");
    media.id = "detail-media";
    fillDetailMedia(media, entry);
    scroll.appendChild(media);

    var body = el("div", "detail-body");
    var h2 = el("h2", "detail-title", entry.title);
    h2.id = "detail-title";
    body.appendChild(h2);

    var byline = el("p", "detail-byline");
    if (entry.source && entry.source.author) {
      byline.appendChild(el("span", null, strings.detail.meta.author + " " + entry.source.author));
    }
    if (entry.source && entry.source.published_at) {
      byline.appendChild(el("span", null, strings.detail.date(formatDate(entry.source.published_at))));
    }
    if (byline.childNodes.length) body.appendChild(byline);

    var badges = el("div", "badges");
    var localTone = entry.local_24gb === true ? "ok" : entry.local_24gb === false ? "warn" : "neutral";
    badges.appendChild(el("span", "badge badge-" + localTone, logic.localStatusText(entry, strings)));
    if (entry.local_24gb !== true) {
      var reason = logic.extendedReasonText(entry, strings);
      if (reason) badges.appendChild(el("span", "badge badge-warn", reason));
    }
    badges.appendChild(el("span", "badge badge-neutral", strings.assetNeeds[entry.asset_need] || strings.assetNeeds.unknown));
    var pbd = logic.promptBadge(entry, strings);
    badges.appendChild(el("span", "badge badge-" + pbd.tone, pbd.text));
    if (entry.source_hi_res === true) badges.appendChild(el("span", "badge badge-neutral", strings.card.hiResBadge));
    if (entry.pick && entry.pick.source_pick) {
      (entry.pick.reasons || []).forEach(function (pickReason) {
        badges.appendChild(el("span", "badge badge-pick", strings.badges.pickReasons[pickReason] || strings.badges.pick));
      });
    }
    body.appendChild(badges);

    if (entry.summary) body.appendChild(el("p", "detail-summary", entry.summary));

    var localBox = el("section", "detail-box local-box");
    localBox.appendChild(el("h3", "box-title", strings.detail.localBoxTitle));
    logic.localBoxLines(entry, strings).forEach(function (line) {
      localBox.appendChild(el("p", null, line));
    });
    body.appendChild(localBox);

    body.appendChild(buildPromptBox(entry));
    body.appendChild(buildSourceBox(entry));
    body.appendChild(el("p", "detail-footnote", strings.detail.footnote));

    scroll.appendChild(body);
    shell.appendChild(scroll);
    dlg.appendChild(shell);
  }

  function openDetail(id) {
    var dlg = els.detailDialog;
    if (!dlg.open) {
      var active = document.activeElement;
      lastFocus = active && active !== document.body ? active : null;
    }
    currentDetailId = id;
    var entry = byId[id] || null;
    buildDetailContent(entry);
    if (!dlg.open) {
      dlg.showModal();
      var closeBtn = dlg.querySelector(".detail-close");
      if (closeBtn) closeBtn.focus();
    }
    updateDetailFavButton();
  }

  function onDetailClosed() {
    var hashId = parseDetailHash();
    if (hashId !== null) {
      try {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch (e) {
        try {
          window.location.hash = "";
        } catch (e2) {}
      }
    }
    currentDetailId = null;
    els.detailDialog.replaceChildren();
    if (lastFocus && typeof lastFocus.focus === "function" && document.contains(lastFocus)) {
      try {
        lastFocus.focus({ preventScroll: true });
      } catch (e) {}
    }
    lastFocus = null;
  }

  function onDetailBackdropClick(ev) {
    if (ev.target !== els.detailDialog) return;
    var r = els.detailDialog.getBoundingClientRect();
    var inside = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
    if (!inside) els.detailDialog.close();
  }

  function onHashChange() {
    if (!initialized) return;
    var id = parseDetailHash();
    if (id) {
      openDetail(id);
    } else if (els.detailDialog.open) {
      els.detailDialog.close();
    }
  }

  /* ---------- Gắn sự kiện và khởi động ---------- */

  function toggleTheme() {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem("h3g:theme:v1", next);
    } catch (e) {}
    applyThemeLabel();
  }

  function bindEvents() {
    els.search.addEventListener("input", function () {
      state.query = els.search.value;
      els.searchClear.hidden = !els.search.value;
      render();
    });
    els.searchClear.addEventListener("click", function () {
      els.search.value = "";
      state.query = "";
      els.searchClear.hidden = true;
      render();
      els.search.focus();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "/" || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var t = ev.target;
      var tag = t && t.tagName ? t.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
      if (els.detailDialog.open) return;
      ev.preventDefault();
      els.search.focus();
      els.search.select();
    });
    els.tabLocal.addEventListener("click", function () {
      if (state.tab !== "local") applyState({ tab: "local" });
    });
    els.tabExtended.addEventListener("click", function () {
      if (state.tab !== "extended") applyState({ tab: "extended" });
    });
    els.chipPrompt.addEventListener("click", function () {
      applyState({ withPrompt: !state.withPrompt });
    });
    els.chipPick.addEventListener("click", function () {
      applyState({ pickOnly: !state.pickOnly });
    });
    els.chipHiRes.addEventListener("click", function () {
      applyState({ hiResOnly: !state.hiResOnly });
    });
    els.selCategory.addEventListener("change", function () {
      applyState({ category: els.selCategory.value });
    });
    els.selMode.addEventListener("change", function () {
      applyState({ mode: els.selMode.value });
    });
    els.selAsset.addEventListener("change", function () {
      applyState({ asset: els.selAsset.value });
    });
    els.selLibrary.addEventListener("change", function () {
      applyState({ library: els.selLibrary.value });
    });
    els.selSort.addEventListener("change", function () {
      applyState({ sort: els.selSort.value });
    });
    els.filtersToggle.addEventListener("click", function () {
      filtersPanelOpen = !filtersPanelOpen;
      syncFiltersToggle();
    });
    els.savedToggle.addEventListener("click", function () {
      applyState({ favoritesOnly: !state.favoritesOnly });
    });
    els.themeToggle.addEventListener("click", toggleTheme);
    els.clearFilters.addEventListener("click", clearFilters);
    els.copyShortlist.addEventListener("click", copyShortlist);
    els.clearFavorites.addEventListener("click", clearFavorites);
    els.loadMore.addEventListener("click", appendNextCards);
    els.grid.addEventListener("click", function (ev) {
      var fav = ev.target && ev.target.closest ? ev.target.closest(".card-fav") : null;
      if (fav) {
        ev.preventDefault();
        toggleFavorite(fav.getAttribute("data-id"));
      }
    });
    els.grid.addEventListener(
      "error",
      function (ev) {
        var t = ev.target;
        if (t && t.tagName === "IMG" && t.classList.contains("card-img")) {
          var media = t.closest(".card-media");
          if (media) media.classList.add("is-fallback");
        }
      },
      true
    );
    els.detailDialog.addEventListener("close", onDetailClosed);
    els.detailDialog.addEventListener("click", onDetailBackdropClick);
    window.addEventListener("hashchange", onHashChange);
  }

  function init() {
    if (!logic || !strings) return;
    cacheElements();
    setupStaticChrome();
    bindEvents();
    if (!catalog || catalog.version !== 1 || !Array.isArray(catalog.entries)) {
      renderErrorState();
      return;
    }
    entries = catalog.entries;
    entries.forEach(function (entry) {
      byId[entry.id] = entry;
    });
    var known = favorites.filter(function (id) {
      return !!byId[id];
    });
    if (known.length !== favorites.length) {
      favorites = known;
      saveFavorites();
    }
    initialized = true;
    renderLoadingState();
    window.requestAnimationFrame(function () {
      render();
      var id = parseDetailHash();
      if (id) openDetail(id);
    });
  }

  init();
})();
