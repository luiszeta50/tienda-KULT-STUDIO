document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // 1. ATAJO DE TECLADO Y BUSCADOR (⌘K / CTRL+K)
    // ==========================================
    const searchInput = document.getElementById("kult-search-input");

    document.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            if (searchInput) searchInput.focus();
        }
    });

    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const termino = e.target.value.toLowerCase().trim();
            filtrarProductos(termino, obtenerCategoriaActiva());
        });
    }

    // ==========================================
    // 2. SELECTOR DE MONEDA (COP <-> USD)
    // ==========================================
    const currBtn = document.querySelector(".kult-curr-btn");
    let monedaActual = localStorage.getItem("kult_currency") || "COP";
    const TASA_CAMBIO = 4200; // 1 USD ≈ 4200 COP

    if (currBtn) {
        currBtn.textContent = monedaActual;
        currBtn.addEventListener("click", () => {
            monedaActual = monedaActual === "COP" ? "USD" : "COP";
            currBtn.textContent = monedaActual;
            localStorage.setItem("kult_currency", monedaActual);
            actualizarPreciosEnPantalla();
        });
    }

    function actualizarPreciosEnPantalla() {
        const precios = document.querySelectorAll("[data-precio-cop]");
        precios.forEach((el) => {
            const valorCop = parseFloat(el.getAttribute("data-precio-cop"));
            if (monedaActual === "COP") {
                el.textContent = `$${valorCop.toLocaleString("es-CO")} COP`;
            } else {
                const valorUsd = (valorCop / TASA_CAMBIO).toFixed(2);
                el.textContent = `$${valorUsd} USD`;
            }
        });
    }

    // ==========================================
    // 3. FAVORITOS (WISHLIST) Y CONTADOR DE CARRITO
    // ==========================================
    const wishBtn = document.querySelector(".kult-wish-btn");
    const wishBadge = document.querySelector(".kult-wish-badge");
    const cartCountBadge = document.querySelector(".kult-cart-count");

    let favoritos = JSON.parse(localStorage.getItem("kult_favoritos")) || [];
    let carrito = JSON.parse(localStorage.getItem("kult_carrito")) || [];

    function actualizarBadges() {
        if (wishBadge) {
            wishBadge.textContent = favoritos.length;
        }
        if (cartCountBadge && carrito.length > 0) {
            const totalItems = carrito.reduce((acc, item) => acc + (item.cantidad || 1), 0);
            cartCountBadge.textContent = String(totalItems).padStart(2, "0");
        }
    }

    if (wishBtn) {
        wishBtn.addEventListener("click", () => {
            alert(`Tienes ${favoritos.length} prenda(s) guardada(s) en favoritos.`);
        });
    }

    actualizarBadges();

    // ==========================================
    // 4. FILTROS POR TÉCNICA GRÁFICA (PILLS)
    // ==========================================
    const pillButtons = document.querySelectorAll(".category-pills .pill-btn");

    function obtenerCategoriaActiva() {
        const activa = document.querySelector(".category-pills .pill-btn.active");
        return activa ? activa.textContent.trim().toUpperCase() : "TODAS";
    }

    pillButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            pillButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            const categoria = btn.textContent.trim().toUpperCase();
            const termino = searchInput ? searchInput.value.toLowerCase().trim() : "";
            filtrarProductos(termino, categoria);
        });
    });

    function filtrarProductos(termino, categoria) {
        // Selecciona las tarjetas de producto si ya las agregaste más abajo en tu HTML
        const productos = document.querySelectorAll(".product-card, .grafica-item");
        if (productos.length === 0) return;

        let visibles = 0;

        productos.forEach((card) => {
            const titulo = (card.dataset.nombre || card.textContent).toLowerCase();
            const tecnica = (card.dataset.tecnica || "").toUpperCase();

            const coincideTexto = titulo.includes(termino);
            const coincideCategoria =
                categoria.startsWith("TODAS") ||
                tecnica.includes(categoria) ||
                categoria.includes(tecnica);

            if (coincideTexto && coincideCategoria) {
                card.style.display = "";
                visibles++;
            } else {
                card.style.display = "none";
            }
        });

        const availText = document.querySelector(".avail-indicator span:last-child");
        if (availText) {
            availText.textContent = `${visibles} PIEZAS DISPONIBLES EN COLOMBIA`;
        }
    }

    // ==========================================
    // 5. ORDENAMIENTO (SELECT #graficas-sort)
    // ==========================================
    const sortSelect = document.getElementById("graficas-sort");

    if (sortSelect) {
        sortSelect.addEventListener("change", (e) => {
            const criterio = e.target.value;
            const contenedor = document.querySelector(".graficas-grid, .products-grid");
            if (!contenedor) return;

            const tarjetas = Array.from(contenedor.children);

            tarjetas.sort((a, b) => {
                const precioA = parseFloat(a.dataset.precio || 0);
                const precioB = parseFloat(b.dataset.precio || 0);
                const idA = parseInt(a.dataset.id || 0, 10);
                const idB = parseInt(b.dataset.id || 0, 10);

                if (criterio === "menor-precio") return precioA - precioB;
                if (criterio === "mayor-precio") return precioB - precioA;
                return idB - idA; // "recientes" por defecto
            });

            tarjetas.forEach((card) => contenedor.appendChild(card));
        });
    }

    // ==========================================
    // 6. ANIMACIÓN SUTIL AL HACER SCROLL (ANATOMY CARDS)
    // ==========================================
    const anatomyCards = document.querySelectorAll(".anatomy-card");
    if ("IntersectionObserver" in window && anatomyCards.length > 0) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = "1";
                        entry.target.style.transform = "translateY(0)";
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15 }
        );

        anatomyCards.forEach((card) => {
            card.style.opacity = "0";
            card.style.transform = "translateY(16px)";
            card.style.transition = "opacity 0.5s ease, transform 0.5s ease";
            observer.observe(card);
        });
    }
});











