const STORAGE_KEY = 'jdark.net.state.v1';
const I18N = {
  tr: {
    tagline: 'Anonim kanallar, cüzdan, botlar ve sosyal yayınlar',
    login: 'Giriş yap', register: 'Kayıt ol', forgot: 'Şifremi unuttum', logout: 'Çıkış',
    dashboard: 'Ana sayfa', wallet: 'Cüzdan', groups: 'Kanallar', bots: 'Botlar', profile: 'Profil', language: 'Dil', settings: 'Ayarlar', colors: 'Renkler', announcements: 'Duyurular',
    searchPlaceholder: 'Kullanıcı adı, bot veya kanal ara...', send: 'Gönder', create: 'Oluştur', save: 'Kaydet', copy: 'Kopyala', copied: 'Kopyalandı',
    top10: 'Günün Top 10 aktif üyesi', live: 'Canlı', reels: 'Reels', videos: 'Video', stories: 'Hikayeler', donation: 'Bağış',
    onlyAdmins: 'Bu komut sadece kurucu ve yöneticiler içindir.'
  },
  en: {
    tagline: 'Anonymous channels, wallet, bots and social streams',
    login: 'Log in', register: 'Sign up', forgot: 'Forgot password', logout: 'Log out',
    dashboard: 'Home', wallet: 'Wallet', groups: 'Channels', bots: 'Bots', profile: 'Profile', language: 'Language', settings: 'Settings', colors: 'Colours', announcements: 'Announcements',
    searchPlaceholder: 'Search username, bot or channel...', send: 'Send', create: 'Create', save: 'Save', copy: 'Copy', copied: 'Copied',
    top10: 'Daily Top 10 active members', live: 'Live', reels: 'Reels', videos: 'Video', stories: 'Stories', donation: 'Donation',
    onlyAdmins: 'This command is only available to founders and admins.'
  }
};

const defaultState = {
  session: null,
  language: 'tr',
  theme: 'dark',
  palette: 'aqua',
  users: [
    { id: 'u1', firstName: 'Ada', lastName: 'Kaya', email: 'ada@jdark.net', username: 'ada', password: 'demo123', about: 'Güvenli kanallar ve AI botları kurarım.', wallet: 'JDN-ADA-8F2K-19QZ', balance: 2450, role: 'founder', warnings: 0 },
    { id: 'u2', firstName: 'Mert', lastName: 'Deniz', email: 'mert@jdark.net', username: 'mert', password: 'demo123', about: 'Müzik ve reels üreticisi.', wallet: 'JDN-MERT-4P7A-82LK', balance: 830, role: 'member', warnings: 0 }
  ],
  channels: [
    { id: 'c1', name: 'JDark Duyuru', tag: '@jdark_announce', founder: 'u1', admins: ['u1'], muted: [], banned: [], warned: {}, anonymous: true, members: ['u1','u2'], activity: { u1: 184, u2: 126 }, messages: ['JDark.net beta yayında.', 'Saat 00:00 Top10 otomatik paylaşılır.'] },
    { id: 'c2', name: 'AI Foto & Video', tag: '@ai_media', founder: 'u1', admins: ['u1'], muted: [], banned: [], warned: {}, anonymous: true, members: ['u1'], activity: { u1: 99 }, messages: ['Gemini.ai bağlantısı için API anahtarı ayarlayın.'] }
  ],
  transactions: [
    { id: 't1', from: 'JDark Faucet', to: 'JDN-ADA-8F2K-19QZ', amount: 2500, note: 'Hoş geldin bonusu' },
    { id: 't2', from: 'JDN-ADA-8F2K-19QZ', to: 'JDN-MERT-4P7A-82LK', amount: 50, note: 'Canlı yayın bağışı' }
  ],
  stories: [
    { id: 's1', userId: 'u1', type: 'foto', title: 'Yeni kanal teması', likes: 128 },
    { id: 's2', userId: 'u2', type: 'video', title: 'Gece müzik yayını', likes: 88 }
  ],
  media: { reels: ['Kısa siber güvenlik ipucu'], videos: ['JDark.net tanıtım videosu'], live: ['Cüzdan bağışlı canlı sohbet'] },
  botMemory: {
    savedReplies: ['Hoş geldiniz! Kuralları okumayı unutmayın.', 'Destek için /bot panelini açın.'],
    generated: []
  }
};

