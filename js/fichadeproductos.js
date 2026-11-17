document.addEventListener("DOMContentLoaded", () => {
    console.log("=========================================");
    console.log("🛰️ KULT STUDIO // Ficha de Producto Cargada.");
    console.log("=========================================");

    // =========================================================================
    // 1. GALERÍA DE IMÁGENES: INTERCAMBIO POR MINIATURAS
    // =========================================================================
    const mainImage = document.querySelector(".main-image");
    const thumbnails = document.querySelectorAll(".thumbnail-box");

    if (mainImage && thumbnails.length > 0) {
        // Marcamos la primera miniatura como activa por defecto
        thumbnails[0].classList.add("border-neon");

        thumbnails.forEach(thumb => {
            const img = thumb.querySelector("img");

            if (img) {
                thumb.addEventListener("click", () => {
                    // 1. Intercambiar la ruta de la imagen principal
                    mainImage.src = img.src;
                    mainImage.alt = img.alt;

                    // 2. Limpiar bordes activos previos de todas las miniaturas
                    thumbnails.forEach(t => {
                        t.style.borderColor = "var(--border-zinc, #27272a)";
                        t.classList.remove("border-neon");
                    });

                    // 3. Resaltar la miniatura seleccionada
                    thumb.style.borderColor = "#CCFF00";
                    thumb.classList.add("border-neon");

                    console.log(`GALERÍA // Imagen principal actualizada: ${img.alt}`);
                });
            }
        });
    }

    // =========================================================================
    // 2. SELECTOR DE TALLAS INTERACTIVO
    // =========================================================================
    const sizeBoxes = document.querySelectorAll(".size-box");
    const labelTallaSeleccionada = document.querySelector(".size-header span span");

    if (sizeBoxes.length > 0) {
        sizeBoxes.forEach(box => {
            // Ignorar clics si la talla está deshabilitada (por si añades clases disabled en el futuro)
            if (box.classList.contains("disabled")) return;

            box.addEventListener("click", () => {
                // 1. Remover estado activo de las demás cajas de talla
                sizeBoxes.forEach(b => b.classList.remove("active"));

                // 2. Añadir estado activo a la caja seleccionada
                box.classList.add("active");

                // 3. Actualizar dinámicamente el texto de la cabecera
                if (labelTallaSeleccionada) {
                    labelTallaSeleccionada.textContent = box.textContent.trim();
                }

                console.log(`PRODUCTO // Talla seleccionada: ${box.textContent.trim()}`);
            });
        });
    }

    // =========================================================================
    // 3. CONTROL DE FLECHAS DINÁMICAS EN LOS ACORDEONES (DETAILS)
    // =========================================================================
    const accordionItems = document.querySelectorAll(".accordion-item");

    accordionItems.forEach(item => {
        const summaryText = item.querySelector("summary span");

        if (summaryText) {
            item.addEventListener("toggle", () => {
                let textoActual = summaryText.textContent;

                if (item.open) {
                    // Si se abre, cambiamos la flecha a ▲
                    summaryText.textContent = textoActual.replace("▼", "▲");
                } else {
                    // Si se cierra, cambiamos la flecha a ▼
                    summaryText.textContent = textoActual.replace("▲", "▼");
                }
            });
        }
    });

    // =========================================================================
    // 4. ACCIÓN: BOTÓN AGREGAR AL CARRITO
    // =========================================================================
    const btnAddCart = document.querySelector(".btn-add-cart");
    if (btnAddCart) {
        btnAddCart.addEventListener("click", () => {
            const tallaActiva = document.querySelector(".size-box.active")?.textContent.trim() || "L";

            console.log("=========================================");
            console.log("🛒 CARRITO // Transmisión de Orden...");
            console.log(`ARTÍCULO: NEO-TOKYO HEAVYWEIGHT TEE`);
            console.log(`TALLA SELECCIONADA: ${tallaActiva}`);
            console.log("=========================================");

            alert(`AÑADIDO // Camiseta Neo-Tokyo (Talla ${tallaActiva}) agregada al carrito.`);
        });
    }
});











document.addEventListener("DOMContentLoaded", () => {
    // =========================================================================
    // 1. GALERÍA DE IMÁGENES: INTERCAMBIO DIRECTO
    // =========================================================================
    const mainImage = document.querySelector(".main-image");
    const thumbnails = document.querySelectorAll(".thumbnail-box");

    if (mainImage && thumbnails.length > 0) {
        thumbnails.forEach(thumb => {
            const img = thumb.querySelector("img");
            if (img) {
                thumb.addEventListener("click", () => {
                    // Cambia la imagen principal de inmediato sin efectos
                    mainImage.src = img.src;
                    mainImage.alt = img.alt;
                });
            }
        });
    }

    // =========================================================================
    // 2. SELECTOR DE TALLAS (ACTUALIZACIÓN DE TEXTO)
    // =========================================================================
    const sizeBoxes = document.querySelectorAll(".size-box");
    const labelTallaSeleccionada = document.querySelector(".size-header span span");

    if (sizeBoxes.length > 0) {
        sizeBoxes.forEach(box => {
            if (box.classList.contains("disabled")) return;

            box.addEventListener("click", () => {
                // Intercambia la clase activa de forma estática
                sizeBoxes.forEach(b => b.classList.remove("active"));
                box.classList.add("active");

                // Modifica el texto indicador
                if (labelTallaSeleccionada) {
                    labelTallaSeleccionada.textContent = box.textContent.trim();
                }
            });
        });
    }

    // =========================================================================
    // 3. CAMBIO DE ICONOS EN LOS ACORDEONES (DETAILS)
    // =========================================================================
    const accordionItems = document.querySelectorAll(".accordion-item");

    accordionItems.forEach(item => {
        const summaryText = item.querySelector("summary span");
        if (summaryText) {
            item.addEventListener("toggle", () => {
                let textoActual = summaryText.textContent;
                if (item.open) {
                    summaryText.textContent = textoActual.replace("▼", "▲");
                } else {
                    summaryText.textContent = textoActual.replace("▲", "▼");
                }
            });
        }
    });

    // =========================================================================
    // 4. ACCIÓN: AGREGAR AL CARRITO DE COMPRAS
    // =========================================================================
    const btnAddCart = document.querySelector(".btn-add-cart");
    if (btnAddCart) {
        btnAddCart.addEventListener("click", () => {
            const tallaActiva = document.querySelector(".size-box.active")?.textContent.trim() || "L";
            alert(`AÑADIDO // Camiseta Neo-Tokyo (Talla ${tallaActiva}) agregada al carrito.`);
        });
    }

    // =========================================================================
    // 5. MÓDULO: COMPLETA LA PINTA (AGREGAR ACCESORIOS)
    // =========================================================================
    const lookButtons = document.querySelectorAll(".button-add-look");
    lookButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const itemName = btn.getAttribute("data-item");
            // Cambia el texto del botón al hacer click de forma instantánea
            btn.textContent = "✓ AÑADIDO AL LOOK";
        });
    });

    // =========================================================================
    // 6. FORMULARIO DE SUSCRIPCIÓN (NEWSLETTER DROP 05)
    // =========================================================================
    const subscriberForm = document.getElementById("subscriberForm");
    if (subscriberForm) {
        subscriberForm.addEventListener("submit", (e) => {
            e.preventDefault();
            alert("ACCESO ASIGNADO // Tu llave de entrada anticipada fue enviada al correo.");
            subscriberForm.reset();
        });
    }
});
