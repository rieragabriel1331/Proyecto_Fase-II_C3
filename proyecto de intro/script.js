// ===============datos estaticos y variables globales :b===========================

const usuarios = [
    { u: "ClienteUCV", p: "Central_123", rol: "Cliente", link: "cliente.html" },
    { u: "caja_01", p: "Cajero#123", rol: "Cajero", link: "caja.html" },
    { u: "adminRoot", p: "cafetinAdmin", rol: "Gestión", link: "admin.html" }
];

const productosIniciales = [
    { id: 1, nombre: "Café con Leche", precio: 2.5, img: "imagenes/cafe_con_leche.jpg", stock: 10 },
    { id: 2, nombre: "Empanada de Queso", precio: 1.5, img: "imagenes/empanadas.jpg", stock: 15 },
    { id: 3, nombre: "Jugo de Naranja", precio: 3.0, img: "imagenes/jugo_de_naranja.jpg", stock: 8 },
    { id: 4, nombre: "Malta", precio: 1.5, img: "imagenes/malta.jpg", stock: 12 },
    { id: 5, nombre: "Pastelitos", precio: 3.0, img: "imagenes/pastelitos.jpg", stock: 7 },
    { id: 6, nombre: "Chocolate", precio: 4.0, img: "imagenes/chocolate.jpg", stock: 5 },
    { id: 7, nombre: "Pepito", precio: 1.0, img: "imagenes/pepito.jpg", stock: 20 },
    { id: 8, nombre: "DoritosXXL", precio: 5.0, img: "imagenes/doritos.jpg", stock: 6 },
    { id: 9, nombre: "Pepitos de Carne", precio: 7.0, img: "imagenes/pepitosanwi.jpg", stock: 4 },
    { id: 10, nombre: "Hamburguesa", precio: 4.0, img: "imagenes/anvorgesa.jpg", stock: 9 },
    { id: 11, nombre: "Salchipapa", precio: 6.0, img: "imagenes/salchipapa.jpg", stock: 11 }
];

let productosMenu = JSON.parse(localStorage.getItem("productosMenu")) || productosIniciales;

function guardarProductos() {
    localStorage.setItem("productosMenu", JSON.stringify(productosMenu));
}

let carrito = [];
let ventaActualCaja = [];
let historial = [];

// =====================Login y navegacion=====================

function toggleLogin() {
    const drawer = document.getElementById('loginDrawer');
    const overlay = document.getElementById('overlay');
    if (drawer && overlay) {
        drawer.classList.toggle('active');
        overlay.classList.toggle('active');
    }
}

const formLogin = document.getElementById('formLogin');
if (formLogin) {
    formLogin.addEventListener('submit', function(e) {
        e.preventDefault();
        const userVal = document.getElementById('userInput').value;
        const passVal = document.getElementById('passInput').value;
        const errorMsg = document.getElementById('errorMsg');
        const encontrado = usuarios.find(user => user.u === userVal && user.p === passVal);

        if (encontrado) {
            localStorage.setItem("usuarioLogueado", encontrado.u);
            window.location.href = encontrado.link; 
        } else {
            if (errorMsg) {
                errorMsg.innerText = "Credenciales incorrectas.";
                errorMsg.style.color = "red";
            }
        }
    });
}

function cerrarSesion() {
    localStorage.clear();
    window.location.href = "index.html";
}

// =================modulo cliente=========================
if (window.location.pathname.includes("cliente.html")) {
    const nombre = localStorage.getItem("usuarioLogueado") || "ClienteUCV";
    const saludo = document.getElementById("saludoUsuario");
    if (saludo) saludo.innerText = "Hola, " + nombre;

    renderizarCatalogoCliente();
    actualizarInterfazCarrito(); 
}

function renderizarCatalogoCliente() {
    const catalogoDiv = document.getElementById("catalogo");
    if (!catalogoDiv) return;
    catalogoDiv.innerHTML = "";
    productosMenu.forEach(prod => {
        const disponible = prod.stock > 0;
        catalogoDiv.innerHTML += `
            <div class="tarjeta-producto ${!disponible ? 'agotado' : ''}">
                <img src="${prod.img}" onerror="this.src='https://via.placeholder.com/150'">
                <h3>${prod.nombre}</h3>
                <p>Precio: $${prod.precio.toFixed(2)}</p>
                <p>Stock: ${prod.stock}</p>
                <button onclick="añadirAlCarrito(${prod.id})" ${!disponible ? 'disabled' : ''}>
                    ${disponible ? 'Añadir al Carrito' : 'Agotado'}
                </button>
            </div>`;
    });
}

