document.addEventListener("DOMContentLoaded", () => {
    // 1. ATAJO DE TECLADO ⌘K / CTRL+K PARA EL BUSCADOR
    const searchInput = document.getElementById("kult-search-input");

    document.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            if (searchInput) searchInput.focus();
        }
    });

    if (searchInput) {
        searchInput.addEventListener("input", filtrarNovedades);
    }

    // 2. SELECTOR DE MONEDA (COP / USD)
    const currButtons = document.querySelectorAll(".curr-opt");
    let monedaActual = localStorage.getItem("kult_currency") || "COP";

    function aplicarMonedaUI() {
        currButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.curr === monedaActual);
        });
    }

    currButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            monedaActual = btn.dataset.curr;
            localStorage.setItem("kult_currency", monedaActual);
            aplicarMonedaUI();
        });
    });

    aplicarMonedaUI();

    // 3. FILTROS POR CATEGORÍA DE LANZAMIENTO (PILLS)
    const filterPills = document.querySelectorAll(".nv-pill");

    filterPills.forEach((pill) => {
        pill.addEventListener("click", () => {
            filterPills.forEach((p) => p.classList.remove("active"));
            pill.classList.add("active");
            filtrarNovedades();
        });
    });

    // 4. FILTRO POR TALLA (S, M, L, XL, XXL)
    const sizeButtons = document.querySelectorAll(".size-btn");

    sizeButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            sizeButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            filtrarNovedades();
        });
    });

    // 5. ORDENAMIENTO (SELECT #novedades-sort)
    const sortSelect = document.getElementById("novedades-sort");

    if (sortSelect) {
        sortSelect.addEventListener("change", () => {
            const grid = document.querySelector(".novedades-grid");
            if (!grid) return;

            const cards = Array.from(grid.children);
            const criterio = sortSelect.value;

            cards.sort((a, b) => {
                const precioA = parseFloat(a.dataset.precio || 0);
                const precioB = parseFloat(b.dataset.precio || 0);
                const ordenA = parseInt(a.dataset.orden || 0, 10);
                const ordenB = parseInt(b.dataset.orden || 0, 10);

                if (criterio === "menor-precio") return precioA - precioB;
                if (criterio === "mayor-precio") return precioB - precioA;
                return ordenA - ordenB;
            });

            cards.forEach((card) => grid.appendChild(card));
        });
    }

    // 6. FUNCIÓN MAESTRA DE FILTRADO (PARA CUANDO AGREGUES EL GRID DE PRODUCTOS)
    function filtrarNovedades() {
        const cards = document.querySelectorAll(".novedad-card");
        if (cards.length === 0) return;

        const texto = searchInput ? searchInput.value.toLowerCase().trim() : "";
        const categoriaActiva = document.querySelector(".nv-pill.active")?.dataset.filter || "todos";
        const tallaActiva = document.querySelector(".size-btn.active")?.dataset.size || "";

        let visibles = 0;

        cards.forEach((card) => {
            const nombre = (card.dataset.nombre || card.textContent).toLowerCase();
            const categoria = card.dataset.categoria || "";
            const tallas = (card.dataset.tallas || "").split(",");

            const matchTexto = nombre.includes(texto);
            const matchCategoria = categoriaActiva === "todos" || categoria === categoriaActiva;
            const matchTalla = !tallaActiva || tallas.includes(tallaActiva);

            if (matchTexto && matchCategoria && matchTalla) {
                card.style.display = "";
                visibles++;
            } else {
                card.style.display = "none";
            }
        });

        const stockCounter = document.getElementById("stock-count-num");
        if (stockCounter) {
            stockCounter.textContent = String(visibles).padStart(2, "0");
        }
    }

    // 7. BADGES DE FAVORITOS Y CARRITO
    const wishBadge = document.querySelector(".kult-wish-badge");
    const cartCount = document.querySelector(".kult-cart-count");
    const favoritos = JSON.parse(localStorage.getItem("kult_favoritos")) || [];
    const carrito = JSON.parse(localStorage.getItem("kult_carrito")) || [];

    if (wishBadge) wishBadge.textContent = favoritos.length;
    if (cartCount && carrito.length > 0) {
        const total = carrito.reduce((sum, item) => sum + (item.cantidad || 1), 0);
        cartCount.textContent = String(total).padStart(2, "0");
    }
});











