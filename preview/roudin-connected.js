
(() => {
  'use strict';
  const SB_URL = 'https://wivothjoddoyntatlqhy.supabase.co';
  const SB_KEY = 'sb_publishable_sfQ-JArGmLvmM8xwcjYM5w_tlrNLS_c';
  const BUCKET = 'roudin-ad-images';
  const AUTH_REDIRECT = 'https://whimsical-kangaroo-f3448a.netlify.app';
  let accountAddress = { city: '', postal_code: '', country_code: 'DE' };
  let recoveryMode = false;
  let authCallbackPending = location.hash.includes('access_token=') || !!new URLSearchParams(location.search).get('code') || location.hash.includes('type=signup');
  const $q = (s) => document.querySelector(s);
  const safe = (v) => typeof esc === 'function' ? esc(String(v ?? '')) : String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const say = (ar, de) => (typeof lang !== 'undefined' && lang === 'ar') ? ar : de;
  let adGpsCountryCode = null;
  function friendlyError(error) {
    const code = String(error?.code || '').toUpperCase();
    const status = Number(error?.status || error?.statusCode || 0);
    const message = String(error?.message || error || '').toLowerCase();
    const original = String(error?.message || error || '');
    // Preserve messages deliberately authored in Arabic or German by this app.
    if (/[\u0600-\u06FF]/.test(original) || /^(bitte|du |deine |dein |für |jedes foto|der vorgang|die datei|das passwort)/i.test(original.trim())) return original;
    let pair = null;
    if (code === '23505' || /duplicate key|already exists|already registered/.test(message)) pair = ['هذا السجل موجود بالفعل.','Dieser Eintrag ist bereits vorhanden.'];
    else if (code === '42501' || /row-level security|permission denied|not authorized|unauthorized/.test(message) || status === 403) pair = ['ليست لديك صلاحية لتنفيذ هذه العملية.','Du bist nicht berechtigt, diese Aktion auszuführen.'];
    else if (code === '23503' || /foreign key/.test(message)) pair = ['تعذّر إكمال العملية لأن البيانات المرتبطة لم تعد موجودة.','Der Vorgang ist nicht möglich, weil verknüpfte Daten nicht mehr vorhanden sind.'];
    else if (code === '23514' || /check constraint/.test(message)) pair = ['بعض البيانات المدخلة غير مقبولة. راجع الحقول وحاول مجدداً.','Einige eingegebene Daten sind ungültig. Bitte Felder prüfen.'];
    else if (/invalid login credentials|invalid credentials/.test(message)) pair = ['البريد الإلكتروني أو كلمة المرور غير صحيحة.','E-Mail-Adresse oder Passwort ist falsch.'];
    else if (/email not confirmed/.test(message)) pair = ['يرجى تأكيد بريدك الإلكتروني أولاً.','Bitte bestätige zuerst deine E-Mail-Adresse.'];
    else if (/invalid email|email address.*invalid/.test(message)) pair = ['صيغة البريد الإلكتروني غير صحيحة.','Die E-Mail-Adresse ist ungültig.'];
    else if (/user already registered|already been registered/.test(message)) pair = ['هذا البريد مسجّل بالفعل. جرّب تسجيل الدخول.','Diese E-Mail ist bereits registriert. Bitte anmelden.'];
    else if (/password.*(at least|minimum)|weak password/.test(message)) pair = ['كلمة المرور قصيرة أو ضعيفة. استخدم 8 أحرف على الأقل.','Das Passwort ist zu kurz oder zu schwach. Mindestens 8 Zeichen verwenden.'];
    else if (/rate limit|too many requests/.test(message) || status === 429) pair = ['محاولات كثيرة خلال وقت قصير. انتظر قليلاً ثم حاول مجدداً.','Zu viele Versuche in kurzer Zeit. Bitte kurz warten.'];
    else if (/refresh token|session.*expired|session_not_found/.test(message)) pair = ['انتهت جلسة الدخول. سجّل الدخول مجدداً.','Deine Sitzung ist abgelaufen. Bitte erneut anmelden.'];
    else if (/file size|payload too large|entity too large|5 mb|5 megabyte|jedes foto muss/.test(message) || status === 413) pair = ['حجم الملف أكبر من الحد المسموح.','Die Datei ist größer als die erlaubte Grenze.'];
    else if (/mime type|unsupported.*(type|format)|invalid.*content.type/.test(message)) pair = ['نوع الملف غير مدعوم.','Dieser Dateityp wird nicht unterstützt.'];
    else if (/network|fetch failed|failed to fetch|load failed|timeout/.test(message)) pair = ['تعذّر الاتصال بالخادم. تحقق من الإنترنت وحاول مجدداً.','Der Server ist nicht erreichbar. Bitte Internetverbindung prüfen.'];
    else if (status === 401) pair = ['انتهت صلاحية تسجيل الدخول. سجّل الدخول مجدداً.','Die Anmeldung ist abgelaufen. Bitte erneut anmelden.'];
    else if (status >= 500) pair = ['حدث خطأ مؤقت في الخادم. حاول مجدداً بعد قليل.','Ein vorübergehender Serverfehler ist aufgetreten. Bitte später erneut versuchen.'];
    else pair = ['تعذّر إكمال العملية. تحقق من البيانات والاتصال ثم حاول مجدداً.','Der Vorgang konnte nicht abgeschlossen werden. Bitte Daten und Verbindung prüfen.'];
    return typeof lang !== 'undefined' && lang === 'ar' ? pair[0] : pair[1];
  }
  let sb = null;
  let sessionResumeBusy = false;
  let currentUser = null;
  let currentProfileName = '';
  let isRoudinAdmin = false;
  let editingAdId = null;
  let currentId = null;
  let allAds = [];
  let activeChatId = null;
  let chatChannel = null;
  let adsLoaded = false;
  let favoriteIds = new Set();
  let verifiedWorkerIds = new Set();
  let reviewStats = {};
  let searchMap = null, searchMarker = null, searchCircle = null;
  let searchCenter = null, searchDistanceMap = new Map(), mapFilterActive = false;
  let mapProfile = { country_code: "DE", city: "", postal_code: "", radius_km: 20, latitude: null, longitude: null };

  function toastMsg(ar, de) {
    if (typeof toast === 'function') toast(say(ar, de));
    else alert(say(ar, de));
  }
  async function refreshAdminAccess() {
    if (!currentUser || !sb) { isRoudinAdmin = false; return false; }
    const { data, error } = await sb.rpc('roudin_admin_dashboard_stats');
    isRoudinAdmin = !error && !!data;
    if (adsLoaded && typeof renderAds === 'function') renderAds();
    if (currentId && !$q('#detailPage').classList.contains('hidden')) openDetail(currentId);
    return isRoudinAdmin;
  }
  function requireLogin() {
    if (currentUser) return true;
    toastMsg('سجّل الدخول أولاً حتى تتمكن من نشر إعلان أو مراسلة صاحب الإعلان.', 'Bitte zuerst anmelden, um Anzeigen zu veröffentlichen oder Nachrichten zu senden.');
    openTab('profile');
    return false;
  }
  function displayName(user = currentUser) {
    return user?.user_metadata?.full_name || user?.user_metadata?.display_name || (user?.id === currentUser?.id ? currentProfileName : '') || say('عضو مسجل', 'Registriertes Mitglied');
  }

  async function loadAds() {
    if (!sb) return;
    const { data, error } = await sb.from('roudin_ads').select('*, roudin_ad_photos(photo_url,storage_path,sort_order)').order('created_at', { ascending: false }).limit(150);
    if (error) {
      console.error('Roudin load ads:', error);
      toastMsg('تعذر تحميل الإعلانات من الخادم. تحقق من اتصال الإنترنت.', 'Anzeigen konnten nicht geladen werden. Bitte Internetverbindung prüfen.');
      return;
    }
    allAds = data || [];
    if (currentUser) {
      const { data: favs } = await sb.from('roudin_favorites').select('ad_id').eq('user_id', currentUser.id);
      favoriteIds = new Set((favs || []).map(x => x.ad_id));
    } else favoriteIds = new Set();
    const { data: verified } = await sb.from('roudin_verified_workers').select('user_id').eq('status', 'verified');
    verifiedWorkerIds = new Set((verified || []).map(x => x.user_id));
    const { data: reviews } = await sb.from('roudin_reviews').select('worker_id,rating');
    reviewStats = {};
    (reviews || []).forEach(r => { const v = reviewStats[r.worker_id] || (reviewStats[r.worker_id] = {sum:0,count:0,avg:0}); v.sum += Number(r.rating); v.count++; v.avg = v.sum / v.count; });
    adsLoaded = true;
    if (typeof renderAds === 'function') renderAds();
    if (typeof activeTab !== 'undefined' && activeTab !== 'home') openTab(activeTab);
  }

  window.readAds = () => allAds;
  window.writeAds = () => false;

  window.renderAds = function () {
    const target = $q('#listings');
    if (!target) return;
    if (!adsLoaded) {
      target.innerHTML = `<div class="empty">${safe(say('جارٍ تحميل الإعلانات...', 'Anzeigen werden geladen ...'))}</div>`;
      return;
    }
    const visibleAds = mapFilterActive ? allAds.filter(a => searchDistanceMap.has(a.id)) : allAds;
    if (!visibleAds.length) {
      target.innerHTML = `<div class="empty">${safe(mapFilterActive ? say('لا توجد إعلانات محددة الموقع داخل هذه الدائرة. جرّب توسيع النطاق أو تغيير المدينة.', 'Keine Anzeigen mit Standort im gewählten Umkreis. Radius erweitern oder Ort ändern.') : say('لا توجد إعلانات بعد. كن أول من ينشر إعلاناً مجانياً.', 'Noch keine Anzeigen. Veröffentliche die erste kostenlose Anzeige.'))}</div>`;
      return;
    }
    target.innerHTML = visibleAds.map(a => `
      <article class="listing">
        ${(a.roudin_ad_photos?.length ? [...a.roudin_ad_photos].sort((x,y)=>x.sort_order-y.sort_order) : (a.photo_url ? [{photo_url:a.photo_url}] : [])).slice(0,3).map(p => `<img src="${safe(p.photo_url)}" alt="${safe(a.title)}" loading="lazy" style="width:100%;max-height:190px;object-fit:cover;border-radius:12px;margin:4px 0 10px">`).join('')}
        <span class="pill">${safe(typeLabel(a.role))}</span>
        ${verifiedWorkerIds.has(a.owner_id) ? `<span class="pill" style="background:#fff2c8;color:#77500a">✓ ${safe(say('حرفي موثق','Verifiziert'))}</span>` : ''}
        <h3>${safe(a.title)}</h3>
        <div class="meta">📍 ${safe(a.city)} ${safe(a.postal || '')} · ${safe(a.service)}</div>
        ${mapFilterActive && searchDistanceMap.has(a.id) ? `<div class="meta roudin-distance">↔ ${safe(say('يبعد عنك','Entfernung'))} ${Number(searchDistanceMap.get(a.id)).toLocaleString(lang === 'ar' ? 'ar' : 'de-DE')} ${safe(say('كم','km'))}</div>` : ''}
        <p>${safe(a.description).slice(0,170)}${String(a.description || '').length > 170 ? '…' : ''}</p>
        <div class="meta">${safe(a.owner_name || say('عضو مسجل', 'Registriertes Mitglied'))} · ${safe(new Date(a.created_at).toLocaleDateString(lang === 'ar' ? 'ar' : 'de-DE'))}</div>
        <div class="row"><button class="secondary" data-favorite="${safe(a.id)}">${favoriteIds.has(a.id) ? '♥' : '♡'} ${safe(say('حفظ','Merken'))}</button><button class="secondary" data-view="${safe(a.id)}">${safe(say('التفاصيل والتواصل', 'Details & Kontakt'))}</button>
        ${currentUser && (a.owner_id === currentUser.id || isRoudinAdmin) ? `<button class="secondary" data-edit="${safe(a.id)}">${safe(say('تعديل','Bearbeiten'))}</button><button class="secondary" data-delete="${safe(a.id)}">${safe(say('حذف الإعلان','Anzeige löschen'))}</button>` : ''}</div>
      </article>`).join('');
    target.querySelectorAll('[data-view]').forEach(b => b.onclick = () => openDetail(b.dataset.view));
    target.querySelectorAll('[data-favorite]').forEach(b => b.onclick = () => toggleFavorite(b.dataset.favorite));
    target.querySelectorAll('[data-delete]').forEach(b => b.onclick = () => deleteAd(b.dataset.delete));
    target.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => beginEditAd(b.dataset.edit));
  };

  window.openDetail = function (id) {
    const a = allAds.find(x => x.id === id);
    if (!a) return;
    currentId = id;
    $q('#detail').innerHTML = `
      <span class="pill">${safe(typeLabel(a.role))}</span>
      <h2>${safe(a.title)}</h2>
      ${(a.roudin_ad_photos?.length ? [...a.roudin_ad_photos].sort((x,y)=>x.sort_order-y.sort_order) : (a.photo_url ? [{photo_url:a.photo_url}] : [])).slice(0,3).map(p => `<img src="${safe(p.photo_url)}" alt="${safe(a.title)}" style="width:100%;max-height:300px;object-fit:contain;border-radius:12px;margin:5px 0">`).join('')}
      ${verifiedWorkerIds.has(a.owner_id) ? `<span class="pill" style="background:#fff2c8;color:#77500a">✓ ${safe(say('حرفي موثق','Verifiziert'))}</span>` : ''}
      ${reviewStats[a.owner_id] ? `<p class="meta">⭐ ${reviewStats[a.owner_id].avg.toFixed(1)} / 5 (${reviewStats[a.owner_id].count})</p>` : ''}
      <p class="meta">📍 ${safe(a.city)} ${safe(a.postal || '')} · ${safe(a.service)}</p>
      <p style="white-space:pre-wrap">${safe(a.description)}</p>
      ${a.price ? `<p><b>${safe(a.price)} €</b></p>` : ''}
      <p class="meta">${safe(say('صاحب الإعلان:', 'Anbieter:'))} ${safe(a.owner_name || say('عضو مسجل', 'Registriertes Mitglied'))}</p>
      <div class="row"><button class="secondary" id="favoriteDetailBtn">${favoriteIds.has(a.id) ? '♥' : '♡'} ${safe(say('حفظ الإعلان','Anzeige merken'))}</button>
      ${currentUser && a.owner_id !== currentUser.id && a.role !== 'need' ? `<button class="primary" id="contactBtn">${safe(say('إرسال رسالة خاصة', 'Private Nachricht senden'))}</button>` : ''}
      ${currentUser && (a.owner_id === currentUser.id || isRoudinAdmin) ? `<button class="secondary" id="editAdDetailBtn">${safe(say('تعديل الإعلان','Anzeige bearbeiten'))}</button><button class="secondary" id="deleteAdDetailBtn">${safe(say('حذف الإعلان','Anzeige löschen'))}</button>` : ''}</div>
      ${currentUser && a.owner_id !== currentUser.id && (a.role === 'offer' || a.role === 'need') ? `<div class="row" style="margin-top:12px">${a.role === 'offer' ? `<button class="secondary" id="bookingBtn">${safe(say('احجز الآن','Jetzt buchen'))}</button>` : ''}${a.role === 'need' ? `<button class="secondary" id="quoteBtn">${safe(say('إرسال عرض سعر','Angebot senden'))}</button>` : ''}</div><div id="quoteFormHost"></div>` : ''}`;
    const contact = $q('#contactBtn');
    if (contact) contact.onclick = () => startConversation(a);
    const fav = $q('#favoriteDetailBtn'); if (fav) fav.onclick = () => toggleFavorite(a.id);
    const book = $q('#bookingBtn'); if (book) book.onclick = () => startBooking(a);
    const quote = $q('#quoteBtn'); if (quote) quote.onclick = () => showQuoteForm(a);
    const edit = $q('#editAdDetailBtn'); if (edit) edit.onclick = () => beginEditAd(a.id);
    const del = $q('#deleteAdDetailBtn'); if (del) del.onclick = () => deleteAd(a.id);
    show('detailPage');
  };

  async function beginEditAd(id) {
    if (!requireLogin()) return;
    const ad = allAds.find(x => x.id === id);
    if (!ad || (ad.owner_id !== currentUser.id && !isRoudinAdmin)) {
      toastMsg('ليس لديك صلاحية تعديل هذا الإعلان.','Du darfst diese Anzeige nicht bearbeiten.'); return;
    }
    editingAdId = id;
    $q('#profession').innerHTML = cats.map(c => `<option value="${safe(c.key)}">${safe(c.de)} — ${safe(c.ar)}</option>`).join('');
    $q('#role').value = ad.role || 'need';
    $q('#profession').value = ad.profession || cats[0]?.key || '';
    $q('#service').value = ad.service || '';
    $q('#title').value = ad.title || '';
    $q('#description').value = ad.description || '';
    $q('#city').value = ad.city || '';
    $q('#postal').value = ad.postal || '';
    $q('#price').value = ad.price || '';
    $q('#photo').value = '';
    $q('#photo').disabled = (ad.owner_id !== currentUser.id);
    $q('#photoPreviewList').innerHTML = '';
    $q('#photoPreview').classList.add('hidden');
    const heading = $q('#formPage h2'); if (heading) heading.textContent = say('تعديل الإعلان','Anzeige bearbeiten');
    const submit = $q('#adForm button[type="submit"]'); if (submit) submit.textContent = say('حفظ التعديلات','Änderungen speichern');
    window.__roudinAdCoordinates = null; adGpsCountryCode = null;
    const { data: loc } = await sb.from('roudin_ad_locations').select('latitude,longitude,country_code').eq('ad_id',id).maybeSingle();
    if (loc && Number.isFinite(Number(loc.latitude)) && Number.isFinite(Number(loc.longitude))) {
      window.__roudinAdCoordinates = {latitude:Number(loc.latitude),longitude:Number(loc.longitude)};
      adGpsCountryCode = loc.country_code || null;
    }
    show('formPage');
  }

  async function deleteAd(id) {
    if (!requireLogin()) return;
    const ad = allAds.find(x => x.id === id);
    const adminDelete = !!isRoudinAdmin;
    if (!ad || (ad.owner_id !== currentUser.id && !adminDelete)) { toastMsg('ليس لديك صلاحية حذف هذا الإعلان.','Du darfst diese Anzeige nicht löschen.'); return; }
    if (!confirm(say('هل تريد حذف هذا الإعلان نهائياً؟', 'Möchtest du diese Anzeige endgültig löschen?'))) return;
    const { data: photos } = await sb.from('roudin_ad_photos').select('storage_path').eq('ad_id', id);
    const paths = (photos || []).map(p => p.storage_path).filter(Boolean);
    if (ad?.photo_url && !paths.length) {
      const marker = `/storage/v1/object/public/${BUCKET}/`;
      const at = ad.photo_url.indexOf(marker);
      if (at >= 0) paths.push(decodeURIComponent(ad.photo_url.slice(at + marker.length)));
    }
    let deletion = sb.from('roudin_ads').delete().eq('id', id);
    if (!adminDelete) deletion = deletion.eq('owner_id', currentUser.id);
    const { error } = await deletion;
    if (error) { console.error(error); toastMsg('تعذر حذف الإعلان.', 'Anzeige konnte nicht gelöscht werden.'); return; }
    if (paths.length) { const { error: storageError } = await sb.storage.from(BUCKET).remove(paths); if (storageError) console.warn('Image cleanup:', storageError); }
    await loadAds();
    if (!$q('#detailPage').classList.contains('hidden')) show('home');
    if (activeTab === 'profile') await renderMyAds();
    toastMsg('تم حذف الإعلان.', 'Anzeige gelöscht.');
  }

  async function startConversation(ad) {
    if (!requireLogin()) return;
    if (ad.owner_id === currentUser.id) return;
    let { data: conv, error } = await sb.from('roudin_conversations').select('id').eq('ad_id', ad.id).eq('customer_id', currentUser.id).eq('worker_id', ad.owner_id).maybeSingle();
    if (error) { console.error(error); toastMsg('تعذر فتح المحادثة.', 'Chat konnte nicht geöffnet werden.'); return; }
    if (!conv) {
      const result = await sb.from('roudin_conversations').insert({ ad_id: ad.id, customer_id: currentUser.id, worker_id: ad.owner_id, customer_name: displayName(), worker_name: ad.owner_name || say('حرفي مسجل', 'Registrierter Handwerker') }).select('id').single();
      conv = result.data; error = result.error;
    }
    if (error || !conv) { console.error(error); toastMsg('تعذر إنشاء المحادثة. حاول مرة أخرى.', 'Chat konnte nicht erstellt werden. Bitte erneut versuchen.'); return; }
    activeChatId = conv.id;
    openTab('chats');
    await renderMessages(conv.id);
  }

  async function renderProfile(el) {
    if (!currentUser) {
      el.innerHTML = `
        <div class="panel">
          <h3>${safe(say('إنشاء حساب جديد', 'Neues Konto erstellen'))}</h3>
          <label>${safe(say('الاسم الظاهر', 'Anzeigename'))}</label><input id="authName" maxlength="70" autocomplete="name" placeholder="${safe(say('الاسم', 'Name'))}">
          <label>${safe(say('نوع الحساب', 'Kontotyp'))}</label><select id="signupAccountType"><option value="customer">${safe(say('زبون', 'Kunde'))}</option><option value="worker">${safe(say('حرفي', 'Handwerker'))}</option></select>
          <label>${safe(say('البريد الإلكتروني', 'E-Mail-Adresse'))}</label><input id="authEmail" type="email" autocomplete="email" required>
          <label>${safe(say('كلمة المرور (8 أحرف على الأقل)', 'Passwort (mindestens 8 Zeichen)'))}</label><div class="password-row"><input id="authPassword" type="password" minlength="8" autocomplete="new-password" required><button type="button" class="secondary password-toggle" data-toggle-password="authPassword">إظهار كلمة المرور</button></div>
          <p class="note">${safe(say('التواصل داخل التطبيق يحميك. لا تضع عنوان منزلك أو معلومات حساسة في الإعلان.', 'Die Kommunikation in der App schützt dich. Bitte keine private Wohnadresse oder sensiblen Daten veröffentlichen.'))}</p>
          <button class="primary" id="signUpBtn">${safe(say('إنشاء حساب', 'Konto erstellen'))}</button>
          <hr style="border:0;border-top:1px solid #dce6df;margin:22px 0">
          <h3>${safe(say('لديك حساب؟ تسجيل الدخول', 'Schon registriert? Anmelden'))}</h3>
          <label>${safe(say('البريد الإلكتروني', 'E-Mail-Adresse'))}</label><input id="loginEmail" type="email" autocomplete="email">
          <label>${safe(say('كلمة المرور', 'Passwort'))}</label><div class="password-row"><input id="loginPassword" type="password" autocomplete="current-password"><button type="button" class="secondary password-toggle" data-toggle-password="loginPassword">إظهار كلمة المرور</button></div>
          <button class="secondary" id="loginBtn">${safe(say('تسجيل الدخول', 'Anmelden'))}</button>
          <div class="auth-extra"><button type="button" class="text-button" id="forgotPasswordBtn">نسيت كلمة المرور؟</button><button type="button" class="text-button" id="resendConfirmBtn">أعد إرسال رسالة التأكيد</button></div>
          <div id="recoveryHost"></div><p class="note" id="authStatus" role="status" aria-live="polite"></p>
        </div>`;
      $q('#signUpBtn').onclick = signUp; $q('#loginBtn').onclick = signIn;
      $q('#authPassword')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); signUp(); } });
      $q('#loginPassword')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); signIn(); } });
      el.querySelectorAll('[data-toggle-password]').forEach(btn => btn.onclick = () => { const input=$q('#'+btn.dataset.togglePassword); if(!input)return; input.type=input.type==='password'?'text':'password'; btn.textContent=input.type==='text'?say('إخفاء كلمة المرور','Passwort verbergen'):say('إظهار كلمة المرور','Passwort anzeigen'); });
      $q('#forgotPasswordBtn').onclick = sendPasswordReset;
      $q('#resendConfirmBtn').onclick = resendConfirmation;
      if (recoveryMode) renderRecoveryForm();
      return;
    }
    const { data: profile } = await sb.from('roudin_profiles').select('*').eq('user_id', currentUser.id).maybeSingle();
    const metadataName = currentUser.user_metadata?.full_name || currentUser.user_metadata?.display_name || '';
    const metadataType = ['customer', 'worker', 'both'].includes(currentUser.user_metadata?.account_type) ? currentUser.user_metadata.account_type : null;
    if (!profile) {
      const { error: profileCreateError } = await sb.from('roudin_profiles').insert({ user_id: currentUser.id, account_type: metadataType || 'customer', display_name: metadataName || null, radius_km: 20, updated_at: new Date().toISOString() });
      if (profileCreateError) console.warn('Profile initialization after login:', profileCreateError);
    } else if (!profile.display_name && metadataName) {
      const profilePatch = { display_name: metadataName };
      if (metadataType) profilePatch.account_type = metadataType;
      const { error: profileNameError } = await sb.from('roudin_profiles').update(profilePatch).eq('user_id', currentUser.id);
      if (profileNameError) console.warn('Profile display-name sync:', profileNameError);
    }
    const p = profile || {};
    currentProfileName = p.display_name || metadataName || '';
    accountAddress = { city: p.city || '', postal_code: p.postal_code || '', country_code: p.country_code || 'DE' };
    el.innerHTML = `<div class="panel"><h3>${safe(say('حسابك وموقعك', 'Dein Konto und Standort'))}</h3>
      <p><b>${safe(displayName())}</b></p><p class="meta">${safe(currentUser.email || '')}</p><div id="recoveryHost"></div><p id="authStatus" class="note" role="status"></p>
      <form id="profileForm">
        <label>${safe(say('نوع الحساب','Kontotyp'))}</label><select id="profileType"><option value="customer">${safe(say('زبون','Kunde'))}</option><option value="worker">${safe(say('حرفي','Handwerker'))}</option><option value="both">${safe(say('الاثنان','Beides'))}</option></select>
        <label>${safe(say('البلد','Land'))}</label><select id="profileCountry"><option value="DE">Deutschland / ألمانيا</option><option value="SY">Syrien / سوريا</option></select>
        <label>${safe(say('المدينة','Stadt'))}</label><input id="profileCity" maxlength="100" placeholder="Kassel / حلب">
        <label>${safe(say('الرمز البريدي','Postleitzahl'))}</label><input id="profilePostal" maxlength="16">
        <label>${safe(say('نطاق البحث بالكيلومتر','Suchradius in km'))}: <b id="profileRadiusValue">${p.radius_km || (p.country_code === 'SY' ? 50 : 20)} km</b></label><input id="profileRadius" type="range" min="1" max="500" value="${p.radius_km || (p.country_code === 'SY' ? 50 : 20)}">
        <button class="primary" type="submit">${safe(say('حفظ بيانات الموقع','Standort speichern'))}</button><p class="note" id="profileStatus" role="status"></p>
      </form>
      <hr style="border:0;border-top:1px solid #dce6df;margin:18px 0">
      <h3>${safe(say('التنبيهات','Benachrichtigungen'))}</h3><div id="notificationList" class="tab-note">${safe(say('جارٍ التحميل...','Wird geladen ...'))}</div><h3>${safe(say('المفضلة','Merkliste'))}</h3><div id="favoriteList" class="tab-note">${safe(say('جارٍ التحميل...','Wird geladen ...'))}</div>
      <h3 style="margin-top:22px">${safe(say('حفظ بحث جديد','Suche speichern'))}</h3>
      <form id="savedSearchForm"><label>${safe(say('كلمة البحث أو المهنة','Suchbegriff oder Beruf'))}</label><input id="savedKeyword" maxlength="120" placeholder="${safe(say('تركيب مطابخ','Küchenmontage'))}">
      <label>${safe(say('المدينة','Stadt'))}</label><input id="savedCity" maxlength="100" value="${safe(p.city || '')}">
      <label>${safe(say('نطاق البحث','Suchradius'))} (km)</label><input id="savedRadius" type="number" min="1" max="500" value="${p.radius_km || 20}">
      <button class="secondary" type="submit">${safe(say('حفظ البحث','Suche speichern'))}</button><p id="savedSearchStatus" class="note"></p></form>
      <h3 style="margin-top:22px">${safe(say('توثيق الحرفي','Handwerker verifizieren'))}</h3><p class="note">${safe(say('ارفع مستند PDF أو صورة هوية/شهادة. الملفات خاصة ولا يراها إلا أنت والإدارة.', 'Lade ein PDF oder ein Bild eines Nachweises hoch. Dateien sind privat und nur für dich und die Administration sichtbar.'))}</p><input id="verifyDocument" type="file" accept="application/pdf,image/jpeg,image/png"><button class="secondary" id="verifyRequestBtn" style="margin-top:8px">${safe(say('إرسال طلب التوثيق والمستند','Verifizierung mit Dokument senden'))}</button><p id="verifyStatus" class="note"></p>
      <h3 style="margin-top:22px">${safe(say('إعلاناتي وطلباتي','Meine Anzeigen und Aufträge'))}</h3><div id="myAdsList" class="tab-note">${safe(say('جارٍ التحميل...','Wird geladen ...'))}</div>
      <h3 style="margin-top:22px">${safe(say('حجوزاتي وعروضي','Meine Buchungen und Angebote'))}</h3><div id="myBookings" class="tab-note">${safe(say('جارٍ التحميل...','Wird geladen ...'))}</div>
      <div id="adminDashboardHost"></div>
      <button class="secondary" id="logoutBtn" style="margin-top:18px">${safe(say('تسجيل الخروج','Abmelden'))}</button></div>`;
    $q('#profileType').value = p.account_type || 'customer'; $q('#profileCountry').value = p.country_code || 'DE';
    $q('#profileCity').value = p.city || ''; $q('#profilePostal').value = p.postal_code || '';
    $q('#profileRadius').oninput = e => { $q('#profileRadiusValue').textContent = e.target.value + ' km'; if ($q('#mapRadius')) { $q('#mapRadius').value=e.target.value; updateMapRadius(); } };
    $q('#profileCountry').onchange = e => { const v = e.target.value === 'SY' ? 50 : 20; $q('#profileRadius').value = v; $q('#profileRadiusValue').textContent = v + ' km'; if ($q('#mapCountry')) { $q('#mapCountry').value=e.target.value; $q('#mapRadius').value=v; $q('#mapRadiusValue').textContent=v+' km'; } };
    $q('#profileForm').onsubmit = saveProfile;
    $q('#savedSearchForm').onsubmit = saveSearch;
    $q('#verifyRequestBtn').onclick = requestVerification;
    $q('#logoutBtn').onclick = async () => { const { error } = await sb.auth.signOut(); if (error) toastMsg('تعذر تسجيل الخروج.', 'Abmelden fehlgeschlagen.'); };
    if (recoveryMode) renderRecoveryForm();
    isRoudinAdmin = false;
    await renderNotificationList(); await renderFavoriteList(); await renderMyAds(); await renderMyBookings();
    const { data: stats, error: statsError } = await sb.rpc('roudin_admin_dashboard_stats');
    const adminHost = $q('#adminDashboardHost');
    if (adminHost) adminHost.replaceChildren();
    if (!statsError && stats && adminHost) {
      isRoudinAdmin = true;
      const dashboard = document.createElement('div'); dashboard.className = 'panel';
      dashboard.innerHTML = `<h3>لوحة الإدارة / Admin Dashboard</h3><p>المستخدمون: <b>${Number(stats.registered_users||0)}</b></p><p>الحرفيون: <b>${Number(stats.workers||0)}</b> · الزبائن: <b>${Number(stats.customers||0)}</b></p><p>الإعلانات: <b>${Number(stats.ads_total||0)}</b> · إعلانات اليوم: <b>${Number(stats.ads_today||0)}</b></p><p>رسائل اليوم: <b>${Number(stats.messages_today||0)}</b> · عروض اليوم: <b>${Number(stats.quotes_today||0)}</b> · حجوزات اليوم: <b>${Number(stats.bookings_today||0)}</b></p>`;
      adminHost.replaceChildren(dashboard);
      const reviewHost=document.createElement('div');reviewHost.innerHTML='<hr><h4>طلبات توثيق الحرفيين / Verifizierungsanträge</h4><div id="adminVerifyList" class="note">جارٍ التحميل...</div>';dashboard.appendChild(reviewHost);
      const {data:pendingDocs}=await sb.rpc('roudin_admin_pending_verifications');
      const pendingHost=reviewHost.querySelector('#adminVerifyList');
      if(!pendingDocs?.length) pendingHost.textContent='لا توجد طلبات معلقة / Keine offenen Anträge.';
      else {pendingHost.innerHTML=pendingDocs.map(v=>`<div style="padding:10px 0;border-bottom:1px solid #e2e9e4"><b>${safe(v.user_id)}</b><p class="meta">${safe(new Date(v.submitted_at).toLocaleString())}</p><div class="row">${v.storage_path?`<button class="secondary" data-doc-view="${safe(v.id)}">عرض المستند</button>`:'<span class="note">لم يُرفق مستند بعد</span>'}<button class="secondary" data-doc-approve="${safe(v.id)}">اعتماد ✓</button><button class="secondary" data-doc-reject="${safe(v.id)}">رفض</button></div></div>`).join('');
        pendingDocs.forEach(v=>{const item=pendingHost.querySelector(`[data-doc-view="${v.id}"]`);if(item)item.onclick=async()=>{const {data,error}=await sb.storage.from('roudin-verification-documents').createSignedUrl(v.storage_path,300);if(error||!data?.signedUrl){toastMsg('تعذر فتح المستند الخاص.','Privates Dokument konnte nicht geöffnet werden.');return;}window.open(data.signedUrl,'_blank','noopener');};
          for(const [attr,status] of [['data-doc-approve','verified'],['data-doc-reject','rejected']]){const btn=pendingHost.querySelector(`[${attr}="${v.id}"]`);if(btn)btn.onclick=async()=>{btn.disabled=true;const {error}=await sb.from('roudin_verified_workers').update({status,reviewed_by:currentUser.id,reviewed_at:new Date().toISOString(),review_note:status==='verified'?'Approved by admin':'Rejected by admin'}).eq('id',v.id);if(error){toastMsg('تعذر تحديث الطلب.','Antrag konnte nicht aktualisiert werden.');btn.disabled=false;}else{toastMsg(status==='verified'?'تم اعتماد الحرفي.':'تم رفض الطلب.','Status aktualisiert.');openTab('profile');}};}
        });}

    }
  }

  async function saveProfile(e) {
    e.preventDefault();
    const country = $q('#profileCountry').value;
    const row = { user_id: currentUser.id, account_type: $q('#profileType').value, display_name: displayName(), country_code: country,
      country_name: country === 'SY' ? 'Syria' : 'Germany', city: $q('#profileCity').value.trim(),
      postal_code: $q('#profilePostal').value.trim(), radius_km: Number($q('#profileRadius').value), latitude: mapProfile.latitude, longitude: mapProfile.longitude, updated_at: new Date().toISOString() };
    const { error } = await sb.from('roudin_profiles').upsert(row, { onConflict: 'user_id' });
    if (!error) accountAddress = { city: row.city || '', postal_code: row.postal_code || '', country_code: row.country_code || 'DE' };
    $q('#profileStatus').textContent = error ? friendlyError(error) : say('تم حفظ الموقع.','Standort gespeichert.');
  }

  async function renderNotificationList() {
    const host=$q('#notificationList');if(!host)return;
    const {data,error}=await sb.from('roudin_notifications').select('id,title,body,notification_type,created_at,read_at').eq('user_id',currentUser.id).order('created_at',{ascending:false}).limit(30);
    if(error){host.textContent=say('تعذر تحميل التنبيهات.','Benachrichtigungen konnten nicht geladen werden.');return;}
    if(!data?.length){host.textContent=say('لا توجد تنبيهات بعد.','Noch keine Benachrichtigungen.');return;}
    host.innerHTML=data.map(n=>`<div style="padding:8px 0;border-bottom:1px solid #e2e9e4"><b>${safe(n.title)}</b><p>${safe(n.body||'')}</p><small class="meta">${safe(new Date(n.created_at).toLocaleString(lang==='ar'?'ar':'de-DE'))}</small>${!n.read_at?`<button class="secondary" data-notice-read="${safe(n.id)}">${safe(say('تحديد كمقروء','Als gelesen markieren'))}</button>`:''}</div>`).join('');
    host.querySelectorAll('[data-notice-read]').forEach(b=>b.onclick=async()=>{const {error}=await sb.from('roudin_notifications').update({read_at:new Date().toISOString()}).eq('id',b.dataset.noticeRead).eq('user_id',currentUser.id);if(!error)await renderNotificationList();});
  }

  async function renderFavoriteList() {
    const host = $q('#favoriteList'); if (!host) return;
    const { data, error } = await sb.from('roudin_favorites').select('ad_id').eq('user_id', currentUser.id);
    if (error) { host.textContent = say('تعذر تحميل المفضلة.','Merkliste konnte nicht geladen werden.'); return; }
    const ads = allAds.filter(a => (data || []).some(f => f.ad_id === a.id));
    host.innerHTML = ads.length ? ads.map(a => `<p><button class="secondary" data-fav-open="${safe(a.id)}">${safe(a.title)}</button></p>`).join('') : say('لا توجد إعلانات محفوظة بعد.','Noch keine Anzeigen gemerkt.');
    host.querySelectorAll('[data-fav-open]').forEach(b => b.onclick = () => openDetail(b.dataset.favOpen));
  }

  async function toggleFavorite(adId) {
    if (!requireLogin()) return;
    if (favoriteIds.has(adId)) {
      const { error } = await sb.from('roudin_favorites').delete().eq('user_id', currentUser.id).eq('ad_id', adId);
      if (error) { toastMsg('تعذر إزالة الإعلان من المفضلة.','Konnte nicht entfernt werden.'); return; }
      favoriteIds.delete(adId);
    } else {
      const { error } = await sb.from('roudin_favorites').insert({ user_id: currentUser.id, ad_id: adId });
      if (error) { toastMsg('تعذر حفظ الإعلان.','Anzeige konnte nicht gemerkt werden.'); return; }
      favoriteIds.add(adId);
    }
    renderAds();
    if (activeTab === 'profile') await renderFavoriteList();
    const ad = allAds.find(x => x.id === adId); if (ad && !$q('#detailPage').classList.contains('hidden')) openDetail(adId);
  }

  async function saveSearch(e) {
    e.preventDefault();
    const p = await sb.from('roudin_profiles').select('country_code').eq('user_id', currentUser.id).maybeSingle();
    const row = { user_id: currentUser.id, keyword: $q('#savedKeyword').value.trim() || null, city: $q('#savedCity').value.trim() || null,
      country_code: $q('#mapCountry')?.value || p.data?.country_code || 'DE', postal_code: $q('#mapPostal')?.value.trim() || null,
      latitude: searchCenter?.latitude ?? null, longitude: searchCenter?.longitude ?? null,
      radius_km: Math.max(1, Math.min(500, Number($q('#savedRadius').value) || Number($q('#mapRadius')?.value) || 20)), notify_new_ads: true };
    const { error } = await sb.from('roudin_saved_searches').insert(row);
    $q('#savedSearchStatus').textContent = error ? friendlyError(error) : say('تم حفظ البحث. سيُنشأ تنبيه داخل التطبيق عند وصول إعلان مطابق؛ إشعارات الهاتف تحتاج إعداد مفاتيح Push لاحقاً.','Suche gespeichert. Bei passenden Anzeigen erscheint ein In-App-Hinweis; Push-Mitteilungen benötigen noch Push-Schlüssel.');
  }

  async function requestVerification() {
    if (!requireLogin()) return;
    const file=$q('#verifyDocument')?.files?.[0];
    if(!file){$q('#verifyStatus').textContent=say('اختر مستنداً أولاً.','Bitte zuerst ein Dokument auswählen.');return;}
    if(!['application/pdf','image/jpeg','image/png'].includes(file.type)||file.size>10*1024*1024){$q('#verifyStatus').textContent=say('المسموح PDF أو JPG أو PNG حتى 10 ميغابايت.','Erlaubt: PDF, JPG oder PNG bis 10 MB.');return;}
    $q('#verifyRequestBtn').disabled=true;$q('#verifyStatus').textContent=say('جارٍ رفع المستند بشكل خاص...','Dokument wird privat hochgeladen...');
    const ext=file.type==='application/pdf'?'pdf':file.type==='image/jpeg'?'jpg':'png';
    const path=`${currentUser.id}/${crypto.randomUUID()}.${ext}`;
    try{
      const {error:upErr}=await sb.storage.from('roudin-verification-documents').upload(path,file,{contentType:file.type,upsert:false});if(upErr)throw upErr;
      let {data:existing,error:readErr}=await sb.from('roudin_verified_workers').select('id,status').eq('user_id',currentUser.id).maybeSingle();if(readErr)throw readErr;
      if(!existing){const {data,error}=await sb.from('roudin_verified_workers').insert({user_id:currentUser.id,status:'pending',document_storage_path:path}).select('id').single();if(error)throw error;}
      else if(existing.status!=='pending')throw new Error(say('طلب التوثيق الحالي ليس قيد الانتظار. تواصل مع الإدارة.','Der aktuelle Antrag ist nicht mehr offen. Bitte Administration kontaktieren.'));
      const {error:savePathError}=await sb.rpc('roudin_save_verification_document',{p_storage_path:path});if(savePathError)throw savePathError;
      $q('#verifyStatus').textContent=say('تم رفع المستند إلى مساحة خاصة وإرسال الطلب. لا يراه إلا أنت والإدارة.','Dokument privat hochgeladen und Antrag eingereicht. Nur du und die Administration können es sehen.');
    }catch(err){try{await sb.storage.from('roudin-verification-documents').remove([path]);}catch(_){}console.error('verification upload',err);$q('#verifyStatus').textContent=friendlyError(err);}
    finally{$q('#verifyRequestBtn').disabled=false;}
  }

  async function startBooking(ad) {
    if (!requireLogin()) return;
    const { error } = await sb.from('roudin_bookings').insert({ ad_id: ad.id, customer_id: currentUser.id, worker_id: ad.owner_id, status: 'pending' });
    if (error) { toastMsg(error.code === '23505' ? 'يوجد طلب حجز مسجل.' : 'تعذر إرسال طلب الحجز.', 'Buchungsanfrage konnte nicht gesendet werden.'); return; }
    toastMsg('تم إرسال طلب الحجز.', 'Buchungsanfrage gesendet.');
    await renderMyBookings();
  }

  async function ensureQuoteConversation(ad) {
    if (!currentUser || !ad || ad.role !== 'need' || ad.owner_id === currentUser.id) {
      throw new Error(say('لا يمكن إرسال عرض على هذا الإعلان.','Für diese Anzeige kann kein Angebot gesendet werden.'));
    }
    const { data: profile, error: profileError } = await sb.from('roudin_profiles').select('account_type').eq('user_id', currentUser.id).maybeSingle();
    if (profileError) throw profileError;
    if (!['worker','both'].includes(profile?.account_type)) {
      throw new Error(say('إرسال العروض متاح للحساب الحرفي أو الحساب المشترك فقط.','Angebote können nur mit einem Handwerker- oder gemeinsamen Konto gesendet werden.'));
    }
    const customerId = ad.owner_id;
    const workerId = currentUser.id;
    const findExisting = async () => {
      const { data, error } = await sb.from('roudin_conversations').select('id')
        .eq('ad_id', ad.id).eq('customer_id', customerId).eq('worker_id', workerId).maybeSingle();
      if (error) throw error;
      return data;
    };
    let conversation = await findExisting();
    if (conversation) return conversation.id;
    const { data: created, error: createError } = await sb.from('roudin_conversations').insert({
      ad_id: ad.id, customer_id: customerId, worker_id: workerId,
      customer_name: ad.owner_name || say('زبون','Kunde'), worker_name: displayName()
    }).select('id').single();
    if (!createError && created?.id) return created.id;
    // The unique constraint protects against two rapid clicks creating duplicate chats.
    if (createError?.code === '23505') {
      conversation = await findExisting();
      if (conversation?.id) return conversation.id;
    }
    if (createError) throw createError;
    throw new Error(say('تعذّر إنشاء المحادثة. حاول مرة أخرى.','Der Chat konnte nicht erstellt werden. Bitte erneut versuchen.'));
  }

  function showQuoteForm(ad) {
    if (!requireLogin()) return;
    if (!ad || ad.role !== 'need' || ad.owner_id === currentUser.id) {
      toastMsg('لا يمكنك إرسال عرض على إعلانك أو على هذا النوع من الإعلانات.','Für deine eigene Anzeige oder diesen Anzeigentyp kannst du kein Angebot senden.'); return;
    }
    const host = $q('#quoteFormHost'); if (!host) return;
    host.innerHTML = `<form id="quoteForm" class="panel"><p class="note">عرض سعر غير ملزم - Unverbindliches Angebot - السعر النهائي بعد المعاينة</p><label>${safe(say('أجرة العمل (€)','Arbeitskosten (€)'))}</label><input id="quoteLabor" type="number" min="0" step="0.01" required><label>${safe(say('سعر المواد (€)','Materialkosten (€)'))}</label><input id="quoteMaterials" type="number" min="0" step="0.01" value="0" required><label>${safe(say('شروط الدفع','Zahlungsbedingungen'))}</label><input id="quoteTerms" maxlength="1000"><button class="primary" type="submit">${safe(say('إرسال العرض','Angebot senden'))}</button><p id="quoteStatus" class="note" role="status"></p></form>`;
    $q('#quoteForm').onsubmit = async e => {
      e.preventDefault();
      const labor = Number($q('#quoteLabor').value);
      const materials = Number($q('#quoteMaterials').value);
      if (!Number.isFinite(labor) || !Number.isFinite(materials) || labor < 0 || materials < 0 || labor + materials <= 0) {
        $q('#quoteStatus').textContent = say('أدخل أجرة أو تكلفة مواد صحيحة أكبر من صفر.','Bitte gültige Arbeits- oder Materialkosten größer als null eingeben.'); return;
      }
      const button = $q('#quoteForm button[type="submit"]'); button.disabled = true;
      try {
        const { data: previous, error: previousError } = await sb.from('roudin_quotes').select('id,status')
          .eq('ad_id', ad.id).eq('sender_id', currentUser.id).neq('status', 'cancelled').limit(1);
        if (previousError) throw previousError;
        if (previous?.length) throw new Error(say('سبق أن أرسلت عرضاً لهذا الإعلان.','Du hast für diese Anzeige bereits ein Angebot gesendet.'));
        // The database policy requires a conversation between these exact participants before quote insert.
        await ensureQuoteConversation(ad);
        const { error } = await sb.from('roudin_quotes').insert({
          ad_id: ad.id, sender_id: currentUser.id, recipient_id: ad.owner_id,
          labor_amount: labor, materials_amount: materials,
          payment_terms: $q('#quoteTerms').value.trim() || null, non_binding: true
        });
        if (error) throw error;
        toastMsg('تم إنشاء المحادثة وإرسال عرض السعر بنجاح.','Chat wurde erstellt und das Preisangebot erfolgreich gesendet.');
        host.innerHTML = '';
        if (activeTab === 'chats') await renderChats($q('#tabContent'));
      } catch (err) {
        console.error('Roudin quote submission:', err);
        $q('#quoteStatus').textContent = friendlyError(err);
        button.disabled = false;
      }
    };
  }

  async function renderMyAds() {
    const host = $q('#myAdsList'); if (!host || !currentUser) return;
    const { data, error } = await sb.from('roudin_ads').select('id,title,role,service,city,created_at,owner_id').eq('owner_id',currentUser.id).order('created_at',{ascending:false});
    if (error) { host.textContent = say('تعذر تحميل إعلاناتك.','Deine Anzeigen konnten nicht geladen werden.'); return; }
    const rows = data || [];
    if (!rows.length) { host.textContent = say('لا توجد إعلانات منشورة باسمك حالياً.','Du hast derzeit keine veröffentlichten Anzeigen.'); return; }
    host.innerHTML = rows.map(a => `<div class="panel" style="margin:8px 0;padding:12px"><b>${safe(a.title)}</b><p class="meta">${safe(typeLabel(a.role))} · ${safe(a.service||'')} · ${safe(a.city||'')}</p><div class="row"><button class="secondary" data-my-view="${safe(a.id)}">${safe(say('التفاصيل','Details'))}</button><button class="secondary" data-my-edit="${safe(a.id)}">${safe(say('تعديل الإعلان','Anzeige bearbeiten'))}</button><button class="secondary" data-my-delete="${safe(a.id)}">${safe(say('حذف الإعلان','Anzeige löschen'))}</button></div></div>`).join('');
    host.querySelectorAll('[data-my-view]').forEach(b=>b.onclick=()=>openDetail(b.dataset.myView));
    host.querySelectorAll('[data-my-edit]').forEach(b=>b.onclick=()=>beginEditAd(b.dataset.myEdit));
    host.querySelectorAll('[data-my-delete]').forEach(b=>b.onclick=()=>deleteAd(b.dataset.myDelete));
  }

  async function renderMyBookings() {
    const host = $q('#myBookings'); if (!host) return;
    const { data: bookings, error } = await sb.from('roudin_bookings').select('*').or(`customer_id.eq.${currentUser.id},worker_id.eq.${currentUser.id}`).order('created_at', { ascending: false }).limit(30);
    if (error) { host.textContent = say('تعذر تحميل الحجوزات.','Buchungen konnten nicht geladen werden.'); return; }
    if (!bookings?.length) { host.textContent = say('لا توجد حجوزات بعد.','Noch keine Buchungen.'); return; }
    const { data: existingReviews } = await sb.from('roudin_reviews').select('booking_id').eq('reviewer_id', currentUser.id);
    const reviewed = new Set((existingReviews || []).map(r => r.booking_id));
    const bookingHtml = bookings.map(b => `<div style="padding:8px 0;border-bottom:1px solid #e2e9e4"><b>${safe(b.status)}</b> · ${safe(new Date(b.created_at).toLocaleDateString(lang === 'ar' ? 'ar' : 'de-DE'))}${b.status === 'pending' && b.worker_id === currentUser.id ? `<button class="secondary" data-confirm-booking="${safe(b.id)}">${safe(say('تأكيد الحجز','Buchung bestätigen'))}</button>` : ''}${b.status === 'confirmed' ? `<button class="secondary" data-complete-booking="${safe(b.id)}">${safe(say('إنهاء العمل','Arbeit abschließen'))}</button>` : ''}${b.status === 'completed' && b.customer_id === currentUser.id && !reviewed.has(b.id) ? `<form data-review-form="${safe(b.id)}" style="margin-top:8px"><label>${safe(say('قيّم الحرفي من 1 إلى 5','Bewertung 1 bis 5'))}</label><select name="rating"><option value=5>5 ★</option><option value=4>4 ★</option><option value=3>3 ★</option><option value=2>2 ★</option><option value=1>1 ★</option></select><input name="comment" maxlength="1000" placeholder="${safe(say('تعليق اختياري','Kommentar (optional)'))}"><button class="secondary" type="submit">${safe(say('إرسال التقييم','Bewertung senden'))}</button></form>` : ''}</div>`).join('');
    const { data: quotes } = await sb.from('roudin_quotes').select('*').or(`sender_id.eq.${currentUser.id},recipient_id.eq.${currentUser.id}`).order('created_at', { ascending: false }).limit(20);
    const quoteHtml = (quotes || []).map(q => `<p>${safe(q.status)} · ${safe(Number(q.labor_amount).toFixed(2))} € Arbeit + ${safe(Number(q.materials_amount).toFixed(2))} € Material${q.recipient_id === currentUser.id && q.status === 'pending' ? ` <button class="secondary" data-accept-quote="${safe(q.id)}">${safe(say('قبول العرض','Annehmen'))}</button><button class="secondary" data-decline-quote="${safe(q.id)}">${safe(say('رفض','Ablehnen'))}</button>` : ''}</p>`).join('');
    host.innerHTML = bookingHtml + (quoteHtml ? `<h4>${safe(say('عروض الأسعار','Angebote'))}</h4>${quoteHtml}` : '');
    host.querySelectorAll('[data-confirm-booking]').forEach(btn => btn.onclick = () => updateBooking(btn.dataset.confirmBooking, 'confirmed'));
    host.querySelectorAll('[data-complete-booking]').forEach(btn => btn.onclick = () => updateBooking(btn.dataset.completeBooking, 'completed'));
    host.querySelectorAll('[data-review-form]').forEach(form => form.onsubmit = async e => { e.preventDefault(); const b=bookings.find(x=>x.id===form.dataset.reviewForm); const fd=new FormData(form); const {error}=await sb.from('roudin_reviews').insert({booking_id:b.id,ad_id:b.ad_id,reviewer_id:currentUser.id,worker_id:b.worker_id,rating:Number(fd.get('rating')),comment:String(fd.get('comment')||'').trim()||null}); if(error){toastMsg('تعذر حفظ التقييم.','Bewertung konnte nicht gespeichert werden.');return;} toastMsg('شكراً على تقييمك.','Danke für deine Bewertung.'); await loadAds(); await renderMyBookings(); });
    host.querySelectorAll('[data-accept-quote]').forEach(btn => btn.onclick = () => updateQuote(btn.dataset.acceptQuote, 'accepted'));
    host.querySelectorAll('[data-decline-quote]').forEach(btn => btn.onclick = () => updateQuote(btn.dataset.declineQuote, 'declined'));
  }

  async function updateQuote(id, status) { const { error } = await sb.from('roudin_quotes').update({status}).eq('id',id); if(error){toastMsg('تعذر تحديث العرض.','Angebot konnte nicht aktualisiert werden.');return;} await renderMyBookings(); }

  async function updateBooking(id, status) {
    const { error } = await sb.from('roudin_bookings').update({ status }).eq('id', id);
    if (error) { toastMsg('تعذر تحديث الحجز.','Buchung konnte nicht aktualisiert werden.'); return; }
    await renderMyBookings(); toastMsg('تم تحديث حالة الحجز.','Buchung aktualisiert.');
  }

  async function refreshCurrentSession() {
    const { data, error } = await sb.auth.getSession();
    if (error) console.warn('Session refresh:', error);
    currentUser = data?.session?.user || null;
    await loadAds();
    return currentUser;
  }

  async function signUp() {
    const name = $q('#authName')?.value.trim();
    const email = $q('#authEmail')?.value.trim();
    const password = $q('#authPassword')?.value || '';
    const status = $q('#authStatus');
    if (!name || !email || password.length < 8) { if (status) status.textContent = say('أدخل الاسم والبريد وكلمة مرور من 8 أحرف على الأقل.', 'Bitte Name, E-Mail und ein Passwort mit mindestens 8 Zeichen eingeben.'); return; }
    const btn = $q('#signUpBtn'); if (btn) btn.disabled = true;
    try {
      const accountType = $q('#signupAccountType')?.value === 'worker' ? 'worker' : 'customer';
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: name, account_type: accountType }, emailRedirectTo: AUTH_REDIRECT } });
      if (error) throw error;
      if (data.session) {
        currentUser = data.session.user;
        const { error: profileError } = await sb.from('roudin_profiles').upsert({ user_id: currentUser.id, account_type: accountType, display_name: name, radius_km: 20, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (profileError) console.warn('Profile initialization:', profileError);
        currentProfileName = name;
        await refreshCurrentSession(); toastMsg('تم إنشاء الحساب وتسجيل الدخول.', 'Konto erstellt und angemeldet.'); await openTab('profile');
      }
      else if (status) status.textContent = say('أرسلنا رسالة تأكيد إلى بريدك الإلكتروني. افتح الرابط للعودة إلى التطبيق وتسجيل الدخول.', 'Wir haben eine Bestätigungs-E-Mail gesendet. Bitte bestätigen und danach anmelden.');
    } catch (err) { if (status) status.textContent = friendlyError(err); }
    finally { if (btn) btn.disabled = false; }
  }

  async function resendConfirmation() {
    const email = ($q('#authEmail')?.value || $q('#loginEmail')?.value || '').trim();
    const status = $q('#authStatus');
    if (!email) { if(status) status.textContent=say('اكتب بريدك الإلكتروني أولاً.','Bitte zuerst deine E-Mail-Adresse eingeben.'); return; }
    const btn=$q('#resendConfirmBtn'); if(btn)btn.disabled=true;
    try {
      const {error}=await sb.auth.resend({type:'signup',email,options:{emailRedirectTo:AUTH_REDIRECT}});
      if(error)throw error;
      if(status)status.textContent=say('أعدنا إرسال رسالة التأكيد. افحص بريدك ومجلد الرسائل غير المرغوب فيها.','Bestätigungs-E-Mail erneut gesendet. Bitte auch den Spam-Ordner prüfen.');
    } catch(err) { if(status)status.textContent=friendlyError(err); }
    finally{if(btn)btn.disabled=false;}
  }

  async function sendPasswordReset() {
    const email=($q('#loginEmail')?.value||$q('#authEmail')?.value||'').trim();
    const status=$q('#authStatus');
    if(!email){if(status)status.textContent=say('اكتب بريدك الإلكتروني أولاً.','Bitte zuerst deine E-Mail-Adresse eingeben.');return;}
    const btn=$q('#forgotPasswordBtn');if(btn)btn.disabled=true;
    try{
      const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:AUTH_REDIRECT});
      if(error)throw error;
      if(status)status.textContent=say('أرسلنا رابط استعادة كلمة المرور إلى بريدك.','Wir haben einen Link zum Zurücksetzen des Passworts gesendet.');
    }catch(err){if(status)status.textContent=friendlyError(err);}
    finally{if(btn)btn.disabled=false;}
  }

  function renderRecoveryForm(){
    const host=$q('#recoveryHost');if(!host)return;
    host.innerHTML=`<div class="panel" style="margin-top:12px"><label>${safe(say('كلمة المرور الجديدة','Neues Passwort'))}</label><input id="newRecoveryPassword" type="password" minlength="8" autocomplete="new-password"><button type="button" class="primary" id="saveRecoveryPassword">${safe(say('حفظ كلمة المرور الجديدة','Neues Passwort speichern'))}</button></div>`;
    $q('#saveRecoveryPassword').onclick=async()=>{const password=$q('#newRecoveryPassword').value;if(password.length<8){$q('#authStatus').textContent=say('استخدم 8 أحرف على الأقل.','Mindestens 8 Zeichen verwenden.');return;}try{const {error}=await sb.auth.updateUser({password});if(error)throw error;recoveryMode=false;$q('#authStatus').textContent=say('تم تغيير كلمة المرور بنجاح.','Passwort erfolgreich geändert.');}catch(err){$q('#authStatus').textContent=friendlyError(err);}};
  }

  async function signIn() {
    const email = $q('#loginEmail')?.value.trim();
    const password = $q('#loginPassword')?.value || '';
    const status = $q('#authStatus');
    if (!email || !password) { if (status) status.textContent = say('أدخل البريد وكلمة المرور.', 'Bitte E-Mail und Passwort eingeben.'); return; }
    const btn = $q('#loginBtn'); if (btn) btn.disabled = true;
    try {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await refreshCurrentSession();
      toastMsg('تم تسجيل الدخول.', 'Erfolgreich angemeldet.');
      await openTab('profile');
    } catch (err) { if (status) status.textContent = friendlyError(err); }
    finally { if (btn) btn.disabled = false; }
  }

  async function renderChats(el) {
    if (!currentUser) { el.innerHTML = `<div class="tab-note">${safe(say('سجّل الدخول لعرض رسائلك الخاصة.', 'Bitte anmelden, um deine privaten Nachrichten zu sehen.'))}</div>`; return; }
    const { data: convs, error } = await sb.from('roudin_conversations').select('*').or(`customer_id.eq.${currentUser.id},worker_id.eq.${currentUser.id}`).order('created_at', { ascending: false });
    if (error) { console.error(error); el.innerHTML = `<div class="tab-note">${safe(say('تعذر تحميل المحادثات.', 'Chats konnten nicht geladen werden.'))}</div>`; return; }
    if (!convs?.length) { el.innerHTML = `<div class="tab-note">${safe(say('لا توجد رسائل بعد. افتح إعلاناً واضغط إرسال رسالة خاصة.', 'Noch keine Nachrichten. Öffne eine Anzeige und wähle „Private Nachricht senden“.'))}</div>`; return; }
    const items = await Promise.all(convs.map(async c => {
      const { data: ad } = await sb.from('roudin_ads').select('title,city').eq('id', c.ad_id).maybeSingle();
      const other = c.customer_id === currentUser.id ? c.worker_id : c.customer_id;
      const otherName = c.customer_id === currentUser.id ? (c.worker_name || say('حرفي', 'Handwerker')) : (c.customer_name || say('زبون', 'Kunde'));
      return { ...c, ad, other, otherName };
    }));
    el.innerHTML = `<div class="panel"><h3>${safe(say('محادثاتك الخاصة', 'Deine privaten Chats'))}</h3><div class="chat-list">${items.map(c => `<button class="secondary" data-chat="${safe(c.id)}" style="display:block;width:100%;text-align:start;margin:7px 0"><b>${safe(c.ad?.title || say('إعلان محذوف', 'Anzeige nicht verfügbar'))}</b><br><small>${safe(c.otherName)}${c.ad?.city ? ' · ' + safe(c.ad.city) : ''}</small></button>`).join('')}</div><div id="messagesPanel" style="margin-top:18px"></div></div>`;
    el.querySelectorAll('[data-chat]').forEach(b => b.onclick = () => { activeChatId = b.dataset.chat; renderMessages(activeChatId); });
    if (activeChatId && convs.some(c => c.id === activeChatId)) await renderMessages(activeChatId);
  }

  async function renderMessages(conversationId, subscribe = true) {
    const panel = $q('#messagesPanel');
    if (!panel || !currentUser) return;
    const { data: messages, error } = await sb.from('roudin_messages').select('*').eq('conversation_id', conversationId).order('created_at', { ascending: true }).limit(200);
    if (error) { console.error(error); panel.innerHTML = `<p class="note">${safe(say('تعذر تحميل الرسائل.', 'Nachrichten konnten nicht geladen werden.'))}</p>`; return; }
    panel.innerHTML = `<div id="messageList" style="max-height:320px;overflow:auto;border:1px solid #dce6df;border-radius:12px;padding:10px">${(messages || []).map(m => `<div style="margin:8px 0;text-align:${m.sender_id === currentUser.id ? 'end' : 'start'}"><span style="display:inline-block;background:${m.sender_id === currentUser.id ? '#e2f3e8' : '#f1f4f2'};padding:9px 12px;border-radius:12px;max-width:90%;white-space:pre-wrap;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none">${safe(m.body)}</span><small style="display:block;color:#718078">${safe(new Date(m.created_at).toLocaleString(lang === 'ar' ? 'ar' : 'de-DE'))}</small></div>`).join('') || `<p class="note">${safe(say('ابدأ المحادثة برسالة قصيرة.', 'Beginne den Chat mit einer kurzen Nachricht.'))}</p>`}</div><form id="sendMessageForm" style="display:flex;gap:8px;margin-top:10px"><input id="messageInput" class="message-input" maxlength="2000" required placeholder="${safe(say('اكتب رسالتك...', 'Nachricht schreiben ...'))}" style="flex:1;min-width:0"><button class="primary" type="submit">${safe(say('إرسال', 'Senden'))}</button></form>`;
    const list = $q('#messageList'); list.scrollTop = list.scrollHeight;
    $q('#sendMessageForm').onsubmit = async e => {
      e.preventDefault();
      const input = $q('#messageInput'); const body = input.value.trim(); if (!body) return;
      const button = e.submitter; if (button) button.disabled = true;
      const { error: sendError } = await sb.from('roudin_messages').insert({ conversation_id: conversationId, sender_id: currentUser.id, body });
      if (button) button.disabled = false;
      if (sendError) { console.error(sendError); toastMsg('تعذر إرسال الرسالة.', 'Nachricht konnte nicht gesendet werden.'); return; }
      await renderMessages(conversationId);
    };
    if (subscribe && (!chatChannel || chatChannel.__conversationId !== conversationId)) {
      if (chatChannel) await sb.removeChannel(chatChannel);
      chatChannel = sb.channel(`roudin-chat-${conversationId}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'roudin_messages', filter: `conversation_id=eq.${conversationId}` }, () => renderMessages(conversationId, false)).subscribe();
      chatChannel.__conversationId = conversationId;
    }
  }

  window.openTab = async function (k) {
    activeTab = k;
    renderNav();
    if (k === 'home') { show('home'); return; }
    show('tabPage');
    const el = $q('#tabContent');
    $q('#tabHeading').textContent = navLabels[lang][k];
    if (k === 'profile') { await renderProfile(el); return; }
    if (k === 'chats') { await renderChats(el); return; }
    if (k === 'orders' || k === 'mine' || k === 'workers') {
      let filtered = allAds;
      if (k === 'orders') filtered = allAds.filter(a => a.role === 'need');
      if (k === 'mine') filtered = currentUser ? allAds.filter(a => a.owner_id === currentUser.id) : [];
      if (k === 'workers') filtered = allAds.filter(a => a.role === 'offer');
      el.innerHTML = `<p class="muted">${safe(k === 'mine' ? say('إعلانات حسابك', 'Deine Anzeigen') : k === 'workers' ? say('الحرفيون والخدمات المعروضة', 'Handwerker und angebotene Leistungen') : say('طلبات الباحثين عن حرفيين', 'Aufträge und Handwerker gesucht'))}</p>` + (filtered.length ? filtered.map(a => `<article class="listing"><b>${safe(a.title)}</b><p class="meta">${safe(a.city)} · ${safe(a.service)}</p><button class="secondary" data-open-id="${safe(a.id)}">${safe(say('التفاصيل', 'Details'))}</button></article>`).join('') : `<div class="tab-note">${safe(say('لا توجد إعلانات في هذا القسم حالياً.', 'In diesem Bereich gibt es derzeit keine Anzeigen.'))}</div>`);
      el.querySelectorAll('[data-open-id]').forEach(b => b.onclick = () => openDetail(b.dataset.openId));
      if (k === 'mine') el.insertAdjacentHTML('beforeend', `<p><button class="primary" id="tabAdd">${safe(say('إنشاء إعلان', 'Anzeige erstellen'))}</button></p>`);
      const add = $q('#tabAdd'); if (add) add.onclick = () => { if (requireLogin()) { selected = cats[0]; openForm(''); } };
      return;
    }
  };

  async function loadAccountAddress(){
    if(!currentUser)return accountAddress;
    const {data,error}=await sb.from('roudin_profiles').select('city,postal_code,country_code').eq('user_id',currentUser.id).maybeSingle();
    if(error)console.warn('Account address:',error);
    if(data)accountAddress={city:data.city||'',postal_code:data.postal_code||'',country_code:data.country_code||'DE'};
    return accountAddress;
  }
  async function useAccountAddress(){
    const status=$q('#locateStatus');
    if(!requireLogin())return;
    const p=await loadAccountAddress();
    window.__roudinAdCoordinates = null; adGpsCountryCode = null;
    if(!p.city&&!p.postal_code){if(status)status.textContent=say('لا يوجد عنوان محفوظ في حسابك. احفظ المدينة والرمز البريدي في صفحة الحساب أولاً.','In deinem Konto ist keine Stadt/PLZ gespeichert. Bitte zuerst im Profil speichern.');return;}
    $q('#city').value=p.city;$q('#postal').value=p.postal_code;
    if(status)status.textContent=say('تم استخدام عنوان حسابك. يمكنك تعديله.','Kontoadresse übernommen. Du kannst sie bearbeiten.');
  }
  function clearAdAddress(){
    $q('#city').value='';$q('#postal').value='';window.__roudinAdCoordinates=null;adGpsCountryCode=null;
    const status=$q('#locateStatus');if(status)status.textContent=say('تم إلغاء العنوان.','Adresse entfernt.');
  }
  function autoFillAccountAddress(){
    loadAccountAddress().then(p=>{if(p.city||p.postal_code){if(!$q('#city').value)$q('#city').value=p.city;if(!$q('#postal').value)$q('#postal').value=p.postal_code;const status=$q('#locateStatus');if(status)status.textContent=say('تم ملء العنوان من حسابك تلقائياً. يمكنك تعديله أو إلغاؤه.','Adresse aus deinem Konto automatisch übernommen. Du kannst sie ändern oder löschen.');}});
  }

  async function saveAd(e) {
    e.preventDefault();
    if (!requireLogin()) return;
    const existingAd = editingAdId ? allAds.find(x => x.id === editingAdId) : null;
    if (editingAdId && !existingAd) { toastMsg('الإعلان المطلوب تعديله لم يعد موجوداً.','Die zu bearbeitende Anzeige ist nicht mehr vorhanden.'); return; }
    const a = {
      owner_id: existingAd?.owner_id || currentUser.id,
      owner_name: existingAd ? (existingAd.owner_name || '') : displayName(),
      role: $q('#role').value, profession: $q('#profession').value,
      service: $q('#service').value.trim() || ((cats.find(c => c.key === $q('#profession').value) || selected).de),
      title: $q('#title').value.trim(), description: $q('#description').value.trim(),
      city: $q('#city').value.trim() || null, postal: $q('#postal').value.trim() || null,
      price: $q('#price').value || null, photo_url: null, updated_at: new Date().toISOString()
    };
    if (!a.title || a.description.length < 10 || !a.service) { toastMsg('أكمل العنوان والوصف والمهنة. المدينة اختيارية.','Bitte Titel, Beschreibung und Tätigkeit ausfüllen. Der Ort ist optional.'); return; }
    if (existingAd && existingAd.owner_id !== currentUser.id && !isRoudinAdmin) { toastMsg('ليست لديك صلاحية تعديل هذا الإعلان.','Du darfst diese Anzeige nicht bearbeiten.'); return; }
    const files = Array.from($q('#photo').files || []);
    if (files.length > 3) { toastMsg('الحد الأقصى 3 صور.','Maximal 3 Fotos erlaubt.'); return; }
    if (existingAd && existingAd.owner_id !== currentUser.id && files.length) { toastMsg('لا يمكن للمدير استبدال صور إعلان مستخدم آخر.','Administratoren können die Fotos fremder Anzeigen nicht ersetzen.'); return; }
    const button = $q('#adForm button[type="submit"]');
    if (button) { button.disabled = true; button.textContent = say('جارٍ الحفظ...','Wird gespeichert ...'); }
    const uploaded = [];
    let savedId = editingAdId || null;
    let insertedAdId = null;
    let oldPhotoRows = [];
    let legacyOldPhotoPath = null;
    let oldPhotoRowsDeleted = false;
    let newPhotoRowsInserted = false;
    let adRowUpdated = false;
    try {
      for (const file of files) {
        if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
          throw new Error(say('كل صورة يجب أن تكون JPG أو PNG أو WebP وبحجم لا يتجاوز 5 ميغابايت.','Jedes Foto muss JPG, PNG oder WebP sein und darf höchstens 5 MB groß sein.'));
        }
        const ext = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
        const path = `${currentUser.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
        const photoUrl = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
        uploaded.push({ photo_url: photoUrl, storage_path: path, sort_order: uploaded.length + 1 });
      }
      a.photo_url = uploaded[0]?.photo_url || existingAd?.photo_url || null;
      if (editingAdId) {
        if (uploaded.length) {
          const { data, error } = await sb.from('roudin_ad_photos').select('id,ad_id,owner_id,photo_url,storage_path,sort_order,created_at').eq('ad_id', savedId);
          if (error) throw error;
          oldPhotoRows = data || [];
          if (!oldPhotoRows.length && existingAd?.photo_url) {
            const marker = `/storage/v1/object/public/${BUCKET}/`;
            const at = existingAd.photo_url.indexOf(marker);
            if (at >= 0) { try { legacyOldPhotoPath = decodeURIComponent(existingAd.photo_url.slice(at + marker.length)); } catch (_) {} }
          }
          if (oldPhotoRows.length) {
            const { error: removeRowsError } = await sb.from('roudin_ad_photos').delete().eq('ad_id', savedId);
            if (removeRowsError) throw removeRowsError;
            oldPhotoRowsDeleted = true;
          }
        }
        const { error } = await sb.from('roudin_ads').update(a).eq('id', editingAdId);
        if (error) throw error;
        adRowUpdated = true;
      } else {
        const { data: inserted, error } = await sb.from('roudin_ads').insert(a).select('id').single();
        if (error) throw error;
        insertedAdId = inserted.id; savedId = inserted.id;
      }
      if (uploaded.length) {
        const rows = uploaded.map(x => ({ ad_id: savedId, owner_id: a.owner_id, ...x }));
        const { error: photoError } = await sb.from('roudin_ad_photos').insert(rows);
        if (photoError) throw photoError;
        newPhotoRowsInserted = true;
      }
      const coords = window.__roudinAdCoordinates;
      // A manager editing another person's ad may change text, but cannot overwrite that owner's private location row.
      if (coords && Number.isFinite(coords.latitude) && Number.isFinite(coords.longitude) && a.owner_id === currentUser.id) {
        const { data: ownerProfile, error: profileError } = await sb.from('roudin_profiles').select('country_code').eq('user_id', currentUser.id).maybeSingle();
        if (profileError) throw profileError;
        const { error: locError } = await sb.from('roudin_ad_locations').upsert({ ad_id: savedId, owner_id: a.owner_id, latitude: coords.latitude, longitude: coords.longitude, city: a.city, postal_code: a.postal, country_code: adGpsCountryCode || ownerProfile?.country_code || 'DE', updated_at: new Date().toISOString() }, { onConflict: 'ad_id' });
        if (locError) throw locError;
      }
      if (uploaded.length) {
        const oldPaths = [...oldPhotoRows.map(x => x.storage_path).filter(Boolean), ...(legacyOldPhotoPath ? [legacyOldPhotoPath] : [])];
        if (oldPaths.length) { const { error: removeError } = await sb.storage.from(BUCKET).remove(oldPaths); if (removeError) console.warn('Old image cleanup:', removeError); }
      }
      const wasEditing = !!editingAdId;
      $q('#adForm').reset(); $q('#photoPreviewList').innerHTML = ''; $q('#photoPreview').classList.add('hidden');
      if ($q('#photoUploadStatus')) $q('#photoUploadStatus').textContent = '';
      window.__roudinAdCoordinates = null; adGpsCountryCode = null; editingAdId = null;
      const formHeading = $q('#formPage h2'); if (formHeading) formHeading.textContent = say('إنشاء إعلان','Anzeige erstellen');
      if (button) button.textContent = say('نشر الإعلان مجاناً','Anzeige kostenlos veröffentlichen');
      await loadAds(); show('home'); $q('#listings').scrollIntoView({ behavior: 'smooth' });
      toastMsg(wasEditing ? 'تم حفظ تعديلات الإعلان.' : 'نُشر إعلانك وأصبحت الصور محفوظة مع الإعلان.', wasEditing ? 'Anzeige aktualisiert.' : 'Deine Anzeige und Fotos wurden veröffentlicht.');
    } catch (err) {
      if (editingAdId && savedId && existingAd) {
        if (newPhotoRowsInserted) { const { error } = await sb.from('roudin_ad_photos').delete().eq('ad_id', savedId).in('storage_path', uploaded.map(x => x.storage_path)); if (error) console.warn('Photo rollback:', error); }
        if (oldPhotoRowsDeleted && oldPhotoRows.length) { const { error } = await sb.from('roudin_ad_photos').insert(oldPhotoRows); if (error) console.warn('Old photo metadata restore:', error); }
        if (adRowUpdated) { const restore = { role: existingAd.role, profession: existingAd.profession, service: existingAd.service, title: existingAd.title, description: existingAd.description, city: existingAd.city, postal: existingAd.postal, price: existingAd.price, photo_url: existingAd.photo_url, owner_id: existingAd.owner_id, owner_name: existingAd.owner_name }; const { error } = await sb.from('roudin_ads').update(restore).eq('id', savedId); if (error) console.warn('Ad rollback:', error); }
      }
      if (insertedAdId) { const { error: rollbackError } = await sb.from('roudin_ads').delete().eq('id', insertedAdId).eq('owner_id', currentUser.id); if (rollbackError) console.warn('Failed ad rollback:', rollbackError); }
      if (uploaded.length) { const { error: cleanupError } = await sb.storage.from(BUCKET).remove(uploaded.map(x => x.storage_path)); if (cleanupError) console.warn('Upload cleanup:', cleanupError); }
      console.error('Roudin save ad:', err);
      const message = friendlyError(err);
      if ($q('#photoUploadStatus') && files.length) $q('#photoUploadStatus').textContent = message;
      toastMsg(message, message);
    } finally {
      if (button) { button.disabled = false; button.textContent = editingAdId ? say('حفظ التعديلات','Änderungen speichern') : say('نشر الإعلان مجاناً','Anzeige kostenlos veröffentlichen'); }
    }
  }


  function requestAdGps() {
    const button = $q('#locateBtn');
    const status = $q('#locateStatus');
    if (!window.isSecureContext || !navigator.geolocation) {
      if (status) status.textContent = say('تحديد الموقع يحتاج HTTPS ودعم GPS. أدخل المدينة يدوياً إذا لزم الأمر.','Standortbestimmung benötigt HTTPS und GPS-Unterstützung. Ort bei Bedarf manuell eingeben.');
      return;
    }
    if (button) button.disabled = true;
    if (status) status.textContent = say('جارٍ تحديد موقع الإعلان...','Anzeigenstandort wird ermittelt ...');
    navigator.geolocation.getCurrentPosition(async position => {
      const latitude = Number(position.coords.latitude);
      const longitude = Number(position.coords.longitude);
      window.__roudinAdCoordinates = { latitude, longitude }; adGpsCountryCode = null;
      try {
        const url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=' + encodeURIComponent(latitude) + '&lon=' + encodeURIComponent(longitude);
        const response = await fetch(url, { headers: { 'Accept-Language': lang === 'ar' ? 'ar' : 'de' } });
        if (!response.ok) throw new Error('reverse geocoding failed');
        const result = await response.json();
        const address = result.address || {};
        const city = address.city || address.town || address.village || address.municipality || address.suburb || address.county || '';
        const postal = address.postcode || '';
        adGpsCountryCode = String(address.country_code || '').toUpperCase() || null;
        if (city) $q('#city').value = city;
        if (postal) $q('#postal').value = postal;
        if (status) status.textContent = say('تم تحديد GPS وحفظ الإحداثيات مع الإعلان عند النشر. يمكنك تعديل المدينة والرمز البريدي.','GPS-Standort ermittelt. Die Koordinaten werden beim Veröffentlichen gespeichert. Stadt und PLZ können angepasst werden.');
      } catch (error) {
        console.warn('Roudin ad reverse geocoding:', error);
        if (status) status.textContent = say('تم تحديد إحداثيات GPS. اكتب المدينة والرمز البريدي يدوياً قبل النشر.','GPS-Koordinaten ermittelt. Bitte Stadt und PLZ vor dem Veröffentlichen manuell eingeben.');
      } finally { if (button) button.disabled = false; }
    }, error => {
      window.__roudinAdCoordinates = null; adGpsCountryCode = null;
      if (status) status.textContent = error.code === 1
        ? say('لم تسمح بالوصول إلى الموقع. فعّل إذن الموقع ثم حاول مجدداً.','Standortzugriff wurde nicht erlaubt. Bitte Berechtigung aktivieren.')
        : say('تعذر تحديد الموقع. تحقق من GPS وحاول مجدداً أو أدخل المدينة يدوياً.','Standort konnte nicht ermittelt werden. Bitte GPS prüfen oder Ort manuell eingeben.');
      if (button) button.disabled = false;
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }

  function mapSay(ar,de){ return say(ar,de); }
  function updateMapRadius(){
    const slider=$q('#mapRadius'); if(!slider) return;
    const radius=Math.max(1,Math.min(500,Number(slider.value)||20));
    $q('#mapRadiusValue').textContent=radius+' km';
    if(searchCircle) searchCircle.setRadius(radius*1000);
    if(mapProfile) mapProfile.radius_km=radius;
  }
  function updateMapCenter(lat,lon,zoom=11){
    if(!Number.isFinite(lat)||!Number.isFinite(lon)) return;
    searchCenter={latitude:lat,longitude:lon}; mapProfile.latitude=lat; mapProfile.longitude=lon;
    if(!searchMap){
      if(!window.L){ $q('#mapStatus').textContent=mapSay('تعذر تحميل مكتبة الخريطة. تحقق من الإنترنت.','Kartenbibliothek konnte nicht geladen werden. Internet prüfen.'); return; }
      searchMap=L.map('roudinSearchMap',{scrollWheelZoom:false}).setView([lat,lon],zoom);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(searchMap);
      searchMap.on('click',e=>{ updateMapCenter(e.latlng.lat,e.latlng.lng,searchMap.getZoom()); });
    }
    searchMap.setView([lat,lon],zoom);
    if(!searchMarker) searchMarker=L.marker([lat,lon],{draggable:true}).addTo(searchMap); else searchMarker.setLatLng([lat,lon]);
    searchMarker.off('dragend').on('dragend',e=>{const pt=e.target.getLatLng();updateMapCenter(pt.lat,pt.lng,searchMap.getZoom());});
    const radius=(Number($q('#mapRadius')?.value)||20)*1000;
    if(!searchCircle) searchCircle=L.circle([lat,lon],{radius,color:'#176b51',weight:2,fillColor:'#70c99b',fillOpacity:.16}).addTo(searchMap); else searchCircle.setLatLng([lat,lon]).setRadius(radius);
    setTimeout(()=>searchMap.invalidateSize(),100);
  }
  async function reverseMapLocation(lat,lon){
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000);
    try{const r=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat='+encodeURIComponent(lat)+'&lon='+encodeURIComponent(lon),{signal:ctrl.signal,headers:{'Accept-Language':lang==='ar'?'ar':'de'}});if(!r.ok)throw new Error('reverse geocode failed');const d=await r.json(),a=d.address||{};const city=a.city||a.town||a.village||a.municipality||a.suburb||a.county||'';const postal=a.postcode||'';if(city)$q('#mapCity').value=city;if(postal)$q('#mapPostal').value=postal;if($q('#mapStatus'))$q('#mapStatus').textContent=mapSay('الموقع المحدد: '+(city||'')+' '+postal,'Ausgewählter Ort: '+(city||'')+' '+postal);}catch(e){$q('#mapStatus').textContent=mapSay('تم تحديد الإحداثيات؛ تعذر جلب اسم المدينة.','Koordinaten gesetzt; Ortsname konnte nicht geladen werden.');}finally{clearTimeout(timer);}
  }
  async function geocodeMapPlace(){
    const country=$q('#mapCountry').value,city=$q('#mapCity').value.trim(),postal=$q('#mapPostal').value.trim();
    if(!city&&!postal){$q('#mapStatus').textContent=mapSay('أدخل المدينة أو الرمز البريدي أولاً.','Bitte Stadt oder Postleitzahl eingeben.');return;}
    $q('#mapGeocode').disabled=true;$q('#mapStatus').textContent=mapSay('جارٍ البحث عن الموقع...','Ort wird gesucht...');
    try{const q=[postal,city,country==='SY'?'Syria':'Germany'].filter(Boolean).join(', ');const url='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q='+encodeURIComponent(q);const r=await fetch(url,{headers:{'Accept-Language':lang==='ar'?'ar':'de'}});if(!r.ok)throw new Error('geocode failed');const rows=await r.json();if(!rows.length)throw new Error('not found');updateMapCenter(Number(rows[0].lat),Number(rows[0].lon),12);$q('#mapStatus').textContent=mapSay('تم تحديد الموقع. اضغط «اعرض الإعلانات داخل الدائرة».','Ort gefunden. Klicke auf „Anzeigen im Umkreis“.');}catch(e){$q('#mapStatus').textContent=mapSay('لم نعثر على الموقع. جرّب كتابة المدينة والرمز البريدي بشكل أوضح.','Ort nicht gefunden. Bitte Stadt und PLZ genauer eingeben.');}finally{$q('#mapGeocode').disabled=false;}
  }
  function requestMapGps(){
    if(!window.isSecureContext){$q('#mapStatus').textContent=mapSay('تحديد الموقع يحتاج رابط HTTPS. يمكنك البحث باسم المدينة بدلاً من ذلك.','Standortzugriff benötigt HTTPS. Alternativ nach Stadt suchen.');return;}
    if(!navigator.geolocation){$q('#mapStatus').textContent=mapSay('المتصفح لا يدعم تحديد الموقع.','Dieser Browser unterstützt keine Standortbestimmung.');return;}
    $q('#mapGps').disabled=true;$q('#mapStatus').textContent=mapSay('بانتظار إذن الموقع...','Warte auf Standortfreigabe...');
    navigator.geolocation.getCurrentPosition(async pos=>{const {latitude,longitude}=pos.coords;updateMapCenter(latitude,longitude,13);await reverseMapLocation(latitude,longitude);$q('#mapGps').disabled=false;},err=>{$q('#mapStatus').textContent=mapSay('تعذر تحديد الموقع. اسمح بإذن الموقع أو أدخل المدينة يدوياً.','Standort nicht verfügbar. Erlaube den Zugriff oder gib den Ort manuell ein.');$q('#mapGps').disabled=false;},{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
  }
  async function applyMapFilter(){
    if(!searchCenter){$q('#mapStatus').textContent=mapSay('حدد موقعك عبر GPS أو أدخل المدينة أولاً.','Bitte zuerst GPS verwenden oder einen Ort suchen.');return;}
    const radius=Math.max(1,Math.min(500,Number($q('#mapRadius').value)||20));const country=$q('#mapCountry').value;
    $q('#mapApply').disabled=true;$q('#mapStatus').textContent=mapSay('جارٍ البحث ضمن '+radius+' كم...','Suche im Umkreis von '+radius+' km...');
    try{const {data,error}=await sb.rpc('roudin_search_ads_nearby',{p_latitude:searchCenter.latitude,p_longitude:searchCenter.longitude,p_radius_km:radius,p_country_code:country});if(error)throw error;searchDistanceMap=new Map((data||[]).map(x=>[x.ad_id,Number(x.distance_km)]));mapFilterActive=true;renderAds();const count=searchDistanceMap.size;$q('#mapStatus').textContent=mapSay('تم العثور على '+count+' إعلان داخل '+radius+' كم.',''+count+' Anzeigen im Umkreis von '+radius+' km gefunden.');$q('#listings').scrollIntoView({behavior:'smooth',block:'start'});
      if(currentUser){await sb.from('roudin_profiles').upsert({user_id:currentUser.id,country_code:country,country_name:country==='SY'?'Syria':'Germany',city:$q('#mapCity').value.trim(),postal_code:$q('#mapPostal').value.trim(),latitude:searchCenter.latitude,longitude:searchCenter.longitude,radius_km:radius,updated_at:new Date().toISOString()},{onConflict:'user_id'});}
      try{localStorage.setItem('roudin-map-settings',JSON.stringify({country,city:$q('#mapCity').value.trim(),postal:$q('#mapPostal').value.trim(),latitude:searchCenter.latitude,longitude:searchCenter.longitude,radius}));}catch(_){}
    }catch(e){console.error('Roudin radius search:',e);$q('#mapStatus').textContent=mapSay('تعذر تنفيذ البحث الجغرافي. تحقق من الاتصال وحاول مجدداً.','Umkreissuche fehlgeschlagen. Verbindung prüfen und erneut versuchen.');}finally{$q('#mapApply').disabled=false;}
  }
  function resetMapFilter(){mapFilterActive=false;searchDistanceMap.clear();renderAds();$q('#mapStatus').textContent=mapSay('تم إلغاء فلترة المسافة. تظهر جميع الإعلانات.','Entfernungsfilter deaktiviert. Alle Anzeigen werden angezeigt.');}
  async function initSearchMap(){
    const saved=(()=>{try{return JSON.parse(localStorage.getItem('roudin-map-settings')||'null')}catch(_){return null}})();
    let profile=null;if(currentUser){const {data}=await sb.from('roudin_profiles').select('country_code,city,postal_code,latitude,longitude,radius_km').eq('user_id',currentUser.id).maybeSingle();profile=data;}
    const cfg={...(saved||{}),...(profile||{})};const country=cfg.country_code||cfg.country||'DE';$q('#mapCountry').value=country;$q('#mapCity').value=cfg.city||'';$q('#mapPostal').value=cfg.postal_code||cfg.postal||'';const radius=Number(cfg.radius_km||cfg.radius)||(country==='SY'?50:20);$q('#mapRadius').value=radius;$q('#mapRadiusValue').textContent=radius+' km';mapProfile={...mapProfile,...cfg,country_code:country,radius_km:radius};
    if(Number.isFinite(Number(cfg.latitude))&&Number.isFinite(Number(cfg.longitude))&&cfg.latitude!==null&&cfg.longitude!==null){updateMapCenter(Number(cfg.latitude),Number(cfg.longitude),12);}else{const fallback=country==='SY'?[34.8,38.9,6]:[51.16,10.45,6];if(window.L){if(!searchMap){searchMap=L.map('roudinSearchMap').setView([fallback[0],fallback[1]],fallback[2]);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(searchMap);searchMap.on('click',e=>updateMapCenter(e.latlng.lat,e.latlng.lng,searchMap.getZoom()));}setTimeout(()=>searchMap.invalidateSize(),150);}else{$q('#mapStatus').textContent=mapSay('مكتبة الخريطة لم تُحمّل بعد. افتح التطبيق مع الإنترنت ثم أعد المحاولة.','Kartenbibliothek noch nicht geladen. App online öffnen und erneut versuchen.');}}
    $q('#mapCountry').onchange=()=>{const c=$q('#mapCountry').value;const r=c==='SY'?50:20;$q('#mapRadius').value=r;updateMapRadius();searchCenter=null;mapProfile.latitude=null;mapProfile.longitude=null;mapProfile.country_code=c;mapFilterActive=false;searchDistanceMap.clear();if(searchMarker){searchMap.removeLayer(searchMarker);searchMarker=null;}if(searchCircle){searchMap.removeLayer(searchCircle);searchCircle=null;}renderAds();const center=c==='SY'?[34.8,38.9,6]:[51.16,10.45,6];if(searchMap)searchMap.setView([center[0],center[1]],center[2]);$q('#mapStatus').textContent=mapSay('اختر المدينة أو حدد GPS في البلد الجديد.','Bitte Ort im neuen Land wählen oder GPS verwenden.');};
    $q('#mapRadius').oninput=updateMapRadius;$q('#mapGps').onclick=requestMapGps;$q('#mapGeocode').onclick=geocodeMapPlace;$q('#mapApply').onclick=applyMapFilter;$q('#mapReset').onclick=resetMapFilter;
    if(searchMap){window.__roudinMap=searchMap;setTimeout(()=>searchMap.invalidateSize(),200);}
  }

  let initStarted = false;
  async function init() {
    if (initStarted) return; initStarted = true;
    if (!window.supabase?.createClient) {
      toastMsg('تعذر تحميل مكتبة الاتصال. تحقق من الإنترنت.', 'Verbindungsbibliothek konnte nicht geladen werden. Internet prüfen.');
      return;
    }
    sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    const { data: sessionData, error } = await sb.auth.getSession();
    if (error) console.error(error);
    currentUser = sessionData?.session?.user || null;
    await refreshAdminAccess();
    recoveryMode = location.hash.includes('type=recovery') || new URLSearchParams(location.search).get('type') === 'recovery';
    if (currentUser && !recoveryMode && (location.hash.includes('type=signup') || new URLSearchParams(location.search).get('type') === 'signup')) {
      authCallbackPending = false;
      toastMsg('تم تأكيد الإيميل، أهلاً فيك', 'E-Mail bestätigt, herzlich willkommen!');
      try { history.replaceState({}, document.title, AUTH_REDIRECT + location.pathname); } catch (_) {}
    }
    window.__roudinSB = sb;
    sb.auth.onAuthStateChange((event, session) => {
      currentUser = session?.user || null;
      refreshAdminAccess();
      if (event === 'PASSWORD_RECOVERY') { recoveryMode = true; if (typeof activeTab !== 'undefined' && activeTab === 'profile') openTab('profile'); }
      if (event === 'SIGNED_IN' && authCallbackPending) {
        authCallbackPending = false;
        toastMsg('تم تأكيد الإيميل، أهلاً فيك', 'E-Mail bestätigt, herzlich willkommen!');
        try { history.replaceState({}, document.title, AUTH_REDIRECT + location.pathname); } catch (_) {}
      }
      loadAds();
      if (typeof activeTab !== 'undefined' && activeTab === 'profile') openTab('profile');
      if (typeof activeTab !== 'undefined' && activeTab === 'chats') openTab('chats');
    });
    const refreshOnResume = async () => {
      if (document.visibilityState === 'hidden' || sessionResumeBusy) return;
      sessionResumeBusy = true;
      try {
        const { data, error } = await sb.auth.getSession();
        if (error) throw error;
        const session = data?.session || null;
        if (session?.expires_at && session.expires_at * 1000 < Date.now() + 90000) {
          const refreshed = await sb.auth.refreshSession();
          if (refreshed.error) throw refreshed.error;
        }
        const { data: current } = await sb.auth.getSession();
        currentUser = current?.session?.user || null;
        await refreshAdminAccess();
      } catch (sessionError) { console.warn('Roudin session resume:', sessionError); }
      finally { sessionResumeBusy = false; }
    };
    document.addEventListener('visibilitychange', refreshOnResume);
    window.addEventListener('focus', refreshOnResume);
    await loadAds();
    await initSearchMap();
    if (recoveryMode) await openTab('profile');
    $q('#adForm').onsubmit = saveAd;
    // The three home actions open the matching form immediately instead of only scrolling to categories.
    document.querySelectorAll('[data-role]').forEach(button => {
      button.onclick = () => { role = button.dataset.role; selected = cats[0]; openForm(''); };
    });
    $q('#accountAddressBtn').onclick = useAccountAddress;
    $q('#clearAddressBtn').onclick = clearAdAddress;
    // Capture phase prevents the legacy location listener from requesting GPS a second time.
    $q('#locateBtn').addEventListener('click', event => { event.preventDefault(); event.stopImmediatePropagation(); requestAdGps(); }, true);
    document.addEventListener('roudin:ad-form-opened', autoFillAccountAddress);
    const legacyOpenForm = window.openForm;
    if (typeof legacyOpenForm === 'function') {
      window.openForm = function(service = '') {
        legacyOpenForm(service);
        if ($q('#photoPreviewList')) $q('#photoPreviewList').replaceChildren();
        if ($q('#photoUploadStatus')) $q('#photoUploadStatus').textContent = '';
        if ($q('#photo')) $q('#photo').disabled = false;
        window.__roudinAdCoordinates = null; adGpsCountryCode = null;
      };
    }
    $q('#profession').addEventListener('change', autoFillAccountAddress);
    $q('#service').addEventListener('change', autoFillAccountAddress);
    $q('#photo').setAttribute('accept', 'image/jpeg,image/png,image/webp');
    $q('#photo').setAttribute('multiple', 'multiple');
    $q('#photo').onchange = () => {
      const files = Array.from($q('#photo').files || []); const host = $q('#photoPreviewList'); host.innerHTML = '';
      const status=$q('#photoUploadStatus'); if(status)status.textContent='';
      if (files.length > 3) { $q('#photo').value = ''; toastMsg('الحد الأقصى 3 صور.','Maximal 3 Fotos erlaubt.'); return; }
      for (const file of files) {
        if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5*1024*1024) { $q('#photo').value=''; host.innerHTML=''; if(status)status.textContent=say('فشل رفع الصورة ❌، الصيغة أو الحجم غير مقبول.','Foto-Upload fehlgeschlagen ❌, Format oder Größe nicht erlaubt.'); return; }
        const item=document.createElement('div');item.className='photo-preview-item';
        const img=document.createElement('img');img.alt=file.name;
        const remove=document.createElement('button');remove.type='button';remove.textContent='❌';remove.setAttribute('aria-label',say('حذف الصورة','Foto entfernen'));
        remove.onclick=()=>{const dt=new DataTransfer();Array.from($q('#photo').files||[]).forEach((f)=>{if(f!==file)dt.items.add(f)});$q('#photo').files=dt.files;item.remove();if(status)status.textContent=say('تم حذف الصورة من الاختيار.','Foto aus der Auswahl entfernt.');};
        const reader=new FileReader();reader.onload=()=>{img.src=reader.result;};reader.onerror=()=>{if(status)status.textContent=say('فشل رفع الصورة ❌، تعذر قراءة الملف.','Foto-Upload fehlgeschlagen ❌, Datei konnte nicht gelesen werden.');};reader.readAsDataURL(file);item.append(img,remove);host.append(item);
      }
      if(files.length&&status)status.textContent=say('تم اختيار الصور. ستظهر للجميع بعد نجاح النشر.','Fotos ausgewählt. Sie werden nach erfolgreicher Veröffentlichung angezeigt.');
    };
    const note = document.querySelector('[data-i="photoNote"]');
    if (note) note.textContent = say('سيتم حفظ الصور مع إعلانك. حتى 3 صور، JPG أو PNG أو WebP، كل صورة حتى 5 ميغابايت.', 'Das Foto wird zum App-Server hochgeladen und mit der Anzeige angezeigt. JPG, PNG oder WebP bis 5 MB.');
    const privacy = document.querySelector('[data-i="privacy"]');
    if (privacy) privacy.textContent = say('يلزم تسجيل الدخول لنشر إعلان. لا تضع عنوان منزلك أو معلومات حساسة في الإعلان.', 'Zum Veröffentlichen ist eine Anmeldung erforderlich. Bitte keine Wohnadresse oder sensiblen Daten in Anzeigen angeben.');
    const save = document.querySelector('[data-i="save"]');
    if (save) save.textContent = say('نشر الإعلان مجاناً', 'Anzeige kostenlos veröffentlichen');
  }

  let lastNotificationCheck = Date.now();
  setInterval(async()=>{ if(!sb||!currentUser||document.hidden)return; const since=new Date(lastNotificationCheck).toISOString(); lastNotificationCheck=Date.now(); const {data}=await sb.from('roudin_notifications').select('id,title').eq('user_id',currentUser.id).is('read_at',null).gt('created_at',since).limit(5); if(data?.length){toastMsg('لديك تنبيه جديد: '+data[0].title,'Neue Benachrichtigung: '+data[0].title); if(activeTab==='profile')renderNotificationList();}},60000);

  if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Service worker registration failed:', err));
  document.addEventListener('DOMContentLoaded', init, { once: true });
  if (document.readyState !== 'loading') init();
})();

