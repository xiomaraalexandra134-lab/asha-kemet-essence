// js/producto.js

let cantidadSeleccionada = 1;
let productoActual = null;

document.addEventListener('DOMContentLoaded', () => {
    cargarDetalleProducto();
});

function cargarDetalleProducto() {
    // 1. Capturar los parámetros de la URL (?id=cap-01)
    const parametrosURL = new URLSearchParams(window.location.search);
    const idProducto = parametrosURL.get('id');

    const statusMessage = document.getElementById('product-status-message');
    const mainContent = document.getElementById('main-product-content');

    if (!idProducto) {
        mostrarError("Error: No se especificó ningún identificador de producto.");
        return;
    }

    // 2. Localizar el producto en el arreglo global (de js/productos.js)
    productoActual = PRODUCTOS.find(p => p.id === idProducto);

    if (!productoActual) {
        mostrarError("El elixir o producto solicitado no se encuentra en nuestro templo botánico.");
        return;
    }

    // 3. Inyectar los datos en el HTML de forma controlada
    document.getElementById('detail-product-img').src = productoActual.imagen;
    document.getElementById('detail-product-img').alt = productoActual.nombre;
    document.getElementById('detail-product-line').textContent = `Línea ${productoActual.linea}`;
    document.getElementById('detail-product-title').textContent = productoActual.nombre;
    document.getElementById('detail-product-price').textContent = `$${productoActual.precio.toFixed(2)}`;
    document.getElementById('detail-product-benefits').textContent = productoActual.beneficios;
    document.getElementById('detail-product-usage').textContent = productoActual.modoUso;
    document.getElementById('detail-product-star-ingredients').textContent = productoActual.ingredientesEstrella.join(', ');
    document.getElementById('detail-product-full-ingredients').textContent = productoActual.ingredientesCompletos;

    // Actualizar título de la pestaña del navegador para SEO
    document.title = `Asha Kemet Essence | ${productoActual.nombre}`;

    // 4. Cambiar estados de visibilidad
    if (statusMessage) statusMessage.classList.add('hidden');
    if (mainContent) mainContent.classList.remove('hidden');

    // 5. Inicializar los controles interactivos de cantidad de esta vista
    inicializarControlesCompra();
}

function mostrarError(mensaje) {
    const statusMessage = document.getElementById('product-status-message');
    if (statusMessage) {
        statusMessage.innerHTML = `<p style="color: var(--color-cacao); font-weight:700;">${mensaje}</p>
        <br><a href="tienda.html" style="text-decoration:underline; color:#333;">Volver a la Boutique</a>`;
    }
}

function inicializarControlesCompra() {
    const btnMas = document.getElementById('increase-qty-btn');
    const btnMenos = document.getElementById('decrease-qty-btn');
    const inputQty = document.getElementById('purchase-qty-input');
    const btnAgregar = document.getElementById('add-to-cart-action-btn');

    if (!btnMas || !btnMenos || !inputQty || !btnAgregar) return;

    // Sumar unidad al contador local
    btnMas.addEventListener('click', () => {
        cantidadSeleccionada++;
        inputQty.value = cantidadSeleccionada;
    });

    // Restar unidad al contador local (Mínimo 1)
    btnMenos.addEventListener('click', () => {
        if (cantidadSeleccionada > 1) {
            cantidadSeleccionada--;
            inputQty.value = cantidadSeleccionada;
        }
    });

    // Enlazar al botón de acción global del Carrito (Fase 2)
    btnAgregar.addEventListener('click', () => {
        if (productoActual) {
            // Llamamos a la función global que expuso js/carrito.js en window
            window.agregarAlCarrito(productoActual.id, cantidadSeleccionada);
            
            // Opcional: Reiniciar contador tras agregar
            cantidadSeleccionada = 1;
            inputQty.value = 1;
        }
    });
}