// ==========================================
// 8. INTERACCIÓN DE LAS TARJETAS DE PRODUCTO
// ==========================================
const novedadCards = document.querySelectorAll(".novedad-card");
const TASA_USD = 4200;

// Actualizar precios de las tarjetas al cambiar moneda (COP <-> USD)
function actualizarPreciosTarjetas() {
    const currActiva = localStorage.getItem("kult_currency") || "COP";
    novedadCards.forEach((card) => {
        const precioCop = parseFloat(card.dataset.precio || 0);
        const valEl = card.querySelector(".nv-price-val");
        const currEl = card.querySelector(".nv-price-curr");
        if (!valEl || !currEl || !precioCop) return;

        if (currActiva === "COP") {
            valEl.textContent = `$${precioCop.toLocaleString("es-CO")}`;
            currEl.textContent = "COP";
        } else {
            valEl.textContent = `$${(precioCop / TASA_USD).toFixed(2)}`;
            currEl.textContent = "USD";
        }
    });
}

document.querySelectorAll(".curr-opt").forEach((btn) => {
    btn.addEventListener("click", actualizarPreciosTarjetas);
});
actualizarPreciosTarjetas();

// Favoritos (corazón ♡) y guardado de producto al dar clic en "COMPRAR AHORA"
let listaFavoritos = JSON.parse(localStorage.getItem("kult_favoritos")) || [];

novedadCards.forEach((card) => {
    const sku = card.dataset.sku;
    const heartBtn = card.querySelector(".nv-wish-icon");
    const buyBtn = card.querySelector(".nv-buy-btn");

    if (heartBtn) {
        if (listaFavoritos.includes(sku)) {
            heartBtn.classList.add("active");
            heartBtn.innerHTML = "&#9829;";
        }

        heartBtn.addEventListener("click", () => {
            if (listaFavoritos.includes(sku)) {
                listaFavoritos = listaFavoritos.filter((item) => item !== sku);
                heartBtn.classList.remove("active");
                heartBtn.innerHTML = "&#9825;";
            } else {
                listaFavoritos.push(sku);
                heartBtn.classList.add("active");
                heartBtn.innerHTML = "&#9829;";
            }
            localStorage.setItem("kult_favoritos", JSON.stringify(listaFavoritos));
            if (wishBadge) wishBadge.textContent = listaFavoritos.length;
        });
    }

    if (buyBtn) {
        buyBtn.addEventListener("click", () => {
            const producto = {
                sku: sku,
                nombre: card.querySelector(".nv-title")?.textContent.trim() || "",
                descripcion: card.querySelector(".nv-desc")?.textContent.trim() || "",
                precioCop: parseFloat(card.dataset.precio || 0),
                tallas: card.dataset.tallas || "",
                imagen: card.querySelector("img")?.getAttribute("src") || ""
            };
            localStorage.setItem("kult_producto_actual", JSON.stringify(producto));
        });
    }
});









