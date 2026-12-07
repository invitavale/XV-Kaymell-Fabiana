// Variables globales
let isPlaying = false;
let player = null;
let playerReady = false;
let currentSlide = 0;
let totalSlides = 0;
let enableMusic = false;

// Funciones globales para los botones del modal
function enterWithMusicClick() {
    // console.log('Función enterWithMusicClick() ejecutada');
    enableMusic = true;
    const modal = document.getElementById('welcomeModal');
    if (modal) {
        modal.style.display = 'none';
    }

    // El player se precarga desde DOMContentLoaded (ver loadYouTubeAPI más abajo),
    // así que si ya está listo llamamos playVideo() de inmediato, dentro del mismo
    // tick del click. Eso es justo lo que iOS Safari exige para permitir el audio;
    // si el player se crea o se reproduce de forma asíncrona (fuera del gesto del
    // usuario), iOS lo bloquea en silencio y por eso antes no sonaba en iPhone.
    if (playerReady && player) {
        document.getElementById('musicPlayer').style.display = 'block';
        player.unMute();
        player.setVolume(100);
        player.playVideo();
        isPlaying = true;
        updateMusicIcon();
        // En iOS/Safari a veces el primer playVideo() no arranca el audio
        // aunque sí "conecta" el gesto; reintentamos una vez, todavía
        // dentro del mismo ciclo de interacción del usuario.
        setTimeout(() => {
            if (player && typeof player.getPlayerState === 'function' && player.getPlayerState() !== 1) {
                player.unMute();
                player.playVideo();
            }
        }, 300);
    }
    // Si el player todavía no está listo (conexión lenta), onPlayerReady se
    // encarga de reproducir apenas termine de inicializar.
}

function enterWithoutMusicClick() {
    // console.log('Función enterWithoutMusicClick() ejecutada');
    enableMusic = false;
    const modal = document.getElementById('welcomeModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Función para configurar los botones directamente
function setupModalButtons() {
    const enterWithMusic = document.getElementById('enterWithMusic');
    const enterWithoutMusic = document.getElementById('enterWithoutMusic');
    const modal = document.getElementById('welcomeModal');

    // console.log('Configurando botones del modal...', { enterWithMusic, enterWithoutMusic, modal });

    if (enterWithMusic) {
        enterWithMusic.onclick = function() {
            // console.log('Botón CON música clickeado');
            enableMusic = true;
            if (modal) {
                modal.style.display = 'none';
            }
            // Mismo arreglo que en enterWithMusicClick: reproducir de forma
            // síncrona dentro del click si el player ya está precargado.
            if (playerReady && player) {
                const musicPlayer = document.getElementById('musicPlayer');
                if (musicPlayer) musicPlayer.style.display = 'block';
                player.unMute();
                player.setVolume(100);
                player.playVideo();
                isPlaying = true;
                updateMusicIcon();
                setTimeout(() => {
                    if (player && typeof player.getPlayerState === 'function' && player.getPlayerState() !== 1) {
                        player.unMute();
                        player.playVideo();
                    }
                }, 300);
            }
        };
    }

    if (enterWithoutMusic) {
        enterWithoutMusic.onclick = function() {
            // console.log('Botón SIN música clickeado');
            enableMusic = false;
            if (modal) {
                modal.style.display = 'none';
            }
        };
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // console.log('DOM cargado, inicializando...');
    initializeCountdown();
    initializeCarousel();
    setupModalButtons();

    // Mostrar el modal de bienvenida para elegir con/sin música
    const modal = document.getElementById('welcomeModal');
    if (modal) {
        modal.style.display = 'flex';
    }

    // Música: archivo propio (musica.mp3) en un <audio>; ya no se usa YouTube.
    const musicToggle = document.getElementById('musicToggle');
    if (musicToggle) musicToggle.addEventListener('click', toggleMusic);
    const bg = document.getElementById('bgMusic');
    if (bg) {
        bg.addEventListener('play', () => { isPlaying = true; updateMusicIcon(); });
        bg.addEventListener('pause', () => { isPlaying = false; updateMusicIcon(); });
    }
});

// También configurar cuando la página esté completamente cargada
window.addEventListener('load', function() {
    // console.log('Ventana completamente cargada');
    setupModalButtons();
});



// Cargar la API de YouTube
function loadYouTubeAPI() {
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.body.appendChild(script);
    window.onYouTubeIframeAPIReady = initializeYouTubePlayer;
}

// Función llamada por la API de YouTube
function initializeYouTubePlayer() {
    if (player) return; // ya inicializado, evita crear el player dos veces

    player = new YT.Player('youtube-player', {
        height: '1',
        width: '1',
        videoId: 'vwp1yxtcD7I',
        playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            loop: 1,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            showinfo: 0,
            iv_load_policy: 3,
            playlist: 'vwp1yxtcD7I'
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange,
            'onError': onPlayerError
        }
    });
}

function onPlayerReady(event) {
    playerReady = true;
    const musicPlayer = document.getElementById('musicPlayer');
    const musicToggle = document.getElementById('musicToggle');

    if (musicToggle) {
        musicToggle.addEventListener('click', toggleMusic);
    }

    // Caso borde: el usuario ya hizo click en "con música" antes de que el
    // player terminara de inicializar (ej. conexión lenta). Lo reproducimos
    // apenas esté listo.
    if (enableMusic && !isPlaying) {
        if (musicPlayer) musicPlayer.style.display = 'block';
        event.target.unMute();
        event.target.setVolume(100);
        event.target.playVideo();
        isPlaying = true;
        updateMusicIcon();
    }
}

function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.PLAYING) {
        isPlaying = true;
    } else if (event.data === YT.PlayerState.PAUSED) {
        isPlaying = false;
    }
    updateMusicIcon();
}

function onPlayerError(event) {
    console.log('Error al cargar el video de YouTube');
    const musicPlayer = document.getElementById('musicPlayer');
    musicPlayer.style.display = 'block';
    isPlaying = false;
    updateMusicIcon();
}

function toggleMusic() {
    const bg = document.getElementById('bgMusic');
    if (bg) {
        if (bg.paused) { bg.play().catch(() => {}); } else { bg.pause(); }
        return;
    }
    if (player) {
        if (isPlaying) {
            player.pauseVideo();
            isPlaying = false;
        } else {
            player.playVideo();
            isPlaying = true;
        }
        updateMusicIcon();
    }
}

function updateMusicIcon() {
    const volumeIcon = document.getElementById('volumeIcon');
    
    if (volumeIcon) {
        if (isPlaying) {
            volumeIcon.innerHTML = `
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#222" stroke="#fff" stroke-width="1"></polygon>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.08" stroke="#222" stroke-width="2"></path>
                <circle cx="6.5" cy="12" r="1" fill="#D98FA3"/>
            `;
        } else {
            volumeIcon.innerHTML = `
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#222" stroke="#fff" stroke-width="1"></polygon>
                <line x1="19" y1="9" x2="17" y2="11" stroke="#ff6b6b" stroke-width="2"></line>
                <line x1="17" y1="9" x2="19" y2="11" stroke="#ff6b6b" stroke-width="2"></line>
                <circle cx="6.5" cy="12" r="1" fill="#ff6b6b"/>
            `;
        }
    }
}

// Countdown
function initializeCountdown() {
    const targetDate = new Date('2027-01-16T18:30:00-04:00').getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate - now;
        
        if (difference > 0) {
            const days = Math.floor(difference / (1000 * 60 * 60 * 24));
            const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);
            
            document.getElementById('days').textContent = days.toString().padStart(2, '0');
            document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
            document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
            document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
        } else {
            document.getElementById('days').textContent = '00';
            document.getElementById('hours').textContent = '00';
            document.getElementById('minutes').textContent = '00';
            document.getElementById('seconds').textContent = '00';
        }
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// Carrusel
function initializeCarousel() {
    const track = document.getElementById('carouselTrack');
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');

    if (!track) return;

    // calcular total dinámicamente
    const items = track.querySelectorAll('.carousel-item');
    totalSlides = items.length;
    const totalSlidesElement = document.getElementById('totalSlides');
    if (totalSlidesElement) totalSlidesElement.textContent = totalSlides;

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentSlide = (currentSlide + 1) % totalSlides;
            updateCarousel();
        });
    }
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
            updateCarousel();
        });
    }

    // Ajuste inicial para asegurar cálculo correcto tras el render
    updateCarousel();
    requestAnimationFrame(updateCarousel);
    setTimeout(updateCarousel, 200);

    // Auto-play del carrusel
    setInterval(() => {
        nextSlide();
    }, 2500);
}

function updateCarousel() {
    const track = document.getElementById('carouselTrack');
    if (track) {
        const items = track.querySelectorAll('.carousel-item');
        if (!items.length) return;
        const container = track.parentElement;

        // Temporarily reset transform to measure actual positions
        const previousTransform = track.style.transform;
        track.style.transform = 'none';

        const firstRect = items[0].getBoundingClientRect();
        const secondRect = items[1] ? items[1].getBoundingClientRect() : null;
        const stepWidth = Math.max(1, secondRect ? Math.round(secondRect.left - firstRect.left) : Math.round(firstRect.width));

        const containerWidth = Math.round(container.getBoundingClientRect().width);
        const visibleCount = Math.max(1, Math.floor((containerWidth + 1) / stepWidth));
        const maxIndex = Math.max(0, totalSlides - visibleCount);

        // Detecta si hay que dar la vuelta (de la última foto a la 1, o viceversa)
        let wrapped = false;
        if (currentSlide > maxIndex) { currentSlide = 0; wrapped = true; }
        if (currentSlide < 0) { currentSlide = maxIndex; wrapped = true; }

        const trackRect = track.getBoundingClientRect();
        const baseLeft = Math.round(firstRect.left - trackRect.left);
        const translateXpx = -Math.round(baseLeft + (currentSlide * stepWidth));

        if (wrapped) {
            // Al dar la vuelta, salta directo a la foto 1 sin animar el regreso
            // (evita el efecto de "devolverse" deslizando hacia atrás por todas las fotos)
            const prevTransition = track.style.transition;
            track.style.transition = 'none';
            track.style.transform = `translateX(${translateXpx}px)`;
            void track.offsetWidth; // fuerza reflow para aplicar el salto sin animación
            track.style.transition = prevTransition || '';
        } else {
            // Apply transform
            track.style.transform = `translateX(${translateXpx}px)`;
        }
        // console.log('Carousel moved to slide:', { currentSlide, visibleCount, maxIndex, translateXpx, stepWidth, baseLeft });
    }
    updateSlideCounter();
    markCenterCarouselItem();
}

