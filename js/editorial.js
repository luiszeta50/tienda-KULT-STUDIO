document.addEventListener('DOMContentLoaded', () => {
    // 1. ATAJO DE TECLADO PARA BUSCADOR (Ctrl+K o Cmd+K)
    const searchInput = document.querySelector('.ed-search input');
    if (searchInput) {
        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                searchInput.focus();
            }
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && searchInput.value.trim() !== '') {
                const query = encodeURIComponent(searchInput.value.trim());
                window.location.href = `coleccion.html?buscar=${query}`;
            }
        });
    }

    // 2. SELECTOR DE MONEDA (COP / USD) CON MEMORIA EN NAVEGADOR
    const currButtons = document.querySelectorAll('.ed-curr-group button');
    if (currButtons.length > 0) {
        const savedCurrency = localStorage.getItem('kult_currency') || 'COP';

        const updateCurrencyUI = (selected) => {
            currButtons.forEach(btn => {
                const isSelected = btn.textContent.includes(selected);
                btn.className = isSelected ? 'ed-curr-active' : 'ed-curr-inactive';
            });
            localStorage.setItem('kult_currency', selected);
        };

        updateCurrencyUI(savedCurrency);

        currButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const currency = btn.textContent.includes('COP') ? 'COP' : 'USD';
                updateCurrencyUI(currency);
                // Evento personalizado por si tienes precios en la página que deban convertirse
                document.dispatchEvent(new CustomEvent('currencyChanged', { detail: currency }));
            });
        });
    }

    // 3. CONTADOR DE FAVORITOS (WISHLIST) INTERACTIVO
    const wishBtn = document.querySelector('.ed-wish-btn');
    const wishCount = document.querySelector('.ed-wish-count');
    if (wishBtn && wishCount) {
        let favorites = parseInt(localStorage.getItem('kult_wishlist_count')) || 0;
        wishCount.textContent = favorites;

        wishBtn.addEventListener('click', () => {
            favorites = favorites === 0 ? 1 : 0; // Alterna estado de ejemplo o abre modal
            wishCount.textContent = favorites;
            localStorage.setItem('kult_wishlist_count', favorites);
            wishBtn.style.transform = 'scale(1.15)';
            setTimeout(() => wishBtn.style.transform = 'scale(1)', 150);
        });
    }

    // 4. FILTROS DE LOOKS (PILLS)
    const lookPills = document.querySelectorAll('.ed-look-pills .ed-pill');
    lookPills.forEach(pill => {
        pill.addEventListener('click', () => {
            // Quitar clase active de todos y ponerla en el seleccionado
            lookPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            const filterText = pill.textContent.trim();

            // Si en el futuro agregas secciones con atributo data-look="LOOK 01", esto las filtra automáticamente
            const lookSections = document.querySelectorAll('[data-look]');
            if (lookSections.length > 0) {
                lookSections.forEach(section => {
                    if (filterText.includes('TODOS')) {
                        section.style.display = '';
                    } else {
                        const lookTag = section.getAttribute('data-look').toUpperCase();
                        section.style.display = filterText.includes(lookTag) ? '' : 'none';
                    }
                });
            }
        });
    });

    // 5. PAISAJE SONORO (AUDIO AMBIENTE INDUSTRIAL GENERADO POR WEB AUDIO API + ANIMACIÓN)
    const soundscape = document.querySelector('.ed-soundscape');
    if (soundscape) {
        const soundBars = soundscape.querySelectorAll('.ed-sound-bars span');
        const statusStrong = soundscape.querySelector('strong');
        const soundDot = soundscape.querySelector('.ed-sound-dot');

        let isPlaying = false; // Inicia en pausa por políticas de autoplay de navegadores
        let barInterval = null;
        let audioCtx = null;
        let masterGain = null;

        // Actualizar texto inicial a [PAUSADO] hasta que el usuario haga clic
        if (statusStrong) statusStrong.textContent = '[PAUSADO]';
        if (soundDot) soundDot.style.opacity = '0.3';

        const startIndustrialDrone = () => {
            if (!audioCtx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                audioCtx = new AudioContext();

                // Sintetizador ambiental oscuro (Drone grave brutalista)
                const osc1 = audioCtx.createOscillator();
                const osc2 = audioCtx.createOscillator();
                const filter = audioCtx.createBiquadFilter();
                masterGain = audioCtx.createGain();

                osc1.type = 'sawtooth';
                osc1.frequency.setValueAtTime(55, audioCtx.currentTime); // Nota La grave (A1)

                osc2.type = 'triangle';
                osc2.frequency.setValueAtTime(55.5, audioCtx.currentTime); // Ligero desafinado industrial

                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(140, audioCtx.currentTime);

                masterGain.gain.setValueAtTime(0.06, audioCtx.currentTime); // Volumen ambiental sutil

                osc1.connect(filter);
                osc2.connect(filter);
                filter.connect(masterGain);
                masterGain.connect(audioCtx.destination);

                osc1.start();
                osc2.start();
            } else if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
        };

        const stopIndustrialDrone = () => {
            if (audioCtx && audioCtx.state === 'running') {
                audioCtx.suspend();
            }
        };

        const toggleSoundscape = () => {
            isPlaying = !isPlaying;
            soundscape.style.cursor = 'pointer';

            if (isPlaying) {
                if (statusStrong) statusStrong.textContent = '[ACTIVO]';
                if (soundDot) soundDot.style.opacity = '1';
                startIndustrialDrone();

                // Animar las 4 barras de ecualizador
                barInterval = setInterval(() => {
                    soundBars.forEach(bar => {
                        const randomHeight = Math.floor(Math.random() * 12) + 4;
                        bar.style.height = `${randomHeight}px`;
                        bar.style.transition = 'height 0.15s ease';
                    });
                }, 180);
            } else {
                if (statusStrong) statusStrong.textContent = '[PAUSADO]';
                if (soundDot) soundDot.style.opacity = '0.3';
                stopIndustrialDrone();
                clearInterval(barInterval);

                // Restaurar alturas base
                const baseHeights = new Array(6, 12, 8, 10);
                soundBars.forEach((bar, index) => {
                    bar.style.height = `${baseHeights[index] || 6}px`;
                });

            }
        };

        soundscape.style.cursor = 'pointer';
        soundscape.title = 'Clic para activar/pausar audio ambiente';
        soundscape.addEventListener('click', toggleSoundscape);
    }
});
D









