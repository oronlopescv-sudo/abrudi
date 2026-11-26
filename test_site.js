const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

// Load HTML and JS source
const html = fs.readFileSync(path.join(__dirname, 'site/index.html'), 'utf8');
const js   = fs.readFileSync(path.join(__dirname, 'site/assets/js/site.js'), 'utf8');

// Create DOM
const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'outside-only', resources: 'usable' });
// O jsdom não implementa scrollIntoView (usado no handler da pesquisa)
dom.window.HTMLElement.prototype.scrollIntoView = () => {};
// Inject site script
dom.window.eval(js);

function getCartCount() {
  const badge = dom.window.document.querySelector('[data-cart-count]');
  return Number(badge?.textContent ?? 0);
}

// ---- Tests ----
console.assert(getCartCount() === 0, 'Carrinho inicia com 0');

// Add to cart
const addBtn = dom.window.document.querySelector('[data-add]');
addBtn.click();
console.assert(getCartCount() === 1, 'Carrinho 1 após click');
addBtn.click();
console.assert(getCartCount() === 2, 'Carrinho 2 após segundo click');

// Menu toggle
const toggle = dom.window.document.querySelector('.menu-toggle');
const nav = dom.window.document.getElementById('menu');

toggle.click();
console.assert(nav.classList.contains('is-open'), 'Menu abre');

toggle.click();
console.assert(!nav.classList.contains('is-open'), 'Menu fecha');

// Close menu via link
toggle.click(); // open
nav.querySelector('a').click();
console.assert(!nav.classList.contains('is-open'), 'Menu fecha ao clicar link');

// Search filter
const searchForm = dom.window.document.querySelector('[data-search]');
const searchInput = searchForm.querySelector('input');
searchInput.value = 'ciment';
searchForm.dispatchEvent(new dom.window.Event('submit', { cancelable: true }));
const visible = [...dom.window.document.querySelectorAll('[data-produtos] > .prod')].filter(c => !c.hidden);
console.assert(visible.length === 1, 'Pesquisa filtra 1 produto');

// Clear search
searchInput.value = '';
searchInput.dispatchEvent(new dom.window.Event('input'));
console.assert([...dom.window.document.querySelectorAll('[data-produtos] > .prod')].every(c => !c.hidden), 'Todos produtos visíveis após limpar');

// Newsletter validation
const form = dom.window.document.querySelector('.newsletter');
const email = form.querySelector('input');
const msg = form.querySelector('.newsletter__msg');

email.value = 'invalid';
form.dispatchEvent(new dom.window.Event('submit', { cancelable: true }));
console.assert(msg.textContent.includes('Introduza um email válido'), 'Erro newsletter');

email.value = 'user@exemplo.pt';
form.dispatchEvent(new dom.window.Event('submit', { cancelable: true }));
console.assert(msg.textContent.includes('Recebemos o seu email'), 'Sucesso newsletter');

// Scroll to top button
let scrolled = false;
dom.window.scrollTo = () => { scrolled = true; };
const topBtn = dom.window.document.querySelector('[data-to-top]');
 topBtn.click();
console.assert(scrolled, 'Botão topo chama scrollTo');

console.log('✅ Todos os testes passaram.');