document.addEventListener("DOMContentLoaded", () => {
    // 1. Datos iniciales de las referencias del DROP 05 // CYBER-DISTORTION
    let inventarioDrop = [
        { ref: "LAB-05-01", nombre: "M-01 TACTICAL SHELL", categoria: "CHAQUETAS", precioCOP: 480000, stock: 15, estado: "DISPONIBLE" },
        { ref: "LAB-05-02", nombre: "CHALECO MODULAR V2", categoria: "CHALECOS", precioCOP: 340000, stock: 8, estado: "DISPONIBLE" },
        { ref: "LAB-05-03", nombre: "BOMBER REVERSIBLE TÉRMICA", categoria: "CHAQUETAS", precioCOP: 420000, stock: 3, estado: "STOCK BAJO" },
        { ref: "LAB-05-04", nombre: "DENIM PIGMENTO CERÁMICO", categoria: "PANTALONES", precioCOP: 310000, stock: 20, estado: "DISPONIBLE" },
        { ref: "LAB-05-05", nombre: "CARGO TECH DISTORTION", categoria: "PANTALONES", precioCOP: 295000, stock: 0, estado: "AGOTADO" }
    ];

    let cuposVIP = 184;
    const maxCupos = 300;

    // Elementos del DOM (si los conectas en tablero.html)
    const tablaBody = document.getElementById("tablaInventario");
    const buscadorInput = document.getElementById("buscadorRef");
    const kpiStockTotal = document.getElementById("kpiStockTotal");
    const kpiValorTotal = document.getElementById("kpiValorTotal");
    const kpiCupos = document.getElementById("kpiCupos");
    const btnSumarCupo = document.getElementById("btnSumarCupo");

    // Formateador de moneda colombiana (COP)
    const formatoCOP = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });

    // 2. Renderizar tabla y actualizar KPIs
    function renderizarTablero(filtro = "") {
        if (!tablaBody) return;
        tablaBody.innerHTML = "";

        const filtrados = inventarioDrop.filter(item =>
            item.nombre.toLowerCase().includes(filtro.toLowerCase()) ||
            item.ref.toLowerCase().includes(filtro.toLowerCase())
        );

        filtrados.forEach((item, index) => {
            const claseBadge = item.stock === 0 ? "low" : (item.stock <= 5 ? "low" : "active");
            const textoEstado = item.stock === 0 ? "AGOTADO" : (item.stock <= 5 ? "STOCK BAJO" : "ACTIVO");

            const fila = document.createElement("tr");
            fila.innerHTML = `
                <td>${item.ref}</td>
                <td>${item.nombre}</td>
                <td>${item.categoria}</td>
                <td>${formatoCOP.format(item.precioCOP)}</td>
                <td><strong>${item.stock}</strong> uds</td>
                <td><span class="badge ${claseBadge}">${textoEstado}</span></td>
                <td>
                    <button class="btn-outline" onclick="cambiarStock(${index}, -1)">-1</button>
                    <button class="btn-outline" onclick="cambiarStock(${index}, 1)">+1</button>
                </td>
            `;
            tablaBody.appendChild(fila);
        });

        actualizarKPIs();
    }

    // 3. Calcular totales en tiempo real
    function actualizarKPIs() {
        const totalUnidades = inventarioDrop.reduce((acc, item) => acc + item.stock, 0);
        const valorInventario = inventarioDrop.reduce((acc, item) => acc + (item.stock * item.precioCOP), 0);

        if (kpiStockTotal) kpiStockTotal.textContent = `${totalUnidades} UDS`;
        if (kpiValorTotal) kpiValorTotal.textContent = formatoCOP.format(valorInventario);
        if (kpiCupos) kpiCupos.textContent = `${cuposVIP} / ${maxCupos}`;
    }

    // 4. Función global para modificar stock desde los botones de la tabla
    window.cambiarStock = (index, delta) => {
        const nuevoStock = inventarioDrop[index].stock + delta;
        if (nuevoStock >= 0) {
            inventarioDrop[index].stock = nuevoStock;
            renderizarTablero(buscadorInput ? buscadorInput.value : "");
        }
    };

    // 5. Evento de búsqueda en vivo
    if (buscadorInput) {
        buscadorInput.addEventListener("input", (e) => {
            renderizarTablero(e.target.value);
        });
    }

    // 6. Simular nuevo registro de acceso prioritario VIP
    if (btnSumarCupo) {
        btnSumarCupo.addEventListener("click", () => {
            if (cuposVIP < maxCupos) {
                cuposVIP++;
                actualizarKPIs();
            } else {
                alert("Límite de 300 cupos VIP alcanzado.");
            }
        });
    }

    // Inicializar vista
    renderizarTablero();
});











