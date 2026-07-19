// js/carrito.js

// Estado del Carrito en Memoria
let carrito = JSON.parse(localStorage.getItem('asha_kemet_cart')) || [];

// --- Inicialización de Eventos ---
document.addEventListener('DOMContentLoaded', () => {
    initCartDOM();
    renderCarrito();
});

function initCartDOM() {
    const cartToggleBtns = document.querySelectorAll('.cart-btn'); // Icono de la barra de navegación
    const sidebar = document.getElementById('cart-sidebar');
    const backdrop = document.getElementById('cart-backdrop');
    const closeBtn = document.getElementById('close-cart-btn');
    const continueBtn = document.getElementById('continue-shopping-btn');

    // Abrir Carrito
    cartToggleBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            sidebar.classList.add('open');
            backdrop.classList.add('active');
        });
    });

    // Cerrar Carrito (X, Backdrop o Continuar Comprando)
    const closeElements = [closeBtn, backdrop, continueBtn];
    closeElements.forEach(element => {
        if(element) {
            element.addEventListener('click', () => {
                sidebar.classList.remove('open');
                backdrop.classList.remove('active');
            });
        }
    });
}

// --- Operaciones Globales del Carrito ---

// API Pública para agregar productos desde cualquier vista (tienda o detalles)
window.agregarAlCarrito = function(idProducto, cantidad = 1) {
    const itemExistente = carrito.find(item => item.id === idProducto);

    if (itemExistente) {
        itemExistente.cantidad += cantidad;
    } else {
        // Buscamos el producto en nuestra base de datos global js/productos.js
        const productoBase = PRODUCTOS.find(p => p.id === idProducto);
        if (!productoBase) return;

        carrito.push({
            id: productoBase.id,
            nombre: productoBase.nombre,
            linea: productoBase.linea,
            precio: productoBase.precio,
            imagen: productoBase.imagen,
            cantidad: cantidad
        });
    }

    sincronizarStorage();
    renderCarrito();
    abrirCarritoVisualmente();
};

function cambiarCantidad(idProducto, cambio) {
    const item = carrito.find(item => item.id === idProducto);
    if (!item) return;

    item.cantidad += cambio;

    if (item.cantidad <= 0) {
        eliminarDelCarrito(idProducto);
    } else {
        sincronizarStorage();
        renderCarrito();
    }
}

function eliminarDelCarrito(idProducto) {
    carrito = carrito.filter(item => item.id !== idProducto);
    sincronizarStorage();
    renderCarrito();
}

function sincronizarStorage() {
    localStorage.setItem('asha_kemet_cart', JSON.stringify(carrito));
}

function abrirCarritoVisualmente() {
    document.getElementById('cart-sidebar').classList.add('open');
    document.getElementById('cart-backdrop').classList.add('active');
}

// --- Renderizado Dinámico de la Interfaz ---
function renderCarrito() {
    const container = document.getElementById('cart-items-container');
    const headerCount = document.getElementById('cart-sidebar-count');
    const navCount = document.getElementById('cart-count');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');

    if (!container) return;

    // Calcular Totales e Items Totales
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

    // Actualizar Contadores Visuales
    if(navCount) navCount.textContent = totalItems;
    if(headerCount) headerCount.textContent = `(${totalItems})`;
    if(subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if(totalEl) totalEl.textContent = `$${subtotal.toFixed(2)}`;

    // Manejar Estado Vacío
    if (carrito.length === 0) {
        container.innerHTML = `
            <div class="cart-empty-state">
                <p>Tu colección de cuidado está vacía.</p>
                <a href="tienda.html" class="btn btn-outline-dark">Explorar Colecciones</a>
            </div>
        `;
        return;
    }

    // Dibujar Tarjetas de Productos
    container.innerHTML = '';
    carrito.forEach(item => {
        const card = document.createElement('div');
        card.classList.add('cart-item-card');
        card.innerHTML = `
            <img src="${item.imagen}" alt="${item.nombre}" class="cart-item-img">
            <div class="cart-item-details">
                <div>
                    <span class="cart-item-line-tag">Línea ${item.linea}</span>
                    <h4>${item.nombre}</h4>
                    <span class="cart-item-price">$${(item.precio * item.cantidad).toFixed(2)}</span>
                </div>
                <div class="cart-item-qty-row">
                    <div class="qty-selector">
                        <button class="qty-btn dec-btn" data-id="${item.id}">-</button>
                        <input type="text" class="qty-input" value="${item.cantidad}">
                        <button class="qty-btn inc-btn" data-id="${item.id}">+</button>
                    </div>
                    <button class="remove-item-btn" data-id="${item.id}">Eliminar</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });

    // Delegación de Eventos Internos (Botones +, - y Eliminar)
     delayedCartListeners(container);
}

function delayedCartListeners(container) {
    container.querySelectorAll('.inc-btn').forEach(btn => {
        btn.onclick = () => cambiarCantidad(btn.dataset.id, 1);
    });
    container.querySelectorAll('.dec-btn').forEach(btn => {
        btn.onclick = () => cambiarCantidad(btn.dataset.id, -1);
    });
    container.querySelectorAll('.remove-item-btn').forEach(btn => {
        btn.onclick = () => eliminarDelCarrito(btn.dataset.id);
    });
}