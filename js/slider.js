// js/slider.js

const HERO_SLIDES = [
    {
        imagen: "img/hero-bg-1.jpg",
        titulo: "LA ESENCIA DE LA VIDA",
        subtitulo: "Honrando Nuestras Raíces",
        descripcion: "Nutrición y ciencia especializada para el cuidado del cabello y la piel afro."
    },
    {
        imagen: "img/hero-bg-2.jpg",
        titulo: "BOTÁNICA KEMET",
        subtitulo: "Elixir de Activos Ancestrales",
        descripcion: "Fórmulas puras con Baobab, Karité y Marula respaldadas por la ciencia cosmética."
    }
];

let slideActual = 0;
let intervaloSlider;

document.addEventListener('DOMContentLoaded', () => {
    inicializarHeroSlider();
});

function inicializarHeroSlider() {
    const heroSection = document.querySelector('.hero-section');
    if (!heroSection) return; // Solo se ejecuta si estamos en el index.html

    // Crear las flechas de navegación dinámicamente para no ensuciar el HTML
    const controls = document.createElement('div');
    controls.classList.add('slider-controls');
    controls.innerHTML = `
        <button class="slider-arrow prev-slide" aria-label="Anterior">&#8249;</button>
        <button class="slider-arrow next-slide" aria-label="Siguiente">&#8250;</button>
    `;
    heroSection.appendChild(controls);

    // Eventos de las flechas
    heroSection.querySelector('.prev-slide').addEventListener('click', () => cambiarSlide(-1));
    heroSection.querySelector('.next-slide').addEventListener('click', () => cambiarSlide(1));

    // Iniciar temporizador automático de 6 segundos
    iniciarAutoplay();
}

function iniciarAutoplay() {
    intervaloSlider = setInterval(() => {
        cambiarSlide(1);
    }, 6000);
}

function cambiarSlide(direccion) {
    clearInterval(intervaloSlider); // Reiniciar el contador al interactuar
    
    const heroSection = document.querySelector('.hero-section');
    const h1 = heroSection.querySelector('.hero-content h1');
    const h2 = heroSection.querySelector('.hero-content h2');
    const p = heroSection.querySelector('.hero-content p');

    // Quitar clases de animación para reiniciar el efecto fade
    [h1, h2, p].forEach(el => el.classList.remove('fade-in-up-active'));

    // Calcular siguiente índice circular
    slideActual = (slideActual + direccion + HERO_SLIDES.length) % HERO_SLIDES.length;
    const datosSlide = HERO_SLIDES[slideActual];

    // Cambiar datos con un pequeño retraso visual para el efecto de fundido
    setTimeout(() => {
        heroSection.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('${datosSlide.imagen}')`;
        h1.textContent = datosSlide.titulo;
        h2.textContent = datosSlide.subtitulo;
        p.textContent = datosSlide.descripcion;

        // Re-aplicar la animación premium
        [h1, h2, p].forEach(el => el.classList.add('fade-in-up-active'));
    }, 200);

    iniciarAutoplay();
}