document.addEventListener('DOMContentLoaded', () => {
    // 1. SELECCIÓN DE MÉTODO DE ENVÍO (Estándar Gratis vs Courier Express $18.000)
    const shippingMethods = document.querySelectorAll('.shipping-method');
    let shippingCost = 0;

    shippingMethods.forEach(method => {
        method.style.cursor = 'pointer';
        method.addEventListener('click', () => {
            shippingMethods.forEach(m => m.classList.remove('active'));
            method.classList.add('active');

            const priceEl = method.querySelector('.method-price');
            if (priceEl) {
                const rawPrice = priceEl.textContent.replace(/[^\d]/g, '');
                shippingCost = parseInt(rawPrice, 10) || 0;
            } else {
                shippingCost = 0;
            }

            // Notificar al resumen del pedido (columna derecha) si existe
            document.dispatchEvent(new CustomEvent('shippingUpdated', { detail: shippingCost }));
        });
    });

    // 2. PESTAÑAS DE MEDIOS DE PAGO (PSE, Tarjetas, Nequi, Addi)
    const paymentTabs = document.querySelectorAll('.payment-tabs .tab-btn');
    const paymentGrid = document.querySelector('.form-section-card:nth-of-type(4) .form-grid')
        || document.querySelectorAll('.form-section-card .form-grid')[1];
    const paymentDisclaimer = document.querySelector('.payment-disclaimer span');

    // Guardamos el formulario original de tarjeta para restaurarlo al volver a "Tarjetas Cr/Db"
    const originalCardHTML = paymentGrid ? paymentGrid.innerHTML : '';

    paymentTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            paymentTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const method = tab.textContent.trim();
            if (!paymentGrid) return;

            if (method.includes('Tarjetas')) {
                paymentGrid.innerHTML = originalCardHTML;
                if (paymentDisclaimer) {
                    paymentDisclaimer.textContent = '⚡ Paga en 3 cuotas mensuales de $146.400 COP sin interés ni papeleos.';
                }
            } else if (method.includes('PSE')) {
                paymentGrid.innerHTML = `
                    <div class="input-wrapper full-width">
                        <label>Selecciona tu Banco (PSE Colombia)</label>
                        <input type="text" value="Bancolombia S.A." placeholder="Ej. Bancolombia, Davivienda, Banco de Bogotá">
                    </div>
                    <div class="input-wrapper">
                        <label>Tipo de Persona</label>
                        <input type="text" value="Persona Natural" readonly>
                    </div>
                    <div class="input-wrapper">
                        <label>Número de Documento (CC / CE)</label>
                        <input type="text" value="1020789456" placeholder="Documento del titular">
                    </div>
                `;
                if (paymentDisclaimer) {
                    paymentDisclaimer.textContent = '🔒 Serás redirigido de forma segura a la sucursal virtual de tu banco.';
                }
            } else if (method.includes('Nequi')) {
                paymentGrid.innerHTML = `
                    <div class="input-wrapper full-width">
                        <label>Número Celular Asociado a Nequi / Daviplata</label>
                        <input type="tel" value="+57 310 448 2090" placeholder="300 000 0000">
                    </div>
                `;
                if (paymentDisclaimer) {
                    paymentDisclaimer.textContent = '📱 Recibirás una notificación push en tu app para aprobar el pago al instante.';
                }
            } else if (method.includes('Addi')) {
                paymentGrid.innerHTML = `
                    <div class="input-wrapper">
                        <label>Cédula de Ciudadanía</label>
                        <input type="text" value="1020789456" placeholder="Número de cédula">
                    </div>
                    <div class="input-wrapper">
                        <label>WhatsApp Registrado en Addi</label>
                        <input type="tel" value="+57 310 448 2090" placeholder="300 000 0000">
                    </div>
                `;
                if (paymentDisclaimer) {
                    paymentDisclaimer.textContent = '⚡ 0% de interés pagando en 3 cuotas con Addi. Aprobación en segundos.';
                }
            }
        });
    });

    // 3. BOTONES DE PAGO RÁPIDO EXPRESS (Apple Pay, G-Pay, PayPal)
    const expressButtons = document.querySelectorAll('.btn-express');
    expressButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const provider = btn.textContent.trim();
            btn.textContent = `✓ Conectando con ${provider}...`;
            btn.style.borderColor = '#c3ff00';
            btn.style.color = '#c3ff00';

            setTimeout(() => {
                alert(`Pasarela Express (${provider}) lista para confirmar tu pedido KULT STUDIO.`);
                btn.textContent = provider;
            }, 600);
        });
    });

    // 4. FORMATEO AUTOMÁTICO DE TARJETA Y FECHA (MM/AA)
    document.addEventListener('input', (e) => {
        if (e.target.placeholder === '0000 0000 0000 0000') {
            let digits = e.target.value.replace(/\D/g, '').substring(0, 16);
            e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
        }
        if (e.target.placeholder === 'MM/AA') {
            let val = e.target.value.replace(/\D/g, '').substring(0, 4);
            if (val.length >= 3) {
                e.target.value = `${val.slice(0, 2)}/${val.slice(2)}`;
            } else {
                e.target.value = val;
            }
        }
    });

    // 5. SINCRONIZAR CONTADOR DEL CARRITO DESDE LOCALSTORAGE (SI VIENE DEL EDITORIAL)
    const cartCountEl = document.querySelector('.cart-count');
    const savedCart = JSON.parse(localStorage.getItem('kult_cart')) || [];
    if (cartCountEl && savedCart.length > 0) {
        let totalItems = 0;
        savedCart.forEach(entry => {
            totalItems += entry.items ? entry.items.length : 1;
        });
        if (totalItems > 0) {
            cartCountEl.textContent = totalItems < 10 ? `0${totalItems}` : totalItems;
        }
    }
});

// Función global para el botón [EDITAR] de tu columna derecha
function kultResetCart() {
    if (confirm('¿Deseas vaciar o reiniciar los artículos del carrito?')) {
        localStorage.removeItem('kult_cart');
        const container = document.getElementById('kult-items-container');
        const badge = document.getElementById('kult-count-badge');
        if (container) {
            container.innerHTML = '<p style="color:#888; font-size:12px; padding:20px 0;">Tu bolsa está vacía. Regresa a la colección para añadir prendas.</p>';
        }
        if (badge) badge.textContent = '0 ARTÍCULOS';
    }
}











// ==========================================
// FOOTER: SUSCRIPCIÓN A DROP 05 (ACCESS KEY)
// ==========================================
function kultHandleDropKey(e) {
    e.preventDefault();
    const input = document.getElementById('kult-drop-email');
    const btn = e.target.querySelector('.kult-f-nl-btn');

    if (input && input.value.trim()) {
        const email = input.value.trim().toUpperCase();

        // Guardar el correo en localStorage
        localStorage.setItem('kult_drop05_subscriber', email);

        // Feedback visual directo en el botón y el input
        if (btn) {
            const originalText = btn.textContent;
            btn.textContent = 'KEY SENT ✓';
            btn.style.backgroundColor = '#ffffff';

            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.backgroundColor = '';
            }, 2500);
        }

        alert('ACCESS KEY ENVIADA A: ' + email);
        input.value = '';
    }
}









// ==========================================
// RESUMEN DEL PEDIDO: CANTIDADES, CUPONES Y TOTALES
// ==========================================
const kultCartState = {
    items: {
        1: { price: 249000, qty: 1, active: true },
        2: { price: 239000, qty: 1, active: true }
    },
    couponCode: 'STREET10',
    discountRate: 0.10, // 10% inicial por STREET10
    shippingCost: 0
};

// Cupones válidos de la tienda
const VALID_COUPONS = {
    'STREET10': 0.10,
    'KULT15': 0.15,
    'DROP04': 0.20
};

// Formateador de pesos colombianos ($249.000 COP)
function formatCOP(amount) {
    return '$' + Math.round(amount).toLocaleString('es-CO') + ' COP';
}