function toggleCarrito() {
    const drawer = document.getElementById('carritoDrawer');
    const overlay = document.getElementById('overlayCarrito');
    if (drawer) drawer.classList.toggle('active');
    if (overlay) overlay.classList.toggle('active');
}

function añadirAlCarrito(id) {
    const producto = productosMenu.find(p => p.id === id);
    if (producto && producto.stock > 0) {
        producto.stock -= 1;
        guardarProductos();
        carrito.push({ ...producto, tempId: Date.now() + Math.random() });
        actualizarInterfazCarrito();
        renderizarCatalogoCliente(); 
    }
}

function quitarDelCarrito(tempId) {
    const item = carrito.find(i => i.tempId === tempId);
    if (item) {
        const productoOriginal = productosMenu.find(p => p.id === item.id);
        if (productoOriginal) {
            productoOriginal.stock += 1;
            guardarProductos();
        }
        carrito = carrito.filter(i => i.tempId !== tempId);
        actualizarInterfazCarrito();
        renderizarCatalogoCliente();
    }
}

function actualizarInterfazCarrito() {
    const lista = document.getElementById("listaCarrito");
    const totalTxt = document.getElementById("totalCarrito");
    const contadorTxt = document.getElementById("contadorCarrito");
    
    const total = carrito.reduce((sum, item) => sum + item.precio, 0);
    
    if (!lista) return;
    lista.innerHTML = carrito.length === 0 ? '<li class="carrito-vacio">El carrito está vacío</li>' : "";
    
    carrito.forEach(item => {
        const li = document.createElement("li");
        li.className = "item-carrito-lista";
        li.innerHTML = `
            <span>${item.nombre} ($${item.precio.toFixed(2)})</span>
            <button onclick="quitarDelCarrito(${item.tempId})" class="btn-quitar">✕</button>
        `;
        lista.appendChild(li);
    });

    if (totalTxt) totalTxt.innerText = total.toFixed(2);
    if (contadorTxt) contadorTxt.innerText = carrito.length;
}

function procesarCompra() {
    const msg = document.getElementById("mensajeCompra");
    if (carrito.length === 0) return;

    const detalle = carrito.map(i => i.nombre).join(", ");
    const total = carrito.reduce((s, i) => s + i.precio, 0);
    historial.push({ 
        fecha: new Date().toLocaleTimeString(), 
        monto: total, 
        productos: detalle 
    });
    
    actualizarHistorial();
    if (msg) {
        msg.innerText = "Recibo Emitido ¡Gracias por su compra!";
        msg.style.color = "green";
    }

    carrito = [];
    actualizarInterfazCarrito();
    setTimeout(() => {
        toggleCarrito();
        if (msg) msg.innerText = "";
        const secRes = document.getElementById("seccionReseña");
        if (secRes) secRes.style.display = "block";
    }, 2000);
}

function actualizarHistorial() {
    const listaH = document.getElementById("listaHistorial");
    if (!listaH) return;
    
    listaH.innerHTML = "";
    if (historial.length === 0) {
        listaH.innerHTML = "<p>Aún no has realizado compras.</p>";
        return;
    }

    historial.forEach((h, i) => {
        const div = document.createElement("div");
        div.className = "ticket-historial";
        div.innerHTML = `
            <strong>Compra #${i+1} - ${h.fecha}</strong><br>
            <small>Productos: ${h.productos}</small><br>
            <span>Total: $${h.monto.toFixed(2)}</span>
        `;
        listaH.appendChild(div);
    });
}

function enviarReseña() {
    const texto = document.getElementById("textoReseña").value;
    const estrellas = document.getElementById("puntosReseña").value;
    const listaR = document.getElementById("listaReseñas");
    
    if (!texto.trim()) return;

    const div = document.createElement("div");
    div.className = "ticket-historial";
    div.innerHTML = `
        <strong>${localStorage.getItem("usuarioLogueado") || "Cliente"}</strong> 
        - ${"⭐".repeat(estrellas)}
        <p>"${texto}"</p>
    `;
    
    if (listaR.innerHTML.includes("Aún no hay reseñas")) {
        listaR.innerHTML = "";
    }
    listaR.appendChild(div); 
    
    document.getElementById("textoReseña").value = "";
    document.getElementById("seccionReseña").style.display = "none";
}

