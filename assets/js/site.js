/*!
 * Villa Sepuncak — public website logic
 */
(function (w, d) {
  'use strict';

  var VS = w.VS;
  var $ = VS.$, $$ = VS.$$, esc = VS.esc, icon = VS.icon;
  var html = d.documentElement;

  /* ==================================================================
   * 1. Texts (Indonesian first, English second)
   * ================================================================== */
  var I18N = {
    id: {
      'a11y.skip': 'Langsung ke daftar villa',
      'nav.villas': 'Villa', 'nav.how': 'Cara Booking', 'nav.faq': 'FAQ', 'nav.contact': 'Kontak',
      'hero.browse': 'Lihat Villa', 'hero.ask': 'Tanya Admin',
      'hero.t_villas': 'Villa pilihan', 'hero.t_rating': 'Rating rata-rata', 'hero.t_guests': 'Tamu per villa',
      'why.eyebrow': 'Kenapa Villa Sepuncak', 'why.title': 'Liburan tenang, booking gampang',
      'why.1t': '150+ villa pilihan', 'why.1d': 'Dari villa keluarga sampai villa besar untuk rombongan.',
      'why.2t': 'Booking via WhatsApp', 'why.2d': 'Pilih villa, kirim tanggal, admin langsung bantu.',
      'why.3t': 'Harga jelas', 'why.3d': 'Harga per malam tercantum di setiap villa.',
      'why.4t': 'Lokasi strategis', 'why.4d': 'Cisarua, Megamendung & sekitarnya — sejuk dan mudah dijangkau.',
      'feat.eyebrow': 'Paling diminati', 'feat.title': 'Villa Pilihan',
      'recent.title': 'Terakhir dilihat',
      'list.eyebrow': 'Jelajahi', 'list.title': 'Temukan Villa Anda',
      'list.search': 'Cari nama villa, lokasi, fasilitas…', 'list.filter': 'Filter',
      'list.count': '{n} villa', 'list.count_of': '{n} dari {t} villa',
      'list.empty': 'Villa tidak ditemukan',
      'list.empty_hint': 'Coba ubah kata kunci atau filter. Atau minta admin carikan villa untuk Anda.',
      'list.reset': 'Reset filter', 'list.ask_help': 'Bantu carikan',
      'quick.all': 'Semua', 'quick.pool': 'Kolam Renang', 'quick.resort': 'Dalam Resort', 'quick.outside': 'Luar Resort',
      'quick.promo': 'Promo & Baru', 'quick.big': 'Rombongan 40+',
      'sort.rec': 'Rekomendasi', 'sort.price_asc': 'Harga terendah', 'sort.price_desc': 'Harga tertinggi',
      'sort.guests': 'Kapasitas terbesar', 'sort.rating': 'Rating tertinggi', 'sort.popular': 'Terpopuler',
      'filter.title': 'Filter & Urutkan', 'filter.sort': 'Urutkan', 'filter.guests': 'Kapasitas minimal',
      'filter.beds': 'Kamar tidur minimal', 'filter.budget': 'Budget maksimal / malam', 'filter.type': 'Tipe villa',
      'filter.facilities': 'Fasilitas', 'filter.any': 'Semua', 'filter.show': 'Tampilkan {n} villa',
      'filter.none': 'Tidak ada villa yang cocok', 'filter.nolimit': 'Semua harga',
      'type.resort': 'Dalam Resort', 'type.outside': 'Luar Resort',
      'card.from': 'Mulai dari', 'card.night': '/malam', 'card.rooms': '{n} kamar', 'card.guests': '{n} orang',
      'card.pool': 'Kolam renang', 'card.chat': 'Tanya',
      'badge.promo': 'Promo', 'badge.new': 'Baru', 'badge.hot': 'Hot', 'badge.pop': 'Populer',
      'detail.bedrooms': 'Kamar tidur', 'detail.bathrooms': 'Kamar mandi', 'detail.capacity': 'Kapasitas',
      'detail.people': 'orang', 'detail.type': 'Tipe', 'detail.facilities': 'Fasilitas', 'detail.about': 'Tentang villa',
      'detail.terms': 'Ketentuan Booking', 'detail.similar': 'Villa serupa', 'detail.prev': 'Sebelumnya',
      'detail.next': 'Berikutnya', 'detail.check': 'Cek Ketersediaan', 'detail.map': 'Lihat peta',
      'detail.weekday': 'Weekday / malam', 'detail.weekend': 'Weekend / malam', 'detail.per_night': 'Harga / malam',
      'detail.read_more': 'Baca selengkapnya', 'detail.read_less': 'Tampilkan lebih sedikit',
      'detail.no_fac': 'Tanyakan detail fasilitas ke admin via WhatsApp.', 'detail.size': 'Luas',
      'detail.resort': 'Resort', 'detail.private': 'Privat', 'detail.photos': 'Foto',
      'share.copied': 'Link villa disalin', 'share.text': 'Lihat villa ini di Villa Sepuncak',
      'fav.title': 'Villa Favorit', 'fav.list': 'Daftar', 'fav.compare': 'Bandingkan',
      'fav.empty': 'Belum ada villa favorit',
      'fav.empty_hint': 'Tekan ♥ pada villa untuk menyimpannya di sini, lalu tanyakan sekaligus ke admin.',
      'fav.send_all': 'Tanya Semua via WhatsApp', 'fav.send_n': 'Tanya {n} Villa via WhatsApp',
      'fav.added': 'Disimpan ke favorit', 'fav.removed': 'Dihapus dari favorit', 'fav.undo': 'Batal',
      'fav.browse': 'Lihat villa',
      'cmp.price': 'Harga / malam', 'cmp.guests': 'Kapasitas', 'cmp.beds': 'Kamar tidur', 'cmp.baths': 'Kamar mandi',
      'cmp.type': 'Tipe', 'cmp.rating': 'Rating', 'cmp.facilities': 'Fasilitas',
      'book.title': 'Cek Ketersediaan', 'book.checkin': 'Tanggal check-in', 'book.nights': 'Jumlah malam',
      'book.guests': 'Jumlah tamu', 'book.checkout': 'Check-out: {d}', 'book.send': 'Kirim ke WhatsApp',
      'book.pick': 'Pilih tanggal check-in dulu ya', 'book.opened': 'Membuka WhatsApp…',
      'how.eyebrow': 'Mudah & cepat', 'how.title': 'Cara Booking',
      'how.1t': 'Pilih villa favorit', 'how.1d': 'Jelajahi villa, simpan favorit, dan bandingkan.',
      'how.2t': 'Kirim tanggal via WhatsApp', 'how.2d': 'Pesan otomatis berisi detail villa & tanggal menginap.',
      'how.3t': 'Admin cek ketersediaan', 'how.3d': 'Kami pastikan villa tersedia di tanggal pilihan Anda.',
      'how.4t': 'Bayar DP & siap liburan', 'how.4d': 'Villa dikunci untuk Anda setelah DP diterima.',
      'help.eyebrow': 'Butuh bantuan?', 'help.title': 'Bantu Carikan Villa',
      'help.sub': 'Belum menemukan yang cocok? Ceritakan kebutuhan Anda — admin kami carikan dari 150+ villa di Puncak.',
      'help.p1': 'Konsultasi gratis via WhatsApp', 'help.p2': 'Rekomendasi sesuai budget & jumlah tamu',
      'help.p3': 'Akses ke villa yang belum tampil di website',
      'help.budget': 'Budget per malam', 'help.prefs': 'Yang Anda cari', 'help.notes': 'Catatan tambahan',
      'help.notes_ph': 'Contoh: acara keluarga, dekat Taman Safari…', 'help.submit': 'Kirim Permintaan',
      'faq.eyebrow': 'Ada pertanyaan?', 'faq.title': 'Pertanyaan Umum',
      'ftr.about': 'Sewa villa terbaik di kawasan Puncak, Bogor — untuk liburan keluarga, rombongan, dan acara spesial.',
      'ftr.contact': 'Kontak', 'ftr.follow': 'Ikuti Kami', 'ftr.rights': 'Hak cipta dilindungi.',
      'fab.chat': 'Chat Admin',
      'misc.error': 'Gagal memuat data villa. Periksa koneksi internet Anda.', 'misc.retry': 'Coba lagi',
      'misc.close': 'Tutup',
      'wa.hello': 'Halo Villa Sepuncak 👋', 'wa.check': 'Saya mau cek ketersediaan villa berikut:',
      'wa.check_many': 'Saya mau cek ketersediaan {n} villa berikut:', 'wa.night': 'malam',
      'wa.nights_label': 'Malam', 'wa.nights_one': '1 malam', 'wa.nights_many': '{n} malam',
      'wa.guests': 'Jumlah tamu', 'wa.people': 'orang', 'wa.closing': 'Mohon dibantu cek ketersediaannya ya kak 🙏',
      'wa.general': 'Halo Villa Sepuncak 👋\nSaya mau tanya-tanya soal sewa villa.',
      'wa.help': 'Saya minta dibantu carikan villa dengan kriteria berikut:', 'wa.budget': 'Budget per malam',
      'wa.prefs': 'Yang dicari', 'wa.notes': 'Catatan', 'wa.no_date': 'Tanggal: belum ditentukan',
      'wa.help_close': 'Terima kasih 🙏',
    },
    en: {
      'a11y.skip': 'Skip to villa list',
      'nav.villas': 'Villas', 'nav.how': 'How to Book', 'nav.faq': 'FAQ', 'nav.contact': 'Contact',
      'hero.browse': 'Browse Villas', 'hero.ask': 'Ask Us',
      'hero.t_villas': 'Handpicked villas', 'hero.t_rating': 'Average rating', 'hero.t_guests': 'Guests per villa',
      'why.eyebrow': 'Why Villa Sepuncak', 'why.title': 'Relaxing holidays, easy booking',
      'why.1t': '150+ handpicked villas', 'why.1d': 'From family villas to large villas for big groups.',
      'why.2t': 'Book via WhatsApp', 'why.2d': 'Pick a villa, send your dates, and our admin will help right away.',
      'why.3t': 'Clear pricing', 'why.3d': 'The nightly price is shown on every villa.',
      'why.4t': 'Great locations', 'why.4d': 'Cisarua, Megamendung & around — cool air and easy to reach.',
      'feat.eyebrow': 'Most popular', 'feat.title': 'Featured Villas',
      'recent.title': 'Recently viewed',
      'list.eyebrow': 'Explore', 'list.title': 'Find Your Villa',
      'list.search': 'Search villa name, location, facility…', 'list.filter': 'Filter',
      'list.count': '{n} villas', 'list.count_of': '{n} of {t} villas',
      'list.empty': 'No villas found',
      'list.empty_hint': 'Try a different keyword or filter — or ask our admin to find a villa for you.',
      'list.reset': 'Reset filters', 'list.ask_help': 'Help me find one',
      'quick.all': 'All', 'quick.pool': 'Swimming Pool', 'quick.resort': 'In a Resort', 'quick.outside': 'Standalone',
      'quick.promo': 'Deals & New', 'quick.big': 'Groups 40+',
      'sort.rec': 'Recommended', 'sort.price_asc': 'Lowest price', 'sort.price_desc': 'Highest price',
      'sort.guests': 'Largest capacity', 'sort.rating': 'Top rated', 'sort.popular': 'Most popular',
      'filter.title': 'Filter & Sort', 'filter.sort': 'Sort by', 'filter.guests': 'Minimum capacity',
      'filter.beds': 'Minimum bedrooms', 'filter.budget': 'Max budget / night', 'filter.type': 'Villa type',
      'filter.facilities': 'Facilities', 'filter.any': 'Any', 'filter.show': 'Show {n} villas',
      'filter.none': 'No matching villas', 'filter.nolimit': 'Any price',
      'type.resort': 'In a resort', 'type.outside': 'Standalone',
      'card.from': 'From', 'card.night': '/night', 'card.rooms': '{n} bedrooms', 'card.guests': '{n} guests',
      'card.pool': 'Pool', 'card.chat': 'Ask',
      'badge.promo': 'Deal', 'badge.new': 'New', 'badge.hot': 'Hot', 'badge.pop': 'Popular',
      'detail.bedrooms': 'Bedrooms', 'detail.bathrooms': 'Bathrooms', 'detail.capacity': 'Capacity',
      'detail.people': 'people', 'detail.type': 'Type', 'detail.facilities': 'Facilities', 'detail.about': 'About this villa',
      'detail.terms': 'Booking terms', 'detail.similar': 'Similar villas', 'detail.prev': 'Previous',
      'detail.next': 'Next', 'detail.check': 'Check Availability', 'detail.map': 'View map',
      'detail.weekday': 'Weekday / night', 'detail.weekend': 'Weekend / night', 'detail.per_night': 'Price / night',
      'detail.read_more': 'Read more', 'detail.read_less': 'Show less',
      'detail.no_fac': 'Ask our admin on WhatsApp for facility details.', 'detail.size': 'Size',
      'detail.resort': 'Resort', 'detail.private': 'Private', 'detail.photos': 'Photos',
      'share.copied': 'Villa link copied', 'share.text': 'Check out this villa at Villa Sepuncak',
      'fav.title': 'Saved Villas', 'fav.list': 'List', 'fav.compare': 'Compare',
      'fav.empty': 'No saved villas yet',
      'fav.empty_hint': 'Tap ♥ on a villa to save it here, then ask about all of them at once.',
      'fav.send_all': 'Ask About All via WhatsApp', 'fav.send_n': 'Ask About {n} Villas via WhatsApp',
      'fav.added': 'Saved to favorites', 'fav.removed': 'Removed from favorites', 'fav.undo': 'Undo',
      'fav.browse': 'Browse villas',
      'cmp.price': 'Price / night', 'cmp.guests': 'Capacity', 'cmp.beds': 'Bedrooms', 'cmp.baths': 'Bathrooms',
      'cmp.type': 'Type', 'cmp.rating': 'Rating', 'cmp.facilities': 'Facilities',
      'book.title': 'Check Availability', 'book.checkin': 'Check-in date', 'book.nights': 'Nights',
      'book.guests': 'Guests', 'book.checkout': 'Check-out: {d}', 'book.send': 'Send via WhatsApp',
      'book.pick': 'Please choose a check-in date first', 'book.opened': 'Opening WhatsApp…',
      'how.eyebrow': 'Quick & easy', 'how.title': 'How to Book',
      'how.1t': 'Pick your villa', 'how.1d': 'Browse villas, save your favorites and compare them.',
      'how.2t': 'Send your dates on WhatsApp', 'how.2d': 'A ready-made message with the villa and your dates.',
      'how.3t': 'We check availability', 'how.3d': 'We make sure the villa is free on your dates.',
      'how.4t': 'Pay the deposit & enjoy', 'how.4d': 'The villa is reserved for you once the deposit is received.',
      'help.eyebrow': 'Need help?', 'help.title': 'Help Me Find a Villa',
      'help.sub': 'Haven\'t found the right one? Tell us what you need — we\'ll search our 150+ villas in Puncak for you.',
      'help.p1': 'Free consultation on WhatsApp', 'help.p2': 'Suggestions that fit your budget & group size',
      'help.p3': 'Access to villas not yet listed on the website',
      'help.budget': 'Budget per night', 'help.prefs': 'What are you looking for?', 'help.notes': 'Additional notes',
      'help.notes_ph': 'E.g. family gathering, near Taman Safari…', 'help.submit': 'Send Request',
      'faq.eyebrow': 'Questions?', 'faq.title': 'Frequently Asked Questions',
      'ftr.about': 'The best villa rentals in Puncak, Bogor — for family holidays, groups and special events.',
      'ftr.contact': 'Contact', 'ftr.follow': 'Follow Us', 'ftr.rights': 'All rights reserved.',
      'fab.chat': 'Chat with us',
      'misc.error': 'Couldn\'t load the villas. Please check your internet connection.', 'misc.retry': 'Try again',
      'misc.close': 'Close',
      'wa.hello': 'Hello Villa Sepuncak 👋', 'wa.check': 'I would like to check the availability of this villa:',
      'wa.check_many': 'I would like to check the availability of these {n} villas:', 'wa.night': 'night',
      'wa.nights_label': 'Nights', 'wa.nights_one': '1 night', 'wa.nights_many': '{n} nights',
      'wa.guests': 'Guests', 'wa.people': 'people', 'wa.closing': 'Could you please check availability for me? Thank you 🙏',
      'wa.general': 'Hello Villa Sepuncak 👋\nI have a question about renting a villa.',
      'wa.help': 'Could you help me find a villa with these requirements?', 'wa.budget': 'Budget per night',
      'wa.prefs': 'Looking for', 'wa.notes': 'Notes', 'wa.no_date': 'Dates: not decided yet',
      'wa.help_close': 'Thank you 🙏',
    },
  };

  /* ==================================================================
   * 2. State
   * ================================================================== */
  var S = {
    lang: 'id',
    villas: [],
    byId: new Map(),
    site: { logo: '', hero: [], s: {}, en: {}, wa: VS.config.defaultWa },
    stats: new Map(),
    favs: VS.store.get('vs_favs', null) || VS.store.get('favoriteVillas', []) || [],
    recent: VS.store.get('vs_recent', []),
    f: { q: '', quick: 'all', sort: 'rec', guests: 0, beds: 0, maxPrice: 0, type: 'any', facs: [] },
    list: [],
    trip: VS.store.get('vs_trip', { checkin: '', nights: 1, guests: '' }),
    detailId: null,
    bookIds: [],
    favView: 'list',
    loaded: false,
    pendingVilla: null,
  };
  S.favs = (Array.isArray(S.favs) ? S.favs : []).map(Number).filter(Boolean);
  S.recent = (Array.isArray(S.recent) ? S.recent : []).map(Number).filter(Boolean);
  (function cleanTrip() {
    var ci = VS.parseDate(S.trip.checkin);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    if (!ci || ci < today) S.trip.checkin = '';
    S.trip.nights = Math.max(1, Math.min(30, parseInt(S.trip.nights, 10) || 1));
  })();

  function t(key, vars) {
    var s = (I18N[S.lang] && I18N[S.lang][key]) || I18N.id[key] || key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }

  /* ---------- dynamic content translation ---------- */
  var MT_KEY = 'vs_mt_en_v1';
  var mtCache = VS.store.get(MT_KEY, {}) || {};
  var mtPending = new Set(), mtFailed = new Set(), mtQueue = [];

  function tr(text, villa) {
    if (!text || S.lang !== 'en') return text;
    var k = String(text).trim();
    if (!k || !/[a-z]/i.test(k)) return text;
    if (villa && villa.tr && villa.tr[k]) return villa.tr[k];
    var preset = VS.facilityPresetEn(k);
    if (preset) return preset;
    if (S.site.en[k]) return S.site.en[k];
    if (mtCache[k]) return mtCache[k];
    if (!mtPending.has(k) && !mtFailed.has(k)) { mtPending.add(k); mtQueue.push(k); runMTSoon(); }
    return text;
  }

  var runMTSoon = VS.debounce(function () {
    var batch = mtQueue.splice(0, mtQueue.length);
    if (!batch.length) return;
    var i = 0, active = 0, done = 0, changed = false;
    (function next() {
      while (active < 3 && i < batch.length) {
        (function (k) {
          active++;
          VS.translate(k, 'en', 'id').then(function (out) {
            mtPending.delete(k);
            if (out && out.trim() && out !== k) { mtCache[k] = out; changed = true; } else mtFailed.add(k);
          }).finally(function () {
            active--; done++;
            if (done === batch.length) {
              if (changed) {
                if (Object.keys(mtCache).length > 500) mtCache = {};
                VS.store.set(MT_KEY, mtCache);
                renderDynamic({ quiet: true });
              }
            } else next();
          });
        })(batch[i++]);
      }
    })();
  }, 80);

  /* ==================================================================
   * 3. Helpers
   * ================================================================== */
  function isFav(id) { return S.favs.indexOf(id) >= 0; }
  function popScore(v) { var s = S.stats.get(v.id); return (s ? s.views + s.wa * 5 : 0) + v.bookings * 10; }
  function typeLabel(v) { return t('type.' + v.type); }
  function priceHTML(v, cls) {
    return '<div class="price' + (cls ? ' ' + cls : '') + '"><small>' + esc(t('card.from')) + '</small><b>' +
      esc(VS.fmtPrice(v.price, S.lang)) + '</b><span>' + esc(t('card.night')) + '</span></div>';
  }
  function imgTag(url, alt, opts) {
    opts = opts || {};
    var src = opts.full ? url : VS.thumbOf(url);
    return '<img src="' + esc(src) + '"' + (src !== url ? ' data-fallback="' + esc(url) + '"' : '') +
      (opts.cls ? ' class="' + opts.cls + '"' : '') + ' alt="' + esc(alt || '') + '" loading="' +
      (opts.eager ? 'eager' : 'lazy') + '" decoding="async" draggable="false">';
  }
  function badgesHTML(v) {
    var b = '';
    if (v.isFeatured) b += '<span class="badge badge--promo">' + icon('percent') + esc(t('badge.promo')) + '</span>';
    if (v.isHot) b += '<span class="badge badge--hot">' + icon('flame') + esc(t('badge.hot')) + '</span>';
    if (v.isNew) b += '<span class="badge badge--new">' + icon('sparkles') + esc(t('badge.new')) + '</span>';
    if (!b && S.popular.has(v.id)) b += '<span class="badge badge--pop">' + icon('zap') + esc(t('badge.pop')) + '</span>';
    return b;
  }
  function favBtnHTML(id, cls) {
    var on = isFav(id);
    return '<button type="button" class="' + (cls || 'favbtn') + (on ? ' is-on' : '') + '" data-fav="' + id +
      '" aria-pressed="' + on + '" aria-label="' + esc(t('fav.title')) + '">' + icon('heart', 'ic-off') + icon('heart-f', 'ic-on') + '</button>';
  }
  function starsHTML(r) {
    var out = '<span class="stars" aria-hidden="true">';
    for (var i = 1; i <= 5; i++) out += icon('star-f', i <= Math.round(r) ? '' : 'off');
    return out + '</span>';
  }
  function villaHash(v) { return '#villa-' + VS.slug(v.title) + '-' + v.id; }
  function villaUrl(v) {
    if (!/^https?:$/.test(location.protocol)) return '';
    return location.origin + location.pathname + villaHash(v);
  }
  function mapsUrl(v) {
    return v.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v.location + ', Bogor');
  }
  function fmtPhone(n) {
    n = VS.waNumber(n);
    if (n.indexOf('62') !== 0) return n;
    var local = '0' + n.slice(2);
    return local.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
  }
  var rafMap = new WeakMap();
  function onFrame(el, fn) {
    if (rafMap.get(el)) return;
    rafMap.set(el, true);
    requestAnimationFrame(function () { rafMap.delete(el); fn(el); });
  }
  function canVT() { return !!d.startViewTransition && !VS.reducedMotion(); }

  /* ==================================================================
   * 4. Data
   * ================================================================== */
  var CACHE_KEY = 'vs_cache_v2';

  function hashStr(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return String(h);
  }

  function loadData() {
    var cached = VS.store.get(CACHE_KEY, null);
    if (cached && cached.villas && !S.loaded) applyData(cached);
    $('#loadError').hidden = true;

    return Promise.all([
      VS.api('villas?select=*&order=sort_order.asc,id.asc'),
      VS.api('site_config?select=logo_url,hero_images,settings&id=eq.1'),
      VS.rpc('villa_stats_summary', { p_days: 30 }).catch(function () { return []; }),
    ]).then(function (res) {
      var data = { villas: res[0] || [], site: (res[1] && res[1][0]) || {}, stats: res[2] || [] };
      data.sig = hashStr(JSON.stringify(data.villas) + JSON.stringify(data.site));
      var sameContent = cached && cached.sig === data.sig;
      VS.store.set(CACHE_KEY, data);
      if (sameContent && S.loaded) {
        applyStats(data.stats);
      } else {
        applyData(data);
      }
      // drop favourites / recents of villas that no longer exist
      var keepF = S.favs.filter(function (id) { return S.byId.has(id); });
      if (keepF.length !== S.favs.length) { S.favs = keepF; VS.store.set('vs_favs', S.favs); updateFavCount(); }
      S.recent = S.recent.filter(function (id) { return S.byId.has(id); });
    }).catch(function (err) {
      console.warn('[VS] load failed', err);
      if (!S.loaded) {
        $('#grid').innerHTML = '';
        $('#featuredTrack').innerHTML = '';
        $('#loadError').hidden = false;
      }
    });
  }

  function applyStats(rows) {
    S.stats = new Map();
    (rows || []).forEach(function (r) { S.stats.set(Number(r.villa_id), { views: Number(r.views) || 0, wa: Number(r.wa_clicks) || 0 }); });
    var ranked = S.villas.slice().sort(function (a, b) { return popScore(b) - popScore(a); });
    S.popular = new Set(ranked.slice(0, 3).filter(function (v) { return popScore(v) >= 15; }).map(function (v) { return v.id; }));
  }

  function applyData(data) {
    var site = data.site || {};
    var s = site.settings || {};
    S.site = {
      logo: site.logo_url || '',
      hero: (Array.isArray(site.hero_images) ? site.hero_images : []).filter(Boolean),
      s: s,
      en: (s.i18n && s.i18n.en) || {},
      wa: VS.waNumber(s.wa_number) || VS.config.defaultWa,
    };
    S.villas = (data.villas || []).map(VS.normalizeVilla).filter(function (v) { return v.active; });
    S.villas.sort(function (a, b) { return a.order - b.order || a.id - b.id; });
    S.byId = new Map(S.villas.map(function (v) { return [v.id, v]; }));
    S.villas.forEach(function (v) {
      var en = v.features.map(function (f) { return v.tr[f] || VS.facilityPresetEn(f) || ''; });
      v._hay = VS.norm([v.title, v.location, typeLabel(v), I18N.en['type.' + v.type]].concat(v.features, en).join(' '));
      v._fk = new Set(v.features.map(VS.facilityIcon));
      v._pool = VS.hasPool(v);
    });
    applyStats(data.stats);
    S.loaded = true;
    renderAll();
    if (S.pendingVilla && S.byId.has(S.pendingVilla)) {
      var id = S.pendingVilla; S.pendingVilla = null;
      setTimeout(function () { openDetail(id); }, 250);
    }
  }

  /* ==================================================================
   * 5. Rendering
   * ================================================================== */
  function renderAll() {
    var again = { quiet: !!S.painted };
    applySiteTexts();
    renderLogo();
    setupHero(S.site.hero);
    renderTrust();
    renderFeatured(again);
    renderRecent();
    renderQuickChips();
    renderGrid();
    renderTerms();
    renderFaq(again);
    S.painted = true;
    renderFooter();
    renderHelpChips();
    updateWaLinks();
    updateFavCount();
    if (S.detailId != null && S.byId.has(S.detailId)) renderDetail(S.byId.get(S.detailId), true);
  }

  /** Re-render everything that contains translated / language dependent text. */
  function renderDynamic(opts) {
    applyStatic();
    if (!S.loaded) return;
    applySiteTexts(opts);
    renderTrust();
    renderFeatured(opts);
    renderRecent();
    renderQuickChips();
    renderGrid(opts);
    renderTerms();
    renderFaq({ quiet: true });
    renderFooter();
    renderHelpChips();
    updateWaLinks();
    if (S.detailId != null && S.byId.has(S.detailId)) renderDetail(S.byId.get(S.detailId), true);
    if (isOpen('fav')) renderFav();
    if (isOpen('filter')) renderFilterSheet();
    if (isOpen('book')) renderBookVillas();
  }

  function applyStatic() {
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $$('[data-close]').forEach(function (el) { if (el.tagName === 'BUTTON') el.setAttribute('aria-label', t('misc.close')); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)); });
    updateSortLabel();
  }

  function siteText(key) {
    var v = S.site.s[key];
    return typeof v === 'string' && v.trim() ? tr(v.trim()) : null;
  }

  function applySiteTexts(opts) {
    $$('[data-site]').forEach(function (el) {
      var key = el.getAttribute('data-site');
      var val = siteText(key);
      if (!val) return;
      if (el.id === 'heroTitle') {
        if (el.getAttribute('aria-label') !== val) setHeroTitle(val, opts && opts.quiet);
      } else if (el.textContent !== val) {
        el.textContent = val;
      }
    });
  }

  function setHeroTitle(text, quiet) {
    var el = $('#heroTitle');
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map(function (word, i) {
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + (quiet ? ';animation-duration:.6s' : '') + '">' + esc(word) + '</span></span>';
    }).join(' ');
    el.classList.add('is-split');
  }

  function renderLogo() {
    if (!S.site.logo) return;
    ['#brandLogo', '#ftrLogo'].forEach(function (sel) {
      var el = $(sel);
      if (el && el.getAttribute('src') !== S.site.logo) {
        var im = new Image();
        im.onload = function () { el.src = S.site.logo; };
        im.src = S.site.logo;
      }
    });
  }

  /* ---------- hero slideshow ----------
   * Slow "Ken Burns" zoom is driven by the Web Animations API, so it keeps
   * moving while a photo fades out (no snapping). Each photo has a fixed zoom
   * direction (data-kb). The new photo fades in ON TOP of the old one, which
   * stays fully visible underneath until the fade is done (no dark dip). */
  var KB_MS = 12000, FADE_MS = 1600;
  var KB = {
    in: [{ transform: 'scale(1.14) translate3d(0, 1.6%, 0)' }, { transform: 'scale(1.02) translate3d(0, 0, 0)' }],
    out: [{ transform: 'scale(1.02) translate3d(1.4%, 0, 0)' }, { transform: 'scale(1.14) translate3d(-1.4%, -1%, 0)' }],
  };
  var hero = { key: '', slides: [], idx: 0, shown: null, timer: null, ms: 6500, visible: true };

  function kenBurns(slide, fromMs) {
    if (slide._kb) { slide._kb.cancel(); slide._kb = null; }
    if (VS.reducedMotion() || !slide.animate) return;
    slide._kb = slide.animate(KB[slide.dataset.kb] || KB.in, { duration: KB_MS, easing: 'linear', fill: 'both' });
    if (fromMs) slide._kb.currentTime = fromMs;
  }

  function imgReady(img) {
    if (img.complete && img.naturalWidth) return Promise.resolve();
    var p = img.decode ? img.decode() : new Promise(function (res, rej) { img.onload = res; img.onerror = rej; });
    return p.catch(function () {});
  }

  /** fade `next` in over the photo that is showing now */
  function activate(next, kbFrom) {
    var prev = hero.shown;
    if (prev === next) return;
    clearTimeout(next._cleanup);
    next.classList.remove('is-active', 'is-prev');
    kenBurns(next, kbFrom);
    void next.offsetWidth; // start the fade from opacity 0
    next.classList.add('is-active');
    hero.shown = next;
    if (prev) {
      clearTimeout(prev._cleanup);
      prev.classList.remove('is-active');
      prev.classList.add('is-prev'); // stays visible underneath and keeps moving
      prev._cleanup = setTimeout(function () {
        prev.classList.remove('is-prev');
        if (prev._kb) { prev._kb.cancel(); prev._kb = null; }
        if (prev._drop) prev.remove();
      }, FADE_MS + 200);
    }
  }

  function setupHero(urls) {
    var media = $('#heroMedia');
    if (!urls.length) { buildDots(1); return; }
    var key = urls.join('|');
    if (hero.key === key) return;
    hero.key = key;
    clearInterval(hero.timer);

    var first = new Image();
    first.className = 'hero__slide';
    first.alt = '';
    first.decoding = 'async';
    first.dataset.kb = 'in';
    first.src = urls[0];
    var go = function () {
      var current = hero.shown;
      $$('.hero__slide', media).forEach(function (o) {
        o._drop = true;
        if (o !== current && !o.classList.contains('is-prev')) o.remove();
      });
      media.appendChild(first);
      // continue the zoom exactly where the photo on screen is, so swapping the
      // built-in placeholder for the same uploaded photo is invisible
      var t = current && current._kb && current.dataset.kb === 'in' ? current._kb.currentTime : 0;
      activate(first, t);
      hero.slides = [first];
      for (var i = 1; i < urls.length; i++) {
        var im = d.createElement('img');
        im.className = 'hero__slide'; im.alt = ''; im.decoding = 'async';
        im.dataset.kb = i % 2 ? 'out' : 'in';
        im.dataset.src = urls[i];
        media.appendChild(im);
        hero.slides.push(im);
      }
      hero.idx = 0;
      buildDots(urls.length);
      preloadSlide(1);
      startHero();
    };
    imgReady(first).then(function () { if (first.naturalWidth) go(); });
  }

  function preloadSlide(i) {
    var s = hero.slides[i];
    if (s && s.dataset.src) { s.src = s.dataset.src; delete s.dataset.src; }
  }

  function buildDots(n) {
    var box = $('#heroDots');
    if (n < 2) { box.innerHTML = ''; return; }
    var h = '';
    for (var i = 0; i < n; i++) h += '<span class="hero__dot' + (i === 0 ? ' is-active' : '') + '" data-slide="' + i + '"></span>';
    box.innerHTML = h;
    box.style.setProperty('--slide-ms', hero.ms + 'ms');
  }

  function showSlide(i) {
    var n = hero.slides.length;
    if (n < 2) return;
    i = (i + n) % n;
    if (i === hero.idx) return;
    preloadSlide(i);
    var next = hero.slides[i];
    hero.idx = i;
    preloadSlide((i + 1) % n);
    // only fade in once the photo is fully loaded, otherwise it would flash blank
    imgReady(next).then(function () {
      if (hero.slides[hero.idx] !== next || !next.naturalWidth) return;
      activate(next);
      $$('.hero__dot').forEach(function (dot, k) {
        dot.classList.remove('is-active');
        dot.classList.toggle('is-done', k < i);
        if (k === i) { void dot.offsetWidth; dot.classList.add('is-active'); }
      });
    });
  }

  /* the built-in placeholder photo starts its slow zoom right away */
  (function initHeroPlaceholder() {
    var ph = $('#heroMedia .hero__slide');
    if (!ph) return;
    ph.dataset.kb = 'in';
    hero.slides = [ph];
    hero.shown = ph;
    kenBurns(ph);
  })();

  function startHero() {
    clearInterval(hero.timer);
    if (hero.slides.length < 2 || VS.reducedMotion()) return;
    hero.timer = setInterval(function () {
      if (hero.visible && !d.hidden) showSlide(hero.idx + 1);
    }, hero.ms);
  }

  /* ---------- trust numbers ---------- */
  function renderTrust() {
    var rated = S.villas.filter(function (v) { return v.rating > 0; });
    var r = $('#trustRating'), g = $('#trustGuests');
    if (rated.length) {
      var avg = rated.reduce(function (a, v) { return a + v.rating; }, 0) / rated.length;
      $('b > span', r).textContent = (Math.round(avg * 10) / 10).toFixed(1);
      r.hidden = false;
    }
    var caps = S.villas.map(function (v) { return v.guests; }).filter(Boolean);
    if (caps.length) {
      var mn = Math.min.apply(null, caps), mx = Math.max.apply(null, caps);
      $('b', g).textContent = mn === mx ? String(mx) : mn + '–' + mx;
      g.hidden = false;
    }
  }

  /* ---------- featured ---------- */
  function featuredList() {
    var flagged = S.villas.filter(function (v) { return v.isFeatured || v.isHot || v.isNew; });
    var rest = S.villas.filter(function (v) { return flagged.indexOf(v) < 0; })
      .sort(function (a, b) { return popScore(b) - popScore(a) || b.rating - a.rating || a.order - b.order; });
    return flagged.concat(rest).slice(0, Math.max(flagged.length, 6));
  }

  function fcardHTML(v, i) {
    return '<article class="fcard" data-open="' + v.id + '" data-reveal="left" style="--i:' + Math.min(i, 4) + '">' +
      (v.images[0] ? imgTag(v.images[0], v.title, { cls: 'fcard__img', eager: i < 2 }) : '') +
      '<div class="fcard__badges">' + badgesHTML(v) + '</div>' +
      favBtnHTML(v.id) +
      '<div class="fcard__body">' +
        '<h3 class="fcard__title">' + esc(v.title) + '</h3>' +
        '<p class="fcard__loc">' + icon('pin') + '<span>' + esc(v.location) + '</span></p>' +
        '<div class="fcard__row">' + priceHTML(v) +
          '<div class="fcard__specs">' +
            (v.guests ? '<span>' + icon('users') + v.guests + '</span>' : '') +
            (v.bedrooms ? '<span>' + icon('bed') + v.bedrooms + '</span>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderFeatured(opts) {
    var track = $('#featuredTrack');
    var list = featuredList();
    $('#featured').hidden = !list.length;
    var keep = track.scrollLeft;
    track.innerHTML = list.map(fcardHTML).join('');
    if (opts && opts.quiet) { $$('[data-reveal]', track).forEach(function (el) { el.removeAttribute('data-reveal'); }); track.scrollLeft = keep; }
    else observeReveal(track);
  }

  /* ---------- recently viewed ---------- */
  function mcardHTML(v) {
    return '<article class="mcard" data-open="' + v.id + '">' +
      (v.images[0] ? imgTag(v.images[0], v.title, { cls: 'mcard__img' }) : '<div class="mcard__img"></div>') +
      '<div class="mcard__body"><h4 class="mcard__title">' + esc(v.title) + '</h4>' +
      '<div class="mcard__meta"><b>' + esc(VS.fmtShort(v.price, S.lang)) + '</b>' +
      (v.rating ? '<span>' + icon('star-f') + ' ' + v.rating.toFixed(1) + '</span>' : '') + '</div></div></article>';
  }

  function renderRecent() {
    var list = S.recent.map(function (id) { return S.byId.get(id); }).filter(Boolean).slice(0, 10);
    $('#recentWrap').hidden = list.length === 0;
    $('#recentTrack').innerHTML = list.map(mcardHTML).join('');
  }

  /* ---------- quick filter chips ---------- */
  var QUICK = [
    { id: 'all' },
    { id: 'pool', icon: 'pool', test: function (v) { return v._pool; } },
    { id: 'resort', icon: 'building', test: function (v) { return v.type === 'resort'; } },
    { id: 'outside', icon: 'trees', test: function (v) { return v.type === 'outside'; } },
    { id: 'promo', icon: 'percent', test: function (v) { return v.isFeatured || v.isHot || v.isNew; } },
    { id: 'big', icon: 'users', test: function (v) { return v.guests >= 40; } },
  ];
  var QUICK_BY = {};
  QUICK.forEach(function (q) { QUICK_BY[q.id] = q; });

  function renderQuickChips() {
    var box = $('#quickChips');
    box.innerHTML = QUICK.filter(function (q) {
      if (!q.test) return true;
      var n = S.villas.filter(q.test).length;
      return n > 0 && (n < S.villas.length || q.id === S.f.quick);
    }).map(function (q) {
      return '<button type="button" class="chip" data-quick="' + q.id + '" aria-pressed="' + (S.f.quick === q.id) + '">' +
        (q.icon ? icon(q.icon) : '') + esc(t('quick.' + q.id)) + '</button>';
    }).join('');
  }

  /* ---------- filtering & sorting ---------- */
  var SORTS = {
    rec: function (a, b) { return a.order - b.order || a.id - b.id; },
    price_asc: function (a, b) { return a.price - b.price || a.order - b.order; },
    price_desc: function (a, b) { return b.price - a.price || a.order - b.order; },
    guests: function (a, b) { return b.guests - a.guests || a.price - b.price; },
    rating: function (a, b) { return b.rating - a.rating || popScore(b) - popScore(a); },
    popular: function (a, b) { return popScore(b) - popScore(a) || b.rating - a.rating || a.order - b.order; },
  };
  var SORT_KEYS = ['rec', 'price_asc', 'price_desc', 'guests', 'rating', 'popular'];

  var FAC_FILTERS = [
    ['pool', 'Kolam Renang', 'Swimming Pool'], ['mic', 'Karaoke', 'Karaoke'], ['billiard', 'Biliar', 'Billiards'],
    ['flame', 'BBQ', 'BBQ'], ['thermo', 'Air Panas', 'Hot Water'], ['wifi', 'WiFi', 'WiFi'], ['tv', 'Smart TV', 'Smart TV'],
    ['utensils', 'Dapur', 'Kitchen'], ['smile', 'Taman Bermain', 'Playground'], ['pingpong', 'Tenis Meja', 'Table Tennis'],
    ['ball', 'Mini Soccer', 'Mini Soccer'], ['waves', 'Jacuzzi', 'Jacuzzi'], ['mountain', 'View Gunung', 'Mountain View'],
    ['car', 'Parkir Luas', 'Large Parking'], ['speaker', 'Sound System', 'Sound System'],
  ];

  function filterVillas(f) {
    var terms = VS.norm(f.q).split(' ').filter(Boolean);
    var quick = QUICK_BY[f.quick];
    var list = S.villas.filter(function (v) {
      if (terms.length && !terms.every(function (x) { return v._hay.indexOf(x) >= 0; })) return false;
      if (quick && quick.test && !quick.test(v)) return false;
      if (f.guests && v.guests < f.guests) return false;
      if (f.beds && v.bedrooms < f.beds) return false;
      if (f.maxPrice && v.price > f.maxPrice) return false;
      if (f.type !== 'any' && v.type !== f.type) return false;
      if (f.facs.length && !f.facs.every(function (k) { return v._fk.has(k); })) return false;
      return true;
    });
    return list.sort(SORTS[f.sort] || SORTS.rec);
  }

  function activeFilterCount(f) {
    return (f.guests ? 1 : 0) + (f.beds ? 1 : 0) + (f.maxPrice ? 1 : 0) + (f.type !== 'any' ? 1 : 0) + f.facs.length + (f.sort !== 'rec' ? 1 : 0);
  }

  function updateSortLabel() {
    var el = $('#sortLabel');
    if (el) el.textContent = t('sort.' + S.f.sort);
  }

  /* ---------- villa cards ---------- */
  function cardHTML(v, i, reveal) {
    var imgs = v.images.slice(0, 5);
    var media = imgs.length
      ? imgs.map(function (u, k) { return imgTag(u, k === 0 ? v.title : '', { eager: i < 2 && k === 0 }); }).join('')
      : '<img src="' + VS.config.localHero + '" alt="">';
    var dots = imgs.length > 1 ? '<div class="vcard__dots">' + imgs.map(function (_, k) { return '<i' + (k === 0 ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' : '';
    var nav = imgs.length > 1
      ? '<button type="button" class="vcard__nav vcard__nav--prev" data-cardnav="-1" aria-label="‹">' + icon('chev-l') + '</button>' +
        '<button type="button" class="vcard__nav vcard__nav--next" data-cardnav="1" aria-label="›">' + icon('chev-r') + '</button>'
      : '';
    var pills = '';
    if (v.guests) pills += '<span class="pill">' + icon('users') + esc(t('card.guests', { n: v.guests })) + '</span>';
    if (v.bedrooms) pills += '<span class="pill">' + icon('bed') + esc(t('card.rooms', { n: v.bedrooms })) + '</span>';
    if (v._pool) pills += '<span class="pill">' + icon('pool') + esc(t('card.pool')) + '</span>';
    else pills += '<span class="pill">' + icon(v.type === 'resort' ? 'building' : 'trees') + esc(typeLabel(v)) + '</span>';

    return '<article class="vcard' + (reveal === 'anim' ? ' card-in' : '') + '" data-open="' + v.id + '"' +
      (reveal === 'scroll' ? ' data-reveal' : '') + ' style="--i:' + (reveal === 'anim' ? Math.min(i, 8) : i % 3) + '">' +
      '<div class="vcard__media"><div class="vcard__track">' + media + '</div>' +
        '<div class="vcard__badges">' + badgesHTML(v) + '</div>' + favBtnHTML(v.id) + dots + nav +
      '</div>' +
      '<div class="vcard__body">' +
        '<div class="vcard__top"><h3 class="vcard__title">' + esc(v.title) + '</h3>' +
          (v.rating ? '<span class="rating">' + icon('star-f') + v.rating.toFixed(1) + '</span>' : '') + '</div>' +
        '<p class="vcard__loc">' + icon('pin') + '<span>' + esc(v.location) + '</span></p>' +
        '<div class="vcard__specs">' + pills + '</div>' +
        '<div class="vcard__foot">' + priceHTML(v) +
          '<button type="button" class="btn btn--wa vcard__wa" data-book="' + v.id + '">' + icon('wa') + '<span>' + esc(t('card.chat')) + '</span></button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  var gridRendered = false;
  var cardCache = new Map(); // villa id -> card element (reused while filtering, so photos never reload)

  function renderGrid(opts) {
    opts = opts || {};
    var grid = $('#grid');
    var list = filterVillas(S.f);
    S.list = list.map(function (v) { return v.id; });

    if (opts.animate && gridRendered && !VS.reducedMotion() && Element.prototype.animate) {
      animateGrid(grid, list);
    } else {
      var mode = opts.quiet || gridRendered ? 'none' : 'scroll';
      grid.innerHTML = list.map(function (v, i) { return cardHTML(v, i, mode); }).join('');
      cardCache = new Map();
      $$('.vcard[data-open]', grid).forEach(function (el) { cardCache.set(+el.dataset.open, el); });
      if (mode === 'scroll') observeReveal(grid);
    }
    updateGridMeta(list);
    gridRendered = true;
  }

  function updateGridMeta(list) {
    $('#empty').hidden = list.length > 0 || !S.villas.length;
    var total = S.villas.length;
    $('#resultCount').textContent = list.length === total ? t('list.count', { n: total }) : t('list.count_of', { n: list.length, t: total });
    var cnt = activeFilterCount(S.f);
    var badge = $('#filterCount');
    badge.hidden = !cnt; badge.textContent = cnt;
    updateSortLabel();
  }

  function cardEl(v, i) {
    var tpl = d.createElement('template');
    tpl.innerHTML = cardHTML(v, i, 'none').trim();
    return tpl.content.firstElementChild;
  }

  function syncFavBtn(el) {
    var b = $('[data-fav]', el);
    if (!b) return;
    var on = isFav(+b.dataset.fav);
    b.classList.toggle('is-on', on);
    b.classList.remove('pop');
    b.setAttribute('aria-pressed', String(on));
  }

  var LEAVE_PROPS = ['position', 'left', 'top', 'width', 'height', 'margin', 'pointerEvents', 'zIndex'];
  function resetCard(el) {
    if (el._leave) { var lv = el._leave; el._leave = null; lv.cancel(); }
    if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); });
    if (el.classList.contains('is-leaving')) {
      el.classList.remove('is-leaving');
      LEAVE_PROPS.forEach(function (p) { el.style[p] = ''; });
    }
    if (el.hasAttribute('data-reveal')) {
      if (revealIO) revealIO.unobserve(el);
      el.removeAttribute('data-reveal');
      el.classList.remove('in');
    }
    el.classList.remove('card-in');
  }

  /**
   * FLIP animation: cards that stay glide to their new place, removed cards fade
   * out where they were, new cards rise in. Existing DOM nodes are reused.
   */
  function animateGrid(grid, list) {
    var EASE = 'cubic-bezier(.22,1,.36,1)';
    var vh = w.innerHeight;
    var near = function (r) { return r.bottom > -60 && r.top < vh + 60; };
    var ids = new Set(list.map(function (v) { return v.id; }));

    // FIRST: where everything is right now (including cards still mid-animation)
    var gridBox = grid.getBoundingClientRect();
    var h0 = gridBox.height;
    if (grid.getAnimations) grid.getAnimations().forEach(function (a) { a.cancel(); });
    var all = $$('.vcard[data-open]', grid);
    var first = new Map();
    all.forEach(function (el) { first.set(el, el.getBoundingClientRect()); });
    $$('.vcard:not([data-open])', grid).forEach(function (el) { el.remove(); });

    all.forEach(function (el) {
      if (ids.has(+el.dataset.open)) { resetCard(el); return; }
      if (el.classList.contains('is-leaving')) return;
      var r = first.get(el);
      resetCard(el);
      if (!near(r)) { el.remove(); return; }
      // take it out of the layout but keep it visually where it was, then fade it away
      el.classList.add('is-leaving');
      el.style.position = 'absolute';
      el.style.margin = '0';
      el.style.left = (r.left - gridBox.left) + 'px';
      el.style.top = (r.top - gridBox.top) + 'px';
      el.style.width = r.width + 'px';
      el.style.height = r.height + 'px';
      el.style.pointerEvents = 'none';
      el.style.zIndex = '0';
      var out = el.animate([
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(.9)' },
      ], { duration: 280, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
      el._leave = out;
      out.finished.then(function () {
        if (el._leave !== out) return;
        el.remove();
        out.cancel(); // drop the "faded out" effect so the card is clean if it comes back
        el._leave = null;
        LEAVE_PROPS.forEach(function (p) { el.style[p] = ''; });
        el.classList.remove('is-leaving');
      }, function () { /* cancelled: card came back */ });
    });

    // new order (reusing elements)
    var frag = d.createDocumentFragment();
    var fresh = new Set();
    list.forEach(function (v, i) {
      var el = cardCache.get(v.id);
      if (!el) { el = cardEl(v, i); cardCache.set(v.id, el); fresh.add(el); }
      else if (!el.isConnected) { resetCard(el); syncFavBtn(el); fresh.add(el); }
      frag.appendChild(el);
    });
    grid.appendChild(frag);
    updateGridMeta(list);

    // if the visitor is deep inside the list, show the results from the top
    var meta = $('.list-meta');
    var barBottom = fbar.getBoundingClientRect().bottom;
    var metaTop = meta.getBoundingClientRect().top;
    if (metaTop < barBottom - 2) {
      S.quietScroll = true;
      html.style.scrollBehavior = 'auto';
      w.scrollTo(0, w.scrollY + metaTop - barBottom + 2);
      html.style.scrollBehavior = '';
    }

    // LAST + INVERT + PLAY
    var h1 = grid.getBoundingClientRect().height;
    if (Math.abs(h1 - h0) > 1) {
      grid.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 560, easing: EASE });
    }
    var k = 0;
    list.forEach(function (v) {
      var el = cardCache.get(v.id);
      var r1 = el.getBoundingClientRect();
      var r0 = fresh.has(el) ? null : first.get(el);
      if (r0 && near(r0)) {
        var dx = r0.left - r1.left, dy = r0.top - r1.top;
        if ((Math.abs(dx) > 1 || Math.abs(dy) > 1) && (near(r1) || near(r0))) {
          el.animate([
            { transform: 'translate3d(' + dx + 'px,' + dy + 'px,0)' },
            { transform: 'translate3d(0,0,0)' },
          ], { duration: 620, easing: EASE });
        }
      } else if (near(r1)) {
        el.animate([
          { opacity: 0, transform: 'translate3d(0,28px,0) scale(.96)' },
          { opacity: 1, transform: 'translate3d(0,0,0) scale(1)' },
        ], { duration: 560, delay: 140 + Math.min(k++, 6) * 60, easing: EASE, fill: 'backwards' });
      }
    });
  }

  function setFilter(patch, animate) {
    Object.keys(patch).forEach(function (k) { S.f[k] = patch[k]; });
    renderGrid({ animate: animate !== false });
    $$('#quickChips .chip').forEach(function (c) {
      var on = c.dataset.quick === S.f.quick;
      c.setAttribute('aria-pressed', String(on));
      if (on && patch.quick) {
        var row = c.parentElement;
        row.scrollTo({ left: c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
      }
    });
  }

  function resetFilters() {
    $('#q').value = '';
    $('#qClear').hidden = true;
    setFilter({ q: '', quick: 'all', sort: 'rec', guests: 0, beds: 0, maxPrice: 0, type: 'any', facs: [] });
    renderQuickChips();
  }

  /* ---------- terms / faq / footer ---------- */
  function termLines() {
    var raw = S.site.s.terms;
    return typeof raw === 'string' ? raw.split(/\n+/).map(function (x) { return x.replace(/^[\s•\-–*]+/, '').trim(); }).filter(Boolean) : [];
  }

  function termsListHTML() {
    return termLines().map(function (l) { return '<li>' + esc(tr(l)) + '</li>'; }).join('');
  }

  function renderTerms() {
    var lines = termLines();
    $('#termsBox').hidden = !lines.length;
    $('#termsList').innerHTML = termsListHTML();
  }

  function renderFaq(opts) {
    var quiet = opts && opts.quiet;
    var faq = Array.isArray(S.site.s.faq) ? S.site.s.faq.filter(function (x) { return x && x.q && x.a; }) : [];
    var openIdx = $$('#faqList details').map(function (det, i) { return det.open ? i : -1; }).filter(function (i) { return i >= 0; });
    $('#faq').hidden = !faq.length;
    $('#faqList').innerHTML = faq.map(function (x, i) {
      return '<details class="faq__item"' + (quiet ? '' : ' data-reveal') + (openIdx.indexOf(i) >= 0 ? ' open' : '') + ' style="--i:' + Math.min(i, 5) + '"><summary><span>' + esc(tr(x.q)) + '</span>' + icon('chev-d') +
        '</summary><div class="faq__a"><div>' + esc(tr(x.a)).replace(/\n/g, '<br>') + '</div></div></details>';
    }).join('');
    if (!quiet) observeReveal($('#faqList'));
  }

  function renderFooter() {
    var s = S.site.s;
    var c = '';
    c += '<li><a href="' + esc(VS.waLink(S.site.wa)) + '" target="_blank" rel="noopener">' + icon('wa') + '<span>' + esc(fmtPhone(S.site.wa)) + '</span></a></li>';
    if (s.email) c += '<li><a href="mailto:' + esc(s.email) + '">' + icon('mail') + '<span>' + esc(s.email) + '</span></a></li>';
    if (s.address) {
      var addr = esc(tr(s.address));
      c += '<li>' + (s.maps_url ? '<a href="' + esc(s.maps_url) + '" target="_blank" rel="noopener">' + icon('pin') + '<span>' + addr + '</span></a>' : '<span>' + icon('pin') + '<span>' + addr + '</span></span>') + '</li>';
    }
    $('#ftrContact').innerHTML = c;
    var soc = '';
    [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['facebook', 'Facebook']].forEach(function (p) {
      var url = (s[p[0]] || '').trim();
      if (url && /^https?:\/\//.test(url)) soc += '<a href="' + esc(url) + '" target="_blank" rel="noopener" aria-label="' + p[1] + '">' + icon(p[0]) + '</a>';
    });
    $('#ftrSocial').innerHTML = soc;
    $('#ftrSocial').hidden = !soc;
  }

  function updateWaLinks() {
    var href = VS.waLink(S.site.wa, t('wa.general'));
    $$('[data-wa="general"]').forEach(function (a) { a.href = href; });
  }

  /* ---------- help form chips ---------- */
  var BUDGETS = [
    ['lt3', '< Rp 3 jt', '< IDR 3M'], ['3to5', 'Rp 3–5 jt', 'IDR 3–5M'],
    ['5to8', 'Rp 5–8 jt', 'IDR 5–8M'], ['gt8', '> Rp 8 jt', '> IDR 8M'],
  ];
  var PREFS = [
    ['pool', 'Kolam renang', 'Swimming pool', 'pool'], ['karaoke', 'Karaoke', 'Karaoke', 'mic'],
    ['billiard', 'Biliar', 'Billiards', 'billiard'], ['view', 'View gunung', 'Mountain view', 'mountain'],
    ['bbq', 'BBQ', 'BBQ', 'flame'], ['play', 'Taman bermain', 'Playground', 'smile'],
    ['resort', 'Dalam resort', 'In a resort', 'building'], ['outside', 'Luar resort', 'Standalone', 'trees'],
  ];
  var help = { budget: '', prefs: [] };

  function renderHelpChips() {
    var en = S.lang === 'en';
    $('#helpBudget').innerHTML = BUDGETS.map(function (b) {
      return '<button type="button" class="chip" data-budget="' + b[0] + '" aria-pressed="' + (help.budget === b[0]) + '">' + esc(en ? b[2] : b[1]) + '</button>';
    }).join('');
    $('#helpPrefs').innerHTML = PREFS.map(function (p) {
      return '<button type="button" class="chip" data-pref="' + p[0] + '" aria-pressed="' + (help.prefs.indexOf(p[0]) >= 0) + '">' + icon(p[3]) + esc(en ? p[2] : p[1]) + '</button>';
    }).join('');
  }

  /* ==================================================================
   * 6. Reveal on scroll
   * ================================================================== */
  var revealIO = 'IntersectionObserver' in w ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add('in');
      revealIO.unobserve(el);
      setTimeout(function () { el.removeAttribute('data-reveal'); el.classList.remove('in'); }, 1300);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }) : null;

  function observeReveal(root) {
    var els = $$('[data-reveal]', root || d);
    if (!revealIO || VS.reducedMotion()) { els.forEach(function (el) { el.removeAttribute('data-reveal'); }); return; }
    els.forEach(function (el) { revealIO.observe(el); });
  }

  /* ==================================================================
   * 7. Sheets (bottom sheets / modals) with back-button support
   * ================================================================== */
  var SHEETS = { detail: '#sheetDetail', fav: '#sheetFav', filter: '#sheetFilter', book: '#sheetBook', lightbox: '#lightbox' };
  var stack = [];
  var lastFocus = [];

  function isOpen(name) { return stack.indexOf(name) >= 0; }

  function openSheet(name, opts) {
    opts = opts || {};
    if (isOpen(name)) return;
    var el = $(SHEETS[name]);
    stack.push(name);
    lastFocus.push(d.activeElement);
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add('is-open');
    html.classList.add('lock', 'sheet-open');
    hdrShow();
    try {
      history.pushState({ vs: name, depth: stack.length }, '', opts.hash ? location.pathname + location.search + opts.hash : null);
    } catch (e) { /* file:// in some browsers */ }
    setTimeout(function () {
      var target = $('[data-autofocus]', el) || $('.sheet__panel', el) || el;
      if (target && target.focus) { if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
    }, 60);
  }

  function hideSheet(name) {
    var i = stack.lastIndexOf(name);
    if (i < 0) return;
    stack.splice(i, 1);
    var el = $(SHEETS[name]);
    var panel = $('.sheet__panel', el);
    el.classList.remove('is-dragging');
    if (panel) panel.style.transform = '';
    el.classList.remove('is-open');
    setTimeout(function () { if (!el.classList.contains('is-open')) el.hidden = true; }, 560);
    if (!stack.length) html.classList.remove('lock', 'sheet-open');
    var f = lastFocus.pop();
    if (f && f.focus && d.contains(f)) setTimeout(function () { f.focus({ preventScroll: true }); }, 20);
    if (name === 'detail') { S.detailId = null; }
    if (name === 'lightbox') syncGalleryFromLightbox();
  }

  function closeSheet(name) {
    var st = history.state;
    if (st && st.vs === name && stack[stack.length - 1] === name) history.back();
    else hideSheet(name);
  }

  function closeTop() { if (stack.length) closeSheet(stack[stack.length - 1]); }

  w.addEventListener('popstate', function (e) {
    var depth = (e.state && e.state.depth) || 0;
    while (stack.length > depth) hideSheet(stack[stack.length - 1]);
  });

  /* drag down to close (mobile) */
  function setupDrag(name) {
    var el = $(SHEETS[name]);
    var panel = $('.sheet__panel', el);
    var startY = 0, dy = 0, t0 = 0, active = false, pid = null;
    $$('[data-drag]', el).forEach(function (h) {
      h.addEventListener('pointerdown', function (e) {
        if (e.button > 0 || e.target.closest('button') || w.innerWidth >= 768) return;
        active = true; pid = e.pointerId; startY = e.clientY; dy = 0; t0 = performance.now();
        el.classList.add('is-dragging');
        try { h.setPointerCapture(pid); } catch (er) { /* ignore */ }
      });
      h.addEventListener('pointermove', function (e) {
        if (!active || e.pointerId !== pid) return;
        dy = Math.max(0, e.clientY - startY);
        panel.style.transform = 'translate3d(0,' + dy + 'px,0)';
      });
      var end = function (e) {
        if (!active || (e && e.pointerId !== pid)) return;
        active = false;
        var v = dy / Math.max(1, performance.now() - t0);
        el.classList.remove('is-dragging');
        if (dy > 110 || (dy > 30 && v > 0.55)) closeSheet(name);
        else panel.style.transform = '';
      };
      h.addEventListener('pointerup', end);
      h.addEventListener('pointercancel', end);
    });
  }

  /* simple focus trap */
  d.addEventListener('keydown', function (e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1];
    if (e.key === 'Escape') { e.preventDefault(); closeTop(); return; }
    if (top === 'lightbox' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { lbStep(e.key === 'ArrowRight' ? 1 : -1); return; }
    if (top === 'detail' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/INPUT|TEXTAREA/.test(d.activeElement.tagName)) {
      galStep(e.key === 'ArrowRight' ? 1 : -1); return;
    }
    if (e.key !== 'Tab') return;
    var box = $(SHEETS[top]);
    var f = $$('a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])', box)
      .filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ==================================================================
   * 8. Villa detail
   * ================================================================== */
  function similarVillas(v, n) {
    var feats = new Set(Array.from(v._fk));
    return S.villas.filter(function (x) { return x.id !== v.id; }).map(function (x) {
      var s = 0;
      s += Math.max(0, 1 - Math.abs(x.price - v.price) / Math.max(v.price, 1)) * 4;
      if (v.guests) s += Math.max(0, 1 - Math.abs(x.guests - v.guests) / v.guests) * 3;
      if (x.type === v.type) s += 1.2;
      var shared = 0;
      x._fk.forEach(function (k) { if (k !== 'check' && feats.has(k)) shared++; });
      s += Math.min(shared, 5) * 0.4;
      s += Math.min(popScore(x), 100) / 100;
      return { x: x, s: s };
    }).sort(function (a, b) { return b.s - a.s; }).slice(0, n || 8).map(function (o) { return o.x; });
  }

  function navList() { return S.list.length ? S.list : S.villas.map(function (v) { return v.id; }); }
  function neighbours(id) {
    var l = navList();
    var i = l.indexOf(id);
    if (i < 0) { l = S.villas.map(function (v) { return v.id; }); i = l.indexOf(id); }
    return { prev: i > 0 ? S.byId.get(l[i - 1]) : null, next: i >= 0 && i < l.length - 1 ? S.byId.get(l[i + 1]) : null };
  }

  function detailHTML(v) {
    var imgs = v.images.length ? v.images : [VS.config.localHero];
    var on = isFav(v.id);
    var gal = '<div class="gal" id="gal"><div class="gal__track" id="galTrack">' +
      imgs.map(function (u, i) {
        return '<img src="' + esc(u) + '" alt="' + esc(v.title + ' — ' + (i + 1)) + '" loading="' + (i < 2 ? 'eager' : 'lazy') + '" decoding="async" draggable="false" data-gi="' + i + '">';
      }).join('') + '</div>' +
      '<div class="gal__top"><button type="button" class="gal__btn" data-close aria-label="' + esc(t('misc.close')) + '">' + icon('arrow-l') + '</button>' +
        '<div class="gal__group"><button type="button" class="gal__btn" data-share="' + v.id + '" aria-label="Share">' + icon('share') + '</button>' +
        '<button type="button" class="gal__btn favtoggle' + (on ? ' is-on' : '') + '" data-fav="' + v.id + '" aria-pressed="' + on + '" aria-label="' + esc(t('fav.title')) + '">' + icon('heart', 'ic-off') + icon('heart-f', 'ic-on') + '</button></div></div>' +
      (imgs.length > 1 ? '<div class="gal__count">' + icon('image') + '<span id="galIdx">1</span>&nbsp;/&nbsp;' + imgs.length + '</div>' : '') +
    '</div>';
    var thumbs = imgs.length > 1 ? '<div class="gal__thumbs" id="galThumbs">' + imgs.map(function (u, i) {
      return '<button type="button" data-goto="' + i + '"' + (i === 0 ? ' class="on"' : '') + ' aria-label="' + (i + 1) + '">' + imgTag(u, '') + '</button>';
    }).join('') + '</div>' : '';

    var price = '<div class="pricebox"><div><div class="price"><small>' + esc(t(v.priceWeekend ? 'detail.weekday' : 'detail.per_night')) + '</small><b>' + esc(VS.fmtPrice(v.price, S.lang)) + '</b></div></div>' +
      (v.priceWeekend ? '<div><div class="price"><small>' + esc(t('detail.weekend')) + '</small><b>' + esc(VS.fmtPrice(v.priceWeekend, S.lang)) + '</b></div></div>' : '') + '</div>';

    var specs = '<div class="specs">' +
      '<div class="spec">' + icon('bed') + '<b>' + (v.bedrooms || '–') + '</b><span>' + esc(t('detail.bedrooms')) + '</span></div>' +
      '<div class="spec">' + icon('bath') + '<b>' + (v.bathrooms || '–') + '</b><span>' + esc(t('detail.bathrooms')) + '</span></div>' +
      '<div class="spec">' + icon('users') + '<b>' + (v.guests || '–') + '</b><span>' + esc(t('detail.capacity')) + '</span></div>' +
      '<div class="spec">' + icon(v.type === 'resort' ? 'building' : 'trees') + '<b>' + esc(t(v.type === 'resort' ? 'detail.resort' : 'detail.private')) + '</b><span>' + esc(t('detail.type')) + '</span></div>' +
    '</div>';

    var facs = v.features.length
      ? '<ul class="facs">' + v.features.map(function (f) { return '<li class="fac">' + icon(VS.facilityIcon(f)) + '<span>' + esc(tr(f, v)) + '</span></li>'; }).join('') + '</ul>'
      : '<p class="note">' + icon('info') + '<span>' + esc(t('detail.no_fac')) + '</span></p>';

    var desc = v.description ? tr(v.description, v) : '';
    var long = desc.length > 260;
    var about = desc ? '<section class="dsec"><h3>' + esc(t('detail.about')) + '</h3><p class="desc' + (long ? ' clamp' : '') + '" id="dDesc">' + esc(desc) + '</p>' +
      (long ? '<button type="button" class="linkbtn" id="dMore">' + esc(t('detail.read_more')) + icon('chev-d') + '</button>' : '') + '</section>' : '';

    var terms = termLines().length ? '<section class="dsec"><h3>' + esc(t('detail.terms')) + '</h3><ul class="terms__list">' + termsListHTML() + '</ul></section>' : '';

    var sim = similarVillas(v, 8);
    var similar = sim.length ? '<section class="dsec"><h3>' + esc(t('detail.similar')) + '</h3><div class="hscroll hscroll--mini">' + sim.map(mcardHTML).join('') + '</div></section>' : '';

    var nb = neighbours(v.id);
    var nav = '<nav class="dnav">' +
      '<button type="button" data-nav="prev"' + (nb.prev ? ' data-to="' + nb.prev.id + '"' : ' disabled') + '><small>' + icon('chev-l') + esc(t('detail.prev')) + '</small><b>' + esc(nb.prev ? nb.prev.title : '—') + '</b></button>' +
      '<button type="button" class="next" data-nav="next"' + (nb.next ? ' data-to="' + nb.next.id + '"' : ' disabled') + '><small>' + esc(t('detail.next')) + icon('chev-r') + '</small><b>' + esc(nb.next ? nb.next.title : '—') + '</b></button>' +
    '</nav>';

    return '<div class="dview" id="dview">' + gal + thumbs +
      '<div class="detail">' +
        '<div class="detail__badges">' + badgesHTML(v) + '</div>' +
        '<h2 class="detail__title" id="dTitle">' + esc(v.title) + '</h2>' +
        '<p class="detail__loc">' + icon('pin') + '<span>' + esc(v.location) + ' <a href="' + esc(mapsUrl(v)) + '" target="_blank" rel="noopener">' + esc(t('detail.map')) + '</a></span></p>' +
        (v.rating ? '<div class="detail__rating">' + starsHTML(v.rating) + '<span>' + v.rating.toFixed(1) + '</span></div>' : '') +
        price + specs +
        '<section class="dsec"><h3>' + esc(t('detail.facilities')) + '</h3>' + facs + '</section>' +
        about + terms + similar + nav +
      '</div></div>';
  }

  function dbarHTML(v) {
    return priceHTML(v) + '<button type="button" class="btn btn--wa btn--lg btn--shine" data-book="' + v.id + '">' + icon('wa') + '<span>' + esc(t('detail.check')) + '</span></button>';
  }

  function renderDetail(v, keepScroll) {
    var sc = $('#detailScroll');
    var top = sc.scrollTop;
    var galIdx = keepScroll ? currentGalIdx() : 0;
    sc.innerHTML = detailHTML(v);
    $('#dbar').innerHTML = dbarHTML(v);
    $('#dheadTitle').textContent = v.title;
    var df = $('#dheadFav');
    df.dataset.fav = v.id;
    df.classList.toggle('is-on', isFav(v.id));
    df.setAttribute('aria-pressed', String(isFav(v.id)));
    if (keepScroll) {
      sc.scrollTop = top;
      if (galIdx) { var tr = $('#galTrack'); tr.scrollLeft = galIdx * tr.clientWidth; }
    } else {
      sc.scrollTop = 0;
      $('#dhead').classList.remove('is-on');
    }
  }

  function openDetail(id, opts) {
    var v = S.byId.get(id);
    if (!v) return;
    opts = opts || {};
    if (isOpen('detail')) {
      swapDetail(v, opts.dir || 1);
    } else {
      S.detailId = id;
      renderDetail(v);
      openSheet('detail', { hash: villaHash(v) });
    }
    S.detailId = id;
    trackView(id);
    pushRecent(id);
  }

  function swapDetail(v, dir) {
    var view = $('#dview');
    try { history.replaceState(history.state, '', location.pathname + location.search + villaHash(v)); } catch (e) { /* ignore */ }
    var sc = $('#detailScroll');
    if (!view || VS.reducedMotion()) { renderDetail(v); return; }
    view.classList.add('is-leaving', dir > 0 ? 'to-left' : 'to-right');
    setTimeout(function () {
      renderDetail(v);
      sc.scrollTop = 0;
      var nv = $('#dview');
      nv.classList.add('is-entering');
      if (dir < 0) nv.classList.add('from-left');
      setTimeout(function () { nv.classList.remove('is-entering', 'from-left'); }, 600);
    }, 220);
  }

  function currentGalIdx() {
    var tr = $('#galTrack');
    return tr && tr.clientWidth ? Math.round(tr.scrollLeft / tr.clientWidth) : 0;
  }

  function galGo(i, smooth) {
    var tr = $('#galTrack');
    if (!tr) return;
    var n = tr.children.length;
    i = Math.max(0, Math.min(n - 1, i));
    tr.scrollTo({ left: i * tr.clientWidth, behavior: smooth === false ? 'auto' : 'smooth' });
  }
  function galStep(dir) { galGo(currentGalIdx() + dir); }

  function onGalScroll(tr) {
    var i = currentGalIdx();
    var idx = $('#galIdx');
    if (idx) idx.textContent = i + 1;
    var thumbs = $('#galThumbs');
    if (thumbs) {
      $$('button', thumbs).forEach(function (b, k) { b.classList.toggle('on', k === i); });
      var act = thumbs.children[i];
      if (act) {
        var l = act.offsetLeft - thumbs.clientWidth / 2 + act.clientWidth / 2;
        thumbs.scrollTo({ left: l, behavior: 'smooth' });
      }
    }
  }

  function trackView(id) {
    var key = 'vs_seen_' + id;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) { /* ignore */ }
    VS.rpc('track_villa', { p_villa: id, p_kind: 'view' }).catch(function () {});
  }
  function trackWa(ids) {
    ids.forEach(function (id) { VS.rpc('track_villa', { p_villa: id, p_kind: 'wa' }).catch(function () {}); });
  }

  function pushRecent(id) {
    S.recent = [id].concat(S.recent.filter(function (x) { return x !== id; })).slice(0, 10);
    VS.store.set('vs_recent', S.recent);
    renderRecent();
  }

  function shareVilla(v) {
    var url = villaUrl(v) || location.href;
    var data = { title: v.title + ' — Villa Sepuncak', text: t('share.text') + ': ' + v.title, url: url };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    copyText(url).then(function () { toast(t('share.copied'), 'check'); });
  }

  function copyText(txt) {
    if (navigator.clipboard && w.isSecureContext) return navigator.clipboard.writeText(txt).catch(fallback);
    return Promise.resolve(fallback());
    function fallback() {
      var ta = d.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      d.body.appendChild(ta); ta.select();
      try { d.execCommand('copy'); } catch (e) { /* ignore */ }
      ta.remove();
    }
  }

  /* ==================================================================
   * 9. Photo viewer
   * ================================================================== */
  var lb = { imgs: [] };

  function openLightbox(imgs, idx) {
    lb.imgs = imgs;
    var track = $('#lbTrack');
    track.innerHTML = imgs.map(function (u, i) {
      return '<div class="lightbox__slide"><img src="' + esc(u) + '" alt="" loading="' + (Math.abs(i - idx) < 2 ? 'eager' : 'lazy') + '" decoding="async" draggable="false"></div>';
    }).join('');
    openSheet('lightbox');
    requestAnimationFrame(function () {
      track.scrollLeft = idx * track.clientWidth;
      updateLbCount();
    });
  }
  function lbIdx() { var tr = $('#lbTrack'); return tr.clientWidth ? Math.round(tr.scrollLeft / tr.clientWidth) : 0; }
  function updateLbCount() { $('#lbCount').textContent = (lbIdx() + 1) + ' / ' + lb.imgs.length; }
  function lbStep(dir) {
    var tr = $('#lbTrack');
    var i = Math.max(0, Math.min(lb.imgs.length - 1, lbIdx() + dir));
    tr.scrollTo({ left: i * tr.clientWidth, behavior: 'smooth' });
  }
  function syncGalleryFromLightbox() {
    if (!isOpen('detail')) return;
    galGo(lbIdx(), false);
  }

  (function lightboxSwipeDown() {
    var box = $('#lightbox');
    var y0 = 0, x0 = 0, dy = 0, on = false, img = null;
    box.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { on = false; return; }
      on = true; y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0;
      img = e.target.closest('.lightbox__slide') ? $('img', e.target.closest('.lightbox__slide')) : null;
    }, { passive: true });
    box.addEventListener('touchmove', function (e) {
      if (!on || !img) return;
      var ddy = e.touches[0].clientY - y0, ddx = e.touches[0].clientX - x0;
      if (Math.abs(ddy) < Math.abs(ddx) * 1.2 && !box.classList.contains('is-dragging')) return;
      dy = ddy;
      box.classList.add('is-dragging');
      img.style.transform = 'translate3d(0,' + dy + 'px,0) scale(' + (1 - Math.min(Math.abs(dy) / 1200, 0.15)) + ')';
      box.style.backgroundColor = 'rgba(0,0,0,' + Math.max(0.35, 0.96 - Math.abs(dy) / 500) + ')';
    }, { passive: true });
    box.addEventListener('touchend', function () {
      if (!on) return;
      on = false;
      box.classList.remove('is-dragging');
      box.style.backgroundColor = '';
      if (img) img.style.transform = '';
      if (Math.abs(dy) > 110) closeSheet('lightbox');
      dy = 0;
    });
  })();

  /* ==================================================================
   * 10. Favourites
   * ================================================================== */
  function updateFavCount(bump) {
    var n = S.favs.length;
    var c = $('#favCount');
    c.textContent = n;
    c.hidden = n === 0;
    if (bump && n) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
  }

  function toggleFav(id, srcBtn) {
    var on = !isFav(id);
    if (on) S.favs.unshift(id); else S.favs = S.favs.filter(function (x) { return x !== id; });
    VS.store.set('vs_favs', S.favs);
    $$('[data-fav="' + id + '"]').forEach(function (b) {
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
      b.classList.remove('pop');
      if (on && b === srcBtn) { void b.offsetWidth; b.classList.add('pop'); }
    });
    if (on && srcBtn && !VS.reducedMotion() && !isOpen('detail')) flyHeart(srcBtn);
    else updateFavCount(on);
    toast(t(on ? 'fav.added' : 'fav.removed'), on ? 'heart-f' : 'heart', on ? null : { label: t('fav.undo'), fn: function () { toggleFav(id); } });
    if (isOpen('fav')) renderFav();
  }

  /** a small heart flies from the button into the header counter */
  function flyHeart(from) {
    hdrShow();
    var target = $('#favOpen');
    var a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
    var el = d.createElement('div');
    el.innerHTML = icon('heart-f');
    el.style.cssText = 'position:fixed;z-index:200;left:' + (a.left + a.width / 2 - 12) + 'px;top:' + (a.top + a.height / 2 - 12) + 'px;width:24px;height:24px;color:#e5484d;pointer-events:none';
    $('svg', el).style.cssText = 'width:24px;height:24px';
    d.body.appendChild(el);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    var anim = el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * 0.35 + 'px,' + (dy * 0.35 - 70) + 'px) scale(1.5)', opacity: 1, offset: 0.4 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.5)', opacity: 0.6 },
    ], { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)' });
    anim.onfinish = function () { el.remove(); updateFavCount(true); };
  }

  function renderFav() {
    var list = S.favs.map(function (id) { return S.byId.get(id); }).filter(Boolean);
    var body = $('#favBody');
    var seg = $('#favSeg');
    seg.hidden = list.length < 2;
    if (list.length < 2) S.favView = 'list';
    seg.classList.toggle('is-second', S.favView === 'compare');
    $$('button', seg).forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.view === S.favView)); });
    $('#favFoot').hidden = !list.length;
    var send = $('#favSendAll span');
    send.textContent = list.length > 1 ? t('fav.send_n', { n: list.length }) : t('detail.check');

    if (!list.length) {
      body.innerHTML = '<div class="favempty"><div class="empty__ic">' + icon('heart') + '</div><h3>' + esc(t('fav.empty')) + '</h3><p>' + esc(t('fav.empty_hint')) +
        '</p><button type="button" class="btn btn--navy" id="favBrowse" style="margin-top:16px">' + esc(t('fav.browse')) + '</button></div>';
      return;
    }
    if (S.favView === 'compare') { body.innerHTML = compareHTML(list); return; }
    body.innerHTML = '<div class="favlist">' + list.map(function (v, i) {
      return '<div class="favitem" style="--i:' + i + '">' +
        (v.images[0] ? imgTag(v.images[0], v.title).replace('<img ', '<img data-open="' + v.id + '" ') : '') +
        '<div class="favitem__body" data-open="' + v.id + '"><div class="favitem__title">' + esc(v.title) + '</div>' +
        '<div class="favitem__meta">' + (v.guests ? '<span>' + esc(t('card.guests', { n: v.guests })) + '</span>' : '') + (v.bedrooms ? '<span>· ' + esc(t('card.rooms', { n: v.bedrooms })) + '</span>' : '') + '</div>' +
        '<div class="favitem__price">' + esc(VS.fmtPrice(v.price, S.lang)) + ' <span style="color:var(--ink-500);font-weight:600;font-size:12px">' + esc(t('card.night')) + '</span></div></div>' +
        '<div class="favitem__act"><button type="button" class="iconbtn iconbtn--wa" data-book="' + v.id + '" aria-label="WhatsApp">' + icon('wa') + '</button>' +
        '<button type="button" class="iconbtn iconbtn--del" data-unfav="' + v.id + '" aria-label="' + esc(t('fav.removed')) + '">' + icon('trash') + '</button></div></div>';
    }).join('') + '</div>';
  }

  function compareHTML(list) {
    var minPrice = Math.min.apply(null, list.map(function (v) { return v.price; }));
    var maxG = Math.max.apply(null, list.map(function (v) { return v.guests; }));
    var maxR = Math.max.apply(null, list.map(function (v) { return v.rating; }));
    var maxB = Math.max.apply(null, list.map(function (v) { return v.bedrooms; }));
    var row = function (label, fn) {
      return '<tr><th scope="row">' + esc(label) + '</th>' + list.map(function (v) { return fn(v); }).join('') + '</tr>';
    };
    return '<div class="cmp"><table><thead><tr><th></th>' + list.map(function (v) {
      return '<th><div class="cmp__head" data-open="' + v.id + '">' + (v.images[0] ? imgTag(v.images[0], v.title) : '') + '<b>' + esc(v.title) + '</b></div></th>';
    }).join('') + '</tr></thead><tbody>' +
      row(t('cmp.price'), function (v) { return '<td' + (v.price === minPrice ? ' class="best"' : '') + '>' + esc(VS.fmtPrice(v.price, S.lang)) + '</td>'; }) +
      row(t('cmp.guests'), function (v) { return '<td' + (v.guests === maxG ? ' class="best"' : '') + '>' + (v.guests || '–') + ' ' + esc(t('detail.people')) + '</td>'; }) +
      row(t('cmp.beds'), function (v) { return '<td' + (v.bedrooms === maxB && v.bedrooms ? ' class="best"' : '') + '>' + (v.bedrooms || '–') + '</td>'; }) +
      row(t('cmp.baths'), function (v) { return '<td>' + (v.bathrooms || '–') + '</td>'; }) +
      row(t('cmp.type'), function (v) { return '<td>' + esc(typeLabel(v)) + '</td>'; }) +
      row(t('cmp.rating'), function (v) { return '<td' + (v.rating === maxR && v.rating ? ' class="best"' : '') + '>' + (v.rating ? '★ ' + v.rating.toFixed(1) : '–') + '</td>'; }) +
      row(t('cmp.facilities'), function (v) {
        return '<td>' + (v.features.length ? v.features.slice(0, 8).map(function (f) { return '<span class="chipline">• ' + esc(tr(f, v)) + '</span>'; }).join('') : '–') + '</td>';
      }) +
    '</tbody></table></div>';
  }

  /* ==================================================================
   * 11. Filter sheet
   * ================================================================== */
  var draft = null;

  function priceBounds() {
    var prices = S.villas.map(function (v) { return v.price; }).filter(Boolean);
    if (!prices.length) return { min: 0, max: 0, step: 250000 };
    var step = 250000;
    return { min: Math.floor(Math.min.apply(null, prices) / step) * step, max: Math.ceil(Math.max.apply(null, prices) / step) * step, step: step };
  }

  function chipGroup(name, items, current) {
    return '<div class="chips chips--wrap">' + items.map(function (it) {
      var on = Array.isArray(current) ? current.indexOf(it[0]) >= 0 : current === it[0];
      return '<button type="button" class="chip" data-fk="' + name + '" data-fv="' + esc(it[0]) + '" aria-pressed="' + on + '">' + (it[2] ? icon(it[2]) : '') + esc(it[1]) + '</button>';
    }).join('') + '</div>';
  }

  function renderFilterSheet() {
    if (!draft) draft = JSON.parse(JSON.stringify(S.f));
    var maxG = Math.max.apply(null, [0].concat(S.villas.map(function (v) { return v.guests; })));
    var maxB = Math.max.apply(null, [0].concat(S.villas.map(function (v) { return v.bedrooms; })));
    var guests = [[0, t('filter.any')]].concat([10, 20, 30, 40, 60, 80].filter(function (n) { return n <= maxG; }).map(function (n) { return [n, n + '+']; }));
    var beds = [[0, t('filter.any')]].concat([2, 3, 4, 6, 8, 10].filter(function (n) { return n <= maxB; }).map(function (n) { return [n, n + '+']; }));
    var pb = priceBounds();
    var val = draft.maxPrice || pb.max;
    var pct = pb.max > pb.min ? ((val - pb.min) / (pb.max - pb.min)) * 100 : 100;
    var facs = FAC_FILTERS.filter(function (f) { return S.villas.some(function (v) { return v._fk.has(f[0]); }); })
      .map(function (f) { return [f[0], S.lang === 'en' ? f[2] : f[1], f[0]]; });

    $('#filterBody').innerHTML =
      '<div class="fgroup"><h3>' + esc(t('filter.sort')) + '</h3>' + chipGroup('sort', SORT_KEYS.map(function (k) { return [k, t('sort.' + k)]; }), draft.sort) + '</div>' +
      '<div class="fgroup"><h3>' + esc(t('filter.guests')) + '</h3>' + chipGroup('guests', guests.map(function (g) { return [String(g[0]), g[1]]; }), String(draft.guests)) + '</div>' +
      '<div class="fgroup"><h3>' + esc(t('filter.beds')) + '</h3>' + chipGroup('beds', beds.map(function (g) { return [String(g[0]), g[1]]; }), String(draft.beds)) + '</div>' +
      (pb.max > pb.min ? '<div class="fgroup"><h3>' + esc(t('filter.budget')) + ' <output id="budgetOut"></output></h3>' +
        '<input class="range" id="budgetRange" type="range" min="' + pb.min + '" max="' + pb.max + '" step="' + pb.step + '" value="' + val + '" style="--p:' + pct + '%">' +
        '<div class="range-ends"><span>' + esc(VS.fmtShort(pb.min, S.lang)) + '</span><span>' + esc(VS.fmtShort(pb.max, S.lang)) + '</span></div></div>' : '') +
      '<div class="fgroup"><h3>' + esc(t('filter.type')) + '</h3>' + chipGroup('type', [['any', t('filter.any')], ['resort', t('type.resort'), 'building'], ['outside', t('type.outside'), 'trees']], draft.type) + '</div>' +
      (facs.length ? '<div class="fgroup"><h3>' + esc(t('filter.facilities')) + '</h3>' + chipGroup('facs', facs, draft.facs) + '</div>' : '');
    updateBudgetOut();
    updateFilterApply();
  }

  function updateBudgetOut() {
    var r = $('#budgetRange'), o = $('#budgetOut');
    if (!r || !o) return;
    var pb = priceBounds();
    var v = +r.value;
    draft.maxPrice = v >= pb.max ? 0 : v;
    o.textContent = draft.maxPrice ? '≤ ' + VS.fmtShort(v, S.lang) : t('filter.nolimit');
    r.style.setProperty('--p', ((v - pb.min) / (pb.max - pb.min)) * 100 + '%');
  }

  function updateFilterApply() {
    var n = filterVillas(draft).length;
    var b = $('#filterApply');
    b.textContent = n ? t('filter.show', { n: n }) : t('filter.none');
    b.disabled = !n;
  }

  /* ==================================================================
   * 12. Booking via WhatsApp
   * ================================================================== */
  function openBook(ids) {
    S.bookIds = ids.filter(function (id) { return S.byId.has(id); });
    if (!S.bookIds.length) return;
    renderBookVillas();
    var form = $('#bookForm');
    var today = VS.isoDate(new Date());
    form.checkin.min = today;
    form.checkin.value = S.trip.checkin || '';
    form.nights.value = S.trip.nights || 1;
    form.guests.value = S.trip.guests || '';
    updateCheckout(form, $('#bookOut'));
    openSheet('book');
  }

  function renderBookVillas() {
    $('#bookVillas').innerHTML = S.bookIds.map(function (id) {
      var v = S.byId.get(id);
      return v ? '<div class="book__villa">' + (v.images[0] ? imgTag(v.images[0], '') : '') + '<div><b>' + esc(v.title) + '</b><small>' + esc(VS.fmtPrice(v.price, S.lang)) + ' ' + esc(t('card.night')) + '</small></div></div>' : '';
    }).join('');
  }

  function updateCheckout(form, out) {
    var ci = VS.parseDate(form.checkin.value);
    var n = parseInt(form.nights.value, 10) || 1;
    out.innerHTML = ci ? icon('moon') + '<span>' + esc(t('book.checkout', { d: VS.fmtDate(VS.addDays(ci, n), S.lang) })) + '</span>' : '';
  }

  function tripLines(trip) {
    var L = [];
    var ci = VS.parseDate(trip.checkin);
    if (ci) {
      var co = VS.addDays(ci, trip.nights);
      L.push('📅 Check-in: ' + VS.fmtDate(ci, S.lang));
      L.push('📅 Check-out: ' + VS.fmtDate(co, S.lang));
      L.push('🌙 ' + t('wa.nights_label') + ': ' + t(trip.nights === 1 ? 'wa.nights_one' : 'wa.nights_many', { n: trip.nights }));
    } else {
      L.push('📅 ' + t('wa.no_date'));
    }
    if (+trip.guests > 0) L.push('👥 ' + t('wa.guests') + ': ' + trip.guests + ' ' + t('wa.people'));
    return L;
  }

  function waVillasMessage(villas, trip) {
    var L = [t('wa.hello'), villas.length > 1 ? t('wa.check_many', { n: villas.length }) : t('wa.check'), ''];
    villas.forEach(function (v, i) {
      L.push((villas.length > 1 ? (i + 1) + '. ' : '') + '🏡 *' + v.title + '*');
      L.push('📍 ' + v.location);
      L.push('💰 ' + VS.fmtPrice(v.price, S.lang) + ' / ' + t('wa.night'));
      var u = villaUrl(v);
      if (u) L.push('🔗 ' + u);
      L.push('');
    });
    L = L.concat(tripLines(trip));
    L.push('', t('wa.closing'));
    return L.join('\n');
  }

  function openWa(text) {
    var url = VS.waLink(S.site.wa, text);
    var win = w.open(url, '_blank', 'noopener');
    if (!win) location.href = url;
  }

  function readTrip(form) {
    return {
      checkin: form.checkin.value || '',
      nights: Math.max(1, Math.min(30, parseInt(form.nights.value, 10) || 1)),
      guests: parseInt(form.guests.value, 10) > 0 ? String(parseInt(form.guests.value, 10)) : '',
    };
  }

  function invalid(input, msg) {
    input.classList.remove('is-invalid');
    void input.offsetWidth;
    input.classList.add('is-invalid');
    input.focus();
    if (msg) toast(msg, 'calendar');
    setTimeout(function () { input.classList.remove('is-invalid'); }, 1600);
  }

  /* ==================================================================
   * 13. Toasts & language
   * ================================================================== */
  function toast(msg, ic, action) {
    var box = $('#toasts');
    while (box.children.length > 2) box.firstChild.remove();
    var el = d.createElement('div');
    el.className = 'toast';
    el.innerHTML = (ic ? icon(ic) : '') + '<span>' + esc(msg) + '</span>' +
      (action ? '<button type="button" class="toast__act">' + esc(action.label) + '</button>' : '');
    box.appendChild(el);
    var gone = false;
    var kill = function () { if (gone) return; gone = true; el.classList.add('out'); setTimeout(function () { el.remove(); }, 320); };
    if (action) $('.toast__act', el).addEventListener('click', function () { action.fn(); kill(); });
    setTimeout(kill, action ? 4200 : 2400);
  }

  function setLang(lang, animate) {
    if (lang !== 'en') lang = 'id';
    var apply = function () {
      S.lang = lang;
      VS.store.set('vs_lang', lang);
      html.lang = lang;
      html.classList.toggle('lang-en', lang === 'en');
      renderDynamic({ quiet: true });
    };
    if (animate && canVT() && lang !== S.lang) d.startViewTransition(apply); else apply();
  }

  function maybeSuggestEnglish() {
    if (VS.store.get('vs_lang', null) || VS.store.get('vs_langtip', false) || S.lang === 'en') return;
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    var local = langs.some(function (l) { return /^(id|ms|jv|su|in)\b/i.test(l || ''); });
    if (local) return;
    setTimeout(function () {
      var tip = $('#langTip');
      tip.hidden = false;
      void tip.offsetWidth;
      tip.classList.add('is-on');
      html.classList.add('langtip-on');
    }, 2600);
  }
  function hideLangTip() {
    VS.store.set('vs_langtip', true);
    var tip = $('#langTip');
    tip.classList.remove('is-on');
    html.classList.remove('langtip-on');
    setTimeout(function () { tip.hidden = true; }, 600);
  }

  /* ==================================================================
   * 14. Scroll effects
   * ================================================================== */
  var hdr = $('#hdr'), heroEl = $('#hero'), heroContent = $('#heroContent'), heroMedia = $('#heroMedia');
  var fabs = $('#fabs'), toTop = $('#toTop'), fbar = $('#fbar');
  var lastY = w.scrollY, ticking = false;

  function hdrShow() { hdr.classList.remove('is-hidden'); html.classList.remove('hdr-hidden'); }

  function onScroll() {
    ticking = false;
    var y = w.scrollY;
    var hh = heroEl.offsetHeight;
    hdr.classList.toggle('is-solid', y > 30);
    var quiet = S.quietScroll;
    S.quietScroll = false;
    if (!stack.length && !quiet) {
      if (y > hh * 0.85 && y > lastY + 6) { hdr.classList.add('is-hidden'); html.classList.add('hdr-hidden'); }
      else if (y < lastY - 6 || y < hh * 0.85) hdrShow();
    }
    if (y < hh && !VS.reducedMotion()) {
      heroContent.style.transform = 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)';
      heroContent.style.opacity = Math.max(0, 1 - y / (hh * 0.7)).toFixed(3);
      heroMedia.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
    }
    fabs.classList.toggle('is-compact', y > 240);
    toTop.classList.toggle('is-on', y > 1600);
    var top = fbar.getBoundingClientRect().top;
    fbar.classList.toggle('is-stuck', top <= (html.classList.contains('hdr-hidden') ? 1 : hdr.offsetHeight + 1));
    lastY = y;
  }

  /* ==================================================================
   * 15. Events
   * ================================================================== */
  function stepperInit(root) {
    $$('[data-stepper]', root).forEach(function (st) {
      var input = $('input', st);
      var min = +st.dataset.min || 0, max = +st.dataset.max || 999;
      var smart = st.hasAttribute('data-smart');
      var clamp = function (v) { return Math.max(min, Math.min(max, v)); };
      $$('[data-step]', st).forEach(function (b) {
        b.addEventListener('click', function () {
          var cur = parseInt(input.value, 10) || 0;
          var dir = +b.dataset.step;
          var step = smart && (cur > 10 || (cur === 10 && dir > 0)) ? 5 : 1;
          var next = clamp(cur + dir * step);
          if (smart && step === 5 && dir < 0 && next < 10) next = 10;
          input.value = next === 0 && input.placeholder ? '' : next;
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
      });
      input.addEventListener('blur', function () {
        if (input.value === '') return;
        var v = clamp(parseInt(input.value, 10) || 0);
        input.value = v === 0 && input.placeholder ? '' : v;
      });
    });
  }

  function bindEvents() {
    // global click delegation
    d.addEventListener('click', function (e) {
      var el = e.target;
      var x;

      if ((x = el.closest('[data-close]'))) {
        var sh = x.closest('.sheet, .lightbox');
        if (sh) { e.preventDefault(); var name = Object.keys(SHEETS).find(function (k) { return SHEETS[k] === '#' + sh.id; }); if (name) closeSheet(name); }
        return;
      }
      if ((x = el.closest('[data-fav]'))) { e.preventDefault(); e.stopPropagation(); toggleFav(+x.dataset.fav, x); return; }
      if ((x = el.closest('[data-unfav]'))) { toggleFav(+x.dataset.unfav); return; }
      if ((x = el.closest('[data-book]'))) { e.preventDefault(); openBook([+x.dataset.book]); return; }
      if ((x = el.closest('[data-share]'))) { shareVilla(S.byId.get(+x.dataset.share)); return; }
      if ((x = el.closest('[data-cardnav]'))) {
        e.stopPropagation();
        var track = $('.vcard__track', x.closest('.vcard__media'));
        track.scrollBy({ left: +x.dataset.cardnav * track.clientWidth, behavior: 'smooth' });
        return;
      }
      if ((x = el.closest('[data-nav]'))) { if (x.dataset.to) openDetail(+x.dataset.to, { dir: x.dataset.nav === 'next' ? 1 : -1 }); return; }
      if ((x = el.closest('[data-goto]'))) { galGo(+x.dataset.goto); return; }
      if ((x = el.closest('#galTrack img'))) { var v = S.byId.get(S.detailId); if (v) openLightbox(v.images.length ? v.images : [VS.config.localHero], +x.dataset.gi); return; }
      if ((x = el.closest('[data-open]'))) {
        if (el.closest('button, a') && !el.closest('button, a').hasAttribute('data-open')) return;
        var id = +x.dataset.open;
        if (isOpen('fav')) { closeSheet('fav'); setTimeout(function () { openDetail(id); }, 380); return; }
        openDetail(id, { dir: 1 });
        return;
      }
      if ((x = el.closest('[data-quick]'))) { setFilter({ quick: x.dataset.quick }); return; }
      if ((x = el.closest('[data-scroll]'))) {
        var tr = $(x.dataset.scroll);
        var card = tr.firstElementChild;
        tr.scrollBy({ left: +x.dataset.dir * (card ? card.offsetWidth + 14 : 300), behavior: 'smooth' });
        return;
      }
      if ((x = el.closest('[data-slide]'))) { showSlide(+x.dataset.slide); startHero(); return; }
      if ((x = el.closest('[data-lb]'))) { lbStep(+x.dataset.lb); return; }
      if ((x = el.closest('[data-lang]'))) { setLang(x.dataset.lang, true); hideLangTip(); return; }
      if ((x = el.closest('[data-fk]'))) {
        var k = x.dataset.fk, val = x.dataset.fv;
        if (k === 'facs') {
          var i = draft.facs.indexOf(val);
          if (i >= 0) draft.facs.splice(i, 1); else draft.facs.push(val);
          x.setAttribute('aria-pressed', String(i < 0));
        } else {
          draft[k] = (k === 'guests' || k === 'beds') ? +val : val;
          $$('[data-fk="' + k + '"]', $('#filterBody')).forEach(function (c) { c.setAttribute('aria-pressed', String(c === x)); });
        }
        updateFilterApply();
        return;
      }
      if ((x = el.closest('[data-budget]'))) {
        help.budget = help.budget === x.dataset.budget ? '' : x.dataset.budget;
        $$('[data-budget]').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.budget === help.budget)); });
        return;
      }
      if ((x = el.closest('[data-pref]'))) {
        var p = x.dataset.pref, pi = help.prefs.indexOf(p);
        if (pi >= 0) help.prefs.splice(pi, 1); else help.prefs.push(p);
        x.setAttribute('aria-pressed', String(pi < 0));
        return;
      }
      if ((x = el.closest('[data-view]'))) { S.favView = x.dataset.view; renderFav(); return; }
      if (el.closest('#favBrowse')) { closeSheet('fav'); setTimeout(function () { $('#villas').scrollIntoView({ behavior: 'smooth' }); }, 350); return; }
      if (el.closest('#dMore')) {
        var desc = $('#dDesc'), more = $('#dMore');
        var open = desc.classList.toggle('clamp');
        more.innerHTML = esc(t(open ? 'detail.read_more' : 'detail.read_less')) + icon(open ? 'chev-d' : 'arrow-u');
        return;
      }
    });

    // scroll events from inner scrollers (captured)
    d.addEventListener('scroll', function (e) {
      var el = e.target;
      if (!el || !el.classList) return;
      if (el.classList.contains('vcard__track')) {
        onFrame(el, function (tr) {
          var i = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth));
          $$('.vcard__dots i', tr.parentElement).forEach(function (dot, k) { dot.classList.toggle('on', k === i); });
        });
      } else if (el.id === 'galTrack') {
        onFrame(el, onGalScroll);
      } else if (el.id === 'detailScroll') {
        onFrame(el, function (sc) {
          var g = $('#gal');
          $('#dhead').classList.toggle('is-on', !!g && sc.scrollTop > g.offsetHeight - 64);
        });
      } else if (el.id === 'lbTrack') {
        onFrame(el, updateLbCount);
      }
    }, true);

    w.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    w.addEventListener('resize', VS.debounce(onScroll, 150));

    // search
    var q = $('#q'), qc = $('#qClear');
    var runSearch = VS.debounce(function () { setFilter({ q: q.value }); }, 220);
    q.addEventListener('input', function () { qc.hidden = !q.value; runSearch(); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); q.blur(); } });
    qc.addEventListener('click', function () { q.value = ''; qc.hidden = true; setFilter({ q: '' }); q.focus(); });

    // header buttons
    $('#favOpen').addEventListener('click', function () { renderFav(); openSheet('fav'); });
    $('#favSendAll').addEventListener('click', function () {
      var ids = S.favs.filter(function (id) { return S.byId.has(id); });
      if (!ids.length) return;
      closeSheet('fav');
      setTimeout(function () { openBook(ids); }, 380);
    });

    // filter sheet
    var openFilter = function () { draft = JSON.parse(JSON.stringify(S.f)); renderFilterSheet(); openSheet('filter'); };
    $('#filterOpen').addEventListener('click', openFilter);
    $('#sortBtn').addEventListener('click', openFilter);
    $('#filterBody').addEventListener('input', function (e) { if (e.target.id === 'budgetRange') { updateBudgetOut(); updateFilterApply(); } });
    $('#filterReset').addEventListener('click', function () {
      draft = { q: S.f.q, quick: S.f.quick, sort: 'rec', guests: 0, beds: 0, maxPrice: 0, type: 'any', facs: [] };
      renderFilterSheet();
    });
    $('#filterApply').addEventListener('click', function () {
      var dq = draft; draft = null;
      closeSheet('filter');
      setTimeout(function () {
        setFilter(dq);
        var top = fbar.getBoundingClientRect().top + w.scrollY - 4;
        if (w.scrollY > top + 40 || w.scrollY < top - w.innerHeight) w.scrollTo({ top: top, behavior: 'smooth' });
      }, 200);
    });
    $('#emptyReset').addEventListener('click', resetFilters);
    $('#retryLoad').addEventListener('click', loadData);

    // booking form
    var bookForm = $('#bookForm');
    stepperInit(d);
    bookForm.addEventListener('input', function () { updateCheckout(bookForm, $('#bookOut')); });
    bookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var trip = readTrip(bookForm);
      if (!trip.checkin) { invalid(bookForm.checkin, t('book.pick')); return; }
      S.trip = trip;
      VS.store.set('vs_trip', trip);
      var villas = S.bookIds.map(function (id) { return S.byId.get(id); }).filter(Boolean);
      openWa(waVillasMessage(villas, trip));
      trackWa(S.bookIds);
      closeSheet('book');
    });

    // help form
    var helpForm = $('#helpForm');
    if (S.trip.checkin) helpForm.checkin.value = S.trip.checkin;
    helpForm.checkin.min = VS.isoDate(new Date());
    helpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var trip = readTrip(helpForm);
      var en = S.lang === 'en';
      var L = [t('wa.hello'), t('wa.help'), ''];
      L = L.concat(tripLines(trip));
      var b = BUDGETS.filter(function (x) { return x[0] === help.budget; })[0];
      if (b) L.push('💰 ' + t('wa.budget') + ': ' + (en ? b[2] : b[1]));
      var prefs = PREFS.filter(function (p) { return help.prefs.indexOf(p[0]) >= 0; }).map(function (p) { return en ? p[2] : p[1]; });
      if (prefs.length) L.push('✨ ' + t('wa.prefs') + ': ' + prefs.join(', '));
      var notes = helpForm.notes.value.trim();
      if (notes) L.push('📝 ' + t('wa.notes') + ': ' + notes);
      L.push('', t('wa.help_close'));
      if (trip.checkin) { S.trip = trip; VS.store.set('vs_trip', trip); }
      openWa(L.join('\n'));
    });

    // to top
    toTop.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: 'smooth' }); });

    // language tip
    $('#langTipYes').addEventListener('click', function () { setLang('en', true); hideLangTip(); });
    $('#langTipNo').addEventListener('click', hideLangTip);

    // FAQ smooth open/close
    $('#faqList').addEventListener('click', function (e) {
      var sum = e.target.closest('summary');
      if (!sum || VS.reducedMotion() || !Element.prototype.animate) return;
      e.preventDefault();
      var det = sum.parentElement, body = $('.faq__a', det);
      if (det.open) {
        var h = body.offsetHeight;
        det.classList.add('closing');
        var a = body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
        body.style.overflow = 'hidden';
        a.onfinish = function () { det.open = false; body.style.overflow = ''; det.classList.remove('closing'); };
      } else {
        det.open = true;
        var h2 = body.offsetHeight;
        body.style.overflow = 'hidden';
        var a2 = body.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
        a2.onfinish = function () { body.style.overflow = ''; };
      }
    });

    // pause hero when off-screen
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (en) { hero.visible = en[0].isIntersecting; }, { threshold: 0.05 }).observe(heroEl);
      new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); });
      }, { threshold: 0.3 }).observe($('#steps'));
    } else {
      $('#steps').classList.add('in');
    }

    ['fav', 'filter', 'book'].forEach(setupDrag);
  }

  /* ==================================================================
   * 16. Init
   * ================================================================== */
  function init() {
    S.popular = new Set();
    var qLang = null;
    try { qLang = new URLSearchParams(location.search).get('lang'); } catch (e) { /* ignore */ }
    S.lang = qLang === 'en' || qLang === 'id' ? qLang : (VS.store.get('vs_lang', 'id') === 'en' ? 'en' : 'id');
    if (qLang) VS.store.set('vs_lang', S.lang);
    html.lang = S.lang;
    html.classList.toggle('lang-en', S.lang === 'en');

    // deep link: #villa-name-12
    var m = /^#villa-(?:.*-)?(\d+)$/.exec(location.hash || '');
    if (m) {
      S.pendingVilla = +m[1];
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    }

    $('#year').textContent = new Date().getFullYear();
    applyStatic();
    var ht = $('#heroTitle');
    setHeroTitle(S.lang === 'en' ? (I18N.en['hero.title'] || 'A More Beautiful Holiday with Villa Sepuncak') : ht.textContent.trim());
    if (S.lang === 'en') {
      $$('[data-site]').forEach(function (el) {
        var def = { hero_tagline: 'More than 150 handpicked villas await you', hero_subtitle: 'Find the best villas in the Puncak area and create unforgettable memories with family & friends.', booking_note: 'We check villa availability first, then confirm your reservation.' }[el.getAttribute('data-site')];
        if (def) el.textContent = def;
      });
    }
    renderHelpChips();
    bindEvents();
    observeReveal(d);
    updateFavCount();
    onScroll();
    loadData();
    maybeSuggestEnglish();
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})(window, document);
