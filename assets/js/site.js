(function () {
  var d = document;
  var C = window.MC_CONFIG || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  d.documentElement.classList.remove("no-js");

  function $(sel, root) {
    return (root || d).querySelector(sel);
  }
  function $all(sel, root) {
    return Array.prototype.slice.call((root || d).querySelectorAll(sel));
  }

  /* Config-driven copy */
  $all("[data-hours]").forEach(function (el) {
    el.textContent = C.hoursStatement || "Daily, 07:00 – 14:00";
  });
  $all("[data-breakfast-hours]").forEach(function (el) {
    el.textContent = C.breakfastHours || "Breakfast served until 11:00";
  });
  $all("[data-store-hours]").forEach(function (el) {
    el.textContent = C.storeHours || "Go Local store: Daily, 07:00 – 22:00";
  });
  $all("[data-wrap-hours]").forEach(function (el) {
    el.textContent = C.wrapHours || "Wrap Republic evening counter: 16:00 – 22:00";
  });
  $all("[data-phone]").forEach(function (el) {
    el.textContent = C.phoneDisplay || "+44 7359 574175";
    if (el.tagName === "A") el.setAttribute("href", "tel:" + (C.phoneTel || "+447359574175"));
  });
  $all("[data-email]").forEach(function (el) {
    el.textContent = C.email || "operations@morningcrumbs.co.uk";
    if (el.tagName === "A") el.setAttribute("href", "mailto:" + (C.email || "operations@morningcrumbs.co.uk"));
  });
  /* Sticky shrinking header */
  var header = $(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  var toggle = $(".nav-toggle");
  var nav = $("#site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* Ticker */
  var ticker = $(".ticker");
  var tickerBtn = $(".ticker-btn");
  if (ticker && tickerBtn) {
    if (reduce) {
      ticker.classList.add("is-paused");
      tickerBtn.textContent = "Paused";
      tickerBtn.setAttribute("aria-pressed", "true");
    }
    tickerBtn.addEventListener("click", function () {
      var paused = ticker.classList.toggle("is-paused");
      tickerBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      tickerBtn.textContent = paused ? "Play" : "Pause";
    });
  }

  /* Hero carousel */
  var hero = $(".hero");
  if (hero) {
    var slides = $all(".hero-slide", hero);
    var dots = $all(".hero-dot", hero);
    var pauseBtn = $(".hero-pause", hero);
    var index = 0;
    var timer = null;
    var paused = reduce;

    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (slide, n) {
        slide.classList.toggle("is-active", n === index);
        slide.setAttribute("aria-hidden", n === index ? "false" : "true");
      });
      dots.forEach(function (dot, n) {
        if (n === index) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function start() {
      stop();
      if (paused || reduce || slides.length < 2) return;
      timer = setInterval(function () {
        show(index + 1);
      }, 4500);
    }

    dots.forEach(function (dot, n) {
      dot.addEventListener("click", function () {
        show(n);
        start();
      });
    });

    if (pauseBtn) {
      pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      pauseBtn.textContent = paused ? "Play" : "Pause";
      pauseBtn.addEventListener("click", function () {
        paused = !paused;
        pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
        pauseBtn.textContent = paused ? "Play" : "Pause";
        if (paused) stop();
        else start();
      });
    }

    show(0);
    start();
  }

  /* Scroll reveal once */
  var reveals = $all(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  }

  /* Menu */
  var menuRoot = $("#menu-app");
  if (menuRoot) {
    var tabsEl = $(".menu-tabs", menuRoot);
    var panelEl = $(".menu-panel", menuRoot);
    var keyEl = $(".allergen-key", menuRoot);
    var allergenNames = {
      gluten: "Gluten",
      egg: "Egg",
      milk: "Milk",
      mustard: "Mustard",
      celery: "Celery",
      sesame: "Sesame",
      soya: "Soya",
      "tree-nuts": "Tree nuts"
    };
    var allergenShort = {
      gluten: "G",
      egg: "E",
      milk: "M",
      mustard: "Mu",
      celery: "C",
      sesame: "Se",
      soya: "S",
      "tree-nuts": "N"
    };

    function priceLabel(item) {
      if (item.priceLabel) return item.priceLabel;
      if (item.price === null || item.price === undefined || item.price === "") {
        return "£–";
      }
      return "£" + Number(item.price).toFixed(2);
    }

    function renderCategory(cat, placeholder) {
      var html = '<p class="menu-kicker">' + cat.kicker + "</p><ul class=\"menu-list\">";
      cat.items.forEach(function (item) {
        html += '<li class="menu-item"><div><h2 class="item-name">' + item.name + "</h2><p>" + item.description + "</p></div>";
        html += '<div class="menu-meta"><span class="price">' + priceLabel(item) + "</span>";
        html += '<span class="allergens">';
        (item.allergens || []).forEach(function (code) {
          html +=
            '<span class="allergen" title="' +
            (allergenNames[code] || code) +
            '"><span class="visually-hidden">' +
            (allergenNames[code] || code) +
            "</span>" +
            (allergenShort[code] || code) +
            "</span>";
        });
        html += "</span></div></li>";
      });
      html += "</ul>";
      return html;
    }

    function showSkeleton() {
      panelEl.innerHTML =
        '<div class="skeleton" aria-hidden="true"><div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div></div>';
    }

    showSkeleton();

    fetch("/assets/data/menu.json")
      .then(function (res) {
        if (!res.ok) throw new Error("Menu failed to load");
        return res.json();
      })
      .then(function (data) {
        var cats = data.categories || [];
        tabsEl.innerHTML = "";
        cats.forEach(function (cat, i) {
          var btn = d.createElement("button");
          btn.className = "menu-tab";
          btn.type = "button";
          btn.id = "tab-" + cat.id;
          btn.setAttribute("role", "tab");
          btn.setAttribute("aria-controls", "panel-menu");
          btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
          btn.textContent = cat.name;
          btn.addEventListener("click", function () {
            $all(".menu-tab", tabsEl).forEach(function (t) {
              t.setAttribute("aria-selected", "false");
            });
            btn.setAttribute("aria-selected", "true");
            panelEl.innerHTML = renderCategory(cat);
          });
          btn.addEventListener("keydown", function (e) {
            var tabs = $all(".menu-tab", tabsEl);
            var current = tabs.indexOf(btn);
            if (e.key === "ArrowRight") {
              e.preventDefault();
              tabs[(current + 1) % tabs.length].focus();
              tabs[(current + 1) % tabs.length].click();
            }
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              tabs[(current - 1 + tabs.length) % tabs.length].focus();
              tabs[(current - 1 + tabs.length) % tabs.length].click();
            }
          });
          tabsEl.appendChild(btn);
        });
        panelEl.id = "panel-menu";
        panelEl.setAttribute("role", "tabpanel");
        panelEl.innerHTML = renderCategory(cats[0]);
        if (keyEl) {
          keyEl.innerHTML =
            '<span><span class="allergen">G</span> Gluten</span>' +
            '<span><span class="allergen">E</span> Egg</span>' +
            '<span><span class="allergen">M</span> Milk</span>' +
            '<span><span class="allergen">Mu</span> Mustard</span>' +
            '<span><span class="allergen">C</span> Celery</span>' +
            '<span><span class="allergen">Se</span> Sesame</span>' +
            '<span><span class="allergen">S</span> Soya</span>' +
            '<span><span class="allergen">N</span> Tree nuts</span>';
        }
        var note = $("#allergen-note");
        if (note && data.allergenNote) note.textContent = data.allergenNote;
        var priceNote = $("#price-note");
        if (priceNote && data.priceNote) priceNote.textContent = data.priceNote;
      })
      .catch(function () {
        panelEl.innerHTML =
          '<p class="note">The menu could not be loaded just now. Please refresh, or call <a data-phone href="tel:+447359574175">+44 7359 574175</a>.</p>';
      });
  }

  /* Sign-up forms */
  function ukMobile(value) {
    var digits = String(value || "").replace(/[^\d+]/g, "");
    if (digits.indexOf("+44") === 0) digits = "0" + digits.slice(3);
    if (digits.indexOf("44") === 0 && digits.length === 12) digits = "0" + digits.slice(2);
    return /^07\d{9}$/.test(digits);
  }

  function ukPostcode(value) {
    if (!value) return true;
    var trimmed = value.trim();
    if (/^DG1$/i.test(trimmed)) return true;
    return /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(trimmed);
  }

  function signupSource() {
    var src = "";
    try {
      src = new URLSearchParams(window.location.search).get("src") || "";
    } catch (err) {
      src = "";
    }
    src = String(src).trim();
    return src || "website";
  }

  function showFieldError(input, message) {
    var field = input.closest(".field") || input.closest(".check");
    var err = field && field.querySelector(".error");
    if (err) err.textContent = message || "";
  }

  function applyServerFieldErrors(form, fields) {
    if (!fields || typeof fields !== "object") return null;
    var first = null;
    Object.keys(fields).forEach(function (key) {
      var input = form.elements.namedItem(key);
      if (!input) return;
      var message = fields[key];
      if (Array.isArray(message)) message = message[0];
      if (message && typeof message === "object") message = message.message || "";
      showFieldError(input, String(message || "Please check this field."));
      var details = input.closest("details");
      if (details) details.open = true;
      if (!first) first = input;
    });
    return first;
  }

  $all("form[data-signup]").forEach(function (form) {
    var status = $(".form-status", form);
    var success = form.parentNode.querySelector("[data-signup-success]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.namedItem("name");
      var phone = form.elements.namedItem("phone");
      var email = form.elements.namedItem("email");
      var postcode = form.elements.namedItem("postcode");
      var consent = form.elements.namedItem("consent");
      var honey = form.elements.namedItem("website");
      var errors = [];

      $all(".error", form).forEach(function (el) {
        el.textContent = "";
      });

      if (name.value.trim().length < 2) errors.push([name, "Please enter your name, at least 2 characters."]);
      if (!ukMobile(phone.value)) errors.push([phone, "Please enter a valid UK mobile number."]);
      if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        errors.push([email, "Please enter a valid email, or leave it blank."]);
      }
      if (!ukPostcode(postcode.value)) errors.push([postcode, "Please enter a valid UK postcode, or leave it blank."]);
      if (!consent.checked) errors.push([consent, "Please tick the consent box to continue."]);

      if (errors.length) {
        errors.forEach(function (pair) {
          showFieldError(pair[0], pair[1]);
          var details = pair[0].closest("details");
          if (details) details.open = true;
        });
        if (status) {
          status.hidden = false;
          status.className = "form-status is-err";
          status.textContent = "Please check the highlighted fields.";
        }
        errors[0][0].focus();
        return;
      }

      var payload = {
        brand: "morning-crumbs",
        name: name.value.trim(),
        phone: phone.value.trim(),
        email: email.value.trim(),
        postcode: postcode.value.trim(),
        consent: true,
        source: signupSource(),
        website: honey ? honey.value : ""
      };

      var submit = form.querySelector('[type="submit"]');
      if (submit) submit.disabled = true;
      if (status) {
        status.hidden = false;
        status.className = "form-status";
        status.textContent = "Sending…";
      }

      fetch(C.launchSignupEndpoint || "https://os.saarholdings.co.uk/api/public/launch-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().catch(function () {
            return {};
          }).then(function (body) {
            return { res: res, body: body };
          });
        })
        .then(function (result) {
          var res = result.res;
          var body = result.body || {};
          if ((res.status === 200 || res.status === 201) && body.ok !== false) {
            form.hidden = true;
            if (success) {
              success.hidden = false;
              success.focus();
            }
            return;
          }
          if (submit) submit.disabled = false;
          if (res.status === 429) {
            if (status) {
              status.hidden = false;
              status.className = "form-status is-err";
              status.textContent = "Too many sign-ups just now. Please wait a minute and try again.";
            }
            return;
          }
          if (res.status === 400) {
            var first = applyServerFieldErrors(form, body.error && body.error.fields);
            if (status) {
              status.hidden = false;
              status.className = "form-status is-err";
              status.textContent =
                (body.error && body.error.message) || "Please check the highlighted fields.";
            }
            if (first) first.focus();
            return;
          }
          if (status) {
            status.hidden = false;
            status.className = "form-status is-err";
            status.innerHTML =
              'We could not save your details just now. Please try again, or call <a href="tel:+447359574175">+44 7359 574175</a>.';
          }
        })
        .catch(function () {
          if (submit) submit.disabled = false;
          if (status) {
            status.hidden = false;
            status.className = "form-status is-err";
            status.innerHTML =
              'We could not save your details just now. Please try again, or call <a href="tel:+447359574175">+44 7359 574175</a>.';
          }
        });
    });
  });
})();