// ================== modulo caja========================
if (window.location.pathname.includes("caja.html")) {
    renderizarCatalogoCaja();
}

function renderizarCatalogoCaja() {
    const catalogoCaja = document.getElementById("catalogoCaja");
    if (!catalogoCaja) return;
    catalogoCaja.innerHTML = "";
    productosMenu.forEach(prod => {
        catalogoCaja.innerHTML += `
            <div class="item-pos ${prod.stock <= 0 ? 'agotado' : ''}" onclick="agregarAVentaCaja(${prod.id})">
                ${prod.nombre}<br><b>$${prod.precio.toFixed(2)}</b><br>
                <small>Stock: ${prod.stock}</small>
            </div>`;
    });
}

function agregarAVentaCaja(id) {
    const p = productosMenu.find(prod => prod.id === id);
    if (p && p.stock > 0) {
        p.stock -= 1;
        guardarProductos();
        ventaActualCaja.push({ ...p, tempId: Date.now() + Math.random() });
        actualizarInterfazCaja();
        renderizarCatalogoCaja();
    }
}

function quitarDeVentaCaja(tempId) {
    const item = ventaActualCaja.find(i => i.tempId === tempId);
    if (item) {
        const prod = productosMenu.find(p => p.id === item.id);
        if (prod) {
            prod.stock += 1;
            guardarProductos();
        }
        ventaActualCaja = ventaActualCaja.filter(i => i.tempId !== tempId);
        actualizarInterfazCaja();
        renderizarCatalogoCaja();
    }
}

function actualizarInterfazCaja() {
    const lista = document.getElementById("listaVenta");
    const totalTxt = document.getElementById("totalVenta");
    let totalCaja = ventaActualCaja.reduce((s, i) => s + i.precio, 0);
    
    if (!lista) return;
    lista.innerHTML = "";
    ventaActualCaja.forEach(i => {
        lista.innerHTML += `
            <li class="item-carrito-lista">
                ${i.nombre} $${i.precio.toFixed(2)} 
                <button onclick="quitarDeVentaCaja(${i.tempId})" class="btn-quitar">✕</button>
            </li>`;
    });
    if (totalTxt) totalTxt.innerText = totalCaja.toFixed(2);
}

function finalizarVentaCaja() {
    const msg = document.getElementById("mensajeCaja");
    if (ventaActualCaja.length === 0) return;
    
    const detalle = ventaActualCaja.map(i => i.nombre).join(", ");
    const totalVenta = ventaActualCaja.reduce((s, i) => s + i.precio, 0);
    
    const nuevaVenta = {
        fecha: new Date().toLocaleTimeString(),
        monto: totalVenta,
        productos: detalle
    };

    let ventasGlobales = JSON.parse(localStorage.getItem("ventasGlobales")) || [];
    ventasGlobales.push(nuevaVenta);
    localStorage.setItem("ventasGlobales", JSON.stringify(ventasGlobales));

    const listaH = document.getElementById("listaHistorialCaja");
    if (listaH) {
        if (listaH.innerHTML.includes("No se han registrado")) listaH.innerHTML = "";
        const div = document.createElement("div");
        div.className = "ticket-historial";
        div.innerHTML = `
            <strong>Venta ${new Date().toLocaleTimeString()}</strong><br>
            <small>${detalle}</small><br>
            <span>Total: $${totalVenta.toFixed(2)}</span>
        `;
        listaH.prepend(div);
    }

    if (msg) {
        msg.innerText = "¡Venta Procesada!";
        msg.style.color = "green";
    }
    ventaActualCaja = [];
    actualizarInterfazCaja();
    setTimeout(() => {
        if (msg) msg.innerText = "";
    }, 2000);
}

// =====================Modulo admin=====================