// =========================================================
// INTERACTIVIDAD SECCIÓN DE GARANTÍAS Y BENEFICIOS
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
    const guaranteeCards = document.querySelectorAll(".guarantee-card");

    const detallesGarantia = {
        envios: "COBERTURA NACIONAL: Despachos el mismo día para pedidos antes de las 2:00 PM COT.",
        cambios: "PROTOCOLO DE CAMBIO: Tienes 30 días calendario desde la entrega para solicitar cambio de talla sin costo.",
        pagos: "PASARELA CIFRADA: Aprobación inmediata vía PSE, Nequi, Daviplata y crédito ADDI hasta 3 cuotas sin interés.",
        gramaje: "CALIDAD LAB: Algodón 100% peinado de alto gramaje con proceso de pre-encogimiento industrial."
    };

    // Animación de entrada suave al aparecer en pantalla
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, idx) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = "1";
                    entry.target.style.transform = "translateY(0)";
                }, idx * 100);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    guaranteeCards.forEach((card) => {
        card.style.opacity = "0";
        card.style.transform = "translateY(15px)";
        card.style.transition = "opacity 0.4s ease, transform 0.4s ease, border-color 0.25s ease";
        observer.observe(card);

        // Mostrar detalle al hacer clic
        card.addEventListener("click", () => {
            const key = card.getAttribute("data-info");
            if (detallesGarantia[key]) {
                alert(detallesGarantia[key]);
            }
        });
    });
});










// =========================================================
// FORMULARIO DE ACCESO VIP (+57 COLOMBIA)
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
    const vipForm = document.getElementById("vipForm");
    const vipPhoneInput = document.getElementById("vipPhoneInput");
    const vipFeedback = document.getElementById("vipFeedback");
    const btnVipSubmit = document.getElementById("btnVipSubmit");

    if (!vipForm || !vipPhoneInput) return;

    // Permitir únicamente números en el campo celular
    vipPhoneInput.addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/\D/g, "");
    });

    vipForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const numero = vipPhoneInput.value.trim();

        // Validar 10 dígitos de celular en Colombia (ej. 3001234567)
        if (numero.length !== 10 || !numero.startsWith("3")) {
            vipFeedback.style.color = "#ff3b30";
            vipFeedback.textContent = "[ERROR]: Ingresa un número celular válido de Colombia (10 dígitos, ej. 3001234567).";
            return;
        }

        // Confirmación exitosa
        vipFeedback.style.color = "#ccff00";
        vipFeedback.textContent = `[ACCESO CONCEDIDO]: El número +57 ${numero} ha sido registrado en la lista prioritaria.`;

        btnVipSubmit.textContent = "REGISTRADO ✓";
        btnVipSubmit.style.backgroundColor = "#ffffff";
        vipPhoneInput.value = "";
        vipPhoneInput.disabled = true;
        btnVipSubmit.disabled = true;
    });
});









// =========================================================
// SUSCRIPCIÓN POR CORREO EN EL FOOTER (EARLY ACCESS)
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
    const footerEmailForm = document.getElementById("footerEmailForm");
    const footerEmailInput = document.getElementById("footerEmailInput");
    const footerEmailFeedback = document.getElementById("footerEmailFeedback");
    const btnFooterAccess = document.getElementById("btnFooterAccess");

    if (!footerEmailForm || !footerEmailInput) return;

    footerEmailForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = footerEmailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            footerEmailFeedback.style.color = "#ff3b30";
            footerEmailFeedback.textContent = "[ERROR]: Ingresa un correo electrónico válido.";
            return;
        }

        footerEmailFeedback.style.color = "#ccff00";
        footerEmailFeedback.textContent = `[PROTOCOLO ACTIVO]: Acceso prioritario enviado a ${email}.`;
        btnFooterAccess.textContent = "SUSCRITO ✓";
        btnFooterAccess.style.backgroundColor = "#ffffff";
        footerEmailInput.value = "";
        footerEmailInput.disabled = true;
        btnFooterAccess.disabled = true;
    });
});
