// ═══════════════════════════════════════
//   AVOCADO — Scroll, nav, shop + cart
// ═══════════════════════════════════════

(function () {
  'use strict';

  // ── Scroll reveal ──────────────────────
  var revealEls = document.querySelectorAll(
    '.card, .timeline-item, .benefit, .class-card, .hypo-card, .gallery-item, .combo-card, .product-card'
  );

  function onScroll() {
    var windowH = window.innerHeight;
    for (var i = 0; i < revealEls.length; i++) {
      var el = revealEls[i];
      var top = el.getBoundingClientRect().top;
      if (top < windowH - 60) {
        el.classList.add('visible');
      }
    }
  }

  for (var j = 0; j < revealEls.length; j++) {
    revealEls[j].classList.add('reveal');
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── Active nav highlighting ────────────
  var navLinks = document.querySelectorAll('.nav-links a');
  var sections = [];
  for (var k = 0; k < navLinks.length; k++) {
    var href = navLinks[k].getAttribute('href');
    if (href && href.startsWith('#')) {
      var sec = document.querySelector(href);
      if (sec) sections.push({ link: navLinks[k], section: sec });
    }
  }

  function highlightNav() {
    var scrollY = window.scrollY + 100;
    var current = sections[0];
    for (var m = 0; m < sections.length; m++) {
      if (sections[m].section.offsetTop <= scrollY) {
        current = sections[m];
      }
    }
    for (var n = 0; n < sections.length; n++) {
      sections[n].link.style.color = '';
    }
    if (current) {
      current.link.style.color = 'var(--accent-bright)';
    }
  }

  window.addEventListener('scroll', highlightNav, { passive: true });
  highlightNav();

  // ═══════════════════════════════════════
  //   SHOP
  // ═══════════════════════════════════════
  var products = [
    { id: 'p1', flag: '🇲🇽', name: 'Michoacán Premium', origin: 'Mexico', tags: ['organic', 'hand-picked', 'rich'], desc: 'Grown in Mexico\'s volcanic soil. Rich, creamy, and consistently flawless — the gold standard of avocados.', price: 14.99 },
    { id: 'p2', flag: '🇵🇪', name: 'Andean Green', origin: 'Peru', tags: ['ethically sourced', 'firm', 'export grade'], desc: 'High-altitude avocados with a firm texture and clean flavor. Shipped fresh from the Peruvian Andes.', price: 11.99 },
    { id: 'p3', flag: '🇰🇪', name: 'Highlands Gold', origin: 'Kenya', tags: ['small farm', 'fair trade', 'creamy'], desc: 'Grown by smallholder farmers in the Kenyan highlands. Incredibly creamy with a subtle nutty finish.', price: 12.49 },
    { id: 'p4', flag: '🇪🇸', name: 'Costa del Sol', origin: 'Spain', tags: ['sun-ripened', 'smooth skin', 'eco-friendly'], desc: 'Andalusian sun-ripened avocados with smooth green skin. Lower water footprint than most imports.', price: 10.99 },
    { id: 'p5', flag: '🇨🇴', name: 'Antioquia Select', origin: 'Colombia', tags: ['large', 'buttery', 'pesticide-free'], desc: 'Colombia\'s finest — large, buttery fruit grown without synthetic pesticides in the Antioquia region.', price: 13.99 },
    { id: 'p6', flag: '🇩🇴', name: 'Caribbean Cream', origin: 'Dominican Republic', tags: ['tropical', 'sweet', 'bulk'], desc: 'Tropical lowland avocados with a sweet, light flesh. Sold in bulk bags — perfect for families.', price: 9.99 },
    { id: 'p7', flag: '🇳🇿', name: 'Bay of Plenty', origin: 'New Zealand', tags: ['cold-hardy', 'dense', 'winter harvest'], desc: 'Southern hemisphere avocados harvested during northern winter. Dense, rich, and worth the wait.', price: 16.99 },
    { id: 'p8', flag: '🇮🇱', name: 'Galilee Green', origin: 'Israel', tags: ['drip-irrigated', 'desert-grown', 'premium'], desc: 'Desert-grown with precision drip irrigation. Remarkably rich considering the arid climate — a triumph of farming.', price: 15.49 }
  ];

  // ── Cart state (localStorage) ─────────
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem('avo_cart')) || {}; } catch(e) { cart = {}; }

  function saveCart() {
    localStorage.setItem('avo_cart', JSON.stringify(cart));
    updateCartBadge();
  }

  function addToCart(productId) {
    cart[productId] = (cart[productId] || 0) + 1;
    saveCart();
    renderCart();
    // Flash feedback
    var btn = document.querySelector('[data-id="' + productId + '"]');
    if (btn) {
      btn.textContent = 'Added!';
      btn.style.background = 'var(--brown-light)';
      setTimeout(function() {
        btn.textContent = '+ Add';
        btn.style.background = '';
      }, 600);
    }
  }

  function removeFromCart(productId) {
    delete cart[productId];
    saveCart();
    renderCart();
    renderShop();
  }

  function updateQty(productId, delta) {
    cart[productId] = (cart[productId] || 0) + delta;
    if (cart[productId] <= 0) delete cart[productId];
    saveCart();
    renderCart();
    if (delta < 0 && !cart[productId]) renderShop();
  }

  function cartSize() {
    var n = 0;
    for (var key in cart) { if (cart.hasOwnProperty(key)) n += cart[key]; }
    return n;
  }

  function updateCartBadge() {
    var el = document.getElementById('cart-count');
    if (el) el.textContent = cartSize();
  }

  // ── Render shop grid ─────────────────
  function renderShop(filter) {
    var grid = document.getElementById('shop-grid');
    if (!grid) return;
    var f = (filter || '').toLowerCase();
    var filtered = f
      ? products.filter(function(p) {
          return p.name.toLowerCase().indexOf(f) > -1 ||
                 p.origin.toLowerCase().indexOf(f) > -1 ||
                 p.tags.some(function(t) { return t.toLowerCase().indexOf(f) > -1; });
        })
      : products;

    var html = '';
    for (var i = 0; i < filtered.length; i++) {
      var p = filtered[i];
      var inCart = cart[p.id] || 0;
      var tagsHtml = '';
      for (var t = 0; t < p.tags.length; t++) {
        tagsHtml += '<span class="product-tag">' + escHtml(p.tags[t]) + '</span>';
      }
      html +=
        '<div class="product-card">' +
        '<div class="product-flag">' + p.flag + '</div>' +
        '<h3>' + escHtml(p.name) + '</h3>' +
        '<div class="product-origin">' + escHtml(p.origin) + '</div>' +
        '<div class="product-tags">' + tagsHtml + '</div>' +
        '<p class="product-desc">' + escHtml(p.desc) + '</p>' +
        '<div class="product-bottom">' +
        '<span class="product-price">$' + p.price.toFixed(2) + ' <small>/ bag</small></span>' +
        '<button class="add-btn" data-id="' + p.id + '" onclick="addToCart(\'' + p.id + '\')">' + (inCart ? '✓ In cart' : '+ Add') + '</button>' +
        '</div></div>';
    }
    grid.innerHTML = html || '<p style="color:var(--text-dim);grid-column:1/-1;text-align:center;padding:3rem;">No avocados match your search.</p>';
  }

  // ── Render cart ──────────────────────
  function renderCart() {
    var container = document.getElementById('cart-items');
    var footer = document.getElementById('cart-footer');
    if (!container) return;

    var total = 0;
    var itemCount = 0;
    var html = '';

    for (var i = 0; i < products.length; i++) {
      var p = products[i];
      var qty = cart[p.id] || 0;
      if (!qty) continue;
      itemCount++;
      total += p.price * qty;
      html +=
        '<div class="cart-item">' +
        '<div class="cart-item-info"><h4>' + escHtml(p.flag + ' ' + p.name) + '</h4><span>' + escHtml(p.origin) + '</span></div>' +
        '<div class="cart-item-qty">' +
        '<button onclick="updateQty(\'' + p.id + '\', -1)">−</button>' +
        '<span>' + qty + '</span>' +
        '<button onclick="updateQty(\'' + p.id + '\', 1)">+</button>' +
        '</div>' +
        '<span class="cart-item-price">$' + (p.price * qty).toFixed(2) + '</span>' +
        '</div>';
    }

    if (!itemCount) {
      container.innerHTML = '<p style="color:var(--text-dim);text-align:center;padding:2rem;">No items in cart yet.</p>';
      if (footer) footer.style.display = 'none';
    } else {
      container.innerHTML = html;
      if (footer) {
        footer.style.display = 'block';
        document.getElementById('cart-total').textContent = '$' + total.toFixed(2);
      }
    }
    updateCartBadge();
  }

  // ── Cart toggle ──────────────────────
  window.toggleCart = function() {
    var panel = document.getElementById('cart-panel');
    var overlay = document.getElementById('cart-overlay');
    var isOpen = panel.classList.contains('open');
    if (isOpen) {
      panel.classList.remove('open');
      if (overlay) overlay.classList.remove('open');
      setTimeout(function() { if (overlay) overlay.remove(); }, 300);
    } else {
      renderCart();
      panel.classList.add('open');
      if (!document.getElementById('cart-overlay')) {
        var ov = document.createElement('div');
        ov.id = 'cart-overlay';
        ov.className = 'cart-overlay open';
        ov.onclick = toggleCart;
        document.body.appendChild(ov);
      } else {
        document.getElementById('cart-overlay').classList.add('open');
      }
    }
  };

  // ── Checkout ─────────────────────────
  window.checkout = function() {
    var total = 0;
    for (var i = 0; i < products.length; i++) {
      var qty = cart[products[i].id] || 0;
      if (qty) total += products[i].price * qty;
    }
    if (total === 0) return;
    cart = {};
    saveCart();
    renderCart();
    renderShop();
    toggleCart();
    alert('Order placed! $' + total.toFixed(2) + ' — your avocados are on the way. 🥑');
  };

  // ── Search / filter ──────────────────
  window.filterShop = function() {
    var val = document.getElementById('shop-search').value;
    renderShop(val);
  };

  // Expose for inline onclick
  window.addToCart = addToCart;
  window.removeFromCart = removeFromCart;
  window.updateQty = updateQty;

  // ── Init ─────────────────────────────
  function initShop() {
    if (!document.getElementById('shop-grid')) return;
    renderShop();
    updateCartBadge();
  }

  // Run after DOM ready (script is at bottom so DOM is ready)
  initShop();

  // ── Utility ──────────────────────────
  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ── Auth ─────────────────────────────
  window.switchAuthTab = function(tab) {
    var tabs = document.querySelectorAll('.auth-tab');
    for (var i = 0; i < tabs.length; i++) { tabs[i].classList.remove('active'); }
    if (tab === 'login') {
      tabs[0].classList.add('active');
      document.getElementById('login-form').style.display = 'flex';
      document.getElementById('register-form').style.display = 'none';
    } else {
      tabs[1].classList.add('active');
      document.getElementById('login-form').style.display = 'none';
      document.getElementById('register-form').style.display = 'flex';
    }
    var msg = document.getElementById('auth-msg');
    msg.style.display = 'none';
  };

  window.handleLogin = function(e) {
    e.preventDefault();
    var email = document.querySelector('#login-form input[type=email]').value;
    var users = {};
    try { users = JSON.parse(localStorage.getItem('avo_users')) || {}; } catch(_) {}
    var msg = document.getElementById('auth-msg');
    if (users[email]) {
      msg.className = 'auth-msg success';
      msg.textContent = 'Welcome back, ' + users[email].name + '! 🥑';
    } else {
      msg.className = 'auth-msg error';
      msg.textContent = 'Account not found. Register first.';
    }
    msg.style.display = 'block';
  };

  window.handleRegister = function(e) {
    e.preventDefault();
    var form = document.getElementById('register-form');
    var name = form.querySelector('input[type=text]').value.trim();
    var email = form.querySelector('input[type=email]').value.trim();
    var pass = form.querySelector('input[type=password]').value;
    var msg = document.getElementById('auth-msg');
    if (pass.length < 6) {
      msg.className = 'auth-msg error';
      msg.textContent = 'Password must be at least 6 characters.';
      msg.style.display = 'block';
      return;
    }
    var users = {};
    try { users = JSON.parse(localStorage.getItem('avo_users')) || {}; } catch(_) {}
    if (users[email]) {
      msg.className = 'auth-msg error';
      msg.textContent = 'An account with this email already exists.';
    } else {
      users[email] = { name: name, email: email };
      localStorage.setItem('avo_users', JSON.stringify(users));
      msg.className = 'auth-msg success';
      msg.textContent = 'Account created! Welcome, ' + name + '! 🥑';
      form.reset();
    }
    msg.style.display = 'block';
  };
})();