let state = loadState();
let route = normalizeRoute(location.pathname);
let toastTimer;

function loadState() {
  try {
    return { ...structuredClone(defaultState), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function t(key) {
  return I18N[state.language][key] || I18N.tr[key] || key;
}

function currentUser() {
  return state.users.find((user) => user.id === state.session) || null;
}

function normalizeRoute(path) {
  const clean = path.toLowerCase();
  if (clean === '/') return '/';
  const routes = ['/login', '/wallet', '/grup', '/bot', '/language', '/profil', '/setting', '/clours', '/announcements'];
  return routes.includes(clean) ? clean : '/';
}

function navigate(path) {
  route = normalizeRoute(path);
  history.pushState({}, '', route);
  render();
}

window.addEventListener('popstate', () => {
  route = normalizeRoute(location.pathname);
  render();
});

function toast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const node = document.createElement('div');
  node.className = 'toast';
  node.textContent = message;
  document.body.append(node);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.remove(), 2600);
}

function initials(user) {
  return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || user.username.slice(0, 2).toUpperCase();
}

function walletFor(username) {
  return `JDN-${username.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)}-${crypto.getRandomValues(new Uint16Array(1))[0].toString(36).toUpperCase()}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

function requireAuth() {
  if (!currentUser() && route !== '/login') {
    navigate('/login');
    return false;
  }
  return true;
}

function layout(content) {
  const user = currentUser();
  if (!user) return authView();
  const navItems = [
    ['/', `🏠 ${t('dashboard')}`], ['/wallet', `💎 ${t('wallet')}`], ['/grup', `# ${t('groups')}`], ['/bot', `🤖 ${t('bots')}`],
    ['/profil', `👤 ${t('profile')}`], ['/language', `🌐 ${t('language')}`], ['/clours', `🎨 ${t('colors')}`], ['/setting', `⚙️ ${t('settings')}`], ['/announcements', `📣 ${t('announcements')}`]
  ];
  return `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand"><div class="logo">JD</div><div><h1>JDark.net</h1><p>${t('tagline')}</p></div></div>
        <nav class="nav">${navItems.map(([path, label]) => `<button class="${route === path ? 'active' : ''}" data-nav="${path}">${label}</button>`).join('')}</nav>
        <div class="card" style="margin-top:1rem"><div class="userline"><div class="avatar">${initials(user)}</div><div><strong>@${user.username}</strong><div class="small muted">${user.wallet}</div></div></div></div>
      </aside>
      <main class="main">
        <div class="topbar">
          <input data-search placeholder="${t('searchPlaceholder')}" />
          <button class="danger-button" data-action="logout">${t('logout')}</button>
        </div>
        ${content}
      </main>
    </div>`;
}

function authView(mode = new URLSearchParams(location.search).get('mode') || 'login') {
  return `
    <div class="auth-layout">
      <section class="card auth-card">
        <div class="auth-visual"><div><div class="logo">JD</div><h1>JDark.net</h1><p>${t('tagline')}</p><div class="badges"><span class="badge">/login</span><span class="badge">/Wallet</span><span class="badge">/bot</span><span class="badge">/grup</span></div></div></div>
        <div class="auth-panel">
          <div class="tabs"><button class="${mode === 'login' ? 'active' : ''}" data-auth-tab="login">${t('login')}</button><button class="${mode === 'register' ? 'active' : ''}" data-auth-tab="register">${t('register')}</button><button class="${mode === 'forgot' ? 'active' : ''}" data-auth-tab="forgot">${t('forgot')}</button></div>
          ${mode === 'register' ? registerForm() : mode === 'forgot' ? forgotForm() : loginForm()}
        </div>
      </section>
    </div>`;
}

