// Most między stroną a Firebase: logowanie Google, dostęp po adresie e-mail, wspólne dane na żywo.
import {initializeApp} from 'firebase/app';
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged} from 'firebase/auth';
import {initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, collection, getDocFromServer, getDocsFromServer, getDocs, setDoc, deleteDoc, onSnapshot, writeBatch} from 'firebase/firestore';

const cfg = window.APP_CONFIG || {}, $ = id => document.getElementById(id);
const COLS = ['dishes', 'tasks', 'products', 'extras'];
const gate = (title, text, btn) => {
  $('gate').hidden = false; $('gateT').textContent = title; $('gateP').textContent = text;
  $('gateIn').hidden = btn !== 'in'; $('gateOut').hidden = btn !== 'out'; $('gateRe').hidden = btn !== 'out';
};

if (!cfg.firebase?.apiKey) gate('Jeszcze nie skonfigurowane', 'W pliku config.js brakuje danych projektu Firebase.');
else start();

function start() {
  const app = initializeApp(cfg.firebase), auth = getAuth(app);
  const fs = initializeFirestore(app, {ignoreUndefinedProperties: true, localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})});
  const root = 'apps/' + cfg.appId + '/', access = collection(fs, root + 'access');
  const err = e => e?.code === 'permission-denied' ? {code: 'invalid_argument', message: e.message} : e;
  // zapis bez zasięgu zostaje w telefonie i wysyła się sam, więc po 4 s nie blokujemy strony
  const settle = p => Promise.race([p, new Promise(r => setTimeout(r, 4000))]).catch(e => { throw err(e); });
  const db = {
    doc: p => ({set: d => settle(setDoc(doc(fs, root + p), d)), delete: () => settle(deleteDoc(doc(fs, root + p)))}),
    collection: c => ({onSnapshot: (ok, bad) => onSnapshot(collection(fs, root + c), {includeMetadataChanges: true}, ok, e => bad(err(e)))})
  };

  $('gateIn').onclick = async () => {
    const g = new GoogleAuthProvider(); g.setCustomParameters({prompt: 'select_account'});
    try { await signInWithPopup(auth, g); }
    catch (e) {
      if (/popup-closed|cancelled-popup/.test(e.code)) return;
      gate('Zaloguj się', e.code === 'auth/popup-blocked' ? 'Przeglądarka zablokowała okno logowania. Zezwól na wyskakujące okna i spróbuj ponownie.'
        : e.code === 'auth/unauthorized-domain' ? 'Ten adres strony nie jest jeszcze dodany w Firebase (Authentication, Settings, Authorized domains).'
        : 'Logowanie się nie udało. Jeśli link otworzył się wewnątrz komunikatora, otwórz go w Safari albo Chrome. (' + e.code + ')', 'in');
    }
  };
  const out = async () => { await signOut(auth); location.reload(); };
  $('gateOut').onclick = $('accOut').onclick = out; $('gateRe').onclick = () => location.reload();

  let who = null;
  onAuthStateChanged(auth, async u => {
    if (who) return location.reload();
    if (!u) return gate('Zaloguj się', 'Wejdą tylko osoby, które dostały dostęp.', 'in');
    who = u; gate('Chwileczkę', 'Sprawdzam dostęp…');
    const mail = (u.email || '').toLowerCase();
    let role = '', offline = false; const key = cfg.appId + '-rola-' + mail;
    // listę osób może odczytać tylko właściciel, więc udany odczyt oznacza właściciela
    try { await getDocsFromServer(access); role = 'owner'; } catch (e) { offline = e.code !== 'permission-denied'; }
    if (!role) try { const s = await getDocFromServer(doc(access, mail)); role = s.exists() ? s.data().role : ''; offline = false; } catch (e) { offline = e.code !== 'permission-denied'; }
    // bez zasięgu wierzymy ostatniej znanej roli; i tak pilnuje tego serwer
    try { if (role) localStorage[key] = role; else if (offline) role = localStorage[key] || ''; else delete localStorage[key]; } catch {}
    if (!role) return offline ? gate('Brak połączenia', 'Nie udało się sprawdzić dostępu. Sprawdź internet i spróbuj ponownie.', 'out')
      : gate('Nie masz jeszcze dostępu', 'Poproś właściciela, żeby dodał adres ' + mail + '.', 'out');
    $('gate').hidden = true; $('acc').hidden = false;
    $('accWho').textContent = mail + (role === 'owner' ? ', właściciel' : role === 'edit' ? ', może edytować' : ', tylko podgląd');
    if (role === 'owner') owner(mail);
    window.__me = mail; person(u, mail, role); window.__dbReady(db);
  });

  // people/<mail>: imię, którym podpisujemy etapy i zakupy; widzą je wszyscy z dostępem
  const people = collection(fs, root + 'people');
  const guess = m => { const n = m.split('@')[0].split(/[._\d+-]/)[0] || m; return n[0].toUpperCase() + n.slice(1); };
  function person(u, mail, role) {
    const ref = doc(people, mail); let name = '', first = true;
    const own = (u.displayName || '').trim().split(/\s+/)[0] || guess(mail);
    onSnapshot(ref, s => {
      const d = s.exists() ? s.data() : null; name = d?.name || own;
      if (first && role !== 'view' && !s.metadata.fromCache) { first = false; if (!d || d.auto) setDoc(ref, {name: own}).catch(() => {}); }
    }, () => {});
    $('accNm').hidden = role === 'view';
    $('accNm').onclick = () => { $('nmI').value = name || own; $('nmM').hidden = true; $('nmD').showModal(); };
    $('nmX').onclick = () => $('nmD').close();
    $('nmF').onsubmit = async e => {
      e.preventDefault(); e.stopPropagation(); const v = $('nmI').value.trim(); if (!v) return;
      try { await settle(setDoc(ref, {name: v})); $('nmD').close(); } catch { $('nmM').textContent = 'Nie udało się zapisać. Spróbuj jeszcze raz.'; $('nmM').hidden = false; }
    };
  }

  function owner(me) {
    const dlg = $('accD'), list = $('accL'), say = m => { $('accM').textContent = m; };
    const run = async (p, ok) => { try { await p; say(ok); } catch (e) { say('Nie udało się: ' + (e.code || e.message)); } };
    $('accB').hidden = false;
    $('accB').onclick = () => { say(''); dlg.showModal(); };
    $('accX').onclick = () => dlg.close();
    onSnapshot(access, s => {
      list.textContent = '';
      if (s.empty) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = 'Na razie wchodzisz tylko Ty.'; list.append(p); }
      s.docs.forEach(d => {
        const r = document.createElement('div'), n = document.createElement('span'), sel = document.createElement('select'), del = document.createElement('button');
        r.className = 'accR'; n.textContent = d.id; sel.className = 'fld'; sel.setAttribute('aria-label', 'Uprawnienia: ' + d.id);
        sel.append(new Option('Może edytować', 'edit'), new Option('Tylko podgląd', 'view')); sel.value = d.data().role;
        sel.onchange = () => { seat(d.id, sel.value === 'edit'); run(setDoc(doc(access, d.id), {role: sel.value}), 'Zmieniono uprawnienia: ' + d.id); };
        del.type = 'button'; del.className = 'btn sm'; del.textContent = 'Usuń'; del.onclick = () => { seat(d.id, false); run(deleteDoc(doc(access, d.id)), 'Odebrano dostęp: ' + d.id); };
        r.append(n, sel, del); list.append(r);
      });
    }, () => say('Nie udało się wczytać listy osób.'));
    const seat = async (m, on) => {
      try {
        const s = await getDocFromServer(doc(people, m));
        if (on && !s.exists()) await setDoc(doc(people, m), {name: guess(m), auto: true});
        else if (s.exists() && !!s.data().off === on) { const {off, ...d} = s.data(); await setDoc(doc(people, m), on ? d : {...d, off: true}); }
      } catch {}
    };
    getDocsFromServer(access).then(s => s.docs.forEach(d => seat(d.id, d.data().role === 'edit'))).catch(() => {});
    $('accF').onsubmit = e => {
      e.preventDefault(); e.stopPropagation();
      const m = $('accE').value.trim().toLowerCase(); if (!m) return;
      if (m === me) return say('To Twój adres, masz już pełny dostęp.');
      run(setDoc(doc(access, m), {role: $('accN').value}), 'Dodano: ' + m + '. Teraz wyślij tej osobie link.'); $('accE').value = ''; seat(m, $('accN').value === 'edit');
    };
    // kopia danych: pobranie i wczytanie
    const all = async () => { const o = {}; for (const c of COLS) (await getDocs(collection(fs, root + c))).forEach(d => { o[c + '/' + d.id] = d.data(); }); return o; };
    $('accS').onclick = async () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(await all(), null, 1)], {type: 'application/json'}));
      a.download = cfg.appId + '-kopia.json'; a.click(); say('Pobrano kopię danych.');
    };
    let armed = null;
    $('accI').onclick = () => { if (armed) { const x = armed; armed = null; $('accI').textContent = 'Wczytaj dane z pliku'; load(x); } else $('accU').click(); };
    $('accU').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      let d; try { d = JSON.parse(await f.text()); if (!Object.keys(d).length || Object.keys(d).some(k => !COLS.includes(k.split('/')[0]) || k.split('/').length !== 2)) throw 0; } catch { return say('To nie jest plik z danymi tej aplikacji.'); }
      const n = Object.keys(await all()).length; if (!n) return load(d);
      armed = d; $('accI').textContent = 'Tak, zastąp dane'; say('W bazie jest już ' + n + ' wpisów. Wczytanie pliku zastąpi je wszystkie.');
    };
    async function load(d) {
      say('Wczytuję…');
      try {
        const old = await all(), ops = [...Object.keys(old).filter(k => !(k in d)).map(k => [k]), ...Object.entries(d)];
        for (let i = 0; i < ops.length; i += 400) { const b = writeBatch(fs); ops.slice(i, i + 400).forEach(([k, v]) => v ? b.set(doc(fs, root + k), v) : b.delete(doc(fs, root + k))); await b.commit(); }
        say('Wczytano ' + Object.keys(d).length + ' wpisów.');
      } catch (e) { say('Nie udało się wczytać: ' + (e.code || e.message)); }
    }
  }
}
