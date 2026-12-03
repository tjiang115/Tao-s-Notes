/*
  SITE NAVIGATION — the only place you list pages.

  To add a page:
    1. Copy _template.html to a new file, e.g. confidence-intervals.html
    2. Add an entry below in the group where it belongs (or add a new group).
  The sidebar and the home page cards update automatically.
  Each group can be folded and unfolded in the sidebar; the choice is remembered.
*/
const NAV = [
  {
    group: "Hypothesis testing",
    pages: [
      {
        title: "Power and sample size",
        href: "power-sample-size.html",
        description: "How α, power, sample size, and the true difference fit together."
      }
      // { title: "Next page", href: "next-page.html", description: "One line about it." },
    ]
  },
  {
    group: "Linear algebra",
    pages: [
      {
        title: "Eigenvalues (3×3)",
        href: "eigenvalues.html",
        description: "Eigenvalues and eigenvectors of a 3×3 matrix, step by step."
      },
      {
        title: "Determinant",
        href: "determinant.html",
        description: "Cofactor expansion and row reduction, for 2×2 to 4×4 matrices."
      },
      {
        title: "Gaussian elimination",
        href: "gaussian-elimination.html",
        description: "Solve a system of linear equations, including no-solution and infinite cases."
      },
      {
        title: "Matrix inverse",
        href: "inverse.html",
        description: "Find A⁻¹ with Gauss–Jordan elimination on [A | I]."
      }
    ]
  }
  // ,{ group: "Another section", pages: [ ... ] }
];

(function buildNav() {
  const current = location.pathname.split("/").pop().replace(/\.html$/, "") || "index";
  const same = href => href.replace(/\.html$/, "") === current;
  const KEY = "nav-folded";
  let folded = {};
  try { folded = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(folded)); } catch (e) {} };

  const side = document.getElementById("sidebar");
  if (side) {
    let html = `<a class="nav-link${current === "index" ? " active" : ""}" href="index.html">Home</a>`;
    NAV.forEach((g, i) => {
      const hasActive = g.pages.some(p => same(p.href));
      const isOpen = hasActive || !folded[g.group];
      html += `<div class="nav-section${isOpen ? " open" : ""}" data-group="${g.group}">
        <button class="nav-group" aria-expanded="${isOpen}" aria-controls="nav-g${i}">
          <span class="chev" aria-hidden="true"></span>${g.group}
        </button>
        <div class="nav-items" id="nav-g${i}">
          ${g.pages.map(p => `<a class="nav-link${same(p.href) ? " active" : ""}" href="${p.href}">${p.title}</a>`).join("")}
        </div>
      </div>`;
    });
    side.innerHTML = html;

    side.querySelectorAll(".nav-group").forEach(btn => btn.addEventListener("click", () => {
      const sec = btn.parentElement;
      const open = sec.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      folded[sec.dataset.group] = !open;
      save();
    }));
  }

  const toggle = document.getElementById("menu-toggle");
  if (toggle) toggle.addEventListener("click", e => {
    e.stopPropagation();
    document.body.classList.toggle("nav-open");
  });
  const content = document.querySelector(".content");
  if (content) content.addEventListener("click", () => document.body.classList.remove("nav-open"));

  const cards = document.getElementById("page-cards");
  if (cards) {
    cards.innerHTML = NAV.map(g => `
      <h2>${g.group}</h2>
      <div class="card-grid">
        ${g.pages.map(p => `
          <a class="link-card" href="${p.href}">
            <div class="link-card-title">${p.title}</div>
            <div class="link-card-desc">${p.description || ""}</div>
          </a>`).join("")}
      </div>`).join("");
  }
})();