function loginForm() {
  return `<form class="form" data-form="login"><h2>${t('login')}</h2><label>E-mail / Kullanıcı adı<input name="identity" required placeholder="ada veya ada@jdark.net" /></label><label>Şifre<input name="password" type="password" required placeholder="demo123" /></label><button class="primary-button">${t('login')}</button></form>`;
}
function registerForm() {
  return `<form class="form" data-form="register"><h2>${t('register')}</h2><div class="grid two"><label>İsim<input name="firstName" required /></label><label>Soy isim<input name="lastName" required /></label></div><label>E-mail<input name="email" type="email" required /></label><label>Kullanıcı adı<input name="username" required /></label><label>Şifre<input name="password" type="password" minlength="6" required /></label><button class="primary-button">${t('register')}</button></form>`;
}
function forgotForm() {
  return `<form class="form" data-form="forgot"><h2>${t('forgot')}</h2><label>E-mail<input name="email" type="email" required /></label><button class="primary-button">Tek kullanımlık şifre gönder</button><p class="muted small">Demo: kod ekranda gösterilir; gerçek kurulumda e-mail sağlayıcısına bağlanır.</p></form>`;
}

function dashboardView() {
  const user = currentUser();
  return layout(`
    <section class="card hero"><h2>Telegram hissinde, JDark.net kimliğinde.</h2><p>Login, kayıt, şifremi unuttum, kişiye özel cüzdan, anonim kanal yönetimi, AI botları, müzik araması, hikaye, reels, video ve canlı yayın alanları tek panelde.</p><div class="badges"><span class="badge">Mavi / Su yeşili renkler</span><span class="badge">Türkçe / English</span><span class="badge">Kurucu & yönetici komutları</span></div></section>
    <section class="grid three" style="margin-top:1rem"><div class="card stat"><span>Bakiye</span><strong>${user.balance.toLocaleString()} JDN</strong></div><div class="card stat"><span>Kanal</span><strong>${state.channels.length}</strong></div><div class="card stat"><span>Bot modu</span><strong>4</strong></div></section>
    <section class="grid two" style="margin-top:1rem"><div class="card"><h3>${t('stories')}</h3>${storyList()}</div><div class="card"><h3>Duyuru kanalları</h3>${announcementList()}</div></section>`);
}

function walletView() {
  const user = currentUser();
  return layout(`<section class="grid two"><div class="card"><h2>/Wallet</h2><p class="muted">Kullanıcı adına özel adres profil tıklamasında da görünür.</p><div class="row"><div><strong>${user.balance.toLocaleString()} JDN</strong><div class="mono small">${user.wallet}</div></div><button class="ghost-button" data-copy="${user.wallet}">${t('copy')}</button></div><form class="form" data-form="transfer" style="margin-top:1rem"><label>Alıcı cüzdan adresi<input name="to" required placeholder="JDN-..." /></label><label>Tutar<input name="amount" required type="number" min="1" /></label><label>Not<input name="note" placeholder="Bağış, ödeme veya transfer notu" /></label><button class="primary-button">${t('send')}</button></form></div><div class="card"><h3>İşlemler</h3><div class="list">${state.transactions.map((tx) => `<div class="row"><div><strong>${tx.amount} JDN</strong><div class="small muted">${tx.note}</div><div class="mono small">${tx.from} → ${tx.to}</div></div></div>`).join('')}</div></div></section>`);
}

function groupsView() {
  return layout(`<section class="grid two"><div class="card"><h2>/grup Kanallar</h2><form class="form" data-form="channel"><label>Kanal adı<input name="name" required /></label><label>Tag<input name="tag" required placeholder="@kanal_tag" /></label><button class="primary-button">${t('create')}</button></form><p class="muted small">Kanallar anonimdir; üyeler ve admin profilleri kanal görünümünde gizlenir.</p></div><div class="card"><h3>Komutlar</h3><p><span class="command">/ban /mute /warn /unban /unmute /unwarn /top10</span></p><p class="muted">Sadece kurucu ve yöneticiler kullanabilir. Top10 her gün 00:00 paylaşılacak şekilde tasarlanmıştır.</p></div></section><section class="list" style="margin-top:1rem">${state.channels.map(channelCard).join('')}</section>`);
}

function channelCard(channel) {
  const user = currentUser();
  const admin = channel.founder === user.id || channel.admins.includes(user.id);
  const top = Object.entries(channel.activity).sort((a,b) => b[1] - a[1]).slice(0, 10).map(([uid, score], index) => `${index + 1}. Anonim üye · ${score} mesaj`).join('<br>');
  return `<article class="card"><div class="row"><div><h3>${channel.name} <span class="badge">${channel.tag}</span></h3><p class="muted">Anonim kanal · ${channel.members.length} üye · admin profilleri gizli</p></div><button class="ghost-button" data-command="top10" data-channel="${channel.id}">/top10</button></div><div class="grid two"><div><h4>Mesajlar</h4>${channel.messages.map((msg) => `<div class="row"><span>Anonim: ${msg}</span></div>`).join('')}</div><div><h4>${t('top10')}</h4><p>${top}</p>${admin ? `<div class="segmented"><button data-admin="ban" data-channel="${channel.id}">/ban</button><button data-admin="mute" data-channel="${channel.id}">/mute</button><button data-admin="warn" data-channel="${channel.id}">/warn</button><button data-admin="unban" data-channel="${channel.id}">/unban</button><button data-admin="unmute" data-channel="${channel.id}">/unmute</button><button data-admin="unwarn" data-channel="${channel.id}">/unwarn</button></div>` : `<p class="muted">${t('onlyAdmins')}</p>`}</div></div></article>`;
}

function botsView() {
  return layout(`<section class="grid two"><div class="card"><h2>/bot AI Merkezi</h2><p class="muted">Kayıt sonrası dört mesaj bölümü: video/foto AI, gif-çıkartma-emoji AI, kayıtlı mesajlar ve yanıtlar, Music_bot.</p><div class="tabs"><button class="active">Video/Foto AI</button><button>GIF Sticker Emoji</button><button>Kayıtlı Yanıtlar</button><button>Music_bot</button></div><form class="form" data-form="ai" style="margin-top:1rem"><label>Gemini.ai üretim isteği<textarea name="prompt" required placeholder="Yazı veya foto açıklaması ile fotoğraf/video üret..."></textarea></label><select name="kind"><option>Fotoğraf</option><option>Video</option></select><button class="primary-button">Üret</button></form></div><div class="card"><h3>Bot açıklaması ve komutlar</h3><p><span class="command">/startgif</span> + video: videoyu GIF yapar.</p><p><span class="command">/startsticker</span> + fotoğraf: çıkartma üretir.</p><p><span class="command">/startemoji</span> + fotoğraf: emoji üretir.</p><p><strong>Music_bot:</strong> Türkçe ve İngilizce müzikleri bulmak için arama yapar.</p><form class="form" data-form="music"><label>Müzik ara<input name="query" placeholder="Türkçe pop veya English rock" required /></label><button class="ghost-button">Music_bot ara</button></form></div></section><section class="card" style="margin-top:1rem"><h3>Üretilenler</h3><div class="list">${state.botMemory.generated.map((item) => `<div class="row"><div><strong>${item.kind}</strong><div class="muted small">${item.prompt}</div></div></div>`).join('') || '<p class="muted">Henüz üretim yok.</p>'}</div></section>`);
}

function profileView() {
  const user = currentUser();
  return layout(`<section class="grid two"><div class="card"><div class="userline"><div class="avatar">${initials(user)}</div><div><h2>${user.firstName} ${user.lastName}</h2><p class="muted">@${user.username}</p></div></div><div class="row"><span class="mono">${user.wallet}</span><button class="ghost-button" data-copy="${user.wallet}">${t('copy')}</button></div><form class="form" data-form="about"><label>Hakkında<textarea name="about">${user.about || ''}</textarea></label><button class="primary-button">${t('save')}</button></form></div><div class="card"><h3>Profil bölümleri</h3><h4>/reels</h4>${state.media.reels.map((x) => `<div class="row">${x}</div>`).join('')}<h4>/video</h4>${state.media.videos.map((x) => `<div class="row">${x}</div>`).join('')}<h4>/live</h4>${state.media.live.map((x) => `<div class="row">${x} · ${t('donation')} /Wallet</div>`).join('')}</div></section><section class="card" style="margin-top:1rem"><h3>Yeni hikaye/reels/video/canlı yayın</h3><form class="form" data-form="story"><div class="grid two"><label>Tür<select name="type"><option>foto</option><option>video</option><option>reels</option><option>live</option></select></label><label>Başlık<input name="title" required /></label></div><button class="primary-button">Paylaş</button></form></section>`);
}

