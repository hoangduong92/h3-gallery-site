/* Toàn bộ chữ người dùng đọc trên H3 Gallery nằm ở đây (tiếng Việt). */
(function (root) {
  "use strict";
  var S = {
    documentTitle: "H3 Gallery — sản phẩm MiniMax H3 chạy local 24GB",
    skipToGrid: "Bỏ qua tới danh sách sản phẩm",
    wordmark: "H3 Gallery",
    search: {
      label: "Tìm kiếm",
      placeholder: "Tìm theo tiêu đề, prompt, tác giả",
      clear: "Xóa chữ đã gõ",
      shortcut: "Nhấn / để tìm nhanh"
    },
    savedToggle: "Đã lưu",
    savedToggleAria: function (n) {
      return "Chỉ xem mục đã lưu (" + n + " mục)";
    },
    theme: {
      toDark: "Chuyển sang nền tối",
      toLight: "Chuyển sang nền sáng"
    },
    tabs: {
      groupLabel: "Phạm vi chạy local",
      local: "Chạy local 24GB",
      extended: "Mở rộng",
      localHint: "Một lần sinh, tối đa 15 giây, biết chế độ T2VA, FL2VA hoặc Ref2VA",
      extendedHint: "Dài hơn 15 giây, chưa rõ chế độ hoặc chưa rõ thời lượng"
    },
    chips: {
      withPrompt: "Có prompt",
      pick: "Tuyển chọn của kho",
      hiRes: "Gốc >768 px"
    },
    filters: {
      toggleOpen: "Bộ lọc",
      toggleClose: "Thu gọn bộ lọc",
      groupLabel: "Bộ lọc và sắp xếp",
      selects: {
        category: "Thể loại",
        mode: "Chế độ",
        asset: "Tài nguyên",
        library: "Kho",
        sort: "Sắp xếp"
      },
      all: "Tất cả",
      clear: "Xóa bộ lọc"
    },
    categories: {
      cinematic: "Phim ngắn & kể chuyện",
      commercial: "Quảng cáo & sản phẩm",
      music: "Âm nhạc & vũ đạo",
      anime: "Anime & hoạt hình",
      action: "Hành động & kỹ xảo",
      fashion: "Thời trang",
      vlog: "Vlog & UGC",
      game_ui: "Game & giao diện",
      motion_type: "Chữ động & đồ hoạ",
      horror: "Kinh dị",
      other: "Khác"
    },
    modes: {
      t2va: "Chỉ chữ (T2VA)",
      fl2va: "Ảnh đầu-cuối (FL2VA)",
      ref2va: "Tham chiếu (Ref2VA)",
      unknown: "Chưa rõ"
    },
    modeOptions: [
      ["all", "Tất cả"],
      ["t2va", "Chỉ chữ (T2VA)"],
      ["fl2va", "Ảnh đầu-cuối (FL2VA)"],
      ["ref2va", "Tham chiếu (Ref2VA)"],
      ["unknown", "Chưa rõ chế độ"]
    ],
    assetNeeds: {
      prompt_only: "Chỉ cần prompt",
      needs_image: "Cần ảnh tham chiếu",
      needs_media: "Cần audio/video tham chiếu",
      unknown: "Chưa rõ tài nguyên"
    },
    assetOptions: [
      ["all", "Tất cả"],
      ["prompt_only", "Chỉ cần prompt"],
      ["needs_image", "Cần ảnh tham chiếu"],
      ["needs_media", "Cần audio/video tham chiếu"],
      ["unknown", "Chưa rõ tài nguyên"]
    ],
    libraries: {
      beatapi: "BeatAPI",
      sky: "SkyNotSilent",
      apimodels: "APIMODELS"
    },
    libraryOptions: [
      ["all", "Tất cả"],
      ["beatapi", "BeatAPI"],
      ["sky", "SkyNotSilent"],
      ["apimodels", "APIMODELS"]
    ],
    libraryFull: {
      beatapi: "BeatAPI awesome-minimax-h3-prompts",
      sky: "SkyNotSilent awesome-MiniMax-H3-cases",
      apimodels: "APIMODELS stunning-minimax-h3-prompts"
    },
    sorts: {
      featured: "Nổi bật trước",
      newest: "Mới nhất (nếu có ngày)",
      title: "Tên A đến Z"
    },
    sortOptions: [
      ["featured", "Nổi bật trước"],
      ["newest", "Mới nhất (nếu có ngày)"],
      ["title", "Tên A đến Z"]
    ],
    counts: {
      result: function (n) {
        return n.toLocaleString("vi-VN") + " mục";
      },
      savedView: function (n) {
        return n.toLocaleString("vi-VN") + " mục đã lưu";
      }
    },
    gridLabel: "Danh sách sản phẩm",
    card: {
      openAria: function (title) {
        return title + " — mở chi tiết";
      },
      saveAria: function (title) {
        return "Lưu " + title;
      },
      unsaveAria: function (title) {
        return "Bỏ lưu " + title;
      },
      posterAlt: function (title) {
        return title + " — ảnh xem trước";
      },
      mediaFallback: "Chưa có ảnh xem trước",
      hiResBadge: "Gốc >768 px",
      durationUnknown: "Chưa rõ thời lượng",
      promptExternal: "Prompt ở APIMODELS",
      promptReconstructed: "Prompt dựng lại"
    },
    badges: {
      hasPrompt: "Có prompt",
      noPrompt: "Chưa có prompt",
      promptExternal: "Prompt ở APIMODELS",
      promptReconstructed: "Prompt dựng lại",
      localYes: "Local 24GB: có",
      localNo: "Local 24GB: không",
      localUnknown: "Local 24GB: chưa rõ",
      pick: "Tuyển chọn của kho",
      pickReasons: {
        sky_editor_pick: "Editor pick của SkyNotSilent",
        official: "Ca chính thức",
        apimodels_curated: "Tuyển chọn APIMODELS"
      },
      reasonOver15: "Cần ghép clip hoặc API",
      reasonModeUnknown: "Chưa rõ chế độ",
      reasonDurationUnknown: "Chưa rõ thời lượng"
    },
    state: {
      loading: "Đang mở kho…",
      errorTitle: "Không mở được dữ liệu gallery",
      errorBody: "Thiếu danh mục đã dựng. Hãy chạy lại bước dựng dữ liệu bằng lệnh python tools/build_catalog.py trong thư mục dự án, rồi tải lại trang.",
      errorReload: "Thử tải lại",
      emptyTitle: "Không có mục nào khớp",
      emptyBody: function (filters) {
        return "Bộ lọc hiện tại: " + filters + ".";
      },
      emptyHint: "Thử bỏ bớt bộ lọc, bỏ chọn Có prompt, hoặc chuyển sang tab Mở rộng.",
      emptySavedTitle: "Chưa lưu mục nào",
      emptySavedBody: "Bấm ngôi sao trên thẻ để lưu những mục bạn muốn xem lại hoặc chép vào kế hoạch.",
      emptySavedAction: "Bỏ lọc Đã lưu",
      notFoundTitle: "Không tìm thấy mục này",
      notFoundBody: "Đường dẫn chi tiết không khớp mục nào trong kho.",
      backToList: "Về danh sách",
      loadMore: "Hiện thêm mục"
    },
    filtersSummary: {
      savedOnly: "Đã lưu",
      search: function (q) {
        return "từ khóa “" + q + "”";
      },
      category: function (label) {
        return "thể loại " + label;
      },
      mode: function (label) {
        return "chế độ " + label;
      },
      asset: function (label) {
        return "tài nguyên " + label;
      },
      library: function (label) {
        return "kho " + label;
      },
      withPrompt: "có prompt",
      pick: "tuyển chọn của kho",
      hiRes: "gốc >768 px",
      tabLocal: "tab Chạy local 24GB",
      tabExtended: "tab Mở rộng",
      joiner: ", "
    },
    detail: {
      close: "Đóng",
      titleFallback: "Chi tiết mục",
      date: function (date) {
        return "Ngày " + date;
      },
      pickNote: "Tuyển chọn của kho",
      copyPrompt: "Chép prompt",
      copied: "Đã chép prompt",
      copyFallback: "Đã chọn hết prompt, bấm Ctrl+C",
      promptTitle: "Prompt",
      promptChars: function (n) {
        return n.toLocaleString("vi-VN") + " ký tự";
      },
      promptKind: {
        creator_verbatim: "Prompt tác giả",
        official_verbatim: "Prompt chính thức",
        reconstructed: "Prompt dựng lại — không phải prompt gốc",
        none: "Chưa có prompt"
      },
      promptVisibility: {
        same_post: "Prompt nằm trong cùng bài đăng của tác giả.",
        same_author_thread: "Prompt nằm ở cùng thread của tác giả trên X.",
        gallery_page: "Prompt lấy từ trang APIMODELS.",
        reconstructed: "APIMODELS dựng lại prompt từ clip, không phải prompt gốc của tác giả."
      },
      promptSourceLink: "Nguồn prompt",
      promptEmpty: "Nguồn chưa công bố prompt.",
      promptExternal: "Prompt đầy đủ nằm trên trang APIMODELS; mở liên kết để xem.",
      promptExternalButton: "Mở trên APIMODELS",
      promptFlagImage: "Prompt có nhắc ảnh tham chiếu.",
      promptFlagMedia: "Prompt có nhắc audio hoặc video tham chiếu.",
      localBoxTitle: "Cách làm ở máy",
      localBox: {
        modeT2va: "Mẫu local: Text to Video (FL2VA), chỉ cần prompt.",
        modeFl2va: "Mẫu local: Image to Video (FL2VA), cần ảnh khung đầu hoặc cả khung đầu và cuối.",
        modeRef2va: "Mẫu local: Reference to Video (Ref2VA), cần ảnh hoặc audio, video tham chiếu như prompt mô tả.",
        modeUnknown: "Chế độ chưa rõ: nguồn không ghi; xem prompt để biết cần tài nguyên gì.",
        over15: "Dài hơn 15 giây: local phải chia thành nhiều đoạn tối đa 15 giây rồi ghép, hoặc gọi API.",
        limit: "Local sinh tối đa 768 px cạnh ngắn (16:9 là 1344×768), 4 đến 15 giây, 24 fps, có tiếng stereo.",
        hiRes: "Bản gốc nét hơn 768 px: local sinh 768 px rồi upscale nếu cần nét hơn; 2K chính thức cần dịch vụ Regenerate-2K.",
        needImage: "Cần chuẩn bị: ảnh tham chiếu (tải từ bài gốc hoặc thay bằng ảnh của bạn).",
        needMedia: "Cần chuẩn bị: audio hoặc video tham chiếu.",
        needUnknown: "Nguồn không ghi rõ tài nguyên cần chuẩn bị."
      },
      sourceTitle: "Nguồn",
      links: {
        x: "Bài gốc trên X",
        official: "Bài chính thức trên HuggingFace",
        beatapi: "Kho BeatAPI",
        sky: "Kho SkyNotSilent",
        apimodels: "Kho APIMODELS",
        newTab: "(mở tab mới)"
      },
      meta: {
        author: "Tác giả",
        authorUnknown: "Không rõ",
        duration: "Thời lượng",
        durationUnknown: "Chưa rõ",
        seconds: function (n) {
          return String(n).replace(".", ",") + " giây";
        },
        mode: "Chế độ",
        aspect: "Tỉ lệ",
        aspectUnknown: "Chưa rõ",
        resolution: "Độ phân giải gốc",
        resolutionUnknown: "Chưa rõ",
        category: "Thể loại",
        libraries: "Kho",
        promptKind: "Loại prompt",
        published: "Ngày đăng",
        sourceCats: "Nhãn gốc của kho"
      },
      footnote: "Prompt và video thuộc tác giả gốc; video phát từ CDN gốc.",
      mediaFallback: "Video cần mạng hoặc nguồn không tải được.",
      mediaFallbackLink: "Mở bài gốc",
      save: "Lưu",
      saved: "Đã lưu",
      unsave: "Bỏ lưu"
    },
    favorites: {
      copyList: "Chép danh sách đã lưu",
      copiedList: "Đã chép danh sách đã lưu",
      copyListFail: "Không chép được danh sách, hãy thử lại",
      clear: "Xóa đã lưu",
      clearConfirm: function (n) {
        return "Xóa hết " + n + " mục đã lưu?";
      },
      cleared: "Đã xóa danh sách đã lưu"
    },
    footer: {
      credits: function (date) {
        return "Kho gộp ngày " + date + ": BeatAPI (CC BY 4.0 cho tài liệu, MIT cho code kiểm), SkyNotSilent (MIT cho code), APIMODELS (MIT cho prompt dựng lại và code). Prompt và video thuộc tác giả gốc; video, poster phát từ CDN gốc.";
      },
      localNote: "Máy local: H3-Base sinh tối đa 768 px cạnh ngắn (16:9 là 1344×768), 4 đến 15 giây, 24 fps, tiếng stereo; 2K và Context-IR cần dịch vụ hosted.",
      counts: function (total, prompts, local) {
        return "Kho hiện có " + total + " mục, " + prompts + " prompt, " + local + " ca một lần sinh tối đa 15 giây.";
      },
      download: "Tải catalog.json (toàn bộ kho)"
    },
    export: {
      heading: function (n) {
        return "H3 Gallery — danh sách đã lưu (" + n + " mục)";
      },
      source: "Nguồn",
      author: "Tác giả",
      duration: "Thời lượng",
      mode: "Chế độ",
      local: "Chạy local 24GB",
      asset: "Tài nguyên",
      libraries: "Kho",
      promptKind: "Loại prompt",
      yes: "Có",
      no: "Không",
      unknown: "Chưa rõ",
      noPrompt: "Nguồn chưa công bố prompt."
    }
  };
  root.H3G_STRINGS = S;
})(typeof window !== "undefined" ? window : globalThis);
