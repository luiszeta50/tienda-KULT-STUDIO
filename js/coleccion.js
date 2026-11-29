/**
 * KULT STUDIO // LAB - Lógica de Barra Superior y Navbar
 */
document.addEventListener('DOMContentLoaded', () => {
    // 1. ATAJO DE TECLADO PARA EL BUSCADOR (⌘K o Ctrl+K)
    const searchInput = document.querySelector('.kult-search-wrap input');

    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (searchInput) {
                searchInput.focus();
            }
        }
        // Limpiar búsqueda al presionar Escape
        if (e.key === 'Escape' && document.activeElement === searchInput) {
            searchInput.blur();
        }
    });

    // Evento al presionar Enter en el buscador
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    // Dispara un evento personalizado para que tu catálogo lo escuche
                    document.dispatchEvent(new CustomEvent('kult:search', { detail: { query } }));
                    console.log(`Buscando: ${query}`);
                }
            }
        });
    }

    // 2. SELECTOR DE DIVISA (COP / USD / EUR)
    const currBtn = document.querySelector('.kult-curr-btn');
    const currencies = ['COP', 'USD', 'EUR'];
    let currentCurrIndex = 0;

    // Cargar divisa guardada si existe
    const savedCurrency = localStorage.getItem('kult_currency');
    if (savedCurrency && currencies.includes(savedCurrency)) {
        currentCurrIndex = currencies.indexOf(savedCurrency);
        if (currBtn) currBtn.textContent = savedCurrency;
    }

    if (currBtn) {
        currBtn.addEventListener('click', () => {
            currentCurrIndex = (currentCurrIndex + 1) % currencies.length;
            const selectedCurrency = currencies[currentCurrIndex];
            currBtn.textContent = selectedCurrency;
            localStorage.setItem('kult_currency', selectedCurrency);

            // Dispara evento global para actualizar precios en la página
            document.dispatchEvent(new CustomEvent('kult:currencyChange', {
                detail: { currency: selectedCurrency }
            }));
        });
    }

    // 3. ACTUALIZACIÓN DE CONTADORES (FAVORITOS Y CARRITO)
    const wishBadge = document.querySelector('.kult-wish-badge');
    const cartCount = document.querySelector('.kult-cart-count');

    function updateNavbarBadges() {
        const wishlist = JSON.parse(localStorage.getItem('kult_wishlist')) || [];
        const cart = JSON.parse(localStorage.getItem('kult_cart')) || [];

        if (wishBadge) {
            wishBadge.textContent = wishlist.length;
        }

        if (cartCount) {
            // Suma las cantidades de todos los productos en el carrito
            const totalItems = cart.reduce((acc, item) => acc + (item.quantity || 1), 0);
            // Formatea a 2 dígitos (ej. 02)
            cartCount.textContent = totalItems.toString().padStart(2, '0');
        }
    }

    // Inicializar contadores al cargar y escuchar cambios desde otros scripts
    updateNavbarBadges();
    window.addEventListener('storage', updateNavbarBadges);
    document.addEventListener('kult:updateBadges', updateNavbarBadges);

    // 4. ESTADO ACTIVO AUTOMÁTICO EN EL MENÚ
    const navLinks = document.querySelectorAll('.kult-nav-menu a');
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';

    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath) {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        }
    });

    // 5. EFECTO SCROLL EN NAVBAR (OPCIONAL)
    const navbar = document.querySelector('.kult-navbar');
    window.addEventListener('scroll', () => {
        if (!navbar) return;
        if (window.scrollY > 40) {
            navbar.classList.add('is-scrolled');
        } else {
            navbar.classList.remove('is-scrolled');
        }
    });
});











/**
 * KULT STUDIO // LAB - Lógica del Encabezado de Catálogo (Colección)
 */
