// Añadir al final de tu archivo js/main.js existente

document.addEventListener('DOMContentLoaded', () => {
    inicializarScrollReveal();
});

function inicializarScrollReveal() {
    // Seleccionamos las secciones que queremos que aparezcan con elegancia
    const seccionesAAfectar = document.querySelectorAll('.collection-section, .ingredients-section, .categories-section, .pillar-card');
    
    seccionesAAfectar.forEach(seccion => {
        seccion.classList.add('reveal-on-scroll');
    });

    const comprobarVisibilidad = () => {
        const alturaDisparador = window.innerHeight * 0.85;

        seccionesAAfectar.forEach(seccion => {
            const distanciaTop = seccion.getBoundingClientRect().top;

            if (distanciaTop < alturaDisparador) {
                seccion.classList.add('visible');
            }
        });
    };

    // Ejecutar una vez al cargar por si hay elementos ya visibles
    comprobarVisibilidad();
    
    // Escuchar el movimiento del scroll
    window.addEventListener('scroll', comprobarVisibilidad);
}