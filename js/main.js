(function () {
  var root = document.documentElement;
  var themeButton = document.querySelector(".theme-toggle");
  var menuButton = document.querySelector(".nav-toggle");
  var menu = document.getElementById("menu-principal");
  var storageKey = "sayrus-theme";

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (!themeButton) return;
    var light = theme === "light";
    themeButton.setAttribute("aria-pressed", light ? "true" : "false");
    themeButton.setAttribute(
      "aria-label",
      light ? "Activar tema oscuro" : "Activar tema claro"
    );
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", light ? "#f3f6f7" : "#071018");
  }

  applyTheme(currentTheme());

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var next = currentTheme() === "light" ? "dark" : "light";
      applyTheme(next);
      try {
        localStorage.setItem(storageKey, next);
      } catch (err) {
        /* almacenamiento no disponible */
      }
    });
  }

  function setMenu(open) {
    if (!menuButton || !menu) return;
    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    menu.classList.toggle("is-open", open);
    var label = menuButton.querySelector(".sr-only");
    if (label) label.textContent = open ? "Cerrar menú" : "Abrir menú";
  }

  if (menuButton && menu) {
    menuButton.addEventListener("click", function () {
      var open = menuButton.getAttribute("aria-expanded") !== "true";
      setMenu(open);
      if (open) {
        var first = menu.querySelector("a");
        if (first) first.focus();
      }
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });

    document.addEventListener("click", function (event) {
      if (!menu.classList.contains("is-open")) return;
      if (menu.contains(event.target) || menuButton.contains(event.target)) return;
      setMenu(false);
    });
  }

  var links = document.querySelectorAll('.nav-panel a[href^="#"]');
  var sections = [];
  links.forEach(function (link) {
    var id = link.getAttribute("href").slice(1);
    var section = document.getElementById(id);
    if (section) sections.push({ id: id, el: section, link: link });
  });

  if ("IntersectionObserver" in window && sections.length) {
    var visible = new Map();
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        var best = null;
        var bestRatio = 0;
        sections.forEach(function (item) {
          var ratio = visible.get(item.id) || 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            best = item;
          }
        });
        links.forEach(function (link) {
          link.removeAttribute("aria-current");
        });
        if (best && bestRatio > 0) best.link.setAttribute("aria-current", "true");
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: [0.1, 0.25, 0.5] }
    );
    sections.forEach(function (item) {
      observer.observe(item.el);
    });
  }

  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var revealNodes = document.querySelectorAll(".reveal");
  if (motion.matches || !("IntersectionObserver" in window)) {
    revealNodes.forEach(function (node) {
      node.classList.add("is-in");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px 12% 0px", threshold: 0 }
    );
    revealNodes.forEach(function (node) {
      revealObserver.observe(node);
    });
  }
})();