// Recalcula subtotal, descuento, IVA incluido, envío y total final
function kultRecalculateSummary() {
    let subtotal = 0;
    let totalItems = 0;

    Object.keys(kultCartState.items).forEach(id => {
        const item = kultCartState.items[id];
        if (item.active) {
            subtotal += item.price * item.qty;
            totalItems += item.qty;

            // Actualizar precio individual de la tarjeta si cambia cantidad
            const cardPriceEl = document.querySelector(`#kult-card-${id} .kult-item-price`);
            if (cardPriceEl) {
                cardPriceEl.textContent = formatCOP(item.price * item.qty);
            }
        }
    });

    const discountAmount = subtotal * kultCartState.discountRate;
    const afterDiscount = subtotal - discountAmount;
    const finalTotal = afterDiscount + kultCartState.shippingCost;
    // IVA 19% incluido sobre el valor neto
    const includedIva = afterDiscount - (afterDiscount / 1.19);

    // Actualizar textos en el HTML
    const subtotalEl = document.getElementById('kult-subtotal');
    const discountValEl = document.getElementById('kult-discount-val');
    const taxesEl = document.getElementById('kult-taxes');
    const badgeEl = document.getElementById('kult-count-badge');
    const headerCartCount = document.querySelector('.cart-count');

    if (subtotalEl) subtotalEl.textContent = formatCOP(subtotal);
    if (discountValEl) {
        discountValEl.textContent = discountAmount > 0 ? `-${formatCOP(discountAmount)}` : '$0 COP';
    }
    if (taxesEl) taxesEl.textContent = formatCOP(includedIva);

    // Actualizar contadores de artículos
    if (badgeEl) {
        badgeEl.textContent = `${totalItems} ${totalItems === 1 ? 'ARTÍCULO' : 'ARTÍCULOS'}`;
    }
    if (headerCartCount) {
        headerCartCount.textContent = totalItems < 10 ? `0${totalItems}` : totalItems;
    }

    // Si tienes un elemento de total final más abajo (ej. #kult-total o .kult-total-price), lo actualiza
    const totalEl = document.getElementById('kult-total') || document.querySelector('.kult-total-val, .kult-total-price');
    if (totalEl) totalEl.textContent = formatCOP(finalTotal);
}

// 1. SUMAR O RESTAR CANTIDAD (+ / -)
function kultStepQty(id, delta) {
    const item = kultCartState.items[id];
    if (!item || !item.active) return;

    const newQty = item.qty + delta;
    if (newQty < 1) return; // Mínimo 1 unidad (para eliminar se usa la X)

    item.qty = newQty;
    const qtyEl = document.getElementById(`kult-qty-${id}`);
    if (qtyEl) qtyEl.textContent = newQty;

    kultRecalculateSummary();
}

// 2. ELIMINAR UN PRODUCTO CON LA "✕"
function kultRemoveCard(id) {
    const item = kultCartState.items[id];
    if (!item) return;

    item.active = false;
    item.qty = 0;

    const card = document.getElementById(`kult-card-${id}`);
    if (card) {
        card.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
        card.style.opacity = '0';
        card.style.transform = 'translateX(10px)';
        setTimeout(() => card.remove(), 200);
    }

    kultRecalculateSummary();
}

// 3. APLICAR CUPÓN DE DESCUENTO
function kultApplyCoupon() {
    const input = document.getElementById('kult-coupon-input');
    const banner = document.getElementById('kult-coupon-banner');
    const bannerText = document.getElementById('kult-coupon-text');
    const discountLabel = document.getElementById('kult-discount-label');

    if (!input) return;
    const code = input.value.trim().toUpperCase();

    if (VALID_COUPONS[code]) {
        kultCartState.couponCode = code;
        kultCartState.discountRate = VALID_COUPONS[code];
        const percent = Math.round(kultCartState.discountRate * 100);

        if (banner) banner.style.display = 'flex';
        if (bannerText) bannerText.textContent = `☑ CÓDIGO ACTIVO: ${code} (-${percent}% EXTRA DROP)`;
        if (discountLabel) discountLabel.textContent = `🏷 DESCUENTO '${code}' (-${percent}%)`;

        kultRecalculateSummary();
    } else {
        alert('Código no válido. Prueba con: STREET10, KULT15 o DROP04');
    }
}

// 4. QUITAR CUPÓN DE DESCUENTO
function kultRemoveCoupon() {
    const banner = document.getElementById('kult-coupon-banner');
    const discountLabel = document.getElementById('kult-discount-label');
    const input = document.getElementById('kult-coupon-input');

    kultCartState.couponCode = '';
    kultCartState.discountRate = 0;

    if (banner) banner.style.display = 'none';
    if (discountLabel) discountLabel.textContent = '🏷 DESCUENTO APLICADO (0%)';
    if (input) input.value = '';

    kultRecalculateSummary();
}

// 5. ESCUCHAR SI EL USUARIO CAMBIA EL MÉTODO DE ENVÍO EN LA COLUMNA IZQUIERDA
document.addEventListener('shippingUpdated', (e) => {
    kultCartState.shippingCost = e.detail || 0;

    // Actualizar fila de envío en el desglose
    const breakdownRows = document.querySelectorAll('.kult-breakdown .kult-row');
    breakdownRows.forEach(row => {
        if (row.textContent.includes('ENVÍO')) {
            const labelSpan = row.children[0];
            const valueSpan = row.children[1];
            if (kultCartState.shippingCost > 0) {
                labelSpan.textContent = 'COURIER EXPRESS PRIORITARIO';
                valueSpan.textContent = formatCOP(kultCartState.shippingCost);
                valueSpan.classList.remove('kult-text-neon');
            } else {
                labelSpan.textContent = 'ENVÍO ESTÁNDAR NACIONAL';
                valueSpan.textContent = 'GRATIS';
                valueSpan.classList.add('kult-text-neon');
            }
        }
    });

    kultRecalculateSummary();
});