document.addEventListener('DOMContentLoaded', () => {
    const sortSelect = document.getElementById('kult-catalog-sort');
    const activeCountSpan = document.querySelector('.kult-active-box span');
    const catalogTitle = document.querySelector('.kult-catalog-title');

    // 1. CONTROL DE ORDENAMIENTO (SELECT)
    if (sortSelect) {
        // Recuperar el último orden seleccionado en la sesión (opcional)
        const savedSort = sessionStorage.getItem('kult_catalog_sort');
        if (savedSort) {
            sortSelect.value = savedSort;
        }

        sortSelect.addEventListener('change', (e) => {
            const selectedOrder = e.target.value;
            sessionStorage.setItem('kult_catalog_sort', selectedOrder);

            // Avisa a la grilla de productos que debe reordenarse
            document.dispatchEvent(new CustomEvent('kult:sortChange', {
                detail: { order: selectedOrder }
            }));
        });
    }

    // 2. ACTUALIZACIÓN DINÁMICA DEL CONTADOR DE PRODUCTOS
    // Escucha cuando la grilla de productos filtra o carga prendas
    document.addEventListener('kult:productsUpdated', (e) => {
        if (!activeCountSpan) return;
        const count = e.detail?.count ?? 0;
        const label = count === 1 ? 'PRODUCTO DISPONIBLE' : 'PRODUCTOS DISPONIBLES';
        activeCountSpan.textContent = `${count} ${label}`;
    });

    // 3. SINCRONIZACIÓN CON EL BUSCADOR DEL NAVBAR
    // Si el usuario busca algo en el navbar, actualiza el título del catálogo
    document.addEventListener('kult:search', (e) => {
        const query = e.detail?.query;
        if (!catalogTitle) return;

        if (query) {
            catalogTitle.innerHTML = `RESULTADOS DE BÚSQUEDA:<br>"${query.toUpperCase()}"`;
        } else {
            // Restaurar título original si se limpia la búsqueda
            catalogTitle.innerHTML = `COLECCIÓN / CAMISETAS GRÁFICAS &amp;<br>OVERSIZED`;
        }
    });

    // 4. LEER PARÁMETROS DE LA URL (Ej: coleccion.html?categoria=oversized)
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('categoria');

    if (categoryParam && catalogTitle) {
        const formattedCat = categoryParam.toUpperCase();
        catalogTitle.innerHTML = `COLECCIÓN / ${formattedCat}`;

        // Notifica a la grilla para que filtre automáticamente al cargar
        document.dispatchEvent(new CustomEvent('kult:filterCategory', {
            detail: { category: categoryParam.toLowerCase() }
        }));
    }
});










/**
 * KULT STUDIO // LAB - Lógica de Filtros Laterales y Chips Activos
 */