function settingsView() {
  return layout(`<section class="grid two"><div class="card"><h2>/setting Arama</h2><p class="muted">Kullanıcı adı, bot ve kanal araması ayrı bölümler halinde gösterilir.</p><div id="search-results">${searchResults('')}</div></div><div class="card"><h2>Bot üret</h2><form class="form" data-form="customBot"><label>Bot adı<input name="name" required placeholder="Support_bot" /></label><label>Açıklama<textarea name="desc" required placeholder="Komutlar nasıl kullanılır?"></textarea></label><button class="primary-button">Bot üret</button></form></div></section>`);
}

function colorsView() {
  return layout(`<section class="card"><h2>/clours Tema & renkler</h2><div class="grid two"><label>Tema<select data-setting="theme"><option value="dark" ${state.theme === 'dark' ? 'selected' : ''}>Koyu</option><option value="light" ${state.theme === 'light' ? 'selected' : ''}>Açık</option></select></label><label>Renk<select data-setting="palette"><option value="aqua" ${state.palette === 'aqua' ? 'selected' : ''}>Mavi + su yeşili</option><option value="green" ${state.palette === 'green' ? 'selected' : ''}>Yeşil</option></select></label></div></section>`);
}

function languageView() {
  return layout(`<section class="card"><h2>/language</h2><div class="segmented"><button class="${state.language === 'tr' ? 'active' : ''}" data-lang="tr">Türkçe</button><button class="${state.language === 'en' ? 'active' : ''}" data-lang="en">English</button></div></section>`);
}

function announcementsView() {
  return layout(`<section class="card"><h2>Duyuru kanalları</h2>${announcementList()}</section>`);
}

function announcementList() {
  return `<div class="list">${state.channels.filter((c) => c.tag.includes('announce') || c.name.toLowerCase().includes('duyuru')).map((c) => `<div class="row notice"><div><strong>${c.name}</strong><div class="muted">${c.tag}</div></div></div>`).join('')}</div>`;
}

function storyList() {
  return `<div class="list">${state.stories.map((story) => { const user = state.users.find((item) => item.id === story.userId); return `<div class="row"><div><strong>${story.title}</strong><div class="muted">${story.type} · @${user?.username || 'anonim'} · ♥ ${story.likes}</div></div><button class="ghost-button" data-like="${story.id}">Beğen</button></div>`; }).join('')}</div>`;
}

function searchResults(query) {
  const q = query.trim().toLowerCase();
  const users = state.users.filter((u) => u.username.includes(q));
  const bots = ['VideoFotoAI_bot', 'GifStickerEmoji_bot', 'Music_bot'].filter((b) => b.toLowerCase().includes(q));
  const channels = state.channels.filter((c) => c.name.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q));
  return `<div class="grid three"><div><h3>Kullanıcı</h3>${users.map((u) => `<div class="row"><span>@${u.username}</span><span class="mono small">${u.wallet}</span></div>`).join('') || '<p class="muted">Yok</p>'}</div><div><h3>Bot</h3>${bots.map((b) => `<div class="row">${b}</div>`).join('') || '<p class="muted">Yok</p>'}</div><div><h3>Kanal</h3>${channels.map((c) => `<div class="row"><span>${c.name}</span><span>${c.tag}</span></div>`).join('') || '<p class="muted">Yok</p>'}</div></div>`;
}

