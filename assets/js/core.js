/*!
 * Villa Sepuncak — shared core (used by index.html and dashboard.html)
 * Plain JavaScript, no build step, no external libraries.
 */
(function (w, d) {
  'use strict';

  var VS = (w.VS = w.VS || {});

  /* ------------------------------------------------------------------
   * Config
   * ------------------------------------------------------------------ */
  var CFG = (VS.config = {
    url: 'https://icwwtbkxfxiejgbzvtzo.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imljd3d0Ymt4ZnhpZWpnYnp2dHpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MTg3MjIsImV4cCI6MjA3OTM5NDcyMn0.UbxHq4yPiXVbQpKHKsKsubibOMYpLJixZ7cPK3iPN-E',
    defaultWa: '6283185294060',
    localLogo: 'assets/img/logo-192.webp',
    localHero: 'assets/img/hero.webp',
  });
  CFG.storagePublic = CFG.url + '/storage/v1/object/public/';

  /* ------------------------------------------------------------------
   * Small helpers
   * ------------------------------------------------------------------ */
  VS.$ = function (sel, root) { return (root || d).querySelector(sel); };
  VS.$$ = function (sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); };

  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  VS.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; });
  };

  VS.debounce = function (fn, ms) {
    var t;
    return function () {
      var a = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, a); }, ms);
    };
  };

  VS.uniq = function (arr) {
    var seen = Object.create(null), out = [];
    (arr || []).forEach(function (x) {
      var k = String(x).toLowerCase();
      if (!seen[k]) { seen[k] = 1; out.push(x); }
    });
    return out;
  };

  /** lower-case, strip accents and punctuation — for search & matching */
  VS.norm = function (s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  };

  VS.slug = function (s) { return VS.norm(s).replace(/\s+/g, '-').slice(0, 60) || 'villa'; };

  VS.reducedMotion = function () {
    return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  /* localStorage with safety nets (private mode, quota, file://) */
  VS.store = {
    get: function (k, fallback) {
      try { var v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };

  /* ------------------------------------------------------------------
   * Formatting
   * ------------------------------------------------------------------ */
  VS.fmtPrice = function (n, lang) {
    n = Math.round(Number(n) || 0);
    return lang === 'en' ? 'IDR ' + n.toLocaleString('en-US') : 'Rp ' + n.toLocaleString('id-ID');
  };

  /** 1700000 -> "1,7 jt" (id) / "1.7M" (en) */
  VS.fmtShort = function (n, lang) {
    n = Number(n) || 0;
    var en = lang === 'en', v, unit;
    if (n >= 1e6) { v = n / 1e6; unit = en ? 'M' : ' jt'; }
    else if (n >= 1e3) { v = n / 1e3; unit = en ? 'K' : ' rb'; }
    else return String(n);
    var s = String(Math.round(v * 10) / 10);
    return (en ? s : s.replace('.', ',')) + unit;
  };

  VS.fmtNum = function (n, lang) { return (Number(n) || 0).toLocaleString(lang === 'en' ? 'en-US' : 'id-ID'); };

  /** "2026-12-12" -> Date (local) */
  VS.parseDate = function (s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  VS.isoDate = function (dt) {
    var p = function (x) { return (x < 10 ? '0' : '') + x; };
    return dt.getFullYear() + '-' + p(dt.getMonth() + 1) + '-' + p(dt.getDate());
  };
  VS.addDays = function (dt, n) { return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n); };
  VS.fmtDate = function (dt, lang, long) {
    if (!dt) return '';
    try {
      return dt.toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', {
        weekday: long ? 'long' : 'short', day: 'numeric', month: long ? 'long' : 'short', year: 'numeric',
      });
    } catch (e) { return VS.isoDate(dt); }
  };

  /* ------------------------------------------------------------------
   * WhatsApp
   * ------------------------------------------------------------------ */
  VS.waNumber = function (raw) {
    var n = String(raw || '').replace(/\D/g, '');
    if (n.indexOf('0') === 0) n = '62' + n.slice(1);
    else if (n.indexOf('8') === 0) n = '62' + n;
    return n;
  };
  VS.waLink = function (raw, text) {
    var n = VS.waNumber(raw) || CFG.defaultWa;
    return 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : '');
  };

  /* ------------------------------------------------------------------
   * Supabase REST (PostgREST + Storage) via fetch — no SDK needed
   * ------------------------------------------------------------------ */
  VS.extraHeaders = {}; // the dashboard adds its key here

  function baseHeaders(extra) {
    var h = { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key };
    Object.keys(VS.extraHeaders).forEach(function (k) { h[k] = VS.extraHeaders[k]; });
    Object.keys(extra || {}).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }
  VS.baseHeaders = baseHeaders;

  VS.api = function (path, opts) {
    opts = opts || {};
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, opts.timeout || 20000) : null;
    var headers = baseHeaders(opts.headers);
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    return fetch(CFG.url + '/rest/v1/' + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: ctrl ? ctrl.signal : undefined,
      cache: 'no-store',
    }).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        if (!res.ok) {
          var err = new Error((data && data.message) || res.statusText || 'Request failed');
          err.status = res.status; err.data = data;
          throw err;
        }
        return data;
      });
    }).finally(function () { if (timer) clearTimeout(timer); });
  };

  VS.rpc = function (fn, args) { return VS.api('rpc/' + fn, { method: 'POST', body: args || {} }); };

  /* ------------------------------------------------------------------
   * Images: thumbnails live at villas/thumbs/<name>.webp
   * ------------------------------------------------------------------ */
  var VILLA_PUB = CFG.storagePublic + 'villas/';
  VS.thumbOf = function (url) {
    if (typeof url !== 'string' || url.indexOf(VILLA_PUB) !== 0) return url;
    var file = url.split('?')[0].split('/').pop();
    return VILLA_PUB + 'thumbs/' + file.replace(/\.[a-z0-9]+$/i, '') + '.webp';
  };
  VS.storagePath = function (url) {
    if (typeof url !== 'string' || url.indexOf(CFG.storagePublic) !== 0) return null;
    var rest = decodeURIComponent(url.slice(CFG.storagePublic.length).split('?')[0]);
    var i = rest.indexOf('/');
    return i < 0 ? null : { bucket: rest.slice(0, i), path: rest.slice(i + 1) };
  };

  /* If a thumbnail is missing, fall back to the full image; if that fails, show a placeholder. */
  d.addEventListener('error', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'IMG') return;
    if (el.dataset.fallback) {
      var f = el.dataset.fallback;
      delete el.dataset.fallback;
      if (el.srcset) el.removeAttribute('srcset');
      el.src = f;
    } else {
      el.classList.add('is-broken');
    }
  }, true);

  /* ------------------------------------------------------------------
   * Data normalisation
   * ------------------------------------------------------------------ */
  function toArr(x) { return Array.isArray(x) ? x : []; }
  function int(x) { var n = parseInt(x, 10); return isNaN(n) ? 0 : n; }

  VS.normalizeVilla = function (r) {
    var feats = VS.uniq(toArr(r.features).concat(toArr(r.amenities))
      .map(function (f) { return String(f || '').trim(); })
      .filter(Boolean));
    return {
      id: r.id,
      title: String(r.title || '').replace(/\s+/g, ' ').trim(),
      location: String(r.location || '').replace(/\s+/g, ' ').trim(),
      price: Number(r.price) || 0,
      priceWeekend: Number(r.price_weekend) || 0,
      rating: Math.max(0, Math.min(5, Number(r.rating) || 0)),
      type: r.type === 'resort' ? 'resort' : 'outside',
      bedrooms: int(r.bedrooms),
      bathrooms: int(r.bathrooms),
      guests: int(r.guests),
      size: (r.size || '').trim(),
      description: (r.description || '').trim(),
      images: toArr(r.images).filter(function (s) { return typeof s === 'string' && s; }),
      features: feats,
      isFeatured: !!r.isFeatured,
      isNew: !!r.isBaru,
      isHot: !!r.isHot,
      active: r.is_active !== false,
      order: int(r.sort_order),
      mapsUrl: (r.maps_url || '').trim(),
      tr: (r.translations && r.translations.en) || {},
      bookings: int(r.bookingsThisMonth),
      updatedAt: r.updated_at || '',
    };
  };

  /* ------------------------------------------------------------------
   * Facilities: presets (with English + icon) and keyword icon matching
   * ------------------------------------------------------------------ */
  VS.FACILITIES = [
    ['Kolam Renang Pribadi', 'Private Pool', 'pool'],
    ['WiFi', 'WiFi', 'wifi'],
    ['Karaoke', 'Karaoke', 'mic'],
    ['Biliar', 'Billiards', 'billiard'],
    ['BBQ', 'BBQ Grill', 'flame'],
    ['Air Panas', 'Hot Water', 'thermo'],
    ['Smart TV', 'Smart TV', 'tv'],
    ['Dapur Lengkap', 'Fully Equipped Kitchen', 'utensils'],
    ['Alat Masak', 'Cooking Utensils', 'utensils'],
    ['Dapur Bersih & Kotor', 'Clean & Wet Kitchen', 'utensils'],
    ['Parkir Luas', 'Large Parking Area', 'car'],
    ['Taman Bermain', 'Playground', 'smile'],
    ['Tenis Meja', 'Table Tennis', 'pingpong'],
    ['Gazebo', 'Gazebo', 'tent'],
    ['Pemandangan Gunung', 'Mountain View', 'mountain'],
    ['Bathtub', 'Bathtub', 'bath'],
    ['Jacuzzi', 'Jacuzzi', 'waves'],
    ['Mini Soccer', 'Mini Soccer', 'ball'],
    ['Badminton', 'Badminton', 'feather'],
    ['Sound System', 'Sound System', 'speaker'],
    ['Api Unggun', 'Bonfire Area', 'flame'],
    ['Kulkas', 'Refrigerator', 'fridge'],
    ['Dispenser', 'Water Dispenser', 'droplet'],
    ['Ruang Keluarga Luas', 'Spacious Living Room', 'home'],
  ].map(function (f) { return { id: f[0], en: f[1], icon: f[2] }; });

  var FAC_EN = {};
  VS.FACILITIES.forEach(function (f) { FAC_EN[f.id.toLowerCase()] = f.en; });
  VS.facilityPresetEn = function (name) { return FAC_EN[String(name).toLowerCase()] || null; };

  var FAC_RULES = [
    [/jacuzzi|whirlpool|hot ?tub/i, 'waves'],
    [/kolam|pool|renang/i, 'pool'],
    [/wi-?fi|internet/i, 'wifi'],
    [/karaok|karoke/i, 'mic'],
    [/bili|billiard/i, 'billiard'],
    [/unggun|bonfire|perapian/i, 'flame'],
    [/bbq|barbe|panggang|grill/i, 'flame'],
    [/air panas|heat|hangat|hot water/i, 'thermo'],
    [/\btv\b|televisi/i, 'tv'],
    [/dapur|kitchen|masak|kompor|cook|microwave|rice ?cooker|magic ?com/i, 'utensils'],
    [/parkir|parking|garasi|carport/i, 'car'],
    [/bermain|play ?ground|ayunan|kids/i, 'smile'],
    [/tenis meja|ping ?pong|table tennis/i, 'pingpong'],
    [/gazebo|saung|pendopo/i, 'tent'],
    [/gunung|mountain|pemandangan|view|sunrise|sunset/i, 'mountain'],
    [/bath|bathub|kamar mandi|bilas|shower/i, 'bath'],
    [/soccer|futsal|sepak ?bola/i, 'ball'],
    [/badminton|bulu tangkis/i, 'feather'],
    [/sound|speaker|audio|bluetooth/i, 'speaker'],
    [/kulkas|fridge|refrigerator|freezer/i, 'fridge'],
    [/dispenser|air minum|galon/i, 'droplet'],
    [/\bac\b|air ?con/i, 'snow'],
    [/ruang|living|keluarga|lounge/i, 'home'],
    [/gas/i, 'flame'],
  ];
  VS.facilityIcon = function (name) {
    for (var i = 0; i < FAC_RULES.length; i++) if (FAC_RULES[i][0].test(name)) return FAC_RULES[i][1];
    return 'check';
  };
  VS.hasPool = function (v) {
    return v.features.some(function (f) { return /kolam|pool|renang/i.test(f) && !/jacuzzi/i.test(f); });
  };

  /* ------------------------------------------------------------------
   * Machine translation (free endpoints, used only when no stored
   * translation exists). Google first, MyMemory as fallback.
   * ------------------------------------------------------------------ */
  function getJSON(url, ms) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var t = ctrl ? setTimeout(function () { ctrl.abort(); }, ms || 12000) : null;
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .finally(function () { if (t) clearTimeout(t); });
  }

  function translateChunk(text, from, to) {
    var g = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + from + '&tl=' + to +
      '&dt=t&q=' + encodeURIComponent(text);
    return getJSON(g).then(function (r) {
      var out = (r && r[0] || []).map(function (s) { return s && s[0] || ''; }).join('');
      if (!out) throw new Error('empty');
      return out;
    }).catch(function () {
      var m = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text.slice(0, 480)) +
        '&langpair=' + from + '|' + to;
      return getJSON(m).then(function (r) {
        var out = r && r.responseData && r.responseData.translatedText;
        if (!out || String(r.responseStatus) !== '200') throw new Error('mymemory failed');
        return out;
      });
    });
  }

  /** Translate text paragraph by paragraph (keeps line breaks). Resolves null on failure. */
  VS.translate = function (text, to, from) {
    to = to || 'en'; from = from || 'id';
    text = String(text || '');
    if (!text.trim()) return Promise.resolve(text);
    var parts = text.split(/(\n+)/);
    return Promise.all(parts.map(function (p) {
      return /^\n+$/.test(p) || !p.trim() ? Promise.resolve(p) : translateChunk(p, from, to);
    })).then(function (out) { return out.join(''); }).catch(function () { return null; });
  };

  /* ------------------------------------------------------------------
   * Icons (inline SVG sprite, Lucide-style, 24x24)
   * ------------------------------------------------------------------ */
  var S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var F = 'fill="currentColor" stroke="none"';
  var ICONS = {
    heart: [S, '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'],
    'heart-f': [F, '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'],
    x: [S, '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'],
    'chev-l': [S, '<path d="m15 18-6-6 6-6"/>'],
    'chev-r': [S, '<path d="m9 18 6-6-6-6"/>'],
    'chev-d': [S, '<path d="m6 9 6 6 6-6"/>'],
    'arrow-l': [S, '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'],
    'arrow-r': [S, '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'],
    'arrow-u': [S, '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>'],
    'arrow-d': [S, '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>'],
    pin: [S, '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'],
    star: [S, '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>'],
    'star-f': [F, '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>'],
    bed: [S, '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>'],
    bath: [S, '<path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.68 3 4 3.68 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><path d="M10 5 8 7"/><path d="M2 12h20"/><path d="M7 19v2"/><path d="M17 19v2"/>'],
    users: [S, '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'],
    ruler: [S, '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>'],
    search: [S, '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'],
    sliders: [S, '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>'],
    share: [S, '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>'],
    globe: [S, '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'],
    calendar: [S, '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>'],
    moon: [S, '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'],
    pool: [S, '<path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M8 9V4a2 2 0 0 1 4 0"/><path d="M16 9V4a2 2 0 0 0-4 0"/><path d="M8 6h8"/>'],
    waves: [S, '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>'],
    wifi: [S, '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.86a10 10 0 0 1 14 0"/><path d="M8.5 16.43a5 5 0 0 1 7 0"/>'],
    flame: [S, '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'],
    sparkles: [S, '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>'],
    tag: [S, '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor"/>'],
    check: [S, '<path d="M20 6 9 17l-5-5"/>'],
    phone: [S, '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>'],
    mail: [S, '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'],
    instagram: [S, '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>'],
    facebook: [S, '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>'],
    tiktok: [F, '<path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"/>'],
    wa: [F, '<path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41z"/>'],
    home: [S, '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>'],
    info: [S, '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'],
    trash: [S, '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>'],
    plus: [S, '<path d="M5 12h14"/><path d="M12 5v14"/>'],
    minus: [S, '<path d="M5 12h14"/>'],
    image: [S, '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>'],
    mic: [S, '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>'],
    tv: [S, '<rect width="20" height="15" x="2" y="7" rx="2"/><path d="m17 2-5 5-5-5"/>'],
    utensils: [S, '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>'],
    car: [S, '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>'],
    mountain: [S, '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>'],
    thermo: [S, '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>'],
    speaker: [S, '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M12 6h.01"/><circle cx="12" cy="14" r="4"/><path d="M12 14h.01"/>'],
    ball: [S, '<circle cx="12" cy="12" r="10"/><path d="m12 7.5 4 2.9-1.5 4.7h-5L8 10.4z"/><path d="M12 2v5.5"/><path d="m16 10.4 5.2-1.7"/><path d="m14.5 15.1 3.2 4.4"/><path d="m9.5 15.1-3.2 4.4"/><path d="M8 10.4 2.8 8.7"/>'],
    billiard: [S, '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4.5"/><path d="M12 10.2v3.6"/>'],
    pingpong: [S, '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/><circle cx="19" cy="5" r="2"/>'],
    smile: [S, '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>'],
    tent: [S, '<path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/>'],
    droplet: [S, '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>'],
    fridge: [S, '<path d="M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6Z"/><path d="M5 10h14"/><path d="M15 7v6"/>'],
    feather: [S, '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/>'],
    snow: [S, '<path d="M2 12h20"/><path d="M12 2v20"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>'],
    clock: [S, '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'],
    shield: [S, '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'],
    zap: [S, '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'],
    chat: [S, '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'],
    eye: [S, '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>'],
    'eye-off': [S, '<path d="M10.73 5.08a10.74 10.74 0 0 1 11.2 6.57 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-1.44 2.49"/><path d="M14.08 14.16a3 3 0 0 1-4.24-4.24"/><path d="M17.48 17.5a10.75 10.75 0 0 1-15.42-5.15 1 1 0 0 1 0-.7 10.75 10.75 0 0 1 4.45-5.14"/><path d="m2 2 20 20"/>'],
    grip: [S, '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>'],
    copy: [S, '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'],
    external: [S, '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'],
    edit: [S, '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>'],
    more: [S, '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>'],
    upload: [S, '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>'],
    refresh: [S, '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'],
    crown: [S, '<path d="M11.56 3.27a.5.5 0 0 1 .88 0l2.95 5.6a1 1 0 0 0 1.52.29l4.27-3.66a.5.5 0 0 1 .8.52l-2.83 10.25a1 1 0 0 1-.96.73H5.81a1 1 0 0 1-.96-.73L2.02 6.02a.5.5 0 0 1 .8-.52l4.27 3.66a1 1 0 0 0 1.52-.29z"/><path d="M5 21h14"/>'],
    percent: [S, '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>'],
    building: [S, '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>'],
    trees: [S, '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>'],
    send: [S, '<path d="M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.02.94l7.93 3.18a2 2 0 0 1 1.11 1.11z"/><path d="m21.85 2.15-10.94 10.94"/>'],
    gift: [S, '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>'],
    layers: [S, '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>'],
    'bar-chart': [S, '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>'],
    settings: [S, '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'],
  };

  VS.icon = function (name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>';
  };

  (function injectSprite() {
    if (d.getElementById('vs-sprite')) return;
    var html = '<svg id="vs-sprite" xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">';
    Object.keys(ICONS).forEach(function (k) {
      html += '<symbol id="i-' + k + '" viewBox="0 0 24 24" ' + ICONS[k][0] + '>' + ICONS[k][1] + '</symbol>';
    });
    html += '</svg>';
    var mount = function () { d.body.insertAdjacentHTML('afterbegin', html); };
    if (d.body) mount(); else d.addEventListener('DOMContentLoaded', mount);
  })();
})(window, document);