document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // 1. SELECTORES DEL DOM
    // ==========================================
    const searchInput = document.getElementById("kult-search-input");
    const currBtn = document.querySelector(".kult-curr-btn");
    const archCurrencyText = document.querySelector(".archivados-currency span");
    const wishBtn = document.querySelector(".kult-wish-btn");
    const wishBadge = document.querySelector(".kult-wish-badge");
    const cartCountBadge = document.querySelector(".kult-cart-count");

    const pillButtons = document.querySelectorAll(".category-pills .pill-btn");
    const sortSelect = document.getElementById("graficas-sort");
    const archivadosGrid = document.querySelector(".archivados-grid");
    const archCards = Array.from(document.querySelectorAll(".arch-card"));

    const availIndicator = document.querySelector(".avail-indicator span:last-child");
    const archivadosCount = document.querySelector(".archivados-count");

    // Guardar el orden original y el precio numérico base en COP de cada tarjeta
    archCards.forEach((card, index) => {
        card.dataset.orderIndex = index;
        const priceEl = card.querySelector(".arch-price-val");
        if (priceEl) {
            // Extrae solo los dígitos de "$239.000 COP" -> 239000
            const rawDigits = priceEl.textContent.replace(/[^\d]/g, "");
            card.dataset.precioCop = rawDigits || "0";
        }
    });

    // ==========================================
    // 2. ATAJO DE TECLADO Y BUSCADOR (⌘K / CTRL+K)
    // ==========================================
    document.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            if (searchInput) searchInput.focus();
        }
    });

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            aplicarFiltros();
        });
    }

    // ==========================================
    // 3. SELECTOR DE MONEDA (COP <-> USD)
    // ==========================================
    let monedaActual = localStorage.getItem("kult_currency") || "COP";
    const TASA_CAMBIO = 4200; // 1 USD ≈ 4.200 COP

    function actualizarMonedaUI() {
        if (currBtn) currBtn.textContent = monedaActual;
        if (archCurrencyText) {
            archCurrencyText.textContent = monedaActual === "COP" ? "COP ($)" : "USD ($)";
        }

        archCards.forEach((card) => {
            const priceEl = card.querySelector(".arch-price-val");
            const valorCop = parseFloat(card.dataset.precioCop || 0);
            if (!priceEl || !valorCop) return;

            if (monedaActual === "COP") {
                priceEl.textContent = `$${valorCop.toLocaleString("es-CO")} COP`;
            } else {
                const valorUsd = (valorCop / TASA_CAMBIO).toFixed(2);
                priceEl.textContent = `$${valorUsd} USD`;
            }
        });
    }

    if (currBtn) {
        currBtn.addEventListener("click", () => {
            monedaActual = monedaActual === "COP" ? "USD" : "COP";
            localStorage.setItem("kult_currency", monedaActual);
            actualizarMonedaUI();
        });
    }

    actualizarMonedaUI();

    // ==========================================
    // 4. FILTROS POR TÉCNICA GRÁFICA + BÚSQUEDA
    // ==========================================
    function obtenerCategoriaActiva() {
        const activa = document.querySelector(".category-pills .pill-btn.active");
        return activa ? activa.textContent.trim().toUpperCase() : "TODAS";
    }

    pillButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            pillButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            aplicarFiltros();
        });
    });

    function aplicarFiltros() {
        const termino = searchInput ? searchInput.value.toLowerCase().trim() : "";
        const categoria = obtenerCategoriaActiva();
        let visibles = 0;

        archCards.forEach((card) => {
            const titulo = (card.querySelector(".arch-title")?.textContent || "").toLowerCase();
            const desc = (card.querySelector(".arch-desc")?.textContent || "").toLowerCase();
            const sku = (card.querySelector(".arch-sku")?.textContent || "").toLowerCase();
            const textoCompleto = `${titulo} ${desc} ${sku}`;

            // Etiquetas técnicas de la tarjeta (badge superior + tag inferior + descripción)
            const topBadge = (card.querySelector(".arch-top-badge")?.textContent || "").toUpperCase();
            const techTag = (card.querySelector(".arch-tag-tech")?.textContent || "").toUpperCase();
            const infoTecnica = `${topBadge} ${techTag} ${desc.toUpperCase()} ${titulo.toUpperCase()}`;

            const coincideTexto = textoCompleto.includes(termino);
            let coincideCategoria = false;

            if (categoria.startsWith("TODAS")) {
                coincideCategoria = true;
            } else if (categoria.includes("PUFF")) {
                coincideCategoria = infoTecnica.includes("PUFF");
            } else if (categoria.includes("ACID")) {
                coincideCategoria = infoTecnica.includes("ACID") || infoTecnica.includes("ÁCIDO");
            } else if (categoria.includes("CIBERN")) {
                coincideCategoria =
                    infoTecnica.includes("CIBER") ||
                    infoTecnica.includes("CYBER") ||
                    infoTecnica.includes("NEO-TOKYO");
            } else if (categoria.includes("TIPOGRAF")) {
                coincideCategoria = infoTecnica.includes("TIPOGRAF");
            } else {
                coincideCategoria = infoTecnica.includes(categoria);
            }

            if (coincideTexto && coincideCategoria) {
                card.style.display = "";
                visibles++;
            } else {
                card.style.display = "none";
            }
        });

        // Actualizar contadores visuales en pantalla
        const numFormateado = String(visibles).padStart(2, "0");
        if (archivadosCount) {
            archivadosCount.textContent = `(${numFormateado} DISPONIBLES DE 18)`;
        }
        if (availIndicator) {
            availIndicator.textContent = `${visibles} PIEZAS DISPONIBLES EN COLOMBIA`;
        }
    }

    // ==========================================
    // 5. ORDENAMIENTO (SELECT #graficas-sort)
    // ==========================================
    if (sortSelect && archivadosGrid) {
        sortSelect.addEventListener("change", (e) => {
            const criterio = e.target.value;
            const tarjetasOrdenadas = [...archCards];

            tarjetasOrdenadas.sort((a, b) => {
                const precioA = parseFloat(a.dataset.precioCop || 0);
                const precioB = parseFloat(b.dataset.precioCop || 0);
                const ordenOriginalA = parseInt(a.dataset.orderIndex || 0, 10);
                const ordenOriginalB = parseInt(b.dataset.orderIndex || 0, 10);

                if (criterio === "menor-precio") return precioA - precioB;
                if (criterio === "mayor-precio") return precioB - precioA;
                return ordenOriginalA - ordenOriginalB; // "recientes"
            });

            tarjetasOrdenadas.forEach((card) => archivadosGrid.appendChild(card));
        });
    }

    // ==========================================
    // 6. GUARDAR PRODUCTO SELECCIONADO AL HACER CLIC EN "COMPRAR AHORA"
    // ==========================================
    archCards.forEach((card) => {
        const buyBtn = card.querySelector(".arch-btn-buy");
        if (!buyBtn) return;

        buyBtn.addEventListener("click", () => {
            const productoSeleccionado = {
                sku: card.querySelector(".arch-sku")?.textContent.replace("SKU:", "").trim() || "",
                nombre: card.querySelector(".arch-title")?.textContent.trim() || "",
                descripcion: card.querySelector(".arch-desc")?.textContent.trim() || "",
                precioCop: parseFloat(card.dataset.precioCop || 0),
                gsm: card.querySelector(".arch-tag-gsm")?.textContent.trim() || "",
                tecnica: card.querySelector(".arch-tag-tech")?.textContent.trim() || "",
                badge: card.querySelector(".arch-top-badge")?.textContent.trim() || "",
                imagen: card.querySelector("img")?.getAttribute("src") || ""
            };

            localStorage.setItem("kult_producto_actual", JSON.stringify(productoSeleccionado));
        });
    });

    // ==========================================
    // 7. BADGES DE FAVORITOS Y CARRITO
    // ==========================================
    const favoritos = JSON.parse(localStorage.getItem("kult_favoritos")) || [];
    const carrito = JSON.parse(localStorage.getItem("kult_carrito")) || [];

    if (wishBadge) wishBadge.textContent = favoritos.length;
    if (cartCountBadge && carrito.length > 0) {
        const totalItems = carrito.reduce((acc, item) => acc + (item.cantidad || 1), 0);
        cartCountBadge.textContent = String(totalItems).padStart(2, "0");
    }

    if (wishBtn) {
        wishBtn.addEventListener("click", () => {
            alert(`Tienes ${favoritos.length} prenda(s) guardada(s) en favoritos.`);
        });
    }
});











