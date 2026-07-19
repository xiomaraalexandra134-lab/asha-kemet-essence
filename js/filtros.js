// js/filtros.js

// Estado Interno de los Filtros Activos
const estadoFiltros = {
    textoBusqueda: "",
    lineaSeleccionada: "todos",
    atributosSeleccionados: [] // Guardará valores como 'rizado', 'seco', 'todas'
};

document.addEventListener('DOMContentLoaded', () => {
    inicializarComponentesFiltro();
    ejecutarFiltradoCruzado(); // Render inicial con todo el catálogo
});

function inicializarComponentesFiltro() {
    const inputBusqueda = document.getElementById('shop-search-input');
    const radiosLinea = document.querySelectorAll('input[name="linea-filter"]');
    const checkboxesTipo = document.querySelectorAll('.tipo-filter-cb');
    const btnLimpiar = document.getElementById('reset-filters-btn');

    // 1. Escuchar Entrada de Texto
    if(inputBusqueda) {
        inputBusqueda.addEventListener('input', (e) => {
            estadoFiltros.textoBusqueda = e.target.value.toLowerCase().trim();
            ejecutarFiltradoCruzado();
        });
    }

    // 2. Escuchar Cambio en Selección de Línea (Radio)
    radiosLinea.forEach(radio => {
        radio.addEventListener('change', (e) => {
            estadoFiltros.lineaSeleccionada = e.target.value;
            ejecutarFiltradoCruzado();
        });
    });

    // 3. Escuchar Selección Múltiple de Checkboxes (Necesidades)
    checkboxesTipo.forEach(cb => {
        cb.addEventListener('change', () => {
            // Mapeamos solo las casillas que estén marcadas por el usuario
            const marcados = Array.from(checkboxesTipo)
                                  .filter(c => c.checked)
                                  .map(c => c.value);
            estadoFiltros.atributosSeleccionados = marcados;
            ejecutarFiltradoCruzado();
        });
    });

    // 4. Botón de Reinicio
    if(btnLimpiar) {
        btnLimpiar.addEventListener('click', () => {
            if(inputBusqueda) inputBusqueda.value = "";
            radiosLinea.forEach(r => r.checked = r.value === 'todos');
            checkboxesTipo.forEach(c => c.checked = false);
            
            estadoFiltros.textoBusqueda = "";
            estadoFiltros.lineaSeleccionada = "todos";
            estadoFiltros.atributosSeleccionados = [];
            
            ejecutarFiltradoCruzado();
        });
    }
}

// --- ALGORITMO DE FILTRADO SIMULTÁNEO ---
function ejecutarFiltradoCruzado() {
    // Array global 'PRODUCTOS' viene heredado desde js/productos.js
    const catalogoFiltrado = PRODUCTOS.filter(producto => {
        
        // Condición A: Búsqueda por coincidencia de Texto (Nombre o Ingredientes)
        const coincideTexto = producto.nombre.toLowerCase().includes(estadoFiltros.textoBusqueda) || 
                              producto.ingredientesEstrella.some(ing => ing.toLowerCase().includes(estadoFiltros.textoBusqueda));

        // Condición B: Categoría Primaria (Línea)
        const coincideLinea = estadoFiltros.lineaSeleccionada === "todos" || 
                              producto.linea === estadoFiltros.lineaSeleccionada;

        // Condición C: Atributos dermatológicos o capilares cruzados
        let coincideAtributos = true;
        if(estadoFiltros.atributosSeleccionados.length > 0) {
            // Evaluamos si el producto cumple con al menos uno de los atributos seleccionados
            coincideAtributos = estadoFiltros.atributosSeleccionados.some(attr => {
                return producto.tipoCabello === attr || producto.tipoPiel === attr;
            });
        }

        return coincideTexto && coincideLinea && coincideAtributos;
    });

    inyectarProductosEnGrilla(catalogoFiltrado);
}

// --- ACTUALIZACIÓN DINÁMICA DE LA INTERFAZ ---
function inyectarProductosEnGrilla(listaProductos) {
    const grilla = document.getElementById('shop-products-grid');
    const txtContador = document.getElementById('products-found-text');
    
    if(!grilla) return;

    // Actualizar Texto Estadístico
    if(txtContador) {
        txtContador.textContent = `${listaProductos.length} ${listaProductos.length === 1 ? 'producto encontrado' : 'productos encontrados'}`;
    }

    // Si la búsqueda no arroja ningún ítem
    if(listaProductos.length === 0) {
        grilla.innerHTML = `
            <div class="no-results-state">
                <h3>No se encontraron productos</h3>
                <p>Prueba ajustando los criterios de búsqueda o limpiando los filtros actuales.</p>
            </div>
        `;
        return;
    }

    // Dibujar el catálogo filtrado
    grilla.innerHTML = "";
    listaProductos.forEach(prod => {
        const tarjeta = document.createElement('article');
        tarjeta.classList.add('product-card-premium');
        tarjeta.innerHTML = `
            <div class="product-image-container">
                <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy">
                <div class="product-action-overlay">
                    <button class="btn-quick-add" onclick="agregarAlCarrito('${prod.id}')">Agregar al Carrito</button>
                </div>
            </div>
            <div class="product-info">
                <div>
                    <span class="product-line-tag">Línea ${prod.linea}</span>
                    <h4>${prod.nombre}</h4>
                    <p class="product-ingredients-preview">${prod.ingredientesEstrella.join(' • ')}</p>
                </div>
                <p class="product-price">$${prod.precio.toFixed(2)}</p>
            </div>
        `;
        grilla.appendChild(tarjeta);
    });
}<a href="producto.html?id=${prod.id}"> ... </a>
