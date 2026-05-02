/* ════════════════════════════════
   ROUTER
════════════════════════════════ */
const rutas = {
    'inicio':       'pagina-inicio',      // FIX: era 'pagina-inicioo' (typo)
    'catalogo':     'pagina-catalogo',
    'como-funciona':'pagina-como-funciona',
    'carrito':      'pagina-carrito',
    'contacto': 'pagina-contacto'
};

function navegar(hash) {
    const ruta = hash.replace('#', '') || 'inicio';
    const idPagina = rutas[ruta];
    if (!idPagina) return;  // FIX: era "if (idPagina) return" — lógica invertida

    document.querySelectorAll('.pagina').forEach(p => p.classList.remove('activa'));

    const pagina = document.getElementById(idPagina);
    if (pagina) {
        pagina.classList.add('activa');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Cierra el menú móvil al navegar
    document.getElementById('menu-movil').classList.remove('abierto'); // FIX: era "Document" con D mayúscula
}

window.addEventListener('hashchange', () => navegar(location.hash));
window.addEventListener('load', () => navegar(location.hash));

/* ════════════════════════════════
   HEADER — efecto scroll
════════════════════════════════ */
window.addEventListener('scroll', () => {
    document.getElementById('header')
        .classList.toggle('scrolled', window.scrollY > 40);
});

/* ════════════════════════════════
   MENÚ MÓVIL
════════════════════════════════ */
document.getElementById('hamburguesa').addEventListener('click', () => {
    document.getElementById('menu-movil').classList.toggle('abierto');
});
document.querySelectorAll('.link-movil').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('menu-movil').classList.remove('abierto');
    });
});

/* ════════════════════════════════
   PRODUCTOS — datos
════════════════════════════════ */
const productos = [
    { id: 1, nombre: 'Osito de camiseta', categoria: 'camisetas', cat: 'camisetas', precio: 45, emoji: '🧸', desc: 'Hecho con tu camiseta favorita.' },
    { id: 2, nombre: 'Oso jersey de lana', categoria: 'Jerseys',   cat: 'jerseys',  precio: 55, emoji: '🐻', desc: 'Cálido como el jersey del que nació.' },
    { id: 3, nombre: 'Conejito bebé',      categoria: 'Ropa de bebé', cat: 'bebe', precio: 50, emoji: '🐰', desc: 'El recuerdo más tierno de la primera ropa.' },
    { id: 4, nombre: 'Osito especial',     categoria: 'Otros',      cat: 'otros',   precio: 60, emoji: '⭐', desc: 'Cualquier prenda con historia.' },
    { id: 5, nombre: 'Oso camiseta franjas', categoria: 'camisetas', cat: 'camisetas', precio: 45, emoji: '🧸', desc: 'Perfecto para camisetas a rayas.' },
    { id: 6, nombre: 'Osito bebé pijama',  categoria: 'Ropa de bebé', cat: 'bebe',  precio: 50, emoji: '🐻', desc: 'De los primeros pijamas del pequeño.' },
];