function render() {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.dataset.palette = state.palette;
  document.documentElement.lang = state.language;
  if (!requireAuth()) return;
  const views = { '/': dashboardView, '/login': () => currentUser() ? dashboardView() : authView(), '/wallet': walletView, '/grup': groupsView, '/bot': botsView, '/language': languageView, '/profil': profileView, '/setting': settingsView, '/clours': colorsView, '/announcements': announcementsView };
  document.querySelector('#app').innerHTML = (views[route] || dashboardView)();
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

document.addEventListener('click', async (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  if (target.dataset.nav) navigate(target.dataset.nav);
  if (target.dataset.authTab) {
    history.replaceState({}, '', `/login?mode=${target.dataset.authTab}`);
    document.querySelector('#app').innerHTML = authView(target.dataset.authTab);
  }
  if (target.dataset.action === 'logout') { state.session = null; saveState(); navigate('/login'); }
  if (target.dataset.copy) { await navigator.clipboard?.writeText(target.dataset.copy); toast(t('copied')); }
  if (target.dataset.lang) { state.language = target.dataset.lang; saveState(); render(); }
  if (target.dataset.like) { const story = state.stories.find((item) => item.id === target.dataset.like); story.likes += 1; saveState(); render(); }
  if (target.dataset.command === 'top10') toast(t('top10') + ' 00:00 otomatik duyuruya hazır.');
  if (target.dataset.admin) toast(`${target.dataset.admin} komutu uygulandı (demo).`);
});

document.addEventListener('change', (event) => {
  const target = event.target;
  if (target.dataset.setting) { state[target.dataset.setting] = target.value; saveState(); render(); }
});

document.addEventListener('input', (event) => {
  if (event.target.matches('[data-search]')) {
    const results = document.querySelector('#search-results');
    if (results) results.innerHTML = searchResults(event.target.value);
  }
});

document.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const data = formData(form);
  switch (form.dataset.form) {
    case 'login': {
      const user = state.users.find((item) => (item.email === data.identity || item.username === data.identity) && item.password === data.password);
      if (!user) return toast('Giriş bilgileri hatalı. Demo: ada / demo123');
      state.session = user.id; saveState(); navigate('/'); break;
    }
    case 'register': {
      if (state.users.some((user) => user.email === data.email || user.username === data.username)) return toast('E-mail veya kullanıcı adı zaten kayıtlı.');
      const user = { id: crypto.randomUUID(), ...data, about: '', wallet: walletFor(data.username), balance: 100, role: 'member', warnings: 0 };
      state.users.push(user); state.session = user.id; saveState(); navigate('/'); break;
    }
    case 'forgot': {
      const otp = Math.random().toString(36).slice(2, 8).toUpperCase();
      toast(`Tek kullanımlık şifre ${data.email} adresine gönderildi: ${otp}`); break;
    }
    case 'transfer': {
      const user = currentUser(); const amount = Number(data.amount);
      if (amount > user.balance) return toast('Yetersiz bakiye.');
      user.balance -= amount; const recipient = state.users.find((item) => item.wallet === data.to); if (recipient) recipient.balance += amount;
      state.transactions.unshift({ id: crypto.randomUUID(), from: user.wallet, to: data.to, amount, note: data.note || 'Transfer' }); saveState(); render(); break;
    }
    case 'channel': {
      const user = currentUser(); state.channels.unshift({ id: crypto.randomUUID(), name: data.name, tag: data.tag.startsWith('@') ? data.tag : `@${data.tag}`, founder: user.id, admins: [user.id], muted: [], banned: [], warned: {}, anonymous: true, members: [user.id], activity: { [user.id]: 1 }, messages: ['Kanal oluşturuldu.'] }); saveState(); render(); break;
    }
    case 'ai': state.botMemory.generated.unshift({ kind: data.kind, prompt: `Gemini.ai taslağı: ${data.prompt}` }); saveState(); render(); break;
    case 'music': toast(`Music_bot "${data.query}" için Türkçe/İngilizce sonuçları arıyor.`); break;
    case 'about': { const user = currentUser(); user.about = data.about; saveState(); render(); break; }
    case 'story': { const user = currentUser(); state.stories.unshift({ id: crypto.randomUUID(), userId: user.id, type: data.type, title: data.title, likes: 0 }); if (data.type === 'reels') state.media.reels.unshift(data.title); if (data.type === 'video') state.media.videos.unshift(data.title); if (data.type === 'live') state.media.live.unshift(data.title); saveState(); render(); break; }
    case 'customBot': state.botMemory.generated.unshift({ kind: `${data.name}_bot`, prompt: data.desc }); saveState(); render(); break;
  }
});

render();