if (window.location.pathname.includes("admin.html")) {
    const ventas = JSON.parse(localStorage.getItem("ventasGlobales")) || [];
    const totalRecaudado = ventas.reduce((sum, v) => sum + v.monto, 0);
    const recaudacionTxt = document.getElementById("recaudacionTotal");
    const cantidadTxt = document.getElementById("cantidadVentas");
    if (recaudacionTxt) recaudacionTxt.innerText = totalRecaudado.toFixed(2);
    if (cantidadTxt) cantidadTxt.innerText = ventas.length;
    const formAgregar = document.getElementById("formAgregarProducto");
    const inventarioDiv = document.getElementById("listaInventarioAdmin");
  window.renderizarInventarioAdmin = function() {
    if (!inventarioDiv) return;
    inventarioDiv.innerHTML = "";
    productosMenu.forEach((prod, index) => {
        inventarioDiv.innerHTML += `
            <div class="item-admin-producto">
                <div class="producto-info">
                    <strong>${prod.nombre}</strong> - $${prod.precio.toFixed(2)} 
                    <span>Stock: ${prod.stock}</span>
                </div>
                <div class="admin-botones">
                    <button onclick="decrementarStock(${index})" class="btn-admin azul small">-</button>
                    <button onclick="incrementarStock(${index})" class="btn-admin verde small">+</button>
                    <button onclick="editarProducto(${index})" class="btn-admin naranja medium">Editar</button>
                    <button onclick="eliminarProducto(${index})" class="btn-admin rojo medium">Eliminar</button>
                </div>
            </div>`;
    });
};

    if (formAgregar) {
        formAgregar.addEventListener("submit", (e) => {
            e.preventDefault();
            const nombre = document.getElementById("nombreProd").value;
            const precio = parseFloat(document.getElementById("precioProd").value);
            const stock = parseInt(document.getElementById("stockProd").value);
            const img = document.getElementById("urlProd").value;

            const nuevoId = Date.now(); 
            const nuevoProducto = {
                id: nuevoId,
                nombre: nombre,
                precio: precio,
                stock: stock,
                img: img
            };
            productosMenu.push(nuevoProducto);
            guardarProductos();
            renderizarInventarioAdmin();
            formAgregar.reset();
        });
    }

    renderizarInventarioAdmin();
}

function incrementarStock(index) {
    if (productosMenu[index]) {
        productosMenu[index].stock += 1;
        guardarProductos();
        if (window.location.pathname.includes("admin.html")) {
            renderizarInventarioAdmin();
        }
    }
}

function decrementarStock(index) {
    if (productosMenu[index] && productosMenu[index].stock > 0) {
        productosMenu[index].stock -= 1;
        guardarProductos();
        if (window.location.pathname.includes("admin.html")) {
            renderizarInventarioAdmin();
        }
    }
}

function editarProducto(index) {
    const nuevoPrecio = prompt("Nuevo precio:", productosMenu[index].precio);
    if (nuevoPrecio !== null) {
        productosMenu[index].precio = parseFloat(nuevoPrecio);
    }
    const nuevoStock = prompt("Nuevo stock:", productosMenu[index].stock);
    if (nuevoStock !== null) {
        productosMenu[index].stock = parseInt(nuevoStock);
    }
    guardarProductos();
    if (window.location.pathname.includes("admin.html")) {
        renderizarInventarioAdmin();
    }
}

function eliminarProducto(index) {
    if (confirm("¿Estás seguro de eliminar este producto?")) {
        productosMenu.splice(index, 1);
        guardarProductos();
        if (window.location.pathname.includes("admin.html")) {
            renderizarInventarioAdmin();
        }
    }
}

// ================= Sync entre paginas -n-  no se por que CLIENTE NO SIRVE AAAAAAAAAAA=========================

function actualizarTodasLasVistas() {
    if (window.location.pathname.includes("cliente.html")) {
        renderizarCatalogoCliente();
        carrito = carrito.filter(item => {
            const existe = productosMenu.some(p => p.id === item.id);
            if (!existe) {
                const productoOriginal = productosMenu.find(p => p.id === item.id);
                if (productoOriginal) {
                    productoOriginal.stock += 1;
                }
            }
            return existe;
        });
        actualizarInterfazCarrito();
        
        console.log("Cliente actualizado con stock:", productosMenu.map(p => `${p.nombre}: ${p.stock}`));
    }
    
    if (window.location.pathname.includes("caja.html")) {
        renderizarCatalogoCaja();
        
        ventaActualCaja = ventaActualCaja.filter(item => {
            return productosMenu.some(p => p.id === item.id);
        });
        actualizarInterfazCaja();
    }
    
    if (window.location.pathname.includes("admin.html")) {
        if (typeof window.renderizarInventarioAdmin === 'function') {
            window.renderizarInventarioAdmin();
        }
    }
}

window.addEventListener("storage", (e) => {
    if (e.key === "productosMenu") {
        productosMenu = JSON.parse(e.newValue);
        
        actualizarTodasLasVistas();
        
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const stored = localStorage.getItem("productosMenu");
    if (stored) {
        productosMenu = JSON.parse(stored);
        actualizarTodasLasVistas();
    }
});