// Reemplaza la función kultRecalculateSummary() en js/carritoycheckout.js con esta:
function kultRecalculateSummary() {
    let subtotal = 0;
    let totalItems = 0;

    Object.keys(kultCartState.items).forEach(id => {
        const item = kultCartState.items[id];
        if (item.active) {
            subtotal += item.price * item.qty;
            totalItems += item.qty;

            const cardPriceEl = document.querySelector(`#kult-card-${id} .kult-item-price`);
            if (cardPriceEl) {
                cardPriceEl.textContent = formatCOP(item.price * item.qty);
            }
        }
    });

    const discountAmount = subtotal * kultCartState.discountRate;
    const afterDiscount = subtotal - discountAmount;
    const finalTotal = afterDiscount + kultCartState.shippingCost;
    const includedIva = afterDiscount - (afterDiscount / 1.19);
    const installmentVal = finalTotal / 3;

    // Actualizar desglose
    const subtotalEl = document.getElementById('kult-subtotal');
    const discountValEl = document.getElementById('kult-discount-val');
    const taxesEl = document.getElementById('kult-taxes');
    const badgeEl = document.getElementById('kult-count-badge');
    const headerCartCount = document.querySelector('.cart-count');

    if (subtotalEl) subtotalEl.textContent = formatCOP(subtotal);
    if (discountValEl) {
        discountValEl.textContent = discountAmount > 0 ? `-${formatCOP(discountAmount)}` : '$0 COP';
    }
    if (taxesEl) taxesEl.textContent = formatCOP(includedIva);

    if (badgeEl) {
        badgeEl.textContent = `${totalItems} ${totalItems === 1 ? 'ARTÍCULO' : 'ARTÍCULOS'}`;
    }
    if (headerCartCount) {
        headerCartCount.textContent = totalItems < 10 ? `0${totalItems}` : totalItems;
    }

    // Actualizar TOTAL FINAL (#kult-total-main), cuotas ADDI (#kult-installments) y BOTÓN PAGAR (#kult-btn-text)
    const totalMainEl = document.getElementById('kult-total-main');
    const installmentsEl = document.getElementById('kult-installments');
    const btnTextEl = document.getElementById('kult-btn-text');

    const formattedNumber = '$' + Math.round(finalTotal).toLocaleString('es-CO');
    const formattedFull = formatCOP(finalTotal);

    if (totalMainEl) totalMainEl.textContent = formattedNumber;
    if (installmentsEl) {
        installmentsEl.textContent = `O 3 CUOTAS DE ${formatCOP(installmentVal)} CON ADDI`;
    }
    if (btnTextEl) {
        btnTextEl.innerHTML = `FINALIZAR COMPRA /<br>PAGAR PEDIDO (${formattedFull})`;
    }
}

// Función para procesar el botón FINALIZAR COMPRA / PAGAR PEDIDO
function kultProcessCheckout() {
    const totalEl = document.getElementById('kult-total-main');
    const btn = document.querySelector('.kult-btn-checkout');
    const btnText = document.getElementById('kult-btn-text');
    const totalStr = totalEl ? totalEl.innerText : '$0';

    if (totalStr === '$0') {
        alert('Tu bolsa está vacía. Agrega al menos una prenda antes de finalizar la compra.');
        return;
    }

    if (btn && btnText) {
        btn.disabled = true;
        btn.style.opacity = '0.8';
        btnText.innerHTML = 'VERIFICANDO STOCK Y<br>PROCESANDO PAGO...';

        setTimeout(() => {
            // Actualizar indicador de pasos arriba a "03 Confirmación"
            const steps = document.querySelectorAll('.steps-indicator span');
            steps.forEach(s => s.classList.remove('active-step'));
            if (steps[2]) steps[2].classList.add('active-step');

            alert(`✓ ¡PAGO APROBADO!\n\nOrden confirmada por ${totalStr} COP.\nHemos enviado tu factura y código de rastreo a tu correo electrónico.`);

            btn.disabled = false;
            btn.style.opacity = '1';
            btnText.innerHTML = `PEDIDO CONFIRMADO ✓<br>(${totalStr} COP)`;
            localStorage.removeItem('kult_cart');
        }, 900);
    }
}
