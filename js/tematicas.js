document.addEventListener("DOMContentLoaded", () => {

    /* =========================
       DATA
    ========================= */
    const tematicasData = [
        {
            id: "1",
            titulo: "Análisis del Territorio",
            descripcion: "El análisis del territorio permite comprender la distribución de los recursos naturales, las dinámicas sociales y económicas, y los patrones de uso del suelo en comunidades rurales.",
            imagen: "img/Pantalla de Temas/analisis.jpg",
            juego: "territorio.html",
            recursos: [
                { titulo: "Publicaciones", icon: "newspaper", link: "https://drive.google.com/file/d/1Zfm_fjDiNObKtdHvBnuQ2WnFEOI6HU0P/view" },
                { titulo: "Manuales", icon: "file-text", link: "#" },
                { titulo: "Guías", icon: "map", link: "#" },
                { titulo: "Infografías", icon: "image", link: "#" },
                { titulo: "Videos", icon: "video", link: "https://www.youtube.com/watch?v=3iW4lWqJoYc" },
                { titulo: "Podcasts", icon: "mic", link: "https://open.spotify.com/show/5TzH5D7s3PjwEhOcbT9avh" },
            ]
        },
        {
            id: "2",
            titulo: "Difusión y Divulgación en Comunicación Social",
            descripcion: "Explora cómo la comunicación comunitaria impulsa el intercambio de saberes y la participación social.",
            imagen: "img/Pantalla de Temas/difusion.jpg",
            juego: "difusion.html",
            recursos: [
                { titulo: "Publicaciones", icon: "newspaper", link: "https://drive.google.com/file/d/1knT032fHCWhdp1kkvAUWvISAM0pSVqdy/view" },
                { titulo: "Manuales", icon: "file-text", link: "#" },
                { titulo: "Guías", icon: "map", link: "#" },
                { titulo: "Infografías", icon: "image", link: "#" },
                { titulo: "Videos", icon: "video", link: "https://www.youtube.com/watch?v=3iW4lWqJoYc" },
                { titulo: "Podcasts", icon: "mic", link: "https://open.spotify.com/show/5TzH5D7s3PjwEhOcbT9avh" },
            ]
        },
        {
            id: "3",
            titulo: "Ecotecnologías y Ecotecnias",
            descripcion: "Herramientas sustentables como captación de agua, energías renovables y manejo de residuos.",
            imagen: "img/Pantalla de Temas/ecotecnologia.png",
            juego: "ecotecnologia.html",
            recursos: [
                { titulo: "Publicaciones", icon: "newspaper", link: "https://drive.google.com/file/d/12DZIfPsZbc2oEP_LsaAY3I0TM1ltV7Hl/view" },
                { titulo: "Manuales", icon: "file-text", link: "#" },
                { titulo: "Guías", icon: "map", link: "#" },
                { titulo: "Infografías", icon: "image", link: "#" },
                { titulo: "Videos", icon: "video", link: "https://www.youtube.com/watch?v=3iW4lWqJoYc" },
                { titulo: "Podcasts", icon: "mic", link: "https://open.spotify.com/show/5TzH5D7s3PjwEhOcbT9avh" },
            ]
        }
    ];

    /* =========================
       RENDER
    ========================= */
    const container = document.getElementById("tematicas");
    if (!container) {
        console.error("❌ Contenedor #tematicas no encontrado");
        return;
    }

    tematicasData.forEach(t => {
        const card = document.createElement("div");
        card.classList.add("tema-card");

        card.innerHTML = `
            <div class="tema-header" data-id="${t.id}">
                <img src="${t.imagen}" alt="${t.titulo}">
                <div class="tema-title">
                    <h3>${t.titulo}</h3>
                    <i data-lucide="chevron-down"></i>
                </div>
            </div>

            <div class="tema-content" id="content-${t.id}" style="display:none;">
                <p>${t.descripcion}</p>

                <div class="recursos">
                    ${t.recursos.map(r => `
                        <a href="${r.link}" target="_blank" class="recurso">
                            <i data-lucide="${r.icon}"></i>
                            <span>${r.titulo}</span>
                        </a>
                    `).join("")}
                </div>

                <button class="btn-aprender" data-juego="${t.juego}">
                    Aprender jugando
                </button>
            </div>
        `;

        container.appendChild(card);
    });

    /* =========================
       EVENTOS (SIN inline JS)
    ========================= */
    container.addEventListener("click", (e) => {

        // Toggle tema
        const header = e.target.closest(".tema-header");
        if (header) {
            const id = header.dataset.id;
            toggleTema(id);
            return;
        }

        // Botón aprender
        const btn = e.target.closest(".btn-aprender");
        if (btn) {
            location.href = btn.dataset.juego;
        }
    });

    /* =========================
       ICONOS
    ========================= */
    if (window.lucide) {
        lucide.createIcons();
    } else {
        console.warn("⚠️ Lucide no cargó");
    }
});

/* =========================
   TOGGLE
========================= */
function toggleTema(id) {

    document.querySelectorAll(".tema-content").forEach(c => {
        c.style.display = "none";
    });

    document.querySelectorAll(".tema-header i").forEach(i => {
        i.setAttribute("data-lucide", "chevron-down");
    });

    const content = document.getElementById(`content-${id}`);
    const icon = document.querySelector(`.tema-header[data-id="${id}"] i`);

    if (content && content.style.display !== "block") {
        content.style.display = "block";
        icon.setAttribute("data-lucide", "chevron-up");
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}