// ==========================================
// 6. MACRO ARCHIVE // DETALLES (LUPA + VISOR MODAL)
// ==========================================
const macroCards = Array.from(document.querySelectorAll(".macro-card"));

if (macroCards.length > 0) {
    // 1. Efecto lupa al pasar el mouse sobre .macro-img-box
    macroCards.forEach((card) => {
        const imgBox = card.querySelector(".macro-img-box");
        const img = imgBox?.querySelector("img");
        if (!imgBox || !img) return;

        imgBox.style.overflow = "hidden";
        imgBox.style.cursor = "zoom-in";
        img.style.transition = "transform 0.2s ease-out";

        imgBox.addEventListener("mousemove", (e) => {
            const rect = imgBox.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            img.style.transformOrigin = `${x}% ${y}%`;
            img.style.transform = "scale(1.6)";
        });

        imgBox.addEventListener("mouseleave", () => {
            img.style.transformOrigin = "center center";
            img.style.transform = "scale(1)";
        });
    });

    // 2. Modal visor macro al hacer clic en una tarjeta
    const modal = document.createElement("div");
    modal.id = "kult-macro-modal";
    modal.style.cssText = `
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(8, 8, 8, 0.92); backdrop-filter: blur(8px);
        display: none; align-items: center; justify-content: center;
        padding: 24px;
    `;

    modal.innerHTML = `
        <div style="
            max-width: 760px; width: 100%; background: #111;
            border: 1px solid #2a2a2a; padding: 20px; position: relative;
            box-shadow: 0 25px 60px rgba(0,0,0,0.85);
        ">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                <span id="macro-modal-code" class="mono" style="color:#b8ff00; font-size:12px; letter-spacing:1px;"></span>
                <button id="macro-modal-close" type="button" class="mono" style="
                    background:transparent; border:1px solid #333; color:#fff;
                    padding:4px 10px; cursor:pointer; font-size:12px;
                ">CERRAR [ESC]</button>
            </div>

            <div style="width:100%; max-height:65vh; overflow:hidden; background:#090909; border:1px solid #222; display:flex; justify-content:center;">
                <img id="macro-modal-img" src="" alt="" style="width:100%; height:auto; max-height:65vh; object-fit:contain;">
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px; gap:12px; flex-wrap:wrap;">
                <p id="macro-modal-desc" style="color:#ccc; font-size:14px; margin:0;"></p>
                <div style="display:flex; gap:8px;">
                    <button id="macro-modal-prev" type="button" class="mono" style="
                        background:#1a1a1a; border:1px solid #333; color:#fff;
                        padding:8px 14px; cursor:pointer; font-size:12px;
                    ">&larr; ANTERIOR</button>
                    <button id="macro-modal-next" type="button" class="mono" style="
                        background:#1a1a1a; border:1px solid #333; color:#fff;
                        padding:8px 14px; cursor:pointer; font-size:12px;
                    ">SIGUIENTE &rarr;</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    const modalImg = modal.querySelector("#macro-modal-img");
    const modalCode = modal.querySelector("#macro-modal-code");
    const modalDesc = modal.querySelector("#macro-modal-desc");
    const btnClose = modal.querySelector("#macro-modal-close");
    const btnPrev = modal.querySelector("#macro-modal-prev");
    const btnNext = modal.querySelector("#macro-modal-next");

    let indiceActual = 0;

    function abrirMacroModal(indice) {
        indiceActual = (indice + macroCards.length) % macroCards.length;
        const tarjeta = macroCards[indiceActual];
        const img = tarjeta.querySelector("img");
        const code = tarjeta.querySelector(".macro-code")?.textContent || "";
        const desc = tarjeta.querySelector(".macro-desc")?.textContent || "";

        modalImg.src = img ? img.src : "";
        modalImg.alt = img ? img.alt : code;
        modalCode.textContent = `[SPECIMEN ZOOM] // ${code}`;
        modalDesc.textContent = desc;
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
    }

    function cerrarMacroModal() {
        modal.style.display = "none";
        document.body.style.overflow = "";
    }

    macroCards.forEach((card, idx) => {
        card.addEventListener("click", () => abrirMacroModal(idx));
    });

    btnClose.addEventListener("click", cerrarMacroModal);
    btnPrev.addEventListener("click", () => abrirMacroModal(indiceActual - 1));
    btnNext.addEventListener("click", () => abrirMacroModal(indiceActual + 1));

    modal.addEventListener("click", (e) => {
        if (e.target === modal) cerrarMacroModal();
    });

    document.addEventListener("keydown", (e) => {
        if (modal.style.display !== "flex") return;
        if (e.key === "Escape") cerrarMacroModal();
        if (e.key === "ArrowLeft") abrirMacroModal(indiceActual - 1);
        if (e.key === "ArrowRight") abrirMacroModal(indiceActual + 1);
    });
}