// ==========================================
// 6. SHOP LOOK: PINES INTERACTIVOS Y TARJETAS
// ==========================================
const lookSections = document.querySelectorAll('.shop-look-section');

lookSections.forEach(section => {
    const pinMarkers = section.querySelectorAll('.pin-marker');
    const pinTooltips = section.querySelectorAll('.pin-tooltip');
    const itemCards = section.querySelectorAll('.sl-item-card');

    // Función para resaltar un pin, su tooltip y su tarjeta correspondiente
    const activatePinItem = (index) => {
        // Limpiar estados activos previos
        pinMarkers.forEach(m => m.classList.remove('active'));
        pinTooltips.forEach(t => {
            t.style.opacity = '';
            t.style.visibility = '';
            t.classList.remove('active');
        });
        itemCards.forEach(c => c.classList.remove('featured'));

        // Activar los elementos seleccionados
        if (pinMarkers[index]) pinMarkers[index].classList.add('active');
        if (pinTooltips[index]) {
            pinTooltips[index].classList.add('active');
            pinTooltips[index].style.opacity = '1';
            pinTooltips[index].style.visibility = 'visible';
        }
        if (itemCards[index]) {
            itemCards[index].classList.add('featured');
        }
    };

    // Al pasar el mouse o hacer clic en un Pin de la foto
    pinMarkers.forEach((marker, index) => {
        marker.style.cursor = 'pointer';
        marker.addEventListener('mouseenter', () => activatePinItem(index));
        marker.addEventListener('click', () => activatePinItem(index));
    });

    // Al pasar el mouse o hacer clic en una Tarjeta de prenda a la derecha
    itemCards.forEach((card, index) => {
        card.style.cursor = 'pointer';
        card.addEventListener('mouseenter', () => activatePinItem(index));
        card.addEventListener('click', (e) => {
            // Evitar interferir si se hizo clic en un botón de talla
            if (!e.target.classList.contains('sl-size-chip')) {
                activatePinItem(index);
            }
        });
    });

    // 7. SELECCIÓN DE TALLAS (S, M, L, XL / 30, 32, 34)
    section.querySelectorAll('.sl-sizes').forEach(group => {
        const buttons = group.querySelectorAll('.sl-size-chip');
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    });

    // 8. BOTÓN "AÑADIR LOOK COMPLETO A LA BOLSA"
    const addLookBtn = section.querySelector('.sl-btn-add-look');
    if (addLookBtn) {
        // Quitamos el onclick inline para controlar el guardado antes de redirigir
        addLookBtn.removeAttribute('onclick');
        addLookBtn.addEventListener('click', () => {
            const lookTitle = section.querySelector('.sl-bd-title')?.textContent.trim() || 'LOOK 01';
            const lookItems = [];

            itemCards.forEach(card => {
                const name = card.querySelector('.sl-item-name')?.textContent.trim();
                const priceText = card.querySelector('.sl-item-price')?.textContent.trim();
                const activeSize = card.querySelector('.sl-size-chip.active')?.textContent.trim()
                    || card.querySelector('.sl-one-size')?.textContent.trim()
                    || 'ÚNICA';
                lookItems.push({ name, price: priceText, size: activeSize });
            });

            // Guardar el pack en localStorage para que CarritoyCheckout.html pueda leerlo
            const currentCart = JSON.parse(localStorage.getItem('kult_cart')) || [];
            currentCart.push({
                type: 'PACK_LOOK',
                look: lookTitle,
                items: lookItems,
                total: section.querySelector('.sl-pack-price strong')?.textContent.trim()
            });
            localStorage.setItem('kult_cart', JSON.stringify(currentCart));

            // Actualizar contador visual de la bolsa en el navbar
            const bagCountEl = document.querySelector('.ed-bag-count');
            if (bagCountEl) {
                const currentCount = parseInt(bagCountEl.textContent) || 0;
                const newCount = currentCount + lookItems.length;
                bagCountEl.textContent = newCount < 10 ? `0${newCount}` : newCount;
            }

            // Feedback visual rápido antes de ir al carrito
            const btnSpan = addLookBtn.querySelector('span');
            if (btnSpan) btnSpan.textContent = '✓ LOOK AÑADIDO A LA BOLSA...';

            setTimeout(() => {
                window.location.href = 'CarritoyCheckout.html';
            }, 500);
        });
    }
});

