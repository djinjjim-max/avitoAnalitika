// === Авито DOM Дампер — Popup Logic ===

const log = document.getElementById('log');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const btnDumpDOM = document.getElementById('btnDumpDOM');
const btnDumpFull = document.getElementById('btnDumpFull');
const btnDumpNetwork = document.getElementById('btnDumpNetwork');

function addLog(message, type = '') {
  const entry = document.createElement('div');
  entry.className = `log-entry ${type}`;
  entry.textContent = `[${new Date().toLocaleTimeString('ru-RU')}] ${message}`;
  log.prepend(entry);
}

function setStatus(type, text) {
  statusDot.className = `status-dot ${type}`;
  statusText.textContent = text;
}

function makeFilename(prefix, url) {
  const d = new Date();
  const date = d.toISOString().slice(0, 10);
  const time = d.toTimeString().slice(0, 8).replace(/:/g, '-');
  let page = 'page';
  if (url.includes('/profile/items')) page = 'my-items';
  else if (url.includes('/profile/stat')) page = 'stats';
  else if (url.includes('/profile')) page = 'profile';
  else if (url.includes('/item/')) page = 'item-page';
  return `avito_${prefix}_${page}_${date}_${time}`;
}

async function getTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) { setStatus('err', 'Нет вкладки'); return null; }
  if (tab.url?.includes('avito.ru')) {
    setStatus('ok', 'Авито: готов к дампу');
    return tab;
  }
  setStatus('warn', 'Откройте avito.ru');
  return null;
}

// --- Simple DOM dump ---
btnDumpDOM.addEventListener('click', async () => {
  const tab = await getTab();
  if (!tab) return;
  btnDumpDOM.disabled = true;
  btnDumpDOM.innerHTML = '<div class="spinner"></div> Собираю…';
  addLog('Сбор DOM…', 'info');
  try {
    const res = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({ html: document.documentElement.outerHTML, url: location.href, title: document.title })
    });
    const d = res[0].result;
    const header = `<!-- URL: ${d.url} -->\n<!-- Title: ${d.title} -->\n<!-- Date: ${new Date().toISOString()} -->\n`;
    const blob = new Blob([header + d.html], { type: 'text/html' });
    await chrome.downloads.download({ url: URL.createObjectURL(blob), filename: makeFilename('dom', d.url) + '.html' });
    addLog(`✅ DOM: ${(blob.size / 1024).toFixed(1)} KB`, 'success');
  } catch (e) { addLog(`❌ ${e.message}`, 'error'); }
  btnDumpDOM.disabled = false;
  btnDumpDOM.innerHTML = '📄 Сохранить DOM страницы';
});

// --- Full dump (DOM + analysis) ---
btnDumpFull.addEventListener('click', async () => {
  const tab = await getTab();
  if (!tab) return;
  btnDumpFull.disabled = true;
  btnDumpFull.innerHTML = '<div class="spinner"></div> Анализирую…';
  addLog('Полный дамп…', 'info');
  try {
    const res = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const els = [];
        document.querySelectorAll('*').forEach(el => {
          const dAttrs = {};
          for (const a of el.attributes) { if (a.name.startsWith('data-')) dAttrs[a.name] = a.value; }
          if (el.id || Object.keys(dAttrs).length) {
            els.push({ tag: el.tagName, id: el.id || undefined, cls: String(el.className).slice(0, 200), data: Object.keys(dAttrs).length ? dAttrs : undefined, text: el.textContent?.trim().slice(0, 150) });
          }
        });
        const cards = [];
        ['[data-marker="item"]','[class*="iva-item"]','[class*="snippet"]','[class*="item-card"]','[itemtype]'].forEach(sel => {
          try { document.querySelectorAll(sel).forEach(c => cards.push({ sel, html: c.outerHTML.slice(0, 5000), text: c.textContent?.trim().slice(0, 300) })); } catch(e){}
        });
        const links = [];
        document.querySelectorAll('a[href]').forEach(a => {
          if (/stat|analyt|view|perform/.test(a.href)) links.push({ href: a.href, text: a.textContent?.trim().slice(0, 80) });
        });
        return { url: location.href, title: document.title, html: document.documentElement.outerHTML, elements: els.slice(0, 300), cards: cards.slice(0, 30), statsLinks: links, meta: { totalEls: document.querySelectorAll('*').length, cards: cards.length, links: links.length } };
      }
    });
    const d = res[0].result;
    const report = { timestamp: new Date().toISOString(), url: d.url, title: d.title, meta: d.meta, elements: d.elements, cards: d.cards, statsLinks: d.statsLinks };
    await chrome.downloads.download({ url: URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })), filename: makeFilename('full', d.url) + '.json' });
    await chrome.downloads.download({ url: URL.createObjectURL(new Blob([d.html], { type: 'text/html' })), filename: makeFilename('full-html', d.url) + '.html' });
    addLog(`✅ Карточек: ${d.meta.cards}, Ссылок стат: ${d.meta.links}`, 'success');
  } catch (e) { addLog(`❌ ${e.message}`, 'error'); }
  btnDumpFull.disabled = false;
  btnDumpFull.innerHTML = '📸 Полный дамп (DOM + стили + мета)';
});

// --- Network interception ---
btnDumpNetwork.addEventListener('click', async () => {
  const tab = await getTab();
  if (!tab) return;
  btnDumpNetwork.disabled = true;
  addLog('🌐 Перехват запросов 10 сек… Прокрутите страницу!', 'info');
  let cd = 10;
  const tmr = setInterval(() => { cd--; btnDumpNetwork.innerHTML = `<div class="spinner"></div> ${cd}с…`; }, 1000);
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        window.__dr = [];
        const oF = window.fetch;
        window.fetch = function(u, o) {
          const us = typeof u === 'string' ? u : u?.url || '';
          return oF.apply(this, arguments).then(r => { const c = r.clone(); c.text().then(t => { if (/avito|stat|item|api/.test(us)) window.__dr.push({ type: 'FETCH', url: us, status: r.status, body: t?.slice(0, 50000), ts: new Date().toISOString() }); }).catch(()=>{}); return r; });
        };
        const oX = XMLHttpRequest.prototype.open, oS = XMLHttpRequest.prototype.send;
        XMLHttpRequest.prototype.open = function(m, u) { this.__u = u; this.__m = m; return oX.apply(this, arguments); };
        XMLHttpRequest.prototype.send = function(b) { this.addEventListener('load', function() { try { if (/avito|stat|item|api/.test(this.__u)) window.__dr.push({ type: 'XHR', method: this.__m, url: this.__u, status: this.status, body: this.responseText?.slice(0, 50000), ts: new Date().toISOString() }); } catch(e){} }); return oS.apply(this, arguments); };
      }
    });
    await new Promise(r => setTimeout(r, 10000));
    clearInterval(tmr);
    const res = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => { const r = window.__dr || []; delete window.__dr; return { url: location.href, requests: r }; }
    });
    const d = res[0].result;
    if (d.requests.length === 0) {
      addLog('⚠️ 0 запросов. Обновите страницу после нажатия', 'error');
    } else {
      await chrome.downloads.download({ url: URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })), filename: makeFilename('network', d.url) + '.json' });
      addLog(`✅ ${d.requests.length} запросов перехвачено`, 'success');
    }
  } catch (e) { clearInterval(tmr); addLog(`❌ ${e.message}`, 'error'); }
  btnDumpNetwork.disabled = false;
  btnDumpNetwork.innerHTML = '🌐 Перехватить сетевые запросы (10 сек)';
});

getTab();
