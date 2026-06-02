const chatBody = document.getElementById("chatBody");
const chatInput = document.getElementById("chatInput");

const respuestas = {
     home: "En Home puedes leer notas y noticias recientes de la plataforma.",
        conocer: "En Conocer la plataforma encontrarás información general sobre cómo funciona, sus temáticas, recursos y objetivos.",
        guia: "La Guía de uso te orienta paso a paso sobre cómo navegar en la plataforma, acceder a contenidos, participar en retos y eventos.",
        terminos: "En Términos y condiciones puedes revisar las políticas de uso de la plataforma.",
        perfil: "En Perfil puedes cambiar tu información personal como nombre, correo y lugar de residencia, además de consultar tus asistencias, eventos y retos en los que participes, y ver notificaciones recientes.",
        juegos: "En Temáticas encontrarás los 7 temas con un juego cada uno: Análisis del Territorio, Arquitectura, Hábitat Sostenible y Urbanismo, Difusión y Divulgación en Comunicación Social, Ecotecnologías, Huertos Agroecológicos, Política Pública de Vivienda Rural y Sistemas Constructivos Tradicionales. También hay archivos como libros, manuales, guías, infografías, videos y podcasts.",
        retos: "En Retos puedes participar en actividades STEM y acceder a un catálogo de juegos web para poner a prueba tus conocimientos.",
        eventos: "En Eventos encontrarás talleres, conferencias, pláticas, foros, seminarios, congresos, simposios y convenciones. Desde aquí también puedes registrarte a los que te interesen.",
        videos: "En la sección de Temáticas, dentro de cada tema encontrarás videos relacionados con ecotecnologías y otros recursos multimedia para aprender más.",
        ayuda: "Puedo responder sobre: Home, Temáticas, Retos, Eventos, Perfil, Guía de uso, Conocer la plataforma, Términos y condiciones, Juegos, Videos, y cómo registrarte a eventos o retos."
};

// mensaje inicial
addBotMessage("👋 ¡Hola! Soy tu asistente EcoBot, ¿En qué puedo ayudarte?");

function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    addUserMessage(text);
    chatInput.value = "";

    setTimeout(() => {
        const lower = text.toLowerCase();
        let response =
            lower.includes("home") ? respuestas.home :
            lower.includes("conocer") ? respuestas.conocer :
            lower.includes("guía") || lower.includes("uso") ? respuestas.guia :
            lower.includes("término") ? respuestas.terminos :
            lower.includes("perfil") || lower.includes("información") ? respuestas.perfil :
            lower.includes("juego") ? respuestas.juegos :
            lower.includes("reto") ? respuestas.retos :
            lower.includes("evento") ? respuestas.eventos :
            lower.includes("video") ? respuestas.videos :
            respuestas.ayuda;

        addBotMessage(response);
    }, 500);
}

function addBotMessage(text) {
    const msg = document.createElement("div");
    msg.className = "mensaje-bot";
    msg.innerHTML = `
        <img src="img/bot.svg" class="icon-bot">
        <div class="burbuja-bot">${text}</div>
    `;
    chatBody.appendChild(msg);
    scrollBottom();
}

function addUserMessage(text) {
    const msg = document.createElement("div");
    msg.className = "mensaje-usuario";
    msg.innerHTML = `<div class="burbuja-usuario">${text}</div>`;
    chatBody.appendChild(msg);
    scrollBottom();
}

function scrollBottom() {
    chatBody.scrollTop = chatBody.scrollHeight;
}

// enviar con ENTER
chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
});
