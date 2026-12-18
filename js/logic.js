/* Hàm lọc, tìm, sắp xếp và xuất danh sách của H3 Gallery — thuần JavaScript, không đụng DOM. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.H3GLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var PAGE_SIZE = 48;
  var searchIndex = new WeakMap();

  function defaultState() {
    return {
      tab: "local",
      withPrompt: true,
      pickOnly: false,
      hiResOnly: false,
      category: "all",
      mode: "all",
      asset: "all",
      library: "all",
      sort: "featured",
      query: "",
      favoritesOnly: false
    };
  }

  function normalizeText(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "d");
  }

  function getSearch(entry) {
    var idx = searchIndex.get(entry);
    if (idx == null) {
      idx = normalizeText(
        [
          entry.title || "",
          (entry.source && entry.source.author) || "",
          entry.prompt || "",
          entry.summary || ""
        ].join("\n")
      );
      searchIndex.set(entry, idx);
    }
    return idx;
  }

  function hasFavorite(favoritesSet, id) {
    if (!favoritesSet) return false;
    if (typeof favoritesSet.has === "function") return favoritesSet.has(id);
    return false;
  }

  function matchesNonTab(entry, state, favoritesSet, tokens) {
    if (state.favoritesOnly && !hasFavorite(favoritesSet, entry.id)) return false;
    if (state.withPrompt && !entry.prompt) return false;
    if (state.pickOnly && !(entry.pick && entry.pick.source_pick)) return false;
    if (state.hiResOnly && entry.source_hi_res !== true) return false;
    if (state.category !== "all" && entry.category !== state.category) return false;
    if (state.mode !== "all" && (entry.mode || "unknown") !== state.mode) return false;
    if (state.asset !== "all" && entry.asset_need !== state.asset) return false;
    if (state.library !== "all" && (entry.libraries || []).indexOf(state.library) === -1) return false;
    if (tokens.length) {
      var hay = getSearch(entry);
      for (var i = 0; i < tokens.length; i++) {
        if (hay.indexOf(tokens[i]) === -1) return false;
      }
    }
    return true;
  }

  function tokensFor(query) {
    var q = normalizeText(query).trim();
    return q ? q.split(/\s+/).filter(Boolean) : [];
  }

  function tabMatches(entry, tab) {
    if (tab === "local") return entry.local_24gb === true;
    return entry.local_24gb !== true;
  }

  function timestampOf(entry) {
    var d = entry.source && entry.source.published_at;
    if (!d) return "";
    return String(d);
  }

  function titleCompare(a, b) {
    return String(a.title || "").localeCompare(String(b.title || ""), "en", { sensitivity: "base" });
  }

  function sortEntries(list, sort) {
    var arr = list.slice();
    if (sort === "newest") {
      arr.sort(function (a, b) {
        var da = timestampOf(a);
        var db = timestampOf(b);
        if (da !== db) return da < db ? 1 : -1;
        return titleCompare(a, b);
      });
    } else if (sort === "title") {
      arr.sort(titleCompare);
    } else {
      arr.sort(function (a, b) {
        var pa = a.pick && a.pick.source_pick ? 1 : 0;
        var pb = b.pick && b.pick.source_pick ? 1 : 0;
        if (pa !== pb) return pb - pa;
        var ha = a.prompt ? 1 : 0;
        var hb = b.prompt ? 1 : 0;
        if (ha !== hb) return hb - ha;
        return titleCompare(a, b);
      });
    }
    return arr;
  }

  function filterEntries(entries, state, favoritesSet) {
    var tokens = tokensFor(state.query);
    var out = entries.filter(function (entry) {
      if (!tabMatches(entry, state.tab)) return false;
      return matchesNonTab(entry, state, favoritesSet, tokens);
    });
    return sortEntries(out, state.sort);
  }

  function countTabs(entries, state, favoritesSet) {
    var tokens = tokensFor(state.query);
    var local = 0;
    var extended = 0;
    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      if (!matchesNonTab(entry, state, favoritesSet, tokens)) continue;
      if (entry.local_24gb === true) local++;
      else extended++;
    }
    return { local: local, extended: extended };
  }

  function modeLabel(mode, strings) {
    if (!mode) return strings.modes.unknown;
    return strings.modes[mode] || strings.modes.unknown;
  }

  function describeState(state, strings) {
    var fs = strings.filtersSummary;
    var parts = [];
    if (state.favoritesOnly) parts.push(fs.savedOnly);
    if (String(state.query || "").trim()) parts.push(fs.search(String(state.query).trim()));
    parts.push(state.tab === "local" ? fs.tabLocal : fs.tabExtended);
    if (state.withPrompt) parts.push(fs.withPrompt);
    if (state.pickOnly) parts.push(fs.pick);
    if (state.hiResOnly) parts.push(fs.hiRes);
    if (state.category !== "all") parts.push(fs.category(strings.categories[state.category] || state.category));
    if (state.mode !== "all") parts.push(fs.mode(modeLabel(state.mode === "unknown" ? null : state.mode, strings)));
    if (state.asset !== "all") parts.push(fs.asset(strings.assetNeeds[state.asset] || state.asset));
    if (state.library !== "all") parts.push(fs.library(strings.libraries[state.library] || state.library));
    return parts.join(fs.joiner);
  }

  function localBoxLines(entry, strings) {
    var l = strings.detail.localBox;
    var lines = [];
    if (entry.mode === "t2va") lines.push(l.modeT2va);
    else if (entry.mode === "fl2va") lines.push(l.modeFl2va);
    else if (entry.mode === "ref2va") lines.push(l.modeRef2va);
    else lines.push(l.modeUnknown);
    if (entry.local_reason === "over_15s") lines.push(l.over15);
    else lines.push(l.limit);
    if (entry.source_hi_res === true) lines.push(l.hiRes);
    if (entry.asset_need === "needs_image") lines.push(l.needImage);
    else if (entry.asset_need === "needs_media") lines.push(l.needMedia);
    else if (entry.asset_need === "unknown") lines.push(l.needUnknown);
    return lines;
  }

  function promptBadge(entry, strings) {
    if (entry.prompt) {
      if (entry.prompt_kind === "reconstructed") {
        return { text: strings.badges.promptReconstructed, tone: "warn" };
      }
      return { text: strings.badges.hasPrompt, tone: "ok" };
    }
    if (entry.prompt_external_url) return { text: strings.badges.promptExternal, tone: "warn" };
    return { text: strings.badges.noPrompt, tone: "neutral" };
  }

  function extendedReasonText(entry, strings) {
    if (entry.local_reason === "over_15s") return strings.badges.reasonOver15;
    if (entry.local_reason === "mode_unknown") return strings.badges.reasonModeUnknown;
    if (entry.local_reason === "duration_unknown") return strings.badges.reasonDurationUnknown;
    return null;
  }

  function localStatusText(entry, strings) {
    if (entry.local_24gb === true) return strings.badges.localYes;
    if (entry.local_24gb === false) return strings.badges.localNo;
    return strings.badges.localUnknown;
  }

  function shortlistMarkdown(entries, strings) {
    var ex = strings.export;
    var lines = ["# " + ex.heading(entries.length), ""];
    entries.forEach(function (entry, index) {
      var source = entry.source || {};
      lines.push("## " + (index + 1) + ". " + entry.title);
      lines.push("- " + ex.source + ": " + (source.url || ""));
      lines.push("- " + ex.author + ": " + (source.author || strings.detail.meta.authorUnknown));
      lines.push(
        "- " + ex.duration + ": " + (entry.duration_sec != null ? strings.detail.meta.seconds(entry.duration_sec) : ex.unknown)
      );
      lines.push("- " + ex.mode + ": " + (entry.mode ? modeLabel(entry.mode, strings) : ex.unknown));
      lines.push(
        "- " + ex.local + ": " + (entry.local_24gb === true ? ex.yes : entry.local_24gb === false ? ex.no : ex.unknown)
      );
      lines.push("- " + ex.asset + ": " + (strings.assetNeeds[entry.asset_need] || strings.assetNeeds.unknown));
      lines.push(
        "- " + ex.libraries + ": " +
          (entry.libraries || [])
            .map(function (lib) {
              return strings.libraries[lib] || lib;
            })
            .join(", ")
      );
      lines.push("- " + ex.promptKind + ": " + strings.detail.promptKind[entry.prompt_kind || "none"]);
      lines.push("");
      if (entry.prompt) lines.push(entry.prompt);
      else if (entry.prompt_external_url) lines.push(strings.detail.promptExternal);
      else lines.push(ex.noPrompt);
      lines.push("");
      lines.push("---");
      lines.push("");
    });
    return lines.join("\n").trim() + "\n";
  }

  return {
    PAGE_SIZE: PAGE_SIZE,
    defaultState: defaultState,
    normalizeText: normalizeText,
    filterEntries: filterEntries,
    countTabs: countTabs,
    sortEntries: sortEntries,
    modeLabel: modeLabel,
    describeState: describeState,
    localBoxLines: localBoxLines,
    promptBadge: promptBadge,
    extendedReasonText: extendedReasonText,
    localStatusText: localStatusText,
    shortlistMarkdown: shortlistMarkdown
  };
});
