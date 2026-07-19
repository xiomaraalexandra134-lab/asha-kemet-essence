// js/checkout.js

// Número de teléfono de tu empresa en formato internacional (Ej. Colombia: 57...)
const WHATSAPP_CONFIG = {
    telefonoAdmin: "573001234567", // <-- Reemplaza con tu número real de WhatsApp
    monedaSimbolo: "$"
};

let carritoCheckout = [];

document.addEventListener('DOMContentLoaded', () => {
    cargarCarritoDesdeStorage();
    renderizarResumenCheckout();
    inicializarManejadorFormulario();
});

function cargarCarritoDesdeStorage() {
    carritoCheckout = JSON.parse(localStorage.getItem('asha_kemet_cart')) || [];
    
    // Si intentan entrar a checkout sin productos, los redirigimos a la tienda
    if (carritoCheckout.length === 0) {
        alert("Tu carrito está vacío. Serás redirigido a la boutique.");
        window.location.href = "tienda.html";
    }
}

function renderizarResumenCheckout() {
    const contenedorLista = document.getElementById('checkout-products-list');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const totalEl = document.getElementById('checkout-total');

    if (!contenedorLista) return;

    let subtotal = 0;
    contenedorLista.innerHTML = '';

    carritoCheckout.forEach(item => {
        const costoItem = item.precio * item.cantidad;
        subtotal += costoItem;

        const fila = document.createElement('div');
        fila.classList.add('checkout-item-row');
        fila.innerHTML = `
            <span class="checkout-item-name">${item.cantidad}x ${item.nombre}</span>
            <strong>${WHATSAPP_CONFIG.monedaSimbolo}${costoItem.toFixed(2)}</strong>
        `;
        contenedorLista.appendChild(fila);
    });

    if (subtotalEl) subtotalEl.textContent = `${WHATSAPP_CONFIG.monedaSimbolo}${subtotal.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `${WHATSAPP_CONFIG.monedaSimbolo}${subtotal.toFixed(2)}`;
}

function inicializarManejadorFormulario() {
    const formulario = document.getElementById('checkout-order-form');
    
    if (!formulario) return;

    formulario.addEventListener('submit', (e) => {
        e.preventDefault(); // Detener recarga de la página

        // Capturar los datos del cliente
        const datosOrden = {
            cliente: document.getElementById('checkout-name').value.trim(),
            correo: document.getElementById('checkout-email').value.trim(),
            telefono: document.getElementById('checkout-phone').value.trim(),
            departamento: document.getElementById('checkout-dept').value.trim(),
            ciudad: document.getElementById('checkout-city').value.trim(),
            direccion: document.getElementById('checkout-address').value.trim(),
            metodoPago: document.querySelector('input[name="payment-method"]:checked').value,
            productos: carritoCheckout,
            total: calcularTotalCarrito()
        };

        // Enviar la orden estructurada por WhatsApp
        despacharMensajeWhatsApp(datosOrden);
    });
}

function calcularTotalCarrito() {
    return carritoCheckout.reduce((sum, item) => sum + (item.precio * item.cantidad), 0).toFixed(2);
}

// --- GENERADOR DE CADENAS DE TEXTO PARA WHATSAPP (LÓGICA AUTOMATIZADA) ---
function despacharMensajeWhatsApp(orden) {
    // Construcción del cuerpo del mensaje en texto plano refinado
    let textoMensaje = `🛍️ *NUEVO PEDIDO - ASHA KEMET ESSENCE*\n\n`;
    textoMensaje += `👤 *Datos del Cliente:*\n`;
    textoMensaje += `• *Nombre:* ${orden.cliente}\n`;
    textoMensaje += `• *Teléfono:* ${orden.telefono}\n`;
    textoMensaje += `• *Email:* ${orden.correo}\n\n`;
    
    textoMensaje += `📍 *Información de Envío:*\n`;
    textoMensaje += `• *Destino:* ${orden.ciudad}, ${orden.departamento}\n`;
    textoMensaje += `• *Dirección:* ${orden.direccion}\n\n`;

    textoMensaje += `🛒 *Resumen del Pedido:*\n`;
    orden.productos.forEach(item => {
        textoMensaje += `• ${item.cantidad}x ${item.nombre} (_$${item.precio.toFixed(2)} c/u_)\n`;
    });
    
    textoMensaje += `\n💳 *Método de Pago:* ${orden.metodoPago}\n`;
    textoMensaje += `💰 *TOTAL A PAGAR:* $${orden.total}\n\n`;
    textoMensaje += `_¡Hola! Acabo de armar mi pedido en la web y me gustaría coordinar los detalles del pago._`;

    // Codificación segura del string para URLs de internet
    const textoCodificado = encodeURIComponent(textoMensaje);
    
    // Construcción del enlace oficial del API de WhatsApp
    const urlDestinoWhatsApp = `https://api.whatsapp.com/send?phone=${WHATSAPP_CONFIG.telefonoAdmin}&text=${textoCodificado}`;

    // Vaciar carrito local para limpiar la aplicación tras la compra exitosa
    localStorage.removeItem('asha_kemet_cart');

    // Redireccionar al usuario a la aplicación externa de WhatsApp
    window.open(urlDestinoWhatsApp, '_blank');
}