// ==========================================
// 9. CONVERSIÓN AUTOMÁTICA COP ($) <-> USD
// ==========================================
const EXCHANGE_RATE_USD = 4200; // Tasa aproximada COP a USD
const priceElements = document.querySelectorAll('.sl-item-price, .sl-pack-price strong, .pin-tooltip-title');

// Guardar textos originales en COP para poder volver a ellos sin perder formato
priceElements.forEach(el => {
    el.setAttribute('data-cop-text', el.textContent);
});

const convertPrices = (currency) => {
    priceElements.forEach(el => {
        const originalText = el.getAttribute('data-cop-text');
        if (currency === 'COP') {
            el.textContent = originalText;
        } else {
            // Reemplaza valores tipo "$139.000 COP" por su equivalente en USD
            el.textContent = originalText.replace(/\$([\d.]+)\s*COP/g, (_, numStr) => {
                const copValue = parseInt(numStr.replace(/\./g, ''), 10);
                const usdValue = Math.round(copValue / EXCHANGE_RATE_USD);
                return `$${usdValue} USD`;
            });
        }
    });
};

// Escuchar el evento del selector de moneda del Navbar
document.addEventListener('currencyChanged', (e) => convertPrices(e.detail));
// Aplicar si el usuario ya tenía seleccionado USD
if (localStorage.getItem('kult_currency') === 'USD') {
    convertPrices('USD');
}