// ═══════════════════════════════════════
//   AVOCADO RUN — Arcade minigame
// ═══════════════════════════════════════
(function () {
  'use strict';

  var canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = 800, H = 400;

  // ── State ────────────────────────────
  var STATE = { HOME: 0, PLAYING: 1, OVER: 2 };
  var state = STATE.HOME;
  var distance = 0;
  var speed = 2.5;
  var obstacles = [];
  var obstacleTimer = 0;
  var scrollX = 0;
  var truckY = 0;
  var truckVY = 0;
  var truckX = 180;
  var truckW = 90;
  var truckH = 28;
  var jumpPower = -12;
  var gravity = 0.45;
  var groundOffset = 0;
  var jumpsLeft = 2;

  // ── Terrain ──────────────────────────
  function getGroundY(x) {
    x += groundOffset;
    return 280 + Math.sin(x * 0.008) * 60 + Math.sin(x * 0.019 + 1.2) * 35 + Math.sin(x * 0.003 + 3) * 25;
  }

  function getGroundSlope(x) {
    var dx = 2;
    return (getGroundY(x + dx) - getGroundY(x - dx)) / (dx * 2);
  }

  // ── Draw pixel art helpers ────────────
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function ellipse(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ── Draw sky ─────────────────────────
  function drawSky() {
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#3A7BD5');
    grad.addColorStop(0.5, '#5BA0E8');
    grad.addColorStop(1, '#A8D8F0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Sun
    var sx = 620, sy = 55;
    // Outer glow
    var glow = ctx.createRadialGradient(sx, sy, 20, sx, sy, 80);
    glow.addColorStop(0, 'rgba(255,240,150,0.4)');
    glow.addColorStop(0.5, 'rgba(255,220,100,0.1)');
    glow.addColorStop(1, 'rgba(255,200,50,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 80, sy - 80, 160, 160);

    // Sun body
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(sx, sy, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF5C0';
    ctx.beginPath();
    ctx.arc(sx, sy, 26, 0, Math.PI * 2);
    ctx.fill();
    // Sun highlight
    ctx.fillStyle = '#FFFAED';
    ctx.beginPath();
    ctx.arc(sx - 5, sy - 6, 10, 0, Math.PI * 2);
    ctx.fill();

    // Sun rays
    ctx.strokeStyle = 'rgba(255,224,102,0.5)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 10; i++) {
      var angle = (i / 10) * Math.PI * 2 + scrollX * 0.0004;
      var rsx = sx + Math.cos(angle) * 42;
      var rsy = sy + Math.sin(angle) * 42;
      var rex = sx + Math.cos(angle) * 58;
      var rey = sy + Math.sin(angle) * 58;
      ctx.beginPath();
      ctx.moveTo(rsx, rsy);
      ctx.lineTo(rex, rey);
      ctx.stroke();
    }

    // Normal clouds
    drawCloud(100 - ((scrollX * 0.25) % 1100), 40, 0.7);
    drawCloud(320 - ((scrollX * 0.4) % 1150), 25, 0.9);
    drawCloud(550 - ((scrollX * 0.3) % 1080), 55, 0.55);
    drawCloud(720 - ((scrollX * 0.35) % 1120), 35, 0.75);
  }

  function drawCloud(cx, cy, scale) {
    cx = ((cx % 1150) + 1150) % 1150 - 60;
    var s = scale;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ellipse(cx, cy, 30 * s, 16 * s);
    ellipse(cx + 20 * s, cy - 4 * s, 18 * s, 13 * s);
    ellipse(cx - 16 * s, cy + 2 * s, 14 * s, 10 * s);
    ellipse(cx + 10 * s, cy + 3 * s, 12 * s, 8 * s);
    // Soft shadow
    ctx.fillStyle = 'rgba(210,225,240,0.6)';
    ellipse(cx + 3 * s, cy + 6 * s, 20 * s, 8 * s);
  }

  // ── Draw background mountains ─────────
  function drawBackground() {
    // Far mountains (parallax slower)
    ctx.fillStyle = '#6B9AC4';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x = 0; x <= W; x += 8) {
      var mx = x + scrollX * 0.15;
      var my = 210 + Math.sin(mx * 0.005) * 50 + Math.sin(mx * 0.013) * 30 + Math.sin(mx * 0.002) * 20;
      ctx.lineTo(x, my);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Snow caps
    ctx.fillStyle = '#D4E8F0';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x2 = 0; x2 <= W; x2 += 8) {
      var mx2 = x2 + scrollX * 0.15;
      var my2 = 210 + Math.sin(mx2 * 0.005) * 50 + Math.sin(mx2 * 0.013) * 30 + Math.sin(mx2 * 0.002) * 20;
      if (my2 < 170) {
        ctx.lineTo(x2, my2);
      } else {
        ctx.lineTo(x2, my2);
      }
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Near hills (parallax medium)
    ctx.fillStyle = '#5A9E3A';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x3 = 0; x3 <= W; x3 += 6) {
      var hx = x3 + scrollX * 0.35;
      var hy = 250 + Math.sin(hx * 0.009) * 40 + Math.sin(hx * 0.022) * 25;
      ctx.lineTo(x3, hy);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Near hills highlight
    ctx.fillStyle = '#6DB842';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x4 = 0; x4 <= W; x4 += 6) {
      var hx2 = x4 + scrollX * 0.35;
      var hy2 = 250 + Math.sin(hx2 * 0.009) * 40 + Math.sin(hx2 * 0.022) * 25;
      ctx.lineTo(x4, hy2);
      ctx.lineTo(x4, hy2 + 5);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
  }

  // ── Draw ground ──────────────────────
  function drawGround() {
    // Fill terrain
    ctx.fillStyle = '#4A8C2A';
    ctx.beginPath();
    ctx.moveTo(0, H);

    for (var x = 0; x <= W; x += 4) {
      var gy = getGroundY(x + scrollX);
      ctx.lineTo(x, gy);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Grass layer on top
    ctx.fillStyle = '#5CA832';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x2 = 0; x2 <= W; x2 += 4) {
      var gy2 = getGroundY(x2 + scrollX);
      ctx.lineTo(x2, gy2);
      ctx.lineTo(x2, gy2 + 6);
    }
    ctx.lineTo(W, getGroundY(W + scrollX) + 6);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Dirt layer
    ctx.fillStyle = '#6B4226';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x3 = 0; x3 <= W; x3 += 8) {
      ctx.lineTo(x3, getGroundY(x3 + scrollX) + 8);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Grass tufts
    ctx.fillStyle = '#6DBE3C';
    for (var x4 = 0; x4 < W; x4 += 18) {
      var gy4 = getGroundY(x4 + scrollX);
      var h = 4 + Math.sin(x4 * 0.5 + scrollX * 0.01) * 3;
      ctx.fillRect(Math.round(x4), Math.round(gy4 - h), 3, Math.round(h));
    }
  }

  // ── Draw truck ───────────────────────
  function drawTruck(x, y, tilt) {
    ctx.save();
    ctx.translate(x + truckW / 2, y);
    ctx.scale(-1, 1);  // Flipped — faces left
    ctx.rotate(tilt * 0.4);

    var cx = -truckW / 2;

    // Wheels
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(cx + 16, truckH - 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + truckW - 16, truckH - 2, 10, 0, Math.PI * 2);
    ctx.fill();
    // Hubcaps
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(cx + 16, truckH - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + truckW - 16, truckH - 2, 4, 0, Math.PI * 2);
    ctx.fill();

    // Underbody
    rect(cx + 5, -8, truckW - 10, 14, '#2D5218');

    // Cab (front)
    rect(cx + 4, -22, 28, 22, '#3A7A1E');
    rect(cx + 6, -24, 24, 4, '#5C9E32');
    // Windshield
    rect(cx + 20, -20, 10, 10, '#B8D4EE');

    // Trunk bed
    rect(cx + 32, -14, truckW - 37, 12, '#2D5A16');
    // Bed sides
    rect(cx + 32, -18, truckW - 37, 4, '#3A7A1E');

    // Avocados in trunk
    for (var i = 0; i < 5; i++) {
      var ax = cx + 38 + i * 9;
      ellipse(ax, -16, 5, 6, '#5C9E32');
      ellipse(ax, -13, 3, 2.5, '#8B6914');
    }

    // Avocado driver
    ellipse(cx + 16, -28, 8, 10, '#5C9E32');
    ellipse(cx + 16, -24, 4, 5, '#8FD14F');
    ellipse(cx + 16, -20, 3.5, 4, '#6B4226');
    // Eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx + 14, -30, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(cx + 14.5, -30, 1, 0, Math.PI * 2);
    ctx.fill();

    // Headlights
    ctx.fillStyle = '#FFE066';
    rect(cx + 2, -16, 3, 5);

    ctx.restore();
  }

  // ── Draw obstacles ───────────────────
  function drawObstacle(obs) {
    ctx.save();
    var gy = getGroundY(obs.x + scrollX);
    var oy = gy; // place on ground
    ctx.translate(obs.x, oy);
    var SC = 1.8; // obstacle scale

    if (obs.type === 'rock') {
      var s = (obs.size || 1) * SC;
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.moveTo(-14 * s, 2 * s);
      ctx.lineTo(-8 * s, -20 * s);
      ctx.lineTo(10 * s, -22 * s);
      ctx.lineTo(18 * s, -6 * s);
      ctx.lineTo(8 * s, 2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#888';
      ctx.beginPath();
      ctx.moveTo(0, -8 * s);
      ctx.lineTo(8 * s, -20 * s);
      ctx.lineTo(14 * s, -10 * s);
      ctx.closePath();
      ctx.fill();
      // Highlight
      ctx.fillStyle = '#AAA';
      ctx.beginPath();
      ctx.arc(2 * s, -14 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.type === 'log') {
      rect(-22 * SC, -28 * SC, 44 * SC, 14 * SC, '#6B4226');
      rect(-24 * SC, -30 * SC, 48 * SC, 6 * SC, '#8B5E3C');
      // Bark lines
      ctx.fillStyle = '#4A2E14';
      for (var i = 0; i < 6; i++) {
        rect((-22 + i * 8) * SC, -28 * SC, 2 * SC, 14 * SC);
      }
      // Knot
      ctx.fillStyle = '#3A1E0A';
      ctx.beginPath();
      ctx.arc(4 * SC, -22 * SC, 3 * SC, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.type === 'cactus') {
      // Main trunk
      rect(-5 * SC, -28 * SC, 10 * SC, 28 * SC, '#2D6B1E');
      // Arms
      rect(-16 * SC, -20 * SC, 11 * SC, 7 * SC, '#2D6B1E');
      rect(5 * SC, -22 * SC, 11 * SC, 7 * SC, '#2D6B1E');
      rect(-18 * SC, -22 * SC, 4 * SC, 12 * SC, '#2D6B1E');
      rect(14 * SC, -24 * SC, 4 * SC, 12 * SC, '#2D6B1E');
      // Spikes
      ctx.fillStyle = '#5CA832';
      for (var j = 0; j < 6; j++) {
        rect(-5 * SC + j * 2 * SC, -28 * SC, 1.5 * SC, 3 * SC);
      }
    }

    ctx.restore();
  }

  // ── Game loop ────────────────────────
  function update() {
    if (state !== STATE.PLAYING) return;
    distance += speed * 0.1;
    scrollX += speed;
    speed = 4.5 + distance * 0.012;
    if (speed > 10) speed = 10;

    var groundY = getGroundY(truckX + scrollX) - truckH;

    // Truck physics with hard floor barrier
    if (truckVY !== 0) {
      truckVY += gravity;
      truckY += truckVY;
      if (truckY > groundY) {
        truckY = groundY;
        truckVY = 0;
        jumpsLeft = 2; // reset double-jump on landing
      }
    } else {
      truckY = groundY; // follow terrain up and down
    }
    // Absolute floor — truck can NEVER go below ground
    if (truckY > groundY) truckY = groundY;

    var slope = getGroundSlope(truckX + scrollX);

    // Spawn obstacles
    obstacleTimer++;
    var spawnRate = Math.max(70, 150 - speed * 6);
    if (obstacleTimer > spawnRate) {
      obstacleTimer = 0;
      var types = ['rock', 'rock', 'log', 'log', 'cactus'];
      var type = types[Math.floor(Math.random() * types.length)];
      var size = type === 'rock' ? (0.8 + Math.random() * 0.8) : 1;
      var h = type === 'rock' ? (38 * size) : type === 'log' ? 54 : 50;
      obstacles.push({ x: W + 30, type: type, size: size, h: h });
    }

    // Move obstacles
    for (var i = obstacles.length - 1; i >= 0; i--) {
      obstacles[i].x -= speed;
      if (obstacles[i].x < -50) {
        obstacles.splice(i, 1);
      }
    }

    // Collision detection
    for (var j = 0; j < obstacles.length; j++) {
      var o = obstacles[j];
      var obsWidth = o.type === 'rock' ? (50 * (o.size || 1)) : o.type === 'log' ? 86 : 34;
      var obsHeight = o.type === 'rock' ? (42 * (o.size || 1)) : o.type === 'log' ? 54 : 50;
      var oy = getGroundY(o.x + scrollX) - obsHeight;
      var ox = o.x;

      if (
        truckX + truckW - 8 > ox - obsWidth / 2 &&
        truckX + 8 < ox + obsWidth / 2 &&
        truckY < oy + obsHeight &&
        truckY + truckH > oy
      ) {
        endGame();
        return;
      }
    }

    document.getElementById('distance-display').textContent = Math.floor(distance) + 'm';
  }

  function draw() {
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.scale(0.5, 0.5); // half-res for 64-bit pixel art look
    ctx.clearRect(0, 0, W * 2, H * 2);
    drawSky();
    drawBackground();
    drawGround();

    // Obstacles
    for (var i = 0; i < obstacles.length; i++) {
      drawObstacle(obstacles[i]);
    }

    // Truck
    var slope = getGroundSlope(truckX + scrollX);
    var displayY = truckY;
    if (state === STATE.OVER) {
      displayY = truckY + 10;
    }
    drawTruck(truckX, displayY, state === STATE.PLAYING ? slope : 0.3);

    // Pixel overlay (subtle scanlines)
    ctx.fillStyle = 'rgba(0,0,0,0.02)';
    for (var y = 0; y < H; y += 2) {
      ctx.fillRect(0, y, W, 1);
    }
    ctx.restore();
  }

  function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
  }

  // ── Start / end ──────────────────────
  function startGame() {
    distance = 0;
    speed = 4.5;
    obstacles = [];
    obstacleTimer = 0;
    scrollX = 0;
    truckY = getGroundY(truckX) - truckH;
    truckVY = 0;
    jumpsLeft = 2;
    state = STATE.PLAYING;
    document.getElementById('game-homescreen').style.display = 'none';
    document.getElementById('game-overlay').style.display = 'none';
    document.getElementById('game-hud').style.display = 'block';
    document.getElementById('distance-display').textContent = '0m';
  }

  function endGame() {
    state = STATE.OVER;
    document.getElementById('game-hud').style.display = 'none';
    document.getElementById('game-overlay').style.display = 'flex';
    document.getElementById('game-score').textContent = 'Distance: ' + Math.floor(distance) + 'm';
  }

  // ── Input ────────────────────────────
  function jump() {
    if (state !== STATE.PLAYING) return;
    if (jumpsLeft <= 0) return;
    jumpsLeft--;
    truckVY = jumpPower;
  }

  document.addEventListener('keydown', function (e) {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      jump();
    }
  });

  canvas.addEventListener('click', function (e) {
    if (state === STATE.PLAYING) jump();
    e.preventDefault();
  });

  document.addEventListener('touchstart', function (e) {
    jump();
    e.preventDefault();
  }, { passive: false });

  // ── Buttons ──────────────────────────
  document.getElementById('game-play-btn').addEventListener('click', startGame);
  document.getElementById('game-restart-btn').addEventListener('click', startGame);

  // Expose for debugging / headless browser
  window.startGame = startGame;

  // ── Initial render ───────────────────
  distance = 0;
  truckY = getGroundY(truckX) - truckH;
  scrollX = 0;
  groundOffset = 0;
  gameLoop();
})();