function nextSlide() {
    currentSlide++;
    updateCarousel();
}

function previousSlide() {
    currentSlide--;
    updateCarousel();
}

function updateSlideCounter() {
    const currentSlideElement = document.getElementById('currentSlide');
    const totalSlidesElement = document.getElementById('totalSlides');
    if (currentSlideElement) currentSlideElement.textContent = (currentSlide + 1);
    if (totalSlidesElement) totalSlidesElement.textContent = totalSlides;
}

// Mark center carousel item on desktop
function markCenterCarouselItem() {
    const track = document.getElementById('carouselTrack');
    if (!track) return;
    const items = Array.from(track.querySelectorAll('.carousel-item'));
    if (!items.length) return;
    items.forEach(it => it.classList.remove('is-center'));

    const firstItem = items[0];
    const container = track.parentElement;
    const itemWidth = firstItem.getBoundingClientRect().width;
    const containerWidth = container.getBoundingClientRect().width;
    const visibleCount = Math.max(1, Math.floor(containerWidth / itemWidth));

    const centerIndex = (currentSlide + Math.floor(visibleCount / 2)) % items.length;
    items[centerIndex].classList.add('is-center');
}

// Hook into carousel updates
const _origUpdateCarousel = typeof updateCarousel === 'function' ? updateCarousel : null;
if (_origUpdateCarousel) {
    window.updateCarousel = function() {
        _origUpdateCarousel();
        markCenterCarouselItem();
    };
}

window.addEventListener('resize', markCenterCarouselItem);

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(markCenterCarouselItem, 200);
});

// Funciones de los botones
function openLocation(location) {
    // Enlaces de ejemplo (dirección ficticia) - ceremonia y celebración
    const mapsUrls = {
        ceremony: "https://www.google.com/maps/search/?api=1&query=Club+Los+Prados,+Calle+Lorenzo+Despradel+esquina+Olof+Palme,+Los+Prados,+Santo+Domingo",
        reception: "https://www.google.com/maps/search/?api=1&query=Club+Los+Prados,+Calle+Lorenzo+Despradel+esquina+Olof+Palme,+Los+Prados,+Santo+Domingo"
    };
    const mapsUrl = mapsUrls[location] || mapsUrls.ceremony;
    window.open(mapsUrl, '_blank');
}

// NOTA: esta es una plantilla de ejemplo. Reemplaza el contenido de estas
// funciones con tu propio enlace (Google Drive, Google Form, lista de
// regalos, etc.) cuando personalices la invitación.

function sharePhotos() {
    window.open('https://photos.app.goo.gl/XreW8ygKqeDAzQhy6', '_blank');
}