document.addEventListener('DOMContentLoaded', () => {
    const clearBtn = document.querySelector('.kult-btn-clear');
    const checkItems = document.querySelectorAll('.kult-check-item');
    const sizeBtns = document.querySelectorAll('.kult-size-btn');
    const activeFiltersBar = document.querySelector('.kult-active-filters-bar');

    // Estado centralizado de los filtros
    let filterState = {
        checks: [],
        sizes: [],
        colors: [],
        status: null
    };

    // 1. LEER ESTADO INICIAL DESDE EL HTML
    function initFiltersFromDOM() {
        filterState = { checks: [], sizes: [], colors: [], status: null };

        // Leer checkboxes y radios activos
        checkItems.forEach(item => {
            const box = item.querySelector('.kult-box-check');
            const radio = item.querySelector('.kult-radio-dot');
            const swatch = item.querySelector('.kult-color-swatch');
            const labelText = item.querySelector('.kult-check-left').textContent.trim();

            if (box && box.classList.contains('active')) {
                filterState.checks.push(labelText);
            }
            if (swatch && swatch.classList.contains('active')) {
                filterState.colors.push(labelText);
            }
            if (radio && radio.classList.contains('active')) {
                filterState.status = labelText;
            }
        });

        // Leer tallas activas
        sizeBtns.forEach(btn => {
            if (btn.classList.contains('active')) {
                filterState.sizes.push(btn.textContent.trim());
            }
        });

        renderActiveChips();
    }

    // 2. EVENTOS EN CHECKBOXES, COLORES Y RADIOS
    checkItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const box = item.querySelector('.kult-box-check');
            const radio = item.querySelector('.kult-radio-dot');
            const swatch = item.querySelector('.kult-color-swatch');

            // Si es checkbox normal
            if (box) {
                box.classList.toggle('active');
            }

            // Si es selector de color
            if (swatch) {
                swatch.classList.toggle('active');
                item.classList.toggle('is-selected');
            }

            // Si es radio button (solo 1 activo a la vez)
            if (radio) {
                const group = item.closest('.kult-check-list');
                group.querySelectorAll('.kult-radio-dot').forEach(r => r.classList.remove('active'));
                radio.classList.add('active');
            }

            syncAndEmit();
        });
    });

    // 3. EVENTOS EN BOTONES DE TALLA (XS, S, M, L, XL, XXL)
    sizeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
            syncAndEmit();
        });
    });

    // 4. RENDERIZAR BARRA DE CHIPS ACTIVOS ("FILTROS ACTIVOS:")
    function renderActiveChips() {
        if (!activeFiltersBar) return;

        // Limpiar chips anteriores dejando solo la etiqueta principal
        activeFiltersBar.innerHTML = '<span class="kult-af-label">FILTROS ACTIVOS:</span>';

        let hasFilters = false;

        // Chips de checkboxes y colores
        [...filterState.checks, ...filterState.colors].forEach(label => {
            hasFilters = true;
            const chip = createChipElement(label.toUpperCase(), () => {
                // Desmarcar en el sidebar al hacer clic en la '×'
                checkItems.forEach(item => {
                    if (item.querySelector('.kult-check-left').textContent.trim() === label) {
                        item.querySelector('.kult-box-check')?.classList.remove('active');
                        item.querySelector('.kult-color-swatch')?.classList.remove('active');
                        item.classList.remove('is-selected');
                    }
                });
                syncAndEmit();
            });
            activeFiltersBar.appendChild(chip);
        });

        // Chip agrupado de tallas (Ej: "TALLAS: S, M, L")
        if (filterState.sizes.length > 0) {
            hasFilters = true;
            const sizeChip = createChipElement(`TALLAS: ${filterState.sizes.join(', ')}`, () => {
                sizeBtns.forEach(btn => btn.classList.remove('active'));
                syncAndEmit();
            });
            activeFiltersBar.appendChild(sizeChip);
        }

        // Ocultar barra si no hay ningún filtro seleccionado
        activeFiltersBar.style.display = hasFilters ? 'flex' : 'none';
    }

    // Helper para construir cada etiqueta <span class="kult-af-chip">
    function createChipElement(text, onRemove) {
        const span = document.createElement('span');
        span.className = 'kult-af-chip';
        span.innerHTML = `${text} <button type="button" title="Quitar filtro">×</button>`;
        span.querySelector('button').addEventListener('click', onRemove);
        return span;
    }

    // 5. BOTÓN [LIMPIAR] TODO
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            document.querySelectorAll('.kult-box-check, .kult-color-swatch, .kult-size-btn')
                .forEach(el => el.classList.remove('active'));

            document.querySelectorAll('.kult-check-item')
                .forEach(el => el.classList.remove('is-selected'));

            // Mantener el primer radio activo por defecto ("En Stock")
            const radios = document.querySelectorAll('.kult-radio-dot');
            radios.forEach((r, idx) => r.classList.toggle('active', idx === 0));

            syncAndEmit();
        });
    }

    // Sincroniza el estado, dibuja los chips y avisa a las tarjetas de productos
    function syncAndEmit() {
        initFiltersFromDOM();
        document.dispatchEvent(new CustomEvent('kult:filtersChanged', {
            detail: { ...filterState }
        }));
    }

    // Inicializar al cargar la página
    initFiltersFromDOM();
});