/* ════════════════════════════════
   CATÁLOGO — render y filtros
════════════════════════════════ */
function renderizarProductos(filtro = 'todos') {
    const grid = document.getElementById('productos-grid');
    const lista = filtro === 'todos'
        ? productos
        : productos.filter(p => p.cat === filtro);

    if (lista.length === 0) {
        grid.innerHTML = '<p class="texto-vacio">No hay productos en esta categoría.</p>';
        return;
    }

    grid.innerHTML = lista.map(p => `
        <div class="tarjeta">
            <div class="tarjeta-img">
                <div class="img-placeholder">${p.emoji}</div>
            </div>
            <div class="tarjeta-info">
                <p class="tarjeta-cat">${p.categoria}</p>
                <h3>${p.nombre}</h3>
                <p class="tarjeta-desc">${p.desc}</p>
                <div class="tarjeta-footer">
                    <span class="tarjeta-precio">${p.precio},00 €</span>
                    <button class="btn-añadir" onclick="añadirAlCarrito(${JSON.stringify(p).replace(/"/g, '&quot;')})">
                        + Añadir
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Filtros del catálogo
document.getElementById('filtros').addEventListener('click', e => {
    const btn = e.target.closest('.filtro');
    if (!btn) return;
    document.querySelectorAll('.filtro').forEach(f => f.classList.remove('activo'));
    btn.classList.add('activo');
    renderizarProductos(btn.dataset.cat);
});

/* ════════════════════════════════
   CARRITO
════════════════════════════════ */
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

function guardarCarrito() {
    localStorage.setItem('carrito', JSON.stringify(carrito)); // FIX: era JSON.stringify('carrito')
}

// Añade un producto al carrito
function añadirAlCarrito(producto) {
    const existe = carrito.find(p => p.id === producto.id);
    if (existe) {
        existe.cantidad++;
    } else {
        carrito.push({ ...producto, cantidad: 1 });
    }
    guardarCarrito();
    actualizarContador();
    mostrarNotificacion(producto.nombre);
}

// Elimina un producto del carrito
function eliminarDelCarrito(id) {
    carrito = carrito.filter(p => p.id !== id);
    guardarCarrito();
    actualizarContador();
    renderizarCarrito();
}

// Actualiza el numerito del carrito en el header
function actualizarContador() {
    const total = carrito.reduce((sum, p) => sum + p.cantidad, 0); // FIX: faltaba "sum +"
    const contador = document.getElementById('contador-carrito');
    if (!contador) return;
    contador.textContent = total;
    if (total === 0) {                      // FIX: classList.toggle recibía args mal
        contador.classList.add('oculto');
    } else {
        contador.classList.remove('oculto');
    }
}

// Pinta los productos en la página del carrito
function renderizarCarrito() {
    const contenedor = document.getElementById('carrito-items');
    const subtotalEl = document.getElementById('carrito-subtotal');
    const totalEl    = document.getElementById('carrito-total');
    const ENVIO = 4.99;

    if (carrito.length === 0) {
        contenedor.innerHTML = '<p class="texto-vacio">Tu carrito está vacío.</p>';
        subtotalEl.textContent = '0,00 €';
        totalEl.textContent    = `${ENVIO.toFixed(2).replace('.', ',')} €`;
        actualizarBotonWhatsApp();
        return;
    }

    contenedor.innerHTML = carrito.map(p => `
        <div class="carrito-item">
            <div class="carrito-item-img">${p.emoji || '🧸'}</div>
            <div class="carrito-item-info">
                <h4>${p.nombre}</h4>
                <p>${p.categoria} · x${p.cantidad}</p>
            </div>
            <p class="carrito-item-precio">${(p.precio * p.cantidad).toFixed(2).replace('.', ',')} €</p>
            <button class="btn-eliminar" onclick="eliminarDelCarrito(${p.id})" title="Eliminar">✕</button>
        </div>
    `).join('');

    const subtotal = carrito.reduce((sum, p) => sum + p.precio * p.cantidad, 0);
    subtotalEl.textContent = `${subtotal.toFixed(2).replace('.', ',')} €`;
    totalEl.textContent    = `${(subtotal + ENVIO).toFixed(2).replace('.', ',')} €`;
    actualizarBotonWhatsApp();
}

/* ════════════════════════════════
   BOTÓN WHATSAPP
════════════════════════════════ */
const NUMERO_WHATSAPP = '34671860690';

function actualizarBotonWhatsApp() {
    const btn = document.getElementById('btn-whatsapp');
    if (!btn) return;
    const ENVIO = 4.99;

    if (carrito.length === 0) {
        btn.style.opacity = '0.4';
        btn.style.pointerEvents = 'none';
        return;
    }

    btn.style.opacity = '1';
    btn.style.pointerEvents = 'auto';

    const lineas = carrito.map(p =>
        `• ${p.nombre} x${p.cantidad} — ${(p.precio * p.cantidad).toFixed(2)}€`
    );
    const subtotal = carrito.reduce((sum, p) => sum + p.precio * p.cantidad, 0);

    const mensaje = [
        '¡Hola! Me gustaría hacer un pedido:',
        '',
        ...lineas,
        '',
        `Subtotal: ${subtotal.toFixed(2)}€`,
        `Envío: ${ENVIO.toFixed(2)}€`,
        `Total: ${(subtotal + ENVIO).toFixed(2)}€`,
        '',
        'Mi dirección de envío es:',
    ].join('\n');

    btn.href   = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
    btn.target = '_blank';
}

/* ════════════════════════════════
   NOTIFICACIÓN "Añadido al carrito"
════════════════════════════════ */
function mostrarNotificacion(nombre) {
    const anterior = document.getElementById('notificacion');
    if (anterior) anterior.remove();

    const notif = document.createElement('div');
    notif.id = 'notificacion';
    notif.textContent = `✓ "${nombre}" añadido al carrito`;
    notif.style.cssText = `
        position: fixed;
        bottom: 2rem;
        left: 50%;
        transform: translateX(-50%);
        background: var(--negro);
        color: var(--blanco);
        padding: 0.85rem 1.75rem;
        border-radius: 100px;
        font-size: 0.88rem;
        font-family: var(--fuente-cuerpo);
        z-index: 999;
        animation: subirNotif 0.3s ease;
        white-space: nowrap;
    `;

    if (!document.getElementById('estilo-notif')) {
        const style = document.createElement('style');
        style.id = 'estilo-notif';
        style.textContent = `
            @keyframes subirNotif {
                from { opacity: 0; transform: translateX(-50%) translateY(10px); }
                to   { opacity: 1; transform: translateX(-50%) translateY(0); }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 2500);
}

/* ════════════════════════════════
   ARRANQUE
════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
    actualizarContador();
    renderizarCarrito();
    renderizarProductos(); // FIX: faltaba llamar a esto — el catálogo estaba siempre vacío
});

// Función del formulario:
function enviarContactoWhatsApp() {
    const nombre  = document.getElementById('contacto-nombre').value.trim();
    const mensaje = document.getElementById('contacto-mensaje').value.trim();

    if (!nombre || !mensaje) {
        alert('Por favor rellena todos los campos.');
        return;
    }

    const texto = [`Hola, soy ${nombre}.`, '', mensaje].join('\n');
    window.open(
        `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(texto)}`,
        '_blank'
    );
}