function showDressCode() {
    const modal = document.getElementById('dresscodeModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeDressCodeModal() {
    // El click dentro de la tarjeta del modal usa stopPropagation(), así que
    // esta función solo se dispara al hacer click en el fondo oscuro o en la X.
    const modal = document.getElementById('dresscodeModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// ------------------------------------------------------------------
// Wish List: cada invitado elige y escribe su nombre; se guarda en
// Supabase (gift_items / gift_claims) con el script de Invitavale.
// Sin límite para el invitado: cada marca tiene 50 cupos internos
// (zara-1…zara-50) y nunca se muestra como "tomado".
// ------------------------------------------------------------------
const WL_REF = 'xv-kaymell-fabiana';
const WL_KEY = 'wl-' + WL_REF;
const WL_CATS = [
    { titulo: 'Tarjetas de regalo', items: [
        { id: 'zara', nombre: 'Zara', img: 'regalo-zara.webp', cupos: 50 },
        { id: 'forever21', nombre: 'Forever 21', img: 'regalo-forever21.webp', cupos: 50 },
        { id: 'stradivarius', nombre: 'Stradivarius', img: 'regalo-stradivarius.webp', cupos: 50 },
        { id: 'bershka', nombre: 'Bershka', img: 'regalo-bershka.webp', cupos: 50 },
        { id: 'hm', nombre: 'H&M', img: 'regalo-hm.webp', cupos: 50 },
        { id: 'sephora', nombre: 'Sephora', img: 'regalo-sephora.webp', cupos: 50 }
    ]},
    { titulo: 'Accesorios', items: [
        { id: 'pandora', nombre: 'Pandora', img: 'regalo-pandora.webp', cupos: 50 },
        { id: 'steelove', nombre: 'Steelove', img: 'regalo-steelove.webp', cupos: 50 },
        { id: 'swarovski', nombre: 'Swarovski', img: 'regalo-swarovski.webp', cupos: 50 }
    ]},
    { titulo: 'Perfumes y cremas', items: [
        { id: 'bbw', nombre: 'Bath & Body Works', img: 'regalo-bbw.webp', cupos: 50 },
        { id: 'vs', nombre: "Victoria's Secret", img: 'regalo-vs.webp', cupos: 50 },
        { id: 'loccitane', nombre: "L'Occitane", img: 'regalo-loccitane.webp', cupos: 50 }
    ]},
    { titulo: 'Carteras', nota: '¡Le encantan!', items: [
        { id: 'carteras', nombre: 'Carteras', img: 'regalo-carteras.webp', cupos: 50 }
    ]},
    { titulo: 'Algo diferente', items: [
        { id: 'sorpresa', nombre: 'Un regalo sorpresa', img: '', cupos: 50,
          desc: 'Algo que no está en la lista, según sus gustos' }
    ]}
];

const WL = { tomados: new Set(), sel: new Set(), cargado: false, enviando: false };
const wl$ = (id) => document.getElementById(id);

function wlItems() { return WL_CATS.flatMap((c) => c.items); }
function wlLibres(it) {
    const out = [];
    for (let n = 1; n <= it.cupos; n++) {
        const id = it.id + '-' + n;
        if (!WL.tomados.has(id)) out.push(id);
    }
    return out;
}
function wlLeerMio() {
    try { return JSON.parse(localStorage.getItem(WL_KEY) || 'null'); } catch (e) { return null; }
}
function wlGuardarMio(data) {
    try { localStorage.setItem(WL_KEY, JSON.stringify(data)); } catch (e) {}
}
function wlEsc(t) {
    return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function wlApi() {
    const api = window.InvitavaleRSVP;
    return api && api.regalos ? api : null;
}
function wlNombreInvitado() {
    const api = window.InvitavaleRSVP;
    if (!api) return '';
    if (api.miembro && api.miembro.nombre) return api.miembro.nombre;
    if (api.invitado && api.invitado.nombre) return api.invitado.nombre;
    return '';
}

async function wlCargar() {
    const api = wlApi();
    if (!api) throw new Error('sin-script');
    const lista = await api.regalos.tomados(WL_REF);
    WL.tomados = new Set(Array.isArray(lista) ? lista : []);
    WL.cargado = true;
}

function wlPintar() {
    const box = wl$('wlList');
    if (!box) return;
    const mio = wlLeerMio();
    const mios = new Set(mio && mio.marcas ? mio.marcas : []);
    box.innerHTML = WL_CATS.map((cat) => `
        <section class="wl-cat">
            <h3 class="wl-cat-title">${wlEsc(cat.titulo)}${cat.nota ? ` <em>${wlEsc(cat.nota)}</em>` : ''}</h3>
            <div class="wl-grid${cat.items.length === 1 ? ' wl-grid-one' : ''}">
                ${cat.items.map((it) => {
                    const sel = WL.sel.has(it.id);
                    const esMio = mios.has(it.id);
                    const estado = esMio ? 'Lo elegiste tú ♥' : sel ? 'Elegido ✓' : 'Toca para elegir';
                    const media = it.img
                        ? `<img src="${it.img}" alt="" loading="lazy">`
                        : `<span class="wl-surprise" aria-hidden="true"><svg viewBox="0 0 64 64" width="64" height="64" fill="none"><rect x="10" y="26" width="44" height="30" rx="4" fill="#D98FA3"/><rect x="6" y="18" width="52" height="10" rx="3" fill="#A95F73"/><rect x="29" y="18" width="6" height="38" fill="#FFF9F2"/><path d="M32 18c-4-9-15-10-15-3 0 4 8 4 15 3zm0 0c4-9 15-10 15-3 0 4-8 4-15 3z" fill="#A95F73"/><text x="32" y="48" text-anchor="middle" font-family="Playfair Display,serif" font-size="14" fill="#FFF9F2">?</text></svg></span>`;
                    return `<button type="button" class="wl-item${sel ? ' is-sel' : ''}${esMio ? ' is-mine' : ''}"
                        data-wl="${it.id}" aria-pressed="${sel}">
                        <span class="wl-check" aria-hidden="true">✓</span>
                        <span class="wl-media">${media}</span>
                        <span class="wl-name">${wlEsc(it.nombre)}</span>
                        ${it.desc ? `<span class="wl-desc">${wlEsc(it.desc)}</span>` : ''}
                        <span class="wl-state">${estado}</span>
                    </button>`;
                }).join('')}
            </div>
        </section>`).join('');
    wlBarra();
}

function wlBarra() {
    const bar = wl$('wlBar');
    if (!bar) return;
    const nombres = wlItems().filter((it) => WL.sel.has(it.id)).map((it) => it.nombre);
    bar.hidden = nombres.length === 0;
    wl$('wlSel').textContent = nombres.length ? 'Tu regalo: ' + nombres.join(', ') : '';
    const inp = wl$('wlName');
    if (inp && !inp.value) {
        const mio = wlLeerMio();
        inp.value = wlNombreInvitado() || (mio && mio.nombre) || '';
    }
}

function wlToggle(id) {
    if (WL.enviando) return;
    const mio = wlLeerMio();
    if (mio && (mio.marcas || []).includes(id) && !WL.sel.has(id)) {
        showToast('Ya lo apartaste', 'Este regalo ya está a tu nombre. ¡Gracias!');
        return;
    }
    if (WL.sel.has(id)) WL.sel.delete(id); else WL.sel.add(id);
    wl$('wlErr').textContent = '';
    wlPintar();
}

async function wlEnviar(e) {
    e.preventDefault();
    if (WL.enviando) return;
    const err = wl$('wlErr');
    const nombre = (wl$('wlName').value || '').trim();
    if (nombre.length < 2) { err.textContent = 'Escribe tu nombre para apartar el regalo.'; wl$('wlName').focus(); return; }
    const api = wlApi();
    if (!api) { err.textContent = 'No pudimos conectar. Revisa tu internet e inténtalo otra vez.'; return; }
    const elegidos = wlItems().filter((it) => WL.sel.has(it.id));
    if (!elegidos.length) return;

    WL.enviando = true;
    const btn = wl$('wlSubmit'); btn.disabled = true; btn.textContent = 'Guardando…';
    err.textContent = '';
    const logrados = [], sinCupo = [];
    try {
        await wlCargar();
        for (const it of elegidos) {
            let ok = false;
            // si otra persona tomó el cupo justo antes, se prueba con el siguiente
            for (let intento = 0; intento < 3 && !ok; intento++) {
                const libre = wlLibres(it)[0];
                if (!libre) break;
                const r = await api.regalos.elegir(WL_REF, [libre], nombre);
                if (r && r.ok === false) throw new Error(r.reason || 'error');
                if (r && Array.isArray(r.claimed) && r.claimed.includes(libre)) ok = true;
                WL.tomados.add(libre);
            }
            (ok ? logrados : sinCupo).push(it);
        }
    } catch (ex) {
        console.warn('[Wish List]', ex);
        err.textContent = ex && ex.message === 'bad_name'
            ? 'Revisa tu nombre (máximo 60 letras).'
            : 'No se pudo guardar. Revisa tu conexión e inténtalo otra vez.';
    }
    WL.enviando = false; btn.disabled = false; btn.textContent = 'Apartar';

    if (logrados.length) {
        const mio = wlLeerMio() || { marcas: [] };
        mio.nombre = nombre;
        mio.marcas = Array.from(new Set([...(mio.marcas || []), ...logrados.map((it) => it.id)]));
        wlGuardarMio(mio);
        WL.sel.clear();
        wlMostrarGracias(nombre, logrados, sinCupo);
        wlResumen();
    } else if (sinCupo.length && !err.textContent) {
        err.textContent = 'No se pudo guardar. Inténtalo otra vez.';
        sinCupo.forEach((it) => WL.sel.delete(it.id));
    }
    wlPintar();
}

function wlMostrarGracias(nombre, logrados, sinCupo) {
    const done = wl$('wlDone');
    wl$('wlDoneTitle').textContent = '¡Gracias, ' + nombre.split(' ')[0] + '!';
    let txt = 'Apartaste: ' + logrados.map((it) => it.nombre).join(', ') + '. Kaymell lo va a amar ♥';
    if (sinCupo.length) txt += ' (No se pudo guardar: ' + sinCupo.map((it) => it.nombre).join(', ') + '. Inténtalo otra vez.)';
    wl$('wlDoneText').textContent = txt;
    done.hidden = false;
}

function wlResumen() {
    const el = wl$('giftMine');
    const mio = wlLeerMio();
    if (!el) return;
    if (!mio || !mio.marcas || !mio.marcas.length) { el.hidden = true; return; }
    const nombres = wlItems().filter((it) => mio.marcas.includes(it.id)).map((it) => it.nombre);
    el.textContent = 'Tu regalo: ' + nombres.join(', ') + ' ♥';
    el.hidden = false;
}

async function showGifts() {
    const modal = document.getElementById('giftsModal');
    if (!modal) return;
    modal.style.display = 'flex';
    document.body.classList.add('wl-open');
    wl$('wlDone').hidden = true;
    wlPintar();
    try {
        if (window.InvitavaleRSVP && window.InvitavaleRSVP.listo) {
            await Promise.race([window.InvitavaleRSVP.listo, new Promise((r) => setTimeout(r, 4000))]);
        }
        await wlCargar();
        wlPintar();
    } catch (ex) {
        console.warn('[Wish List]', ex);
        if (!WL.cargado) wlPintar();
    }
}

function closeGiftsModal() {
    const modal = document.getElementById('giftsModal');
    if (modal) modal.style.display = 'none';
    document.body.classList.remove('wl-open');
}

document.addEventListener('DOMContentLoaded', () => {
    const list = wl$('wlList');
    if (list) list.addEventListener('click', (e) => {
        const b = e.target.closest('[data-wl]');
        if (b && !b.disabled) wlToggle(b.getAttribute('data-wl'));
    });
    const bar = wl$('wlBar');
    if (bar) bar.addEventListener('submit', wlEnviar);
    const ok = wl$('wlDoneBtn');
    if (ok) ok.addEventListener('click', () => { wl$('wlDone').hidden = true; });
    wlResumen();
});

function copyAccount() {
    const number = '776023806';
    const btn = document.querySelector('.copy-btn');
    const done = () => {
        if (btn) {
            btn.classList.add('copied');
            const label = btn.querySelector('.copy-label');
            if (label) label.textContent = '¡Copiado!';
            setTimeout(() => {
                btn.classList.remove('copied');
                if (label) label.textContent = 'Copiar';
            }, 2000);
        }
        showToast('¡Número copiado!', 'Cuenta Banco Popular: ' + number);
    };
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(number).then(done).catch(() => fallbackCopy(number, done));
    } else {
        fallbackCopy(number, done);
    }
}

function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length); // iOS
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    done();
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeGiftsModal(); closeDressCodeModal(); }
});

