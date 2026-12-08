/*!
 * Villa Sepuncak — Dashboard (manager page, Indonesian only)
 */
(function (w, d) {
  'use strict';

  var VS = w.VS;
  var $ = VS.$, $$ = VS.$$, esc = VS.esc, icon = VS.icon;
  var CFG = VS.config;

  /* Kunci dashboard: tanpa kunci ini database hanya bisa DIBACA (website publik).
     Hash-nya tersimpan di Supabase (lihat supabase/migrations/20261208_01_schema_security.sql). */
  VS.extraHeaders['x-dashboard-key'] = 'Xb-c23o4NLUS91-38W1Vwx7H1n5S567PcC0OC_v6pCQ';

  var D = {
    rows: [],
    stats: new Map(),
    site: { logo_url: '', hero_images: [], settings: {} },
    q: '',
  };
  var ED = null;      // villa editor state
  var menuId = null;  // villa id for the action menu

  /* ==================================================================
   * Helpers
   * ================================================================== */
  function uid() { return Math.random().toString(36).slice(2, 10); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function int(s) { var n = parseInt(digits(s), 10); return isNaN(n) ? 0 : n; }
  function fmtDots(n) { n = int(n); return n ? n.toLocaleString('id-ID') : ''; }
  function rowById(id) { return D.rows.find(function (r) { return r.id === id; }); }

  function errText(e) {
    if (!e) return 'Terjadi kesalahan.';
    if (e.auth || e.status === 401 || e.status === 403 || (e.data && e.data.code === '42501')) return 'Tidak diizinkan menyimpan (kunci dashboard tidak cocok).';
    if (e.name === 'AbortError' || /fetch|network|Failed/i.test(e.message || '')) return 'Koneksi internet bermasalah. Coba lagi.';
    return 'Gagal: ' + (e.message || 'kesalahan tidak diketahui');
  }

  /* ---------- save indicator ---------- */
  var pending = 0;
  function setSave(state, text) {
    var el = $('#saveState');
    el.dataset.state = state;
    el.textContent = text || { idle: 'Siap', saving: 'Menyimpan…', saved: 'Tersimpan', error: 'Gagal menyimpan' }[state];
  }
  function track(p) {
    pending++;
    setSave('saving');
    return p.then(function (r) {
      pending = Math.max(0, pending - 1);
      if (!pending) setSave('saved', 'Tersimpan ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
      return r;
    }, function (e) {
      pending = Math.max(0, pending - 1);
      setSave('error');
      throw e;
    });
  }

  /** PATCH / DELETE / POST with a check that the row really changed (RLS can silently ignore writes). */
  function write(path, method, body) {
    return VS.api(path, { method: method, body: body, headers: { Prefer: 'return=representation' } }).then(function (res) {
      if (!Array.isArray(res) || !res.length) { var e = new Error('ditolak'); e.auth = true; throw e; }
      return res;
    });
  }

  /* ---------- toasts ---------- */
  function toast(msg, kind, action, ms) {
    var box = $('#toasts');
    while (box.children.length > 2) box.firstChild.remove();
    var el = d.createElement('div');
    el.className = 'toast' + (kind ? ' toast--' + kind : '');
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (action ? '<button type="button">' + esc(action.label) + '</button>' : '');
    box.appendChild(el);
    var done = false;
    var kill = function () { if (!done) { done = true; el.remove(); } };
    if (action) $('button', el).addEventListener('click', function () { action.fn(); kill(); });
    setTimeout(kill, ms || (action ? 5000 : kind === 'err' ? 5000 : 2200));
  }
  function toastErr(e) { console.warn(e); toast(errText(e), 'err'); }

  /* ==================================================================
   * Storage: compress & upload images, delete files
   * ================================================================== */
  function loadImage(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { res({ img: img, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Format foto tidak didukung')); };
      img.src = url;
    });
  }

  function toBlob(canvas, type, q) {
    return new Promise(function (res) { canvas.toBlob(res, type, q); });
  }

  /** Decode once, produce several resized versions: [[maxW, maxH, quality], ...] */
  function makeVariants(file, specs) {
    return loadImage(file).then(function (o) {
      var img = o.img;
      return specs.reduce(function (chain, s) {
        return chain.then(function (out) {
          var scale = Math.min(1, s[0] / img.naturalWidth, s[1] / img.naturalHeight);
          var c = d.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * scale));
          c.height = Math.max(1, Math.round(img.naturalHeight * scale));
          var ctx = c.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, c.width, c.height);
          return toBlob(c, 'image/webp', s[2]).then(function (b) {
            if (b && b.type === 'image/webp') return b;
            return toBlob(c, 'image/jpeg', s[2]);
          }).then(function (b) { out.push(b); return out; });
        });
      }, Promise.resolve([])).finally(function () { URL.revokeObjectURL(o.url); });
    });
  }

  function uploadBlob(bucket, path, blob, onProgress) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open('POST', CFG.url + '/storage/v1/object/' + bucket + '/' + path);
      var h = VS.baseHeaders({ 'Content-Type': blob.type || 'image/jpeg', 'cache-control': 'max-age=31536000', 'x-upsert': 'true' });
      Object.keys(h).forEach(function (k) { xhr.setRequestHeader(k, h[k]); });
      if (onProgress) xhr.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) resolve(CFG.storagePublic + bucket + '/' + path);
        else { var err = new Error('Upload gagal (' + xhr.status + ')'); err.status = xhr.status; reject(err); }
      };
      xhr.onerror = function () { reject(new Error('Koneksi terputus saat upload')); };
      xhr.send(blob);
    });
  }

  /** Delete storage files that are no longer used by any villa / homepage. */
  function deleteFiles(urls, opts) {
    opts = opts || {};
    var used = new Set();
    D.rows.forEach(function (r) {
      if (opts.exceptVilla != null && r.id === opts.exceptVilla) return;
      (r.images || []).forEach(function (u) { used.add(u); });
    });
    (D.site.hero_images || []).forEach(function (u) { used.add(u); });
    if (D.site.logo_url) used.add(D.site.logo_url);
    (opts.keep || []).forEach(function (u) { used.add(u); });

    var paths = { villas: [], site: [] };
    (urls || []).forEach(function (u) {
      if (!u || used.has(u)) return;
      var p = VS.storagePath(u);
      if (!p || !paths[p.bucket]) return;
      paths[p.bucket].push(p.path);
      if (p.bucket === 'villas') {
        var stem = p.path.split('/').pop().replace(/\.[a-z0-9]+$/i, '');
        paths.villas.push('thumbs/' + stem + '.webp');
        if (p.path.indexOf('opt/') === 0) ['jpeg', 'jpg', 'png', 'webp'].forEach(function (x) { paths.villas.push('uploads/' + stem + '.' + x); });
      }
    });
    return Promise.all(Object.keys(paths).filter(function (b) { return paths[b].length; }).map(function (b) {
      return fetch(CFG.url + '/storage/v1/object/' + b, {
        method: 'DELETE',
        headers: VS.baseHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ prefixes: paths[b] }),
      }).catch(function () {});
    }));
  }

  /** Upload queue (max 2 at a time) for a list of photo items. */
  var queue = [], running = 0;
  function enqueue(job) { queue.push(job); pump(); }
  function pump() {
    while (running < 2 && queue.length) {
      var job = queue.shift();
      running++;
      job().finally(function () { running--; pump(); });
    }
  }

  function photoItemsFromFiles(files) {
    return Array.prototype.filter.call(files || [], function (f) {
      return /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif|gif|avif)$/i.test(f.name);
    }).map(function (f) {
      return { key: uid(), file: f, local: URL.createObjectURL(f), status: 'uploading', progress: 0 };
    });
  }

  function setTileProgress(box, it) {
    var tile = box && box.querySelector('[data-key="' + it.key + '"]');
    if (!tile) return;
    var pct = Math.round(it.progress * 100);
    var p = $('.ph__prog', tile), bar = $('.ph__bar i', tile);
    if (p) p.textContent = pct + '%';
    if (bar) bar.style.width = pct + '%';
  }

  /* ==================================================================
   * Data
   * ================================================================== */
  function loadAll() {
    return Promise.all([
      VS.api('villas?select=*&order=sort_order.asc,id.asc'),
      VS.api('site_config?select=*&id=eq.1'),
      VS.rpc('villa_stats_summary', { p_days: 30 }).catch(function () { return []; }),
    ]).then(function (res) {
      D.rows = res[0] || [];
      var s = (res[1] && res[1][0]) || {};
      D.site = { logo_url: s.logo_url || '', hero_images: Array.isArray(s.hero_images) ? s.hero_images.slice() : [], settings: s.settings || {} };
      if (!D.site.settings.i18n) D.site.settings.i18n = { en: {} };
      if (!D.site.settings.i18n.en) D.site.settings.i18n.en = {};
      D.stats = new Map();
      (res[2] || []).forEach(function (r) { D.stats.set(Number(r.villa_id), { views: Number(r.views) || 0, wa: Number(r.wa_clicks) || 0 }); });
      renderList();
      renderHome();
      renderContact();
      setSave('idle', 'Data terbaru dimuat');
    }).catch(function (e) {
      toastErr(e);
      setSave('error', 'Gagal memuat data');
      $('#vList').innerHTML = '<li class="empty">Gagal memuat data. <button type="button" class="btn btn--line btn--sm" id="reload">Coba lagi</button></li>';
    });
  }

  /* ==================================================================
   * Villa list
   * ================================================================== */
  function flagBtn(key, label, on, id) {
    var cls = { isFeatured: 'flag--promo', isBaru: 'flag--new', isHot: 'flag--hot' }[key];
    return '<button type="button" class="flag ' + cls + '" data-flag="' + key + '" data-id="' + id + '" aria-pressed="' + !!on + '">' + label + '</button>';
  }

  function rowHTML(r) {
    var v = VS.normalizeVilla(r);
    var st = D.stats.get(v.id) || { views: 0, wa: 0 };
    var img = v.images[0];
    return '<li class="vrow' + (v.active ? '' : ' is-hidden') + '" data-id="' + v.id + '">' +
      (img ? '<img class="vrow__img" data-edit="' + v.id + '" src="' + esc(VS.thumbOf(img)) + '" data-fallback="' + esc(img) + '" alt="" loading="lazy">'
           : '<div class="vrow__img" data-edit="' + v.id + '"></div>') +
      '<div class="vrow__main" data-edit="' + v.id + '">' +
        '<b>' + esc(v.title || '(tanpa nama)') + '</b>' +
        '<span class="vrow__meta">' + esc(VS.fmtPrice(v.price)) + ' · ' + v.guests + ' org</span>' +
        '<span class="vrow__stats"><span>' + icon('eye') + st.views + '</span><span>' + icon('wa') + st.wa + '</span><span class="vrow__statlbl">30 hari</span></span>' +
      '</div>' +
      '<label class="switch vrow__sw"><input type="checkbox" data-active="' + v.id + '"' + (v.active ? ' checked' : '') + '><span class="switch__ui"></span><span>' + (v.active ? 'Tampil' : 'Sembunyi') + '</span></label>' +
      '<div class="vrow__bottom">' +
        '<span class="vrow__grip" title="Tahan & geser untuk mengatur urutan">' + icon('grip') + '</span>' +
        '<div class="vrow__flags">' + flagBtn('isFeatured', 'Promo', r.isFeatured, v.id) + flagBtn('isBaru', 'Baru', r.isBaru, v.id) + flagBtn('isHot', 'Hot', r.isHot, v.id) + '</div>' +
        '<div class="vrow__act"><button type="button" class="btn btn--line" data-edit="' + v.id + '">' + icon('edit') + 'Edit</button>' +
          '<button type="button" class="btn-icon" data-menu="' + v.id + '" aria-label="Pilihan lain">' + icon('more') + '</button></div>' +
      '</div>' +
    '</li>';
  }

  var listSortable = null;
  function renderList() {
    var q = VS.norm(D.q);
    var rows = D.rows.slice().sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0) || a.id - b.id; });
    var shown = q ? rows.filter(function (r) { return VS.norm(r.title + ' ' + r.location).indexOf(q) >= 0; }) : rows;
    $('#vList').innerHTML = shown.map(rowHTML).join('');
    $('#vEmpty').hidden = D.rows.length > 0;

    var active = D.rows.filter(function (r) { return r.is_active !== false; }).length;
    var views = 0, wa = 0;
    D.stats.forEach(function (s) { views += s.views; wa += s.wa; });
    $('#vSummary').innerHTML = '<b>' + D.rows.length + '</b> villa (' + active + ' tampil) · 30 hari terakhir: <b>' + views + '</b> dilihat · <b>' + wa + '</b> klik WhatsApp';

    if (w.Sortable) {
      if (listSortable) listSortable.destroy();
      listSortable = w.Sortable.create($('#vList'), {
        handle: '.vrow__grip', animation: 160, disabled: !!q,
        ghostClass: 'sortable-ghost', chosenClass: 'sortable-chosen',
        onEnd: function (e) { if (e.oldIndex !== e.newIndex) saveOrder($$('#vList .vrow').map(function (li) { return +li.dataset.id; })); },
      });
    }
  }

  function saveOrder(ids) {
    var all = ids.concat(D.rows.map(function (r) { return r.id; }).filter(function (id) { return ids.indexOf(id) < 0; }));
    all.forEach(function (id, i) { var r = rowById(id); if (r) r.sort_order = i + 1; });
    track(VS.rpc('reorder_villas', { p_ids: all }))
      .then(function () { toast('Urutan disimpan', 'ok'); })
      .catch(function (e) { toastErr(e); loadAll(); });
  }

  function patchVilla(id, body) { return track(write('villas?id=eq.' + id, 'PATCH', body)); }

  function toggleFlag(btn) {
    var id = +btn.dataset.id, key = btn.dataset.flag;
    var r = rowById(id);
    if (!r) return;
    var val = !r[key];
    r[key] = val;
    btn.setAttribute('aria-pressed', String(val));
    var body = {}; body[key] = val;
    patchVilla(id, body).then(function () {
      toast((val ? 'Label "' : 'Label "') + btn.textContent + (val ? '" dipasang' : '" dilepas'), 'ok');
    }).catch(function (e) {
      r[key] = !val; btn.setAttribute('aria-pressed', String(!val)); toastErr(e);
    });
  }

  function toggleActive(input) {
    var id = +input.dataset.active, r = rowById(id), val = input.checked;
    if (!r) return;
    r.is_active = val;
    var li = input.closest('.vrow');
    li.classList.toggle('is-hidden', !val);
    input.parentElement.lastElementChild.textContent = val ? 'Tampil' : 'Sembunyi';
    patchVilla(id, { is_active: val }).then(function () {
      toast(val ? 'Villa ditampilkan di website' : 'Villa disembunyikan dari website', 'ok');
    }).catch(function (e) {
      r.is_active = !val; input.checked = !val; li.classList.toggle('is-hidden', val);
      input.parentElement.lastElementChild.textContent = !val ? 'Tampil' : 'Sembunyi';
      toastErr(e);
    });
  }

  function deleteVilla(id) {
    var r = rowById(id);
    if (!r) return;
    if (!confirm('Hapus "' + (r.title || 'villa ini') + '"?\n\nVilla dan semua fotonya akan dihapus permanen dari website. Tindakan ini tidak bisa dibatalkan.')) return Promise.resolve(false);
    return track(write('villas?id=eq.' + id, 'DELETE')).then(function () {
      D.rows = D.rows.filter(function (x) { return x.id !== id; });
      renderList();
      deleteFiles(r.images || [], { exceptVilla: id });
      toast('Villa dihapus', 'ok');
      return true;
    }).catch(function (e) { toastErr(e); return false; });
  }

  /* ---------- action menu ---------- */
  function openMenu(id) {
    var r = rowById(id);
    if (!r) return;
    menuId = id;
    $('#menuTitle').textContent = r.title || 'Villa';
    $('#menu').hidden = false;
  }
  function closeMenu() { $('#menu').hidden = true; menuId = null; }

  function menuAction(act) {
    var id = menuId, r = rowById(id);
    closeMenu();
    if (!r) return;
    if (act === 'edit') openEditor(r);
    else if (act === 'top') {
      var ids = D.rows.slice().sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0) || a.id - b.id; }).map(function (x) { return x.id; });
      ids = [id].concat(ids.filter(function (x) { return x !== id; }));
      saveOrder(ids);
      renderList();
    } else if (act === 'duplicate') {
      var copy = JSON.parse(JSON.stringify(r));
      delete copy.id;
      copy.title = (r.title || 'Villa') + ' (salinan)';
      openEditor(copy, { duplicate: true });
    } else if (act === 'view') {
      w.open('index.html#villa-' + VS.slug(r.title) + '-' + r.id, '_blank');
    } else if (act === 'delete') deleteVilla(id);
  }

  /* ==================================================================
   * Villa editor
   * ================================================================== */
  var form = null;
  var PRESET_SET = null;

  function openEditor(row, opts) {
    opts = opts || {};
    var isNew = !row || row.id == null;
    var base = row || {
      title: '', location: '', price: 0, price_weekend: null, maps_url: '', type: 'outside', bedrooms: 0, bathrooms: 0,
      guests: 0, size: '', rating: 5, description: '', images: [], features: [], amenities: [],
      isFeatured: false, isBaru: true, isHot: false, is_active: true, translations: {},
    };
    ED = {
      id: isNew ? null : row.id,
      orig: isNew ? null : row,
      origImages: isNew ? [] : (row.images || []).slice(),
      images: [],
      features: [],
      type: 'outside', rating: 5, flags: {},
      uploaded: [],
      draftKey: 'vs_draft_' + (isNew ? (opts.duplicate ? 'dup' : 'new') : row.id),
      snapshot: '',
      saving: false,
    };
    fillEditor(base);
    $('#edTitle').textContent = isNew ? (opts.duplicate ? 'Villa Baru (salinan)' : 'Tambah Villa') : 'Edit Villa';
    $('#edDangerBox').hidden = isNew;
    ED.snapshot = JSON.stringify(collect());

    var draft = VS.store.get(ED.draftKey, null);
    $('#edDraft').hidden = !(draft && draft.data && JSON.stringify(draft.data) !== ED.snapshot);

    $('#editor').hidden = false;
    d.body.classList.add('no-scroll');
    $('#edForm').scrollTop = 0;
    try { history.pushState({ ed: true }, ''); } catch (e) { /* ignore */ }
    if (isNew && !opts.duplicate) setTimeout(function () { form.title.focus(); }, 80);
  }

  function fillEditor(r) {
    var v = VS.normalizeVilla(r);
    form.title.value = r.title || '';
    form.location.value = r.location || '';
    form.maps_url.value = r.maps_url || '';
    form.price.value = fmtDots(r.price);
    form.price_weekend.value = fmtDots(r.price_weekend);
    form.bedrooms.value = int(r.bedrooms);
    form.bathrooms.value = int(r.bathrooms);
    form.guests.value = int(r.guests);
    form.size.value = r.size || '';
    form.description.value = r.description || '';
    form.is_active.checked = r.is_active !== false;
    ED.type = v.type;
    ED.rating = Math.round(v.rating) || 5;
    ED.flags = { isFeatured: !!r.isFeatured, isBaru: !!r.isBaru, isHot: !!r.isHot };
    ED.features = v.features.slice();
    ED.images = v.images.map(function (u) { return { key: uid(), url: u, status: 'done' }; });
    renderType(); renderStars(); renderFlags(); renderFacs(); renderEdPhotos();
  }

  function collect() {
    return {
      title: form.title.value.replace(/\s+/g, ' ').trim(),
      location: form.location.value.replace(/\s+/g, ' ').trim(),
      maps_url: form.maps_url.value.trim() || null,
      price: int(form.price.value),
      price_weekend: int(form.price_weekend.value) || null,
      type: ED.type,
      bedrooms: int(form.bedrooms.value),
      bathrooms: int(form.bathrooms.value),
      guests: int(form.guests.value),
      size: form.size.value.trim(),
      rating: ED.rating,
      description: form.description.value.trim(),
      images: ED.images.filter(function (it) { return it.status === 'done' && it.url; }).map(function (it) { return it.url; }),
      features: ED.features.slice(),
      amenities: [],
      isFeatured: !!ED.flags.isFeatured,
      isBaru: !!ED.flags.isBaru,
      isHot: !!ED.flags.isHot,
      is_active: !!form.is_active.checked,
    };
  }

  function isDirty() {
    if (!ED) return false;
    if (ED.images.some(function (it) { return it.status === 'uploading'; })) return true;
    return JSON.stringify(collect()) !== ED.snapshot;
  }

  var saveDraftSoon = VS.debounce(function () {
    if (!ED) return;
    if (isDirty()) VS.store.set(ED.draftKey, { t: Date.now(), data: collect() });
    else VS.store.del(ED.draftKey);
  }, 600);
  function changed() { saveDraftSoon(); }

  function renderType() {
    $$('#edType [data-type]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.type === ED.type)); });
  }
  function renderStars() {
    $$('#edStars [data-star]').forEach(function (b) {
      b.classList.toggle('on', +b.dataset.star <= ED.rating);
      b.setAttribute('aria-checked', String(+b.dataset.star === ED.rating));
    });
  }
  function renderFlags() {
    $$('#edFlags [data-flag]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!ED.flags[b.dataset.flag])); });
  }
  function hasFeature(name) {
    var k = name.toLowerCase();
    return ED.features.some(function (f) { return f.toLowerCase() === k; });
  }
  function renderFacs() {
    var html = VS.FACILITIES.map(function (f) {
      return '<button type="button" class="chip" data-fac="' + esc(f.id) + '" aria-pressed="' + hasFeature(f.id) + '">' + icon(f.icon) + esc(f.id) + '</button>';
    }).join('');
    html += ED.features.filter(function (f) { return !PRESET_SET.has(f.toLowerCase()); }).map(function (f) {
      return '<button type="button" class="chip chip--custom" aria-pressed="true" data-rmfac="' + esc(f) + '" title="Ketuk untuk hapus">' + icon(VS.facilityIcon(f)) + esc(f) + '<span class="x" aria-hidden="true">×</span></button>';
    }).join('');
    $('#edFacs').innerHTML = html;
  }

  function tileHTML(it, i, allowCover) {
    var src = it.local || VS.thumbOf(it.url);
    return '<div class="ph' + (it.status === 'error' ? ' ph--err' : '') + '" data-key="' + it.key + '">' +
      '<img src="' + esc(src) + '"' + (!it.local && it.url && src !== it.url ? ' data-fallback="' + esc(it.url) + '"' : '') + ' alt="">' +
      (allowCover ? (i === 0 ? '<span class="ph__badge">Sampul</span>' : '<button type="button" class="ph__cover" data-cover="' + it.key + '" aria-label="Jadikan sampul">★</button>') : (i === 0 ? '<span class="ph__badge">Pertama</span>' : '')) +
      '<button type="button" class="ph__del" data-del="' + it.key + '" aria-label="Hapus foto">✕</button>' +
      (it.status === 'uploading' ? '<div class="ph__prog">' + Math.round((it.progress || 0) * 100) + '%</div><div class="ph__bar"><i style="width:' + Math.round((it.progress || 0) * 100) + '%"></i></div>' : '') +
      (it.status === 'error' ? '<div class="ph__prog">' + esc(it.error || 'Gagal') + '</div>' : '') +
    '</div>';
  }

  function initPhotoSort(box, getList, onSorted) {
    if (!w.Sortable) return;
    if (box._sortable) box._sortable.destroy();
    box._sortable = w.Sortable.create(box, {
      animation: 160, draggable: '.ph[data-key]', filter: '.ph__del, .ph__cover', preventOnFilter: false,
      delay: 180, delayOnTouchOnly: true, ghostClass: 'sortable-ghost',
      onEnd: function () {
        var order = $$('.ph[data-key]', box).map(function (t) { return t.dataset.key; });
        var list = getList();
        list.sort(function (a, b) { return order.indexOf(a.key) - order.indexOf(b.key); });
        onSorted();
      },
    });
  }

  function renderEdPhotos() {
    var box = $('#edPhotos');
    box.innerHTML = ED.images.map(function (it, i) { return tileHTML(it, i, true); }).join('') +
      '<button type="button" class="ph ph--add" id="edAddPhoto">' + icon('plus') + '<span>Tambah foto</span></button>';
    initPhotoSort(box, function () { return ED.images; }, function () { renderEdPhotos(); changed(); });
  }

  function addVillaPhotos(files) {
    var items = photoItemsFromFiles(files);
    if (!items.length) return;
    var ed = ED;
    items.forEach(function (it) {
      ed.images.push(it);
      it.promise = new Promise(function (resolve) {
        enqueue(function () {
          var stem = Date.now() + '_' + uid();
          return makeVariants(it.file, [[1600, 1600, 0.82], [960, 1280, 0.72]]).then(function (b) {
            var ext = b[0].type === 'image/webp' ? 'webp' : 'jpg';
            return uploadBlob('villas', 'uploads/' + stem + '.' + ext, b[0], function (p) { it.progress = p * 0.85; if (ED === ed) setTileProgress($('#edPhotos'), it); })
              .then(function (url) {
                it.url = url;
                return uploadBlob('villas', 'thumbs/' + stem + '.webp', b[1], function (p) { it.progress = 0.85 + p * 0.15; if (ED === ed) setTileProgress($('#edPhotos'), it); });
              });
          }).then(function () {
            it.status = 'done';
            ed.uploaded.push(it.url);
          }).catch(function (e) {
            it.status = 'error';
            it.error = /Format/.test(e.message) ? 'Format tidak didukung' : 'Gagal upload';
            console.warn(e);
          }).finally(function () {
            delete it.file;
            if (ED === ed) { renderEdPhotos(); changed(); }
            resolve();
          });
        });
      });
    });
    renderEdPhotos();
  }

  function removeEdPhoto(key) {
    var i = ED.images.findIndex(function (it) { return it.key === key; });
    if (i < 0) return;
    var it = ED.images.splice(i, 1)[0];
    renderEdPhotos();
    changed();
    if (it.status === 'done') {
      toast('Foto dihapus', null, { label: 'Batal', fn: function () { if (!ED) return; ED.images.splice(Math.min(i, ED.images.length), 0, it); renderEdPhotos(); changed(); } });
    }
  }

  function setCover(key) {
    var i = ED.images.findIndex(function (it) { return it.key === key; });
    if (i <= 0) return;
    ED.images.unshift(ED.images.splice(i, 1)[0]);
    renderEdPhotos();
    changed();
    toast('Dijadikan foto sampul', 'ok');
  }

  /* ---------- translations (English) ---------- */
  function neededStrings(p) {
    var out = [];
    if (p.description) out.push(p.description);
    p.features.forEach(function (f) { if (!VS.facilityPresetEn(f)) out.push(f); });
    return VS.uniq(out.map(function (s) { return s.trim(); }).filter(Boolean));
  }

  function translateMissing(strings, existing) {
    var map = {};
    var missing = [];
    strings.forEach(function (s) { if (existing && existing[s]) map[s] = existing[s]; else missing.push(s); });
    if (!missing.length) return Promise.resolve({ map: map, added: 0 });
    return Promise.all(missing.map(function (s) {
      return VS.translate(s, 'en', 'id').then(function (out) { if (out && out.trim()) map[s] = out.trim(); });
    })).then(function () { return { map: map, added: Object.keys(map).length - (strings.length - missing.length) }; });
  }

  function translateVillaInBackground(id, payload, existing) {
    var strings = neededStrings(payload);
    translateMissing(strings, existing).then(function (res) {
      if (!res.added) return;
      return write('villas?id=eq.' + id, 'PATCH', { translations: { en: res.map } }).then(function (rows) {
        var r = rowById(id);
        if (r && rows[0]) r.translations = rows[0].translations;
      });
    }).catch(function (e) { console.warn('translation skipped', e); });
  }

  /* ---------- save / close ---------- */
  function validate(p) {
    var bad = null;
    if (!p.title) bad = form.title;
    else if (!p.location) bad = form.location;
    else if (!p.price) bad = form.price;
    if (bad) {
      bad.classList.add('is-invalid');
      bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { bad.focus(); }, 300);
      setTimeout(function () { bad.classList.remove('is-invalid'); }, 2500);
      toast(bad === form.price ? 'Harga per malam wajib diisi' : bad === form.title ? 'Nama villa wajib diisi' : 'Lokasi wajib diisi', 'err');
      return false;
    }
    return true;
  }

  function saveEditor() {
    if (!ED || ED.saving) return;
    var waiting = ED.images.filter(function (it) { return it.status === 'uploading'; });
    var btns = [$('#edSave'), $('#edSaveTop')];
    if (waiting.length) {
      btns.forEach(function (b) { b.disabled = true; });
      $('#edSave').textContent = 'Menunggu upload foto…';
      var ed = ED;
      Promise.all(waiting.map(function (it) { return it.promise; })).then(function () {
        btns.forEach(function (b) { b.disabled = false; });
        $('#edSave').textContent = 'Simpan Villa';
        if (ED === ed) saveEditor();
      });
      return;
    }
    var p = collect();
    if (!validate(p)) return;

    var existing = (ED.orig && ED.orig.translations && ED.orig.translations.en) || {};
    var strings = neededStrings(p);
    var known = {};
    strings.forEach(function (s) { if (existing[s]) known[s] = existing[s]; });
    p.translations = { en: known };

    ED.saving = true;
    btns.forEach(function (b) { b.disabled = true; });
    $('#edSave').textContent = 'Menyimpan…';

    var req;
    if (ED.id == null) {
      var minOrder = D.rows.reduce(function (m, r) { return Math.min(m, r.sort_order || 0); }, 1);
      p.sort_order = minOrder - 1;
      req = track(VS.api('villas', { method: 'POST', body: p, headers: { Prefer: 'return=representation' } }));
    } else {
      req = track(write('villas?id=eq.' + ED.id, 'PATCH', p));
    }

    var ed = ED;
    req.then(function (rows) {
      var saved = rows && rows[0];
      if (!saved) throw Object.assign(new Error('ditolak'), { auth: true });
      var idx = D.rows.findIndex(function (r) { return r.id === saved.id; });
      if (idx >= 0) D.rows[idx] = saved; else D.rows.push(saved);
      // files that were removed while editing
      var removed = ed.origImages.concat(ed.uploaded).filter(function (u) { return saved.images.indexOf(u) < 0; });
      if (removed.length) deleteFiles(removed);
      translateVillaInBackground(saved.id, p, existing);
      VS.store.del(ed.draftKey);
      ed.snapshot = JSON.stringify(collect());
      renderList();
      closeEditor(true);
      toast(ed.id == null ? 'Villa baru ditambahkan ✓' : 'Perubahan disimpan ✓', 'ok');
      if (!saved.images.length) setTimeout(function () { toast('Tips: tambahkan foto agar villa lebih menarik', null, null, 3500); }, 2400);
    }).catch(function (e) {
      toastErr(e);
    }).finally(function () {
      ed.saving = false;
      btns.forEach(function (b) { b.disabled = false; });
      $('#edSave').textContent = 'Simpan Villa';
    });
  }

  function discardSessionUploads(ed) {
    var keep = ed.orig ? (ed.orig.images || []) : [];
    var orphans = ed.uploaded.filter(function (u) { return keep.indexOf(u) < 0; });
    if (orphans.length) deleteFiles(orphans);
  }

  /** close the editor; fromPop = triggered by the back button */
  function requestClose(fromPop) {
    if (!ED) return;
    if (isDirty()) {
      if (!confirm('Perubahan belum disimpan.\nKeluar tanpa menyimpan?')) {
        if (fromPop) { try { history.pushState({ ed: true }, ''); } catch (e) { /* ignore */ } }
        return;
      }
      VS.store.del(ED.draftKey);
      discardSessionUploads(ED);
    }
    closeEditor(fromPop ? 'popped' : false);
  }

  function closeEditor(how) {
    if (!ED) return;
    ED.images.forEach(function (it) { if (it.local) URL.revokeObjectURL(it.local); });
    ED = null;
    $('#editor').hidden = true;
    d.body.classList.remove('no-scroll');
    if (how !== 'popped' && history.state && history.state.ed) { try { history.back(); } catch (e) { /* ignore */ } }
  }

  /* ==================================================================
   * Homepage settings (hero photos, texts, terms, FAQ, logo)
   * ================================================================== */
  var heroItems = [];

  function renderHome() {
    var s = D.site.settings;
    $$('[data-set]').forEach(function (el) {
      var k = el.dataset.set;
      if (d.activeElement === el) return;
      var v = s[k] == null ? '' : String(s[k]);
      if (k === 'wa_number') v = displayWa(v);
      el.value = v;
    });
    if (D.site.logo_url) { $('#logoPrev').src = D.site.logo_url; $('#topLogo').src = D.site.logo_url; }
    heroItems = (D.site.hero_images || []).map(function (u) { return { key: uid(), url: u, status: 'done' }; });
    renderHeroPhotos();
    renderFaqEditor();
  }

  function renderHeroPhotos() {
    var box = $('#heroPhotos');
    box.innerHTML = heroItems.map(function (it, i) { return tileHTML(it, i, false); }).join('') +
      '<button type="button" class="ph ph--add" id="heroAdd">' + icon('plus') + '<span>Tambah foto</span></button>';
    initPhotoSort(box, function () { return heroItems; }, function () { renderHeroPhotos(); saveHero(); });
  }

  function saveHero(msg) {
    var urls = heroItems.filter(function (it) { return it.status === 'done' && it.url; }).map(function (it) { return it.url; });
    D.site.hero_images = urls;
    return track(write('site_config?id=eq.1', 'PATCH', { hero_images: urls }))
      .then(function () { if (msg) toast(msg, 'ok'); })
      .catch(toastErr);
  }

  function addHeroPhotos(files) {
    var items = photoItemsFromFiles(files);
    if (!items.length) return;
    items.forEach(function (it) {
      heroItems.push(it);
      enqueue(function () {
        return makeVariants(it.file, [[2000, 2000, 0.82]]).then(function (b) {
          var ext = b[0].type === 'image/webp' ? 'webp' : 'jpg';
          return uploadBlob('site', 'hero/hero_' + Date.now() + '_' + uid() + '.' + ext, b[0], function (p) { it.progress = p; setTileProgress($('#heroPhotos'), it); });
        }).then(function (url) {
          it.url = url; it.status = 'done';
          return saveHero('Foto slide ditambahkan ✓');
        }).catch(function (e) {
          it.status = 'error'; it.error = 'Gagal upload'; console.warn(e);
        }).finally(function () { delete it.file; renderHeroPhotos(); });
      });
    });
    renderHeroPhotos();
  }

  function removeHeroPhoto(key) {
    var i = heroItems.findIndex(function (it) { return it.key === key; });
    if (i < 0) return;
    var it = heroItems.splice(i, 1)[0];
    renderHeroPhotos();
    if (it.status !== 'done') return;
    if (!heroItems.some(function (x) { return x.status === 'done'; })) toast('Tidak ada foto slide — website memakai foto bawaan.', null, null, 3000);
    saveHero();
    var undone = false;
    toast('Foto slide dihapus', null, { label: 'Batal', fn: function () { undone = true; heroItems.splice(Math.min(i, heroItems.length), 0, it); renderHeroPhotos(); saveHero('Foto dikembalikan'); } });
    setTimeout(function () { if (!undone) deleteFiles([it.url]); }, 6000);
  }

  function uploadLogo(file) {
    var btn = $('#logoBtn');
    btn.disabled = true;
    btn.lastChild.textContent = 'Mengupload…';
    makeVariants(file, [[512, 512, 0.9]]).then(function (b) {
      var ext = b[0].type === 'image/webp' ? 'webp' : 'png';
      return uploadBlob('site', 'logo/logo_' + Date.now() + '.' + ext, b[0]);
    }).then(function (url) {
      return track(write('site_config?id=eq.1', 'PATCH', { logo_url: url })).then(function () {
        D.site.logo_url = url;
        $('#logoPrev').src = url; $('#topLogo').src = url;
        toast('Logo diganti ✓', 'ok');
      });
    }).catch(toastErr).finally(function () {
      btn.disabled = false;
      btn.lastChild.textContent = 'Ganti logo';
    });
  }

  /* ---------- FAQ editor ---------- */
  function renderFaqEditor() {
    var faq = Array.isArray(D.site.settings.faq) ? D.site.settings.faq : [];
    $('#faqEdit').innerHTML = faq.map(function (f, i) {
      return '<div class="faq__item" data-i="' + i + '">' +
        '<button type="button" class="btn-icon faq__del" data-faqdel="' + i + '" aria-label="Hapus pertanyaan">' + icon('trash') + '</button>' +
        '<label class="field"><span>Pertanyaan ' + (i + 1) + '</span><input class="input" data-faq="q" value="' + esc(f.q || '') + '" maxlength="160"></label>' +
        '<label class="field"><span>Jawaban</span><textarea class="input" data-faq="a" rows="3" maxlength="800">' + esc(f.a || '') + '</textarea></label>' +
      '</div>';
    }).join('') || '<p class="hint">Belum ada pertanyaan.</p>';
  }

  function readFaq() {
    return $$('#faqEdit .faq__item').map(function (el) {
      return { q: $('[data-faq="q"]', el).value.trim(), a: $('[data-faq="a"]', el).value.trim() };
    });
  }

  /* ---------- settings auto-save + English translation ---------- */
  var settingsTimer = null, settingsChain = Promise.resolve();

  function displayWa(v) {
    var n = VS.waNumber(v);
    if (!n) return v || '';
    var local = n.indexOf('62') === 0 ? '0' + n.slice(2) : n;
    return local.replace(/^(\d{4})(\d{4})(\d+)$/, '$1 $2 $3');
  }

  function normSocial(kind, v) {
    v = String(v || '').trim();
    if (!v) return '';
    if (/^https?:\/\//i.test(v)) return v;
    if (/^(www\.)?(m\.)?(instagram|tiktok|facebook|fb)\.com\//i.test(v)) return 'https://' + v;
    var u = v.replace(/^@/, '').replace(/\s+/g, '');
    if (kind === 'instagram') return 'https://www.instagram.com/' + u + '/';
    if (kind === 'tiktok') return 'https://www.tiktok.com/@' + u;
    return 'https://www.facebook.com/' + u;
  }

  function settingsStrings(s) {
    var out = [];
    ['hero_title', 'hero_subtitle', 'hero_tagline', 'booking_note', 'address'].forEach(function (k) { if (s[k]) out.push(String(s[k]).trim()); });
    String(s.terms || '').split(/\n+/).forEach(function (x) { x = x.replace(/^[\s•\-–*]+/, '').trim(); if (x) out.push(x); });
    (s.faq || []).forEach(function (f) { if (f.q) out.push(f.q.trim()); if (f.a) out.push(f.a.trim()); });
    return VS.uniq(out.filter(Boolean));
  }

  function scheduleSettings(delay) {
    clearTimeout(settingsTimer);
    setSave('saving', 'Menunggu…');
    settingsTimer = setTimeout(saveSettings, delay == null ? 900 : delay);
  }

  function saveSettings() {
    clearTimeout(settingsTimer);
    settingsTimer = null;
    settingsChain = settingsChain.then(function () {
      var s = D.site.settings;
      var strings = settingsStrings(s);
      var oldMap = (s.i18n && s.i18n.en) || {};
      var map = {};
      strings.forEach(function (k) { if (oldMap[k]) map[k] = oldMap[k]; });
      s.i18n = { en: map };
      return track(write('site_config?id=eq.1', 'PATCH', { settings: s })).then(function () {
        var missing = strings.filter(function (k) { return !map[k]; });
        if (missing.length) return translateSettings(missing);
      });
    }).catch(toastErr);
    return settingsChain;
  }

  function translateSettings(missing) {
    return Promise.all(missing.map(function (k) {
      return VS.translate(k, 'en', 'id').then(function (out) { return [k, out]; });
    })).then(function (pairs) {
      var s = D.site.settings;
      var added = 0;
      pairs.forEach(function (p) { if (p[1] && p[1].trim()) { s.i18n.en[p[0]] = p[1].trim(); added++; } });
      if (added) return write('site_config?id=eq.1', 'PATCH', { settings: s });
    }).catch(function (e) { console.warn('translation skipped', e); });
  }

  /* ==================================================================
   * Tabs & contact
   * ================================================================== */
  function showTab(name) {
    $$('.tab').forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.tab === name)); });
    $$('.pane').forEach(function (p) { p.hidden = p.id !== 'pane-' + name; });
    VS.store.set('vs_dash_tab', name);
    w.scrollTo(0, 0);
  }

  function renderContact() {
    var n = VS.waNumber(D.site.settings.wa_number) || CFG.defaultWa;
    $('#waTest').href = VS.waLink(n, 'Tes dari dashboard Villa Sepuncak ✅');
  }

  /* ==================================================================
   * Events
   * ================================================================== */
  function stepperClick(btn) {
    var st = btn.closest('.stepper');
    var input = $('input', st);
    var cur = int(input.value);
    var dir = +btn.dataset.step;
    var step = st.hasAttribute('data-big') && (cur > 10 || (cur === 10 && dir > 0)) ? 5 : 1;
    var next = Math.max(0, Math.min(999, cur + dir * step));
    if (step === 5 && dir < 0 && next < 10) next = 10;
    input.value = next;
    changed();
  }

  function bind() {
    form = $('#edForm');
    PRESET_SET = new Set(VS.FACILITIES.map(function (f) { return f.id.toLowerCase(); }));

    $$('.tab').forEach(function (t) { t.addEventListener('click', function () { showTab(t.dataset.tab); }); });

    $('#addVilla').addEventListener('click', function () { openEditor(null); });
    $('#vSearch').addEventListener('input', VS.debounce(function (e) { D.q = e.target.value; renderList(); }, 150));

    d.addEventListener('click', function (e) {
      var el = e.target, x;
      if (el.closest('#reload')) { loadAll(); return; }
      if ((x = el.closest('.flag[data-id]'))) { toggleFlag(x); return; }
      if ((x = el.closest('[data-edit]'))) { var r = rowById(+x.dataset.edit); if (r) openEditor(r); return; }
      if ((x = el.closest('[data-menu]'))) { openMenu(+x.dataset.menu); return; }
      if (el.closest('[data-menu-close]')) { closeMenu(); return; }
      if ((x = el.closest('[data-act]'))) { menuAction(x.dataset.act); return; }

      // editor
      if (!ED) {
        if (el.closest('#heroAdd')) { $('#heroFile').click(); return; }
        if ((x = el.closest('#heroPhotos [data-del]'))) { removeHeroPhoto(x.dataset.del); return; }
        if ((x = el.closest('[data-faqdel]'))) {
          var faq = readFaq();
          var gone = faq.splice(+x.dataset.faqdel, 1)[0];
          D.site.settings.faq = faq;
          renderFaqEditor();
          scheduleSettings(0);
          toast('Pertanyaan dihapus', null, { label: 'Batal', fn: function () { var f2 = readFaq(); f2.splice(+x.dataset.faqdel, 0, gone); D.site.settings.faq = f2; renderFaqEditor(); scheduleSettings(0); } });
          return;
        }
        return;
      }
      if (el.closest('#edAddPhoto')) { $('#edFile').click(); return; }
      if ((x = el.closest('#edPhotos [data-del]'))) { removeEdPhoto(x.dataset.del); return; }
      if ((x = el.closest('[data-cover]'))) { setCover(x.dataset.cover); return; }
      if ((x = el.closest('[data-type]'))) { ED.type = x.dataset.type; renderType(); changed(); return; }
      if ((x = el.closest('[data-star]'))) { ED.rating = +x.dataset.star; renderStars(); changed(); return; }
      if ((x = el.closest('#edFlags [data-flag]'))) { var k = x.dataset.flag; ED.flags[k] = !ED.flags[k]; renderFlags(); changed(); return; }
      if ((x = el.closest('[data-fac]'))) {
        var name = x.dataset.fac;
        if (hasFeature(name)) ED.features = ED.features.filter(function (f) { return f.toLowerCase() !== name.toLowerCase(); });
        else ED.features.push(name);
        x.setAttribute('aria-pressed', String(hasFeature(name)));
        changed();
        return;
      }
      if ((x = el.closest('[data-rmfac]'))) {
        var rm = x.dataset.rmfac;
        ED.features = ED.features.filter(function (f) { return f !== rm; });
        renderFacs(); changed();
        return;
      }
      if ((x = el.closest('.stepper [data-step]'))) { stepperClick(x); return; }
    });

    d.addEventListener('change', function (e) {
      var el = e.target;
      if (el.matches('[data-active]')) toggleActive(el);
    });

    // editor inputs
    form.addEventListener('input', function (e) {
      var el = e.target;
      if (el.name === 'price' || el.name === 'price_weekend') {
        var f = fmtDots(el.value);
        if (el.value !== f) el.value = f;
      }
      if (el.name === 'bedrooms' || el.name === 'bathrooms' || el.name === 'guests') {
        var dg = digits(el.value).slice(0, 3);
        if (el.value !== dg) el.value = dg;
      }
      if (el.id !== 'facInput') changed();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    var addFac = function () {
      var inp = $('#facInput');
      var v = inp.value.replace(/\s+/g, ' ').trim();
      if (!v) return;
      if (!hasFeature(v)) {
        var preset = VS.FACILITIES.find(function (f) { return f.id.toLowerCase() === v.toLowerCase(); });
        ED.features.push(preset ? preset.id : v.charAt(0).toUpperCase() + v.slice(1));
      }
      inp.value = '';
      renderFacs(); changed();
      inp.focus();
    };
    $('#facAdd').addEventListener('click', addFac);
    $('#facInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addFac(); } });

    $('#edFile').addEventListener('change', function (e) { addVillaPhotos(e.target.files); e.target.value = ''; });
    $('#edSave').addEventListener('click', saveEditor);
    $('#edSaveTop').addEventListener('click', saveEditor);
    $('#edBack').addEventListener('click', function () { requestClose(false); });
    $('#edDelete').addEventListener('click', function () {
      if (!ED || ED.id == null) return;
      var id = ED.id, ed = ED;
      var p = deleteVilla(id);
      if (p && p.then) p.then(function (ok) { if (ok && ED === ed) { VS.store.del(ed.draftKey); ed.snapshot = JSON.stringify(collect()); closeEditor(false); } });
    });
    $('#draftRestore').addEventListener('click', function () {
      var draft = VS.store.get(ED.draftKey, null);
      if (draft && draft.data) {
        var base = Object.assign({}, ED.orig || {}, draft.data);
        fillEditor(base);
        toast('Draf dipulihkan', 'ok');
      }
      $('#edDraft').hidden = true;
    });
    $('#draftDrop').addEventListener('click', function () {
      var draft = VS.store.get(ED.draftKey, null);
      if (draft && draft.data) {
        var keep = ED.orig ? (ED.orig.images || []) : [];
        var orphans = (draft.data.images || []).filter(function (u) { return keep.indexOf(u) < 0; });
        if (orphans.length) deleteFiles(orphans);
      }
      VS.store.del(ED.draftKey);
      $('#edDraft').hidden = true;
    });

    // homepage settings
    $('#heroFile').addEventListener('change', function (e) { addHeroPhotos(e.target.files); e.target.value = ''; });
    $('#logoBtn').addEventListener('click', function () { $('#logoFile').click(); });
    $('#logoFile').addEventListener('change', function (e) { var f = e.target.files[0]; if (f) uploadLogo(f); e.target.value = ''; });
    $('#faqAdd').addEventListener('click', function () {
      var faq = readFaq();
      faq.push({ q: '', a: '' });
      D.site.settings.faq = faq;
      renderFaqEditor();
      var last = $$('#faqEdit [data-faq="q"]').pop();
      if (last) last.focus();
    });
    $('#faqEdit').addEventListener('input', function () {
      D.site.settings.faq = readFaq().filter(function (f) { return f.q || f.a; });
      scheduleSettings();
    });

    $$('[data-set]').forEach(function (el) {
      el.addEventListener('input', function () {
        var k = el.dataset.set;
        if (k === 'wa_number') return; // saved on blur after validation
        D.site.settings[k] = el.dataset.social ? el.value.trim() : el.value;
        scheduleSettings();
      });
      el.addEventListener('blur', function () {
        var k = el.dataset.set;
        if (k === 'wa_number') {
          var n = VS.waNumber(el.value);
          if (n.length < 10 || n.length > 15) { el.classList.add('is-invalid'); toast('Nomor WhatsApp tidak valid', 'err'); return; }
          el.classList.remove('is-invalid');
          if (n !== VS.waNumber(D.site.settings.wa_number)) {
            D.site.settings.wa_number = n;
            scheduleSettings(0);
          }
          el.value = displayWa(n);
          renderContact();
          return;
        }
        if (el.dataset.social) {
          var url = normSocial(el.dataset.social, el.value);
          el.value = url;
          if (url !== D.site.settings[k]) { D.site.settings[k] = url; scheduleSettings(0); }
          return;
        }
        if (settingsTimer) saveSettings();
      });
    });

    // menu: keyboard
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('#menu').hidden) closeMenu();
      else if (ED) requestClose(false);
    });

    // Android back button closes the editor
    w.addEventListener('popstate', function () { if (ED) requestClose(true); });

    w.addEventListener('beforeunload', function (e) {
      if ((ED && isDirty()) || pending || settingsTimer) { e.preventDefault(); e.returnValue = ''; }
    });
  }

  function init() {
    if (VS.extraHeaders['x-dashboard-key'].indexOf('__') === 0) {
      toast('Kunci dashboard belum diatur — perubahan tidak bisa disimpan.', 'err', null, 8000);
    }
    bind();
    showTab(VS.store.get('vs_dash_tab', 'villas'));
    loadAll();
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})(window, document);
