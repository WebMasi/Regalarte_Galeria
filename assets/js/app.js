/* ==========================================================================
   REGALART — INTERACTIVIDAD DEL SITIO Y CATÁLOGO
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMBER = "573137013290";

  // 1. Año dinámico en footer
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // 2. Menú móvil accesible
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "×" : "☰";
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
      })
    );
  }

  // 3. Animación de aparición al hacer scroll
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  // Helper: enlace directo a WhatsApp por producto
  function buildWhatsAppUrl(item) {
    const text = `Hola RegalArt, me gustaría consultar disponibilidad y detalles sobre ${item.title} (${item.code}) de la línea ${item.categoryLabel}.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  // 4. Renderizar tarjetas de producto
  function createProductCard(item, indexInList) {
    const soldOut = Boolean(item.soldOut);
    const article = document.createElement("article");
    article.className = soldOut ? "product-card is-sold-out" : "product-card";
    article.innerHTML = `
      <div class="product-thumb" data-open-lightbox="${indexInList}" role="button" tabindex="0" aria-label="Ampliar ${item.title}">
        <span class="product-ref">${item.code}</span>
        ${soldOut ? `<span class="product-soldout-badge">Agotado</span>` : ""}
        <img src="${item.image}" alt="${item.title} - ${item.categoryLabel}" loading="lazy">
        <span class="product-zoom-hint">Ampliar +</span>
      </div>
      <div class="product-body">
        <div class="product-cat">${item.categoryLabel}</div>
        <h3 class="product-title">${item.title}</h3>
        <p class="product-desc">${soldOut ? "Producto actualmente agotado. " : ""}${item.desc}</p>
        <div class="product-actions">
          <a class="btn-card-wa" href="${buildWhatsAppUrl(item)}" target="_blank" rel="noopener">${soldOut ? "Consultar reposición ↗" : "Consultar por WhatsApp ↗"}</a>
          <button type="button" class="btn-card-view" data-open-lightbox="${indexInList}" aria-label="Ver detalle de ${item.title}">Ver</button>
        </div>
      </div>
    `;
    return article;
  }

  // 5. Lightbox compartido (funciona en Home y en Catálogo)
  const lightbox = document.getElementById("product-lightbox");
  let currentList = [];
  let currentIdx = 0;

  function openLightbox(list, idx) {
    if (!lightbox || !list || !list.length) return;
    currentList = list;
    currentIdx = ((idx % list.length) + list.length) % list.length;
    const item = currentList[currentIdx];

    const imgEl = lightbox.querySelector("[data-lb-img]");
    const refEl = lightbox.querySelector("[data-lb-ref]");
    const catEl = lightbox.querySelector("[data-lb-cat]");
    const titleEl = lightbox.querySelector("[data-lb-title]");
    const descEl = lightbox.querySelector("[data-lb-desc]");
    const waEl = lightbox.querySelector("[data-lb-wa]");
    const counterEl = lightbox.querySelector("[data-lb-counter]");

    if (imgEl) {
      imgEl.src = item.image;
      imgEl.alt = `${item.title} - ${item.categoryLabel}`;
    }
    if (refEl) refEl.textContent = item.code;
    if (catEl) catEl.textContent = item.categoryLabel;
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
    if (waEl) waEl.href = buildWhatsAppUrl(item);
    if (counterEl) counterEl.textContent = `Pieza ${currentIdx + 1} de ${currentList.length}`;

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (lightbox) {
    lightbox.querySelector("[data-lb-close]")?.addEventListener("click", closeLightbox);
    lightbox.querySelector("[data-lb-prev]")?.addEventListener("click", () => openLightbox(currentList, currentIdx - 1));
    lightbox.querySelector("[data-lb-next]")?.addEventListener("click", () => openLightbox(currentList, currentIdx + 1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(currentList, currentIdx - 1);
      if (e.key === "ArrowRight") openLightbox(currentList, currentIdx + 1);
    });
  }

  // 6. Muestra destacada en Home (index.html)
  const featuredGrid = document.getElementById("featured-grid");
  if (featuredGrid && Array.isArray(window.REGALART_CATALOGO)) {
    const featuredItems = window.REGALART_CATALOGO.filter((item) => item.featured).slice(0, 8);
    featuredItems.forEach((item, idx) => {
      featuredGrid.appendChild(createProductCard(item, idx));
    });
    featuredGrid.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-lightbox]");
      if (trigger) {
        const idx = Number(trigger.getAttribute("data-open-lightbox"));
        openLightbox(featuredItems, idx);
      }
    });
    featuredGrid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const trigger = e.target.closest("[data-open-lightbox]");
        if (trigger) {
          e.preventDefault();
          openLightbox(featuredItems, Number(trigger.getAttribute("data-open-lightbox")));
        }
      }
    });
  }

  // 7. Catálogo completo con filtros, búsqueda, sincronización Firebase y panel de administración (catalogo.html)
  const catalogGrid = document.getElementById("catalog-grid");
  if (catalogGrid && Array.isArray(window.REGALART_CATALOGO)) {
    const baseItems = window.REGALART_CATALOGO;
    const filterTabsContainer = document.querySelector(".filter-tabs");
    const searchInput = document.getElementById("catalog-search");
    const statusText = document.getElementById("catalog-status-text");
    const catSelect = document.getElementById("admin-prod-category");
    const activeCatsBox = document.getElementById("admin-active-categories");
    const catForm = document.getElementById("admin-category-form");
    const catNameInput = document.getElementById("admin-cat-name");
    const prodForm = document.getElementById("admin-product-form");

    const manageCatsList = document.getElementById("admin-manage-categories-list");
    const manageProdsList = document.getElementById("admin-manage-products-list");
    const manageProdFilter = document.getElementById("admin-manage-prod-filter");
    const manageProdRefSearch = document.getElementById("admin-manage-prod-ref-search");

    const editCatBox = document.getElementById("admin-edit-cat-box");
    const editCatInput = document.getElementById("admin-edit-cat-input");
    const saveCatBtn = document.getElementById("admin-save-cat-btn");
    const cancelCatBtn = document.getElementById("admin-cancel-cat-btn");

    const editProdBox = document.getElementById("admin-edit-prod-box");
    const editProdTitle = document.getElementById("admin-edit-prod-title");
    const editProdCode = document.getElementById("admin-edit-prod-code");
    const editProdCat = document.getElementById("admin-edit-prod-cat");
    const editProdDesc = document.getElementById("admin-edit-prod-desc");
    const saveProdBtn = document.getElementById("admin-save-prod-btn");
    const cancelProdBtn = document.getElementById("admin-cancel-prod-btn");

    const CAT_STATE_KEY = "regalart_categories_state_v2";
    const PROD_STATE_KEY = "regalart_products_state_v2";

    const firebaseConfig = {
      apiKey: "AIzaSyCRy5Mbg5vlegBAI-ECgPWmWm740X5-mrE",
      authDomain: "regalarte-9f083.firebaseapp.com",
      projectId: "regalarte-9f083",
      storageBucket: "regalarte-9f083.firebasestorage.app",
      messagingSenderId: "345409532522",
      appId: "1:345409532522:web:92b1b81247d30f7ef4d013",
      measurementId: "G-QY8X733DC1",
      databaseURL: "https://regalarte-9f083-default-rtdb.firebaseio.com/"
    };

    let dbRef = null;
    try {
      if (window.firebase && Array.isArray(window.firebase.apps)) {
        const appInstance = window.firebase.apps.length
          ? window.firebase.app()
          : window.firebase.initializeApp(firebaseConfig);
        if (typeof appInstance.database === "function") {
          dbRef = appInstance.database().ref("regalartCatalogoState");
        }
      }
    } catch (err) {
      console.warn("Firebase no disponible, usando almacenamiento local:", err);
    }

    const defaultCategories = [
      { slug: "arreglos-con-globos", label: "Arreglos con globos" },
      { slug: "bouquets-de-dulces", label: "Bouquets de dulces" },
      { slug: "regalos-con-peluches", label: "Regalos con peluches" },
      { slug: "cajas-y-anchetas", label: "Cajas y anchetas sorpresa" },
    ];

    // Renovación inicial del catálogo: elimina los artículos y categorías anteriores
    // tanto del navegador como de Firebase. Se ejecuta una sola vez por versión.
    const RESET_VERSION = 2;
    const RESET_LOCAL_KEY = "regalart_catalog_reset_version";
    const cleanCategories = { categories: [...defaultCategories], deletedSlugs: [] };
    const cleanProducts = { customProducts: [], overrides: {}, deletedIds: [] };
    if (localStorage.getItem(RESET_LOCAL_KEY) !== String(RESET_VERSION)) {
      localStorage.setItem(CAT_STATE_KEY, JSON.stringify(cleanCategories));
      localStorage.setItem(PROD_STATE_KEY, JSON.stringify(cleanProducts));
      localStorage.removeItem("regalart_custom_categories_v1");
      localStorage.removeItem("regalart_custom_products_v1");
      localStorage.setItem(RESET_LOCAL_KEY, String(RESET_VERSION));
    }
    if (dbRef) {
      dbRef.child("catalogResetVersion").once("value").then((snap) => {
        if (Number(snap.val() || 0) < RESET_VERSION) {
          return Promise.all([
            dbRef.child("categoriesState").set(cleanCategories),
            dbRef.child("productsState").set(cleanProducts),
            dbRef.child("catalogResetVersion").set(RESET_VERSION),
          ]);
        }
      }).catch((err) => console.warn("No se pudo completar la renovación del catálogo en Firebase:", err));
    }

    function slugifyCategory(text) {
      return (
        text
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "categoria"
      );
    }

    function normalizeCatState(raw) {
      if (raw && Array.isArray(raw.categories)) {
        return {
          categories: raw.categories.filter(Boolean),
          deletedSlugs: Array.isArray(raw.deletedSlugs) ? raw.deletedSlugs : [],
        };
      }
      return { categories: [...defaultCategories], deletedSlugs: [] };
    }

    function normalizeProdState(raw) {
      if (raw && typeof raw === "object") {
        const customList = Array.isArray(raw.customProducts)
          ? raw.customProducts.filter(Boolean)
          : raw.customProducts && typeof raw.customProducts === "object"
          ? Object.values(raw.customProducts).filter(Boolean)
          : [];
        return {
          customProducts: customList,
          overrides: raw.overrides && typeof raw.overrides === "object" ? raw.overrides : {},
          deletedIds: Array.isArray(raw.deletedIds) ? raw.deletedIds : [],
        };
      }
      return { customProducts: [], overrides: {}, deletedIds: [] };
    }

    function loadCategoriesState() {
      try {
        const saved = JSON.parse(localStorage.getItem(CAT_STATE_KEY) || "null");
        if (saved) return normalizeCatState(saved);
        const legacy = JSON.parse(localStorage.getItem(EXTRA_CATS_KEY) || "[]");
        const merged = [...defaultCategories];
        if (Array.isArray(legacy)) {
          legacy.forEach((c) => {
            if (c && c.slug && c.label && !merged.some((m) => m.slug === c.slug)) {
              merged.push({ slug: c.slug, label: c.label });
            }
          });
        }
        return { categories: merged, deletedSlugs: [] };
      } catch {
        return { categories: [...defaultCategories], deletedSlugs: [] };
      }
    }

    function saveCategoriesState(pushCloud = true) {
      localStorage.setItem(CAT_STATE_KEY, JSON.stringify(catState));
      if (pushCloud && dbRef) {
        dbRef.child("categoriesState").set(catState).catch((e) => console.warn(e));
      }
    }

    function loadProductsState() {
      try {
        const saved = JSON.parse(localStorage.getItem(PROD_STATE_KEY) || "null");
        if (saved) return normalizeProdState(saved);
        const legacyCustom = JSON.parse(localStorage.getItem(EXTRA_PRODS_KEY) || "[]");
        return {
          customProducts: Array.isArray(legacyCustom) ? legacyCustom : [],
          overrides: {},
          deletedIds: [],
        };
      } catch {
        return { customProducts: [], overrides: {}, deletedIds: [] };
      }
    }

    function saveProductsState(pushCloud = true) {
      localStorage.setItem(PROD_STATE_KEY, JSON.stringify(prodState));
      if (pushCloud && dbRef) {
        dbRef.child("productsState").set(prodState).catch((e) => console.warn(e));
      }
    }

    let catState = loadCategoriesState();
    let prodState = loadProductsState();
    let editingCatSlug = null;
    let editingProdId = null;

    function getCategories() {
      const deleted = new Set(catState.deletedSlugs || []);
      return (catState.categories || []).filter((c) => c && c.slug && !deleted.has(c.slug));
    }

    function getAllProducts() {
      const deletedIds = new Set(prodState.deletedIds || []);
      const deletedCats = new Set(catState.deletedSlugs || []);
      const catMap = new Map(getCategories().map((c) => [c.slug, c.label]));
      const combined = [...baseItems, ...(prodState.customProducts || [])];

      return combined
        .filter((item) => item && !deletedIds.has(item.id) && !deletedCats.has(item.category))
        .map((item) => {
          const ov = (prodState.overrides && prodState.overrides[item.id]) || {};
          const merged = { ...item, ...ov };
          if (catMap.has(merged.category)) {
            merged.categoryLabel = catMap.get(merged.category);
          }
          merged.soldOut = Boolean(merged.soldOut);
          return merged;
        });
    }

    let allItems = getAllProducts();
    const params = new URLSearchParams(window.location.search);
    let activeCategory = params.get("categoria") || "all";
    let searchQuery = "";
    let filteredItems = [];

    function rebuildFilterTabs() {
      if (!filterTabsContainer) return;
      const cats = getCategories();
      const validSlugs = new Set(["all", ...cats.map((c) => c.slug)]);
      if (!validSlugs.has(activeCategory)) activeCategory = "all";

      filterTabsContainer.innerHTML = "";

      const allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "filter-btn" + (activeCategory === "all" ? " active" : "");
      allBtn.setAttribute("data-filter", "all");
      allBtn.innerHTML = `Todos <span class="count-pill">${allItems.length}</span>`;
      filterTabsContainer.appendChild(allBtn);

      cats.forEach((c) => {
        const count = allItems.filter((i) => i.category === c.slug).length;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-btn" + (activeCategory === c.slug ? " active" : "");
        btn.setAttribute("data-filter", c.slug);
        btn.innerHTML = `${c.label} <span class="count-pill">${count}</span>`;
        filterTabsContainer.appendChild(btn);
      });

      filterTabsContainer.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCategory = btn.getAttribute("data-filter");
          filterTabsContainer.querySelectorAll("[data-filter]").forEach((b) => {
            b.classList.toggle("active", b === btn);
          });
          const nextUrl = new URL(window.location.href);
          if (activeCategory === "all") nextUrl.searchParams.delete("categoria");
          else nextUrl.searchParams.set("categoria", activeCategory);
          window.history.replaceState({}, "", nextUrl);
          renderCatalog();
        });
      });
    }

    function renderManageCategories() {
      if (!manageCatsList) return;
      const cats = getCategories();
      manageCatsList.innerHTML = "";
      if (!cats.length) {
        manageCatsList.innerHTML = `<div class="admin-manage-item-sub">No hay categorías creadas.</div>`;
        return;
      }

      cats.forEach((c) => {
        const prodCount = allItems.filter((p) => p.category === c.slug).length;
        const row = document.createElement("div");
        row.className = "admin-manage-item";
        row.innerHTML = `
          <div class="admin-manage-item-info">
            <div class="admin-manage-item-title">${c.label}</div>
            <div class="admin-manage-item-sub">${prodCount} producto(s)</div>
          </div>
          <div class="admin-manage-actions">
            <button type="button" class="admin-mini-btn" data-edit-cat="${c.slug}">Editar</button>
            <button type="button" class="admin-mini-btn danger" data-del-cat="${c.slug}">Eliminar</button>
          </div>
        `;
        manageCatsList.appendChild(row);
      });

      manageCatsList.querySelectorAll("[data-edit-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const slug = btn.getAttribute("data-edit-cat");
          const catObj = cats.find((x) => x.slug === slug);
          if (!catObj || !editCatBox || !editCatInput) return;
          editingCatSlug = slug;
          editCatInput.value = catObj.label;
          editCatBox.style.display = "block";
          editCatInput.focus();
        });
      });

      manageCatsList.querySelectorAll("[data-del-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const slug = btn.getAttribute("data-del-cat");
          const catObj = cats.find((x) => x.slug === slug);
          if (!catObj) return;
          if (!confirm(`¿Eliminar la categoría "${catObj.label}" y sus productos asociados?`)) return;

          catState.categories = (catState.categories || []).filter((x) => x.slug !== slug);
          if (!catState.deletedSlugs.includes(slug)) {
            catState.deletedSlugs.push(slug);
          }
          if (editingCatSlug === slug && editCatBox) {
            editingCatSlug = null;
            editCatBox.style.display = "none";
          }
          saveCategoriesState(true);
          refreshAllViews();
          showAdminFeedback(`Categoría "${catObj.label}" eliminada.`);
        });
      });
    }

    function matchesRefQuery(prod, rawQuery) {
      const q = (rawQuery || "").trim().toLowerCase();
      if (!q) return true;
      const qDigits = q.replace(/[^0-9]/g, "");
      const codeStr = String(prod.code || "").toLowerCase();
      const searchCodeStr = String(prod.searchCode || "").toLowerCase();
      const idStr = String(prod.id || "").toLowerCase();

      if (codeStr.includes(q) || idStr.includes(q)) return true;
      if (qDigits) {
        const codeDigits = codeStr.replace(/[^0-9]/g, "");
        const unpaddedCodeDigits = String(Number(codeDigits || "0"));
        const unpaddedQDigits = String(Number(qDigits));
        if (
          codeDigits.includes(qDigits) ||
          searchCodeStr.includes(qDigits) ||
          (qDigits.length <= 3 && (codeDigits === qDigits.padStart(2, "0") || unpaddedCodeDigits === unpaddedQDigits))
        ) {
          return true;
        }
      }
      return false;
    }

    function renderManageProducts() {
      if (!manageProdsList) return;
      const selectedCat = manageProdFilter ? manageProdFilter.value : "all";
      const refQuery = manageProdRefSearch ? manageProdRefSearch.value : "";

      const items = allItems.filter((p) => {
        const catOk = !selectedCat || selectedCat === "all" || p.category === selectedCat;
        const refOk = matchesRefQuery(p, refQuery);
        return catOk && refOk;
      });

      manageProdsList.innerHTML = "";
      if (!items.length) {
        manageProdsList.innerHTML = `<div class="admin-manage-item-sub">No hay productos que coincidan con esa referencia o filtro.</div>`;
        return;
      }

      items.forEach((p) => {
        const row = document.createElement("div");
        row.className = "admin-manage-item";
        row.innerHTML = `
          <div class="admin-manage-item-info">
            <div class="admin-manage-item-title">${p.title} (${p.code})</div>
            <div class="admin-manage-item-sub">${p.categoryLabel}${p.soldOut ? " · AGOTADO" : " · Disponible"}</div>
          </div>
          <div class="admin-manage-actions">
            <button type="button" class="admin-mini-btn ${p.soldOut ? "soldout-active" : ""}" data-soldout-prod="${p.id}">
              ${p.soldOut ? "Agotado ✓" : "Agotado"}
            </button>
            <button type="button" class="admin-mini-btn" data-edit-prod="${p.id}">Editar</button>
            <button type="button" class="admin-mini-btn danger" data-del-prod="${p.id}">Eliminar</button>
          </div>
        `;
        manageProdsList.appendChild(row);
      });

      manageProdsList.querySelectorAll("[data-soldout-prod]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-soldout-prod");
          const prod = allItems.find((x) => x.id === id);
          if (!prod) return;
          const nextSoldOut = !Boolean(prod.soldOut);
          const isCustom = (prodState.customProducts || []).some((x) => x.id === id);
          if (isCustom) {
            prodState.customProducts = prodState.customProducts.map((x) =>
              x.id === id ? { ...x, soldOut: nextSoldOut } : x
            );
          } else {
            prodState.overrides[id] = { ...(prodState.overrides[id] || {}), soldOut: nextSoldOut };
          }
          saveProductsState(true);
          refreshAllViews();
          showAdminFeedback(
            nextSoldOut
              ? `"${prod.title}" marcado como agotado.`
              : `"${prod.title}" marcado como disponible.`
          );
        });
      });

      manageProdsList.querySelectorAll("[data-edit-prod]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-edit-prod");
          const prod = allItems.find((x) => x.id === id);
          if (!prod || !editProdBox) return;
          editingProdId = id;
          if (editProdTitle) editProdTitle.value = prod.title;
          if (editProdCode) editProdCode.value = prod.code;
          if (editProdDesc) editProdDesc.value = prod.desc;
          if (editProdCat) {
            const cats = getCategories();
            editProdCat.innerHTML = "";
            cats.forEach((c) => {
              const opt = document.createElement("option");
              opt.value = c.slug;
              opt.textContent = c.label;
              editProdCat.appendChild(opt);
            });
            editProdCat.value = prod.category;
          }
          editProdBox.style.display = "block";
          if (editProdTitle) editProdTitle.focus();
        });
      });

      manageProdsList.querySelectorAll("[data-del-prod]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-del-prod");
          const prod = allItems.find((x) => x.id === id);
          if (!prod) return;
          if (!confirm(`¿Eliminar el producto "${prod.title}" (${prod.code}) del catálogo?`)) return;

          const isCustom = (prodState.customProducts || []).some((x) => x.id === id);
          if (isCustom) {
            prodState.customProducts = prodState.customProducts.filter((x) => x.id !== id);
          }
          if (!prodState.deletedIds.includes(id)) {
            prodState.deletedIds.push(id);
          }
          if (prodState.overrides && prodState.overrides[id]) {
            delete prodState.overrides[id];
          }
          if (editingProdId === id && editProdBox) {
            editingProdId = null;
            editProdBox.style.display = "none";
          }
          saveProductsState(true);
          refreshAllViews();
          showAdminFeedback(`Producto "${prod.title}" eliminado.`);
        });
      });
    }

    function syncAdminCategoryUI() {
      const cats = getCategories();
      if (catSelect) {
        const prev = catSelect.value;
        catSelect.innerHTML = "";
        cats.forEach((c) => {
          const opt = document.createElement("option");
          opt.value = c.slug;
          opt.textContent = c.label;
          catSelect.appendChild(opt);
        });
        if (prev && Array.from(catSelect.options).some((o) => o.value === prev)) {
          catSelect.value = prev;
        }
      }
      if (activeCatsBox) {
        activeCatsBox.innerHTML = "";
        cats.forEach((c) => {
          const span = document.createElement("span");
          span.className = "admin-cat-tag";
          span.textContent = c.label;
          activeCatsBox.appendChild(span);
        });
      }
      if (manageProdFilter) {
        const prevFilter = manageProdFilter.value || "all";
        manageProdFilter.innerHTML = `<option value="all">Todas las categorías (${allItems.length})</option>`;
        cats.forEach((c) => {
          const count = allItems.filter((p) => p.category === c.slug).length;
          const opt = document.createElement("option");
          opt.value = c.slug;
          opt.textContent = `${c.label} (${count})`;
          manageProdFilter.appendChild(opt);
        });
        manageProdFilter.value = Array.from(manageProdFilter.options).some((o) => o.value === prevFilter)
          ? prevFilter
          : "all";
      }
      renderManageCategories();
      renderManageProducts();
    }

    function refreshAllViews() {
      allItems = getAllProducts();
      rebuildFilterTabs();
      syncAdminCategoryUI();
      renderCatalog();
    }

    window.__regalartSyncAdminCategories = refreshAllViews;

    if (saveCatBtn && editCatInput) {
      saveCatBtn.addEventListener("click", () => {
        if (!editingCatSlug) return;
        const newLabel = editCatInput.value.trim();
        if (!newLabel) return;
        const oldSlug = editingCatSlug;
        const newSlug = slugifyCategory(newLabel);

        const duplicate = getCategories().find(
          (c) => c.slug !== oldSlug && (c.slug === newSlug || c.label.toLowerCase() === newLabel.toLowerCase())
        );
        if (duplicate) {
          showAdminFeedback(`Ya existe otra categoría llamada "${duplicate.label}".`, true);
          return;
        }

        catState.categories = (catState.categories || []).map((c) =>
          c.slug === oldSlug ? { slug: newSlug, label: newLabel } : c
        );
        saveCategoriesState(true);

        prodState.customProducts = (prodState.customProducts || []).map((p) =>
          p.category === oldSlug ? { ...p, category: newSlug, categoryLabel: newLabel } : p
        );
        Object.keys(prodState.overrides || {}).forEach((pid) => {
          const ov = prodState.overrides[pid];
          if (ov && ov.category === oldSlug) {
            prodState.overrides[pid] = { ...ov, category: newSlug, categoryLabel: newLabel };
          }
        });
        baseItems.forEach((bp) => {
          if (bp.category === oldSlug) {
            prodState.overrides[bp.id] = {
              ...(prodState.overrides[bp.id] || {}),
              category: newSlug,
              categoryLabel: newLabel,
            };
          }
        });
        saveProductsState(true);

        if (activeCategory === oldSlug) {
          activeCategory = newSlug;
        }
        editingCatSlug = null;
        if (editCatBox) editCatBox.style.display = "none";
        refreshAllViews();
        showAdminFeedback(`Categoría actualizada a "${newLabel}".`);
      });
    }

    if (cancelCatBtn && editCatBox) {
      cancelCatBtn.addEventListener("click", () => {
        editingCatSlug = null;
        editCatBox.style.display = "none";
      });
    }

    if (saveProdBtn && editProdTitle) {
      saveProdBtn.addEventListener("click", () => {
        if (!editingProdId) return;
        const title = editProdTitle.value.trim();
        if (!title) return;
        const code = (editProdCode ? editProdCode.value.trim() : "") || "Ref.";
        const desc = editProdDesc ? editProdDesc.value.trim() : "";
        const catSlug = editProdCat ? editProdCat.value : "arreglos-con-globos";
        const catObj = getCategories().find((c) => c.slug === catSlug) || {
          slug: catSlug,
          label: catSlug,
        };

        const patch = {
          title,
          code,
          category: catObj.slug,
          categoryLabel: catObj.label,
          desc,
          searchCode: code.replace(/[^0-9]/g, ""),
        };

        const isCustom = (prodState.customProducts || []).some((x) => x.id === editingProdId);
        if (isCustom) {
          prodState.customProducts = prodState.customProducts.map((x) =>
            x.id === editingProdId ? { ...x, ...patch } : x
          );
        } else {
          prodState.overrides[editingProdId] = {
            ...(prodState.overrides[editingProdId] || {}),
            ...patch,
          };
        }
        saveProductsState(true);
        editingProdId = null;
        if (editProdBox) editProdBox.style.display = "none";
        refreshAllViews();
        showAdminFeedback(`Producto "${title}" actualizado.`);
      });
    }

    if (cancelProdBtn && editProdBox) {
      cancelProdBtn.addEventListener("click", () => {
        editingProdId = null;
        editProdBox.style.display = "none";
      });
    }

    if (manageProdFilter) {
      manageProdFilter.addEventListener("change", renderManageProducts);
    }
    if (manageProdRefSearch) {
      manageProdRefSearch.addEventListener("input", renderManageProducts);
    }

    if (catForm && catNameInput) {
      catForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const label = catNameInput.value.trim();
        if (!label) return;
        const slug = slugifyCategory(label);
        const existing = getCategories().find(
          (c) => c.slug === slug || c.label.toLowerCase() === label.toLowerCase()
        );
        if (existing) {
          showAdminFeedback(`La categoría "${existing.label}" ya existe.`, true);
          return;
        }
        catState.deletedSlugs = (catState.deletedSlugs || []).filter((s) => s !== slug);
        catState.categories.push({ slug, label });
        saveCategoriesState(true);
        catNameInput.value = "";
        refreshAllViews();
        showAdminFeedback(`Categoría "${label}" añadida al catálogo.`);
      });
    }

    if (prodForm) {
      prodForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const titleInput = document.getElementById("admin-prod-title");
        const codeInput = document.getElementById("admin-prod-code");
        const fileInput = document.getElementById("admin-prod-image-file");
        const urlInput = document.getElementById("admin-prod-image-url");
        const descInput = document.getElementById("admin-prod-desc");

        const title = titleInput ? titleInput.value.trim() : "";
        const catSlug = catSelect ? catSelect.value : "arreglos-con-globos";
        const catObj = getCategories().find((c) => c.slug === catSlug) || {
          slug: catSlug,
          label: catSlug,
        };
        const rawCode = codeInput ? codeInput.value.trim() : "";
        const nextNum = allItems.length + 1;
        const code = rawCode || `Ref. ${String(nextNum).padStart(2, "0")}`;
        const desc =
          (descInput ? descInput.value.trim() : "") ||
          `Diseño artesanal de la línea ${catObj.label} elaborado sobre encargo.`;
        const manualUrl = (urlInput ? urlInput.value.trim() : "") || "assets/logo.webp";

        const finishAdd = (imgSrc) => {
          const newItem = {
            id: `CUSTOM_${Date.now()}`,
            code,
            category: catObj.slug,
            categoryLabel: catObj.label,
            title,
            desc,
            image: imgSrc,
            featured: false,
            soldOut: false,
            searchCode: code.replace(/[^0-9]/g, ""),
          };
          prodState.customProducts.push(newItem);
          saveProductsState(true);
          refreshAllViews();
          prodForm.reset();
          showAdminFeedback(`Producto "${title}" (${code}) añadido al catálogo.`);
        };

        const file = fileInput && fileInput.files && fileInput.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = () => finishAdd(String(reader.result || manualUrl));
          reader.onerror = () => finishAdd(manualUrl);
          reader.readAsDataURL(file);
        } else {
          finishAdd(manualUrl);
        }
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        renderCatalog();
      });
    }

    function renderCatalog() {
      filteredItems = allItems.filter((item) => {
        const matchesCat = activeCategory === "all" || item.category === activeCategory;
        const matchesSearch =
          !searchQuery ||
          item.code.toLowerCase().includes(searchQuery) ||
          (item.searchCode && item.searchCode.includes(searchQuery)) ||
          item.title.toLowerCase().includes(searchQuery) ||
          item.categoryLabel.toLowerCase().includes(searchQuery) ||
          item.desc.toLowerCase().includes(searchQuery);
        return matchesCat && matchesSearch;
      });

      catalogGrid.innerHTML = "";
      if (statusText) {
        statusText.textContent = `Mostrando ${filteredItems.length} de ${allItems.length} productos publicados.`;
      }

      if (filteredItems.length === 0) {
        const isEmptyCatalog = allItems.length === 0;
        catalogGrid.innerHTML = `
          <div class="empty-state">
            <h3 style="font: 500 1.9rem var(--serif); margin: 0 0 10px;">${isEmptyCatalog ? "Estamos preparando una nueva colección" : "No encontramos coincidencias"}</h3>
            <p style="color: #766d64; margin: 0 0 20px;">${isEmptyCatalog ? "Muy pronto encontrarás aquí nuestros arreglos con globos, bouquets de dulces, regalos con peluches y cajas sorpresa. Mientras tanto, escríbenos y diseñamos tu detalle a medida." : "Prueba con otra palabra o selecciona una categoría diferente."}</p>
            <a class="btn" href="https://wa.me/573137013290?text=Hola%2C%20quiero%20cotizar%20un%20regalo%20personalizado%20de%20RegalArte." target="_blank" rel="noopener">${isEmptyCatalog ? "Diseñar mi regalo por WhatsApp" : "Consultar por WhatsApp"}</a>
          </div>
        `;
        document.getElementById("reset-filters-btn")?.addEventListener("click", () => {
          activeCategory = "all";
          searchQuery = "";
          if (searchInput) searchInput.value = "";
          rebuildFilterTabs();
          renderCatalog();
        });
        return;
      }

      const frag = document.createDocumentFragment();
      filteredItems.forEach((item, idx) => {
        frag.appendChild(createProductCard(item, idx));
      });
      catalogGrid.appendChild(frag);
    }

    catalogGrid.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-lightbox]");
      if (trigger) {
        openLightbox(filteredItems, Number(trigger.getAttribute("data-open-lightbox")));
      }
    });

    catalogGrid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const trigger = e.target.closest("[data-open-lightbox]");
        if (trigger) {
          e.preventDefault();
          openLightbox(filteredItems, Number(trigger.getAttribute("data-open-lightbox")));
        }
      }
    });

    // Escuchar cambios en tiempo real desde Firebase para que aparezcan en el celular y cualquier dispositivo
    if (dbRef) {
      dbRef.child("categoriesState").on("value", (snap) => {
        const val = snap.val();
        if (val) {
          catState = normalizeCatState(val);
          localStorage.setItem(CAT_STATE_KEY, JSON.stringify(catState));
          refreshAllViews();
        }
      });

      dbRef.child("productsState").on("value", (snap) => {
        const val = snap.val();
        if (val) {
          prodState = normalizeProdState(val);
          localStorage.setItem(PROD_STATE_KEY, JSON.stringify(prodState));
          refreshAllViews();
        }
      });
    }

    rebuildFilterTabs();
    syncAdminCategoryUI();
    renderCatalog();
  }

  // 8. Formulario de consulta personalizada -> WhatsApp (contacto.html)
  const quoteForm = document.getElementById("whatsapp-quote-form");
  if (quoteForm) {
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = quoteForm.querySelector("[name='nombre']").value.trim();
      const categoria = quoteForm.querySelector("[name='categoria']").value;
      const ocasion = quoteForm.querySelector("[name='ocasion']").value.trim();
      const mensaje = quoteForm.querySelector("[name='mensaje']").value.trim();

      let fullText = `Hola RegalArt, mi nombre es ${nombre}. Me gustaría solicitar información sobre encargo en la línea: ${categoria}.`;
      if (ocasion) fullText += ` Ocasión o referencia: ${ocasion}.`;
      if (mensaje) fullText += ` Detalles: ${mensaje}`;

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(fullText)}`, "_blank", "noopener");
    });
  }
});

  // 9. Panel de administración discreto (Categorías y Productos) en catalogo.html
  const openAdminBtn = document.getElementById("open-admin-panel-btn");
  const adminModal = document.getElementById("admin-panel-modal");
  const closeAdminBtn = document.getElementById("close-admin-panel-btn");
  const authForm = document.getElementById("admin-auth-form");
  const authInput = document.getElementById("admin-password-input");
  const authError = document.getElementById("admin-auth-error");
  const authStep = document.getElementById("admin-auth-step");
  const dashboardStep = document.getElementById("admin-dashboard-step");
  const statusFeedback = document.getElementById("admin-status-feedback");

  const ADMIN_PASS = "313162126";
  const EXTRA_CATS_KEY = "regalart_custom_categories_v1";
  const EXTRA_PRODS_KEY = "regalart_custom_products_v1";

  function showAdminFeedback(msg, isError = false) {
    if (!statusFeedback) return;
    statusFeedback.textContent = msg;
    statusFeedback.classList.toggle("error", Boolean(isError));
    statusFeedback.style.display = "block";
  }

  function openAdminModal() {
    if (!adminModal) return;
    adminModal.classList.add("open");
    adminModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (dashboardStep && dashboardStep.style.display !== "block") {
      setTimeout(() => authInput && authInput.focus(), 50);
    }
  }

  function closeAdminModal() {
    if (!adminModal) return;
    adminModal.classList.remove("open");
    adminModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (authError) authError.style.display = "none";
  }

  if (openAdminBtn) {
    openAdminBtn.addEventListener("click", openAdminModal);
  }
  if (closeAdminBtn) {
    closeAdminBtn.addEventListener("click", closeAdminModal);
  }
  if (adminModal) {
    adminModal.addEventListener("click", (e) => {
      if (e.target === adminModal) closeAdminModal();
    });
  }

  if (authForm) {
    authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if ((authInput ? authInput.value.trim() : "") === ADMIN_PASS) {
        if (authError) authError.style.display = "none";
        if (authStep) authStep.style.display = "none";
        if (dashboardStep) dashboardStep.style.display = "block";
        if (authInput) authInput.value = "";
        if (typeof window.__regalartSyncAdminCategories === "function") {
          window.__regalartSyncAdminCategories();
        }
      } else if (authError) {
        authError.style.display = "block";
      }
    });
  }

  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".admin-section").forEach((s) => s.classList.remove("active"));
      btn.classList.add("active");
      const targetId = btn.getAttribute("data-admin-tab");
      const sec = document.getElementById(targetId);
      if (sec) sec.classList.add("active");
      if (statusFeedback) statusFeedback.style.display = "none";
    });
  });