function confirmAttendance() {
    const message = 'Hola, confirmo mi asistencia a los XV años de Kaymell Fabiana el sábado 16 de enero de 2027 💗✨';
    window.open('https://wa.me/18295660508?text=' + encodeURIComponent(message), '_blank');
}

// Sistema de Toast
function showToast(title, message) {
    const toast = document.getElementById('toast');
    const toastContent = document.getElementById('toastContent');
    
    toastContent.innerHTML = `
        <h4 style="font-weight: 700; color: #fff; margin-bottom: 0.35rem; letter-spacing: 0.2px;">${title}</h4>
        <p style="color: #ddd;">${message}</p>
    `;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// Nota: el efecto de portada ahora se logra 100% con CSS (hero fijo detrás
// del contenido, ver .hero-section y .content en CCSB.css), igual que en
// boda100L. Ya no hace falta mover nada por JS en el scroll.


// Forzar limpieza de caches en clientes antiguos
(function() {
  function clearCaches() {
    if ('caches' in window) {
      caches.keys().then(keys => keys.forEach(k => caches.delete(k))).catch(() => {});
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(regs => {
        regs.forEach(reg => reg.unregister());
      }).catch(() => {});
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', clearCaches);
  } else {
    clearCaches();
  }
})();

// ------------------------------------------------------------------
// Compatibilidad con vistas previas embebidas (iframes que crecen al
// alto del contenido o que bloquean los onclick="" en línea).
// En el sitio normal (invitavale.com) nada de esto cambia el diseño.
// ------------------------------------------------------------------
(function () {
    function fixFrameHeight() {
        // Si la ventana mide más de 1400px de alto, el visor está estirando
        // la página: la portada fija (100vh) taparía todas las secciones.
        if (window.innerHeight > 1400) {
            document.documentElement.classList.add('tall-frame');
        }
    }

    function bindInlineHandlers() {
        const actions = {
            "enterWithMusicClick()": () => enterWithMusicClick(),
            "enterWithoutMusicClick()": () => enterWithoutMusicClick(),
            "openLocation('reception')": () => openLocation('reception'),
            "showDressCode()": () => showDressCode(),
            "closeDressCodeModal()": () => closeDressCodeModal(),
            "closeDressCodeModal(event)": () => closeDressCodeModal(),
            "sharePhotos()": () => sharePhotos(),
            "showGifts()": () => showGifts(),
            "closeGiftsModal()": () => closeGiftsModal(),
            "copyAccount()": () => copyAccount(),
            "confirmAttendance()": () => confirmAttendance(),
            "event.stopPropagation()": (e) => e.stopPropagation()
        };
        document.querySelectorAll('[onclick]').forEach((el) => {
            const code = el.getAttribute('onclick').trim();
            const fn = actions[code];
            if (!fn) return;
            el.removeAttribute('onclick');
            // los botones de bienvenida ya tienen su handler en setupModalButtons
            if (el.id === 'enterWithMusic' || el.id === 'enterWithoutMusic') return;
            el.onclick = fn;
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { fixFrameHeight(); bindInlineHandlers(); });
    } else {
        fixFrameHeight(); bindInlineHandlers();
    }
})();

// Aparición al hacer scroll: cada tarjeta entra y, dentro de ella, los
// elementos (título, ícono, textos, botón) aparecen uno tras otro.
(function () {
    const CHILD_SEL = '.section-title, .section-subtitle, .event-icon, .event-title, .event-details, ' +
        '.countdown-item, .party-icon, .gift-icon, .whatsapp-icon, .btn-wedding, ' +
        '.gold-card > h3, .gold-card > p, .party-card > h3, .party-card > p';
    const STEP = 0.2;   // segundos entre un elemento y el siguiente
    const BASE = 0.5;   // el primer elemento espera a que la tarjeta ya se vea

    function prepare(card) {
        const all = Array.from(card.querySelectorAll(CHILD_SEL));
        const items = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
        items.forEach((el, i) => {
            el.classList.add('rv');
            if (el.classList.contains('countdown-item')) el.classList.add('rv-pop');
            el.style.setProperty('--d', (BASE + Math.min(i, 9) * STEP).toFixed(2) + 's');
        });
        return items;
    }

    function initReveal() {
        if (!('IntersectionObserver' in window)) return;
        document.documentElement.classList.add('reveal-on');
        const cards = Array.from(document.querySelectorAll('.gold-card'));
        const itemsByCard = new Map(cards.map((c) => [c, prepare(c)]));

        // Títulos sueltos fuera de las tarjetas (ej. "Detalles")
        const loose = Array.from(document.querySelectorAll('.party-container > .section-title, .party-container > .section-subtitle'));
        loose.forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--d', (i * 0.15).toFixed(2) + 's'); });

        const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (!en.isIntersecting) return;
                const el = en.target;
                el.classList.add(el.classList.contains('gold-card') ? 'is-visible' : 'is-in');
                const items = itemsByCard.get(el) || [el];
                // Terminada la animación se quita el estado de aparición para
                // que los efectos de hover de botones y tarjetas sigan normales.
                setTimeout(() => items.forEach((it) => it.classList.add('rv-done')), (BASE + 10 * STEP + 2.2) * 1000);
                io.unobserve(el);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
        cards.forEach((el) => io.observe(el));
        loose.forEach((el) => io.observe(el));
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initReveal);
    else initReveal();
})();

// ------------------------------------------------------------------
// Entrada con portón. Al primer toque del invitado:
//   1) arranca la música (en el mismo gesto, requisito de Safari/iOS)
//   2) la cámara hace zoom al portón hasta que cubre toda la pantalla
//   3) el portón se abre y deja ver la invitación (la portada) de fondo
//   4) a los 5 s en la portada se hace un pequeño scroll automático
//      para que la persona sepa que debe deslizar hacia abajo
// ------------------------------------------------------------------
(function () {
    // ---- Ajustes ----
    const SHOW_MESSAGE   = false; // true = muestra el mensaje palabra por palabra al abrir el portón
    const ZOOM_MS        = 4200;  // duración total del zoom (sigue avanzando mientras la puerta se abre)
    const OPEN_DELAY_MS  = 700;   // la puerta empieza a abrirse apenas hay un pequeño acercamiento
    const OPEN_MS        = 2000;  // duración de la apertura del portón
    const NUDGE_WAIT_MS  = 5000;  // espera en la portada antes del scroll automático
    const NUDGE_FRACTION = 0.30;  // cuánto baja el scroll automático (30 % del alto de la pantalla)

    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let started = false;
    let finished = false;
    const timers = [];
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };

    function startMusicInGesture() {
        enableMusic = true;
        const musicPlayer = document.getElementById('musicPlayer');
        const bg = document.getElementById('bgMusic');
        if (bg) {
            // play() se llama dentro del toque (Safari/iOS lo exige), pero en
            // silencio: así el audio queda "desbloqueado" y luego solo hay que
            // reiniciarlo y quitarle el mute.
            bg.muted = true;
            bg.volume = 1;
            const pr = bg.play();
            if (pr && typeof pr.catch === 'function') pr.catch(() => {});
            return;
        }
        if (playerReady && player) {
            if (musicPlayer) musicPlayer.style.display = 'block';
            try {
                player.unMute();
                player.setVolume(100);
                player.playVideo();
            } catch (e) {}
            isPlaying = true;
            updateMusicIcon();
        }
    }

    let musicReleased = false;
    function releaseMusic() {
        if (musicReleased) return;
        musicReleased = true;
        const bg = document.getElementById('bgMusic');
        const musicPlayer = document.getElementById('musicPlayer');
        if (!bg) return;
        try { bg.currentTime = 0; } catch (e) {}
        bg.muted = false;
        if (bg.paused) { const pr = bg.play(); if (pr && pr.catch) pr.catch(() => {}); }
        if (musicPlayer) musicPlayer.style.display = 'block';
        isPlaying = true;
        updateMusicIcon();
    }

    // ---- Scroll automático de aviso ----
    function startScrollNudge() {
        if (reduce) return;
        let cancelled = false;
        let animating = false;
        const evs = ['wheel', 'touchstart', 'mousedown', 'keydown'];
        function cancel() { cancelled = true; cleanup(); }
        function onScroll() { if (!animating) cancel(); }
        function cleanup() {
            evs.forEach((ev) => window.removeEventListener(ev, cancel));
            window.removeEventListener('scroll', onScroll);
        }
        evs.forEach((ev) => window.addEventListener(ev, cancel, { passive: true }));
        window.addEventListener('scroll', onScroll, { passive: true });

        setTimeout(() => {
            if (cancelled || window.scrollY > 2) { cleanup(); return; }
            const dist = Math.round(window.innerHeight * NUDGE_FRACTION);
            const DOWN = 1000, HOLD = 600, UP = 1000;
            const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            const t0 = performance.now();
            animating = true;
            function frame(now) {
                if (cancelled) { animating = false; return; }
                const t = now - t0;
                let y;
                if (t < DOWN) y = dist * ease(t / DOWN);
                else if (t < DOWN + HOLD) y = dist;
                else if (t < DOWN + HOLD + UP) y = dist * (1 - ease((t - DOWN - HOLD) / UP));
                else { window.scrollTo(0, 0); animating = false; cleanup(); return; }
                window.scrollTo(0, Math.round(y));
                requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
        }, NUDGE_WAIT_MS);
    }

    // Todo terminó: se libera el scroll y se programa el aviso
    function endEverything() {
        document.documentElement.classList.remove('intro-lock');
        document.documentElement.classList.add('intro-done');
        startScrollNudge();
    }

    // ---- Mensaje palabra por palabra (opcional, ver SHOW_MESSAGE) ----
    let msgStarted = false, msgEnded = false, msgTimer = null;
    function buildWords(el, startDelay, step) {
        const words = el.textContent.trim().split(/\s+/);
        el.textContent = '';
        let d = startDelay;
        words.forEach((w, i) => {
            const span = document.createElement('span');
            span.className = 'w';
            span.textContent = w;
            span.style.animationDelay = d.toFixed(2) + 's';
            el.appendChild(span);
            if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
            d += step;
        });
        return d;
    }
    function endMessage() {
        if (msgEnded) return;
        msgEnded = true;
        clearTimeout(msgTimer);
        const msg = document.getElementById('introMessage');
        if (!msg) { endEverything(); return; }
        msg.classList.add('is-leaving');
        setTimeout(endEverything, 700);
        setTimeout(() => msg.remove(), 2000);
    }
    function startMessage() {
        if (msgStarted) return;
        msgStarted = true;
        const msg = document.getElementById('introMessage');
        if (!msg) { endEverything(); return; }
        let t = 0.6;
        msg.querySelectorAll('[data-reveal]').forEach((el) => {
            const kind = el.getAttribute('data-reveal');
            if (kind === 'title') { t = buildWords(el, t, 0.32) + 0.5; }
            else if (kind === 'text') { t = buildWords(el, t, reduce ? 0.02 : 0.17) + 0.7; }
            else { el.style.animationDelay = t.toFixed(2) + 's'; el.classList.add('w-block'); t += 1.2; }
        });
        msg.classList.add('is-on');
        msgTimer = setTimeout(endMessage, (t + 2.6) * 1000);
        const skip = document.getElementById('msgSkip');
        if (skip) skip.addEventListener('click', endMessage);
    }

    // ---- Portón ----
    function openDoors() {
        const gate = document.getElementById('introGate');
        if (gate) gate.classList.add('is-open');
        // La portada empieza a animarse justo cuando el portón se abre
        document.documentElement.classList.add('intro-done');
    }

    function finishIntro() {
        if (finished) return;
        finished = true;
        timers.forEach(clearTimeout);
        releaseMusic();
        const gate = document.getElementById('introGate');
        document.documentElement.classList.add('intro-done');
        if (gate) gate.classList.add('is-open', 'is-gone');
        if (SHOW_MESSAGE) {
            later(startMessage, 500);
        } else {
            later(endEverything, 900);
        }
        later(() => { if (gate) gate.remove(); }, 1500);
    }

    function startIntro(e) {
        if (e) e.preventDefault();
        if (started) return;
        started = true;
        const gate = document.getElementById('introGate');
        const stage = document.getElementById('doorStage');
        startMusicInGesture();
        if (!gate || !stage) { finishIntro(); return; }

        // Zoom necesario para que las hojas del portón cubran toda la pantalla
        const sw = stage.offsetWidth || window.innerWidth;
        const zoom = Math.max(
            window.innerWidth  / (0.5596 * sw),
            window.innerHeight / (0.6706 * sw)
        ) * 1.06;
        gate.style.setProperty('--zoom', zoom.toFixed(3));
        gate.style.setProperty('--zoom-ms', (ZOOM_MS / 1000) + 's');
        gate.classList.add('is-playing');
        void gate.offsetWidth; // fuerza reflow para que la transición arranque
        gate.classList.add('is-zooming');

        const zoomMs = reduce ? 200 : ZOOM_MS;
        const openMs = reduce ? 200 : OPEN_MS;
        later(releaseMusic, reduce ? 0 : 1200);
        const openAt = reduce ? 200 : OPEN_DELAY_MS;
        later(openDoors, openAt);
        later(finishIntro, Math.max(zoomMs, openAt + openMs) + 200);
    }

    function initIntro() {
        const gate = document.getElementById('introGate');
        if (!gate) { document.documentElement.classList.add('intro-done'); startScrollNudge(); return; }
        document.documentElement.classList.add('intro-lock');
        gate.addEventListener('click', startIntro);
        gate.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') startIntro(e); });
        const skip = document.getElementById('introSkip');
        if (skip) skip.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!started) { started = true; startMusicInGesture(); }
            finishIntro();
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initIntro);
    else initIntro();
})();

// ------------------------------------------------------------------
// Mensaje de invitación: se escribe letra por letra cuando aparece.
// ------------------------------------------------------------------
(function () {
    const p = document.getElementById('msgText');
    if (!p) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('js-msg');
    const ghost = p.querySelector('.msg-ghost');
    const live = p.querySelector('.msg-live');
    const text = ghost.textContent;
    let started = false;

    // todas las letras quedan colocadas desde el inicio (invisibles), así
    // las líneas no se mueven mientras se "escribe"
    const chars = Array.from(text).map((ch) => {
        const s = document.createElement('span');
        s.className = 'msg-ch';
        s.textContent = ch;
        live.appendChild(s);
        return s;
    });

    function type() {
        if (started) return;
        started = true;
        let i = 0;
        chars[0].classList.add('is-cur');
        function step() {
            if (i >= chars.length) { p.classList.add('is-done'); return; }
            const el = chars[i];
            if (i > 0) chars[i - 1].classList.remove('is-cur');
            el.classList.add('on', 'is-cur');
            const ch = text[i++];
            // pausas naturales en comas y puntos, como alguien escribiendo
            let wait = 34 + Math.random() * 30;
            if (ch === ',') wait = 260;
            else if (ch === '.') wait = 520;
            else if (ch === ' ') wait = 45;
            setTimeout(step, wait);
        }
        setTimeout(step, 700);
    }

    function arm() {
        if (!('IntersectionObserver' in window)) { type(); return; }
        const io = new IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) { io.disconnect(); type(); }
        }, { threshold: 0.45 });
        io.observe(p);
    }
    // espera a que el invitado pase la portada de entrada
    const root = document.documentElement;
    if (root.classList.contains('intro-done') || !document.getElementById('introGate')) arm();
    else {
        const mo = new MutationObserver(() => {
            if (root.classList.contains('intro-done')) { mo.disconnect(); arm(); }
        });
        mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    }
})();
