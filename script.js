// PC Forge — shared UI, auth simulation, cart & build storage
(function () {
  var STORAGE_USER = 'pcforge_user';
  var STORAGE_CART = 'pcforge_cart';
  var STORAGE_BUILD = 'pcforge_build';

  function safeParse(json, fallback) {
    try {
      var v = JSON.parse(json);
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  window.PCForge = {
    STORAGE_USER: STORAGE_USER,
    STORAGE_CART: STORAGE_CART,
    STORAGE_BUILD: STORAGE_BUILD,

    formatPeso: function (num) {
      var n = Number(num);
      if (isNaN(n)) return '₱0';
      return '₱' + n.toLocaleString('en-PH');
    },

    getUser: function () {
      return safeParse(localStorage.getItem(STORAGE_USER), null);
    },

    setUser: function (user) {
      if (user) localStorage.setItem(STORAGE_USER, JSON.stringify(user));
      else localStorage.removeItem(STORAGE_USER);
      this.updateNavAuth();
    },

    isLoggedIn: function () {
      var u = this.getUser();
      return !!(u && u.loggedIn);
    },

    /** Simulation: any username/email accepted */
    login: function (username, email) {
      this.setUser({
        loggedIn: true,
        username: (username || 'Builder').trim() || 'Builder',
        email: (email || 'you@example.com').trim() || 'you@example.com',
        loggedInAt: new Date().toISOString(),
      });
    },

    logout: function () {
      localStorage.removeItem(STORAGE_USER);
      this.updateNavAuth();
    },

    normalizeCartLine: function (line) {
      return {
        id: line.id,
        name: String(line.name != null ? line.name : ''),
        price: Number(line.price) || 0,
        category: String(line.category != null ? line.category : ''),
        qty: Math.max(1, Math.floor(Number(line.qty)) || 1),
      };
    },

    getCart: function () {
      var c = safeParse(localStorage.getItem(STORAGE_CART), []);
      if (!Array.isArray(c)) return [];
      var self = this;
      return c.map(function (line) {
        return self.normalizeCartLine(line);
      });
    },

    setCart: function (items) {
      var self = this;
      var normalized = (items || []).map(function (line) {
        return self.normalizeCartLine(line);
      });
      localStorage.setItem(STORAGE_CART, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent('pcforge-cart'));
    },

    getBuild: function () {
      return safeParse(localStorage.getItem(STORAGE_BUILD), {});
    },

    setBuild: function (obj) {
      localStorage.setItem(STORAGE_BUILD, JSON.stringify(obj || {}));
      window.dispatchEvent(new CustomEvent('pcforge-build'));
    },

    cartLineTotal: function (line) {
      return (Number(line.price) || 0) * (Number(line.qty) || 0);
    },

    cartGrandTotal: function () {
      return this.getCart().reduce(
        function (sum, line) {
          return sum + window.PCForge.cartLineTotal(line);
        },
        0
      );
    },

    updateNavAuth: function () {
      document.querySelectorAll('[data-nav-auth]').forEach(function (el) {
        var logged = window.PCForge.isLoggedIn();
        el.querySelectorAll('[data-show="guest"]').forEach(function (n) {
          n.style.display = logged ? 'none' : '';
        });
        el.querySelectorAll('[data-show="user"]').forEach(function (n) {
          n.style.display = logged ? '' : 'none';
        });
      });
    },
  };

  document.addEventListener('DOMContentLoaded', function () {
    var navToggle = document.querySelector('.nav-toggle');
    var navLinks = document.querySelector('.nav-links');
    if (navToggle && navLinks) {
      navToggle.addEventListener('click', function () {
        navLinks.classList.toggle('open');
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var href = anchor.getAttribute('href');
        if (href.length > 1) {
          var target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
            if (navLinks) navLinks.classList.remove('open');
          }
        }
      });
    });

    window.PCForge.updateNavAuth();

    document.addEventListener('click', function (e) {
      var lo = e.target.closest('#nav-logout');
      if (lo) {
        e.preventDefault();
        window.PCForge.logout();
        window.location.href = 'index.html';
      }
    });

    var loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var u = document.getElementById('login-user');
        var em = document.getElementById('login-email');
        window.PCForge.login(u ? u.value : '', em ? em.value : '');
        window.location.href = 'profile.html';
      });
    }
  });
})();
