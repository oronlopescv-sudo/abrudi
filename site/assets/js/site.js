/* ABRUDI – comportamento do site público.
   Funcionalidades: menu móvel, carrinho (contador), adicionar ao carrinho,
   pesquisa, newsletter com validação, voltar ao topo.
   Sem backend: o carrinho e as ações de envio são apenas demonstrativos. */
(function () {
  'use strict';

  var CART_KEY = 'abrudi-carrinho';

  // Preferência local do visitante; falha silenciosa em janelas privadas ou com dados bloqueados.
  var store = {
    get: function () {
      try { return Number(window.localStorage.getItem(CART_KEY)) || 0; } catch (e) { return 0; }
    },
    set: function (n) {
      try { window.localStorage.setItem(CART_KEY, String(n)); } catch (e) { /* sem persistência */ }
    }
  };

  var cartBtn = document.querySelector('[data-cart]');
  var cartBadge = document.querySelector('[data-cart-count]');

  function paintCart(n) {
    cartBadge.textContent = String(n);
    cartBadge.hidden = n === 0;
    cartBtn.setAttribute('aria-label',
      'Carrinho, ' + n + (n === 1 ? ' artigo' : ' artigos'));
  }
  paintCart(store.get());

  // Adicionar ao carrinho
  document.querySelectorAll('[data-add]').forEach(function (btn) {
    var label = btn.querySelector('span');
    var original = label.textContent;
    btn.addEventListener('click', function () {
      var n = store.get() + 1;
      store.set(n);
      paintCart(n);
      label.textContent = 'Adicionado';
      window.setTimeout(function () { label.textContent = original; }, 1400);
    });
  });

  // Menu móvel
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('menu');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  // Fechar o menu ao escolher uma ligação
  nav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu');
    });
  });

  // Pesquisa: filtra os cartões de produto pelo nome ou pelo tamanho e leva à secção
  var search = document.querySelector('[data-search]');
  var searchInput = search.querySelector('input');
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-produtos] > .prod'));
  var resultMsg = document.querySelector('.pesquisa-msg');

  function filterProducts(q) {
    var term = q.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var text = card.textContent.toLowerCase();
      var match = term === '' || text.indexOf(term) !== -1;
      card.hidden = !match;
      if (match) visible += 1;
    });
    if (term === '') {
      resultMsg.hidden = true;
      resultMsg.textContent = '';
    } else {
      resultMsg.hidden = false;
      resultMsg.textContent = visible === 0
        ? 'Nenhum produto encontrado para “' + q.trim() + '”.'
        : visible + (visible === 1 ? ' produto encontrado' : ' produtos encontrados') + ' para “' + q.trim() + '”.';
    }
    return visible;
  }

  search.addEventListener('submit', function (e) {
    e.preventDefault();
    filterProducts(searchInput.value);
    document.getElementById('produtos').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // Limpar o campo (botão X do tipo "search") repõe a lista
  searchInput.addEventListener('input', function () {
    if (searchInput.value === '') filterProducts('');
  });

  // Newsletter: validação do email (sem envio real)
  var form = document.querySelector('.newsletter');
  var input = form.querySelector('input[type="email"]');
  var msg = form.querySelector('.newsletter__msg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!input.checkValidity() || input.value.trim() === '') {
      msg.textContent = 'Introduza um email válido, por exemplo nome@dominio.pt.';
      msg.classList.add('is-error');
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    msg.classList.remove('is-error');
    msg.textContent = 'Recebemos o seu email. O envio da newsletter ainda não está ligado.';
    form.reset();
  });

  // Voltar ao topo
  var top = document.querySelector('[data-to-top]');
  top.addEventListener('click', function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();
