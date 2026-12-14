// ==========================================
// 1. ESTADO INICIAL Y ALMACENAMIENTO LOCAL
// ==========================================

// Cargar datos guardados o iniciar con valores por defecto
let usuarios = JSON.parse(localStorage.getItem('negocio_usuarios')) || [
    { usuario: 'admin', pass: '1234', rol: 'Administrador' }
];

let productos = JSON.parse(localStorage.getItem('negocio_productos')) || [
    { id: 1, nombre: 'Lavandina Concentrada 2L', categoria: 'Limpieza', costo: 850, precio: 1300, stock: 25 },
    { id: 2, nombre: 'Detergente Limón 750ml', categoria: 'Limpieza', costo: 700, precio: 1100, stock: 18 },
    { id: 3, nombre: 'Perfume Textil Lavanda 500ml', categoria: 'Perfumería', costo: 1200, precio: 2100, stock: 12 },
    { id: 4, nombre: 'Jabón Líquido Ropa 3L (Suelto)', categoria: 'Sueltos', costo: 1500, precio: 2500, stock: 4 }
];

let ventas = JSON.parse(localStorage.getItem('negocio_ventas')) || [];
let usuarioActivo = JSON.parse(sessionStorage.getItem('negocio_sesion')) || null;
let carrito = [];

// Guardar en localStorage
function guardarDatos() {
    localStorage.setItem('negocio_usuarios', JSON.stringify(usuarios));
    localStorage.setItem('negocio_productos', JSON.stringify(productos));
    localStorage.setItem('negocio_ventas', JSON.stringify(ventas));
}

// Formatear dinero
function formatoMoneda(valor) {
    return '$' + Number(valor).toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

// ==========================================
// 2. SISTEMA DE USUARIOS Y LOGIN
// ==========================================
const pantallaLogin = document.getElementById('pantalla-login');
const sistemaPrincipal = document.getElementById('sistema-principal');
const formLogin = document.getElementById('form-login');
const formRegistro = document.getElementById('form-registro-usuario');

// Verificar si ya hay sesión iniciada
function verificarSesion() {
    if (usuarioActivo) {
        pantallaLogin.classList.add('oculto');
        sistemaPrincipal.classList.remove('oculto');
        document.getElementById('info-usuario-activo').textContent = `${usuarioActivo.usuario} (${usuarioActivo.rol})`;
        actualizarTodo();
    } else {
        pantallaLogin.classList.remove('oculto');
        sistemaPrincipal.classList.add('oculto');
    }
}

// Iniciar sesión
formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('login-usuario').value.trim();
    const pass = document.getElementById('login-pass').value.trim();

    const encontrado = usuarios.find(u => u.usuario.toLowerCase() === user.toLowerCase() && u.pass === pass);
    if (encontrado) {
        usuarioActivo = encontrado;
        sessionStorage.setItem('negocio_sesion', JSON.stringify(usuarioActivo));
        formLogin.reset();
        verificarSesion();
    } else {
        alert('Usuario o contraseña incorrectos.');
    }
});

// Mostrar / ocultar registro de nuevo usuario
document.getElementById('btn-mostrar-registro').addEventListener('click', (e) => {
    e.preventDefault();
    formRegistro.classList.remove('oculto');
});

document.getElementById('btn-cancelar-registro').addEventListener('click', () => {
    formRegistro.classList.add('oculto');
    formRegistro.reset();
});

// Crear nuevo usuario
formRegistro.addEventListener('submit', (e) => {
    e.preventDefault();
    const nuevoUser = document.getElementById('reg-usuario').value.trim();
    const nuevaPass = document.getElementById('reg-pass').value.trim();
    const nuevoRol = document.getElementById('reg-rol').value;

    if (usuarios.some(u => u.usuario.toLowerCase() === nuevoUser.toLowerCase())) {
        alert('Ese nombre de usuario ya existe.');
        return;
    }

    usuarios.push({ usuario: nuevoUser, pass: nuevaPass, rol: nuevoRol });
    guardarDatos();
    alert('Usuario creado correctamente. Ya puedes iniciar sesión.');
    formRegistro.reset();
    formRegistro.classList.add('oculto');
});

// Cerrar sesión
document.getElementById('btn-cerrar-sesion').addEventListener('click', () => {
    usuarioActivo = null;
    sessionStorage.removeItem('negocio_sesion');
    verificarSesion();
});

// ==========================================
// 3. NAVEGACIÓN POR PESTAÑAS
// ==========================================
const botonesTabs = document.querySelectorAll('.tab-btn');
const secciones = document.querySelectorAll('.seccion-panel');

botonesTabs.forEach(boton => {
    boton.addEventListener('click', () => {
        botonesTabs.forEach(b => b.classList.remove('activo'));
        secciones.forEach(s => s.classList.add('oculto'));

        boton.classList.add('activo');
        const idDestino = boton.getAttribute('data-seccion');
        document.getElementById(idDestino).classList.remove('oculto');
    });
});

// ==========================================
// 4. GESTIÓN DE INVENTARIO (CRUD)
// ==========================================
const formProducto = document.getElementById('form-producto');
const tablaInventario = document.getElementById('tabla-inventario');
const inputBuscarInventario = document.getElementById('buscar-inventario');

// Guardar o actualizar producto
formProducto.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('prod-id').value;
    const nombre = document.getElementById('prod-nombre').value.trim();
    const categoria = document.getElementById('prod-categoria').value;
    const costo = parseFloat(document.getElementById('prod-costo').value);
    const precio = parseFloat(document.getElementById('prod-precio').value);
    const stock = parseInt(document.getElementById('prod-stock').value);

    if (id) {
        // Modificar existente
        const index = productos.findIndex(p => p.id == id);
        if (index !== -1) {
            productos[index] = { id: Number(id), nombre, categoria, costo, precio, stock };
        }
    } else {
        // Registrar nuevo
        const nuevoId = productos.length > 0 ? Math.max(...productos.map(p => p.id)) + 1 : 1;
        productos.push({ id: nuevoId, nombre, categoria, costo, precio, stock });
    }

    guardarDatos();
    limpiarFormularioProducto();
    actualizarTodo();
});

function limpiarFormularioProducto() {
    formProducto.reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('btn-guardar-prod').textContent = 'Guardar Producto';
    document.getElementById('btn-cancelar-edicion').classList.add('oculto');
}

document.getElementById('btn-cancelar-edicion').addEventListener('click', limpiarFormularioProducto);

// Cargar datos en el formulario para editar precio o stock
window.editarProducto = function(id) {
    const prod = productos.find(p => p.id === id);
    if (!prod) return;

    document.getElementById('prod-id').value = prod.id;
    document.getElementById('prod-nombre').value = prod.nombre;
    document.getElementById('prod-categoria').value = prod.categoria;
    document.getElementById('prod-costo').value = prod.costo;
    document.getElementById('prod-precio').value = prod.precio;
    document.getElementById('prod-stock').value = prod.stock;

    document.getElementById('btn-guardar-prod').textContent = 'Actualizar Producto';
    document.getElementById('btn-cancelar-edicion').classList.remove('oculto');
    formProducto.scrollIntoView({ behavior: 'smooth' });
};

// Eliminar producto
window.eliminarProducto = function(id) {
    if (confirm('¿Seguro que deseas eliminar este producto del inventario?')) {
        productos = productos.filter(p => p.id !== id);
        guardarDatos();
        actualizarTodo();
    }
};

// Renderizar tabla de inventario
function renderizarInventario(filtro = '') {
    tablaInventario.innerHTML = '';
    const texto = filtro.toLowerCase();

    const filtrados = productos.filter(p =>
        p.nombre.toLowerCase().includes(texto) ||
        p.categoria.toLowerCase().includes(texto)
    );

    if (filtrados.length === 0) {
        tablaInventario.innerHTML = '<tr><td colspan="6" class="texto-centro">No se encontraron productos</td></tr>';
        return;
    }

    filtrados.forEach(p => {
        const claseStock = p.stock <= 5 ? 'stock-bajo' : 'stock-ok';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${p.nombre}</strong></td>
            <td>${p.categoria}</td>
            <td>${formatoMoneda(p.costo)}</td>
            <td><strong>${formatoMoneda(p.precio)}</strong></td>
            <td><span class="badge-stock ${claseStock}">${p.stock} un.</span></td>
            <td>
                <button class="btn btn-azul btn-chico" onclick="editarProducto(${p.id})">Editar</button>
                <button class="btn btn-rojo btn-chico" onclick="eliminarProducto(${p.id})">Borrar</button>
            </td>
        `;
        tablaInventario.appendChild(tr);
    });
}

inputBuscarInventario.addEventListener('input', (e) => {
    renderizarInventario(e.target.value);
});

// ==========================================
// 5. PUNTO DE VENTA Y CARRITO
// ==========================================
const inputBuscarVenta = document.getElementById('buscar-venta');
const listaProductosVenta = document.getElementById('lista-productos-venta');
const tablaCarrito = document.getElementById('tabla-carrito');

function renderizarListaVenta(filtro = '') {
    listaProductosVenta.innerHTML = '';
    const texto = filtro.toLowerCase();

    const disponibles = productos.filter(p =>
        p.nombre.toLowerCase().includes(texto) ||
        p.categoria.toLowerCase().includes(texto)
    );

    disponibles.forEach(p => {
        const div = document.createElement('div');
        div.className = 'item-producto-venta';
        div.innerHTML = `
            <div class="item-info">
                <strong>${p.nombre}</strong>
                <small>${p.categoria} | Precio: ${formatoMoneda(p.precio)} | Stock: ${p.stock}</small>
            </div>
            <button class="btn btn-verde btn-chico" ${p.stock <= 0 ? 'disabled' : ''} onclick="agregarAlCarrito(${p.id})">
                ${p.stock > 0 ? '+ Agregar' : 'Sin Stock'}
            </button>
        `;
        listaProductosVenta.appendChild(div);
    });
}

inputBuscarVenta.addEventListener('input', (e) => {
    renderizarListaVenta(e.target.value);
});

window.agregarAlCarrito = function(id) {
    const prod = productos.find(p => p.id === id);
    if (!prod || prod.stock <= 0) return;

    const itemEnCarrito = carrito.find(item => item.id === id);
    if (itemEnCarrito) {
        if (itemEnCarrito.cantidad < prod.stock) {
            itemEnCarrito.cantidad++;
        } else {
            alert('No hay más stock disponible de este producto.');
        }
    } else {
        carrito.push({
            id: prod.id,
            nombre: prod.nombre,
            categoria: prod.categoria,
            costo: prod.costo,
            precio: prod.precio,
            cantidad: 1
        });
    }
    renderizarCarrito();
};

window.quitarDelCarrito = function(id) {
    carrito = carrito.filter(item => item.id !== id);
    renderizarCarrito();
};

function renderizarCarrito() {
    tablaCarrito.innerHTML = '';
    let total = 0;

    if (carrito.length === 0) {
        tablaCarrito.innerHTML = '<tr><td colspan="4" class="texto-centro">Aún no agregaste productos</td></tr>';
        document.getElementById('total-carrito').textContent = '$0';
        return;
    }

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.nombre}</td>
            <td>${item.cantidad}</td>
            <td>${formatoMoneda(subtotal)}</td>
            <td><button class="btn btn-rojo btn-chico" onclick="quitarDelCarrito(${item.id})">X</button></td>
        `;
        tablaCarrito.appendChild(tr);
    });

    document.getElementById('total-carrito').textContent = formatoMoneda(total);
}

// Confirmar y guardar venta
document.getElementById('btn-confirmar-venta').addEventListener('click', () => {
    if (carrito.length === 0) {
        alert('Agrega al menos un producto para registrar la venta.');
        return;
    }

    let totalVenta = 0;
    let costoTotalVenta = 0;

    // Descontar stock y calcular totales
    carrito.forEach(item => {
        const prodInventario = productos.find(p => p.id === item.id);
        if (prodInventario) {
            prodInventario.stock -= item.cantidad;
        }
        totalVenta += item.precio * item.cantidad;
        costoTotalVenta += item.costo * item.cantidad;
    });

    const ahora = new Date();
    const nuevaVenta = {
        id: Date.now(),
        fechaISO: ahora.toISOString().split('T')[0], // YYYY-MM-DD
        mesAnio: `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`, // YYYY-MM
        hora: ahora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
        vendedor: usuarioActivo.usuario,
        items: [...carrito],
        total: totalVenta,
        costoTotal: costoTotalVenta,
        ganancia: totalVenta - costoTotalVenta
    };

    ventas.push(nuevaVenta);
    carrito = [];
    guardarDatos();
    renderizarCarrito();
    actualizarTodo();
    alert('¡Venta registrada con éxito!');
});

// ==========================================
// 6. REPORTES, GANANCIAS Y GRÁFICO VISUAL
// ==========================================
function actualizarReportes() {
    const ahora = new Date();
    const hoyISO = ahora.toISOString().split('T')[0];
    const mesActual = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`;

    // Filtrar ventas del día y del mes
    const ventasHoy = ventas.filter(v => v.fechaISO === hoyISO);
    const ventasMes = ventas.filter(v => v.mesAnio === mesActual);

    // Calcular KPIs
    const totalHoy = ventasHoy.reduce((acc, v) => acc + v.total, 0);
    const totalMes = ventasMes.reduce((acc, v) => acc + v.total, 0);
    const costoMes = ventasMes.reduce((acc, v) => acc + v.costoTotal, 0);
    const gananciaMes = ventasMes.reduce((acc, v) => acc + v.ganancia, 0);
    const bajoStock = productos.filter(p => p.stock <= 5).length;

    // Actualizar tarjetas superiores
    document.getElementById('kpi-ventas-hoy').textContent = formatoMoneda(totalHoy);
    document.getElementById('kpi-ganancia-mes').textContent = formatoMoneda(gananciaMes);
    document.getElementById('kpi-bajo-stock').textContent = bajoStock;

    // Actualizar resumen mensual en reportes
    document.getElementById('rep-total-mes').textContent = formatoMoneda(totalMes);
    document.getElementById('rep-costo-mes').textContent = formatoMoneda(costoMes);
    document.getElementById('rep-ganancia-mes').textContent = formatoMoneda(gananciaMes);

    // Tabla de ventas del día
    const tablaVentasHoy = document.getElementById('tabla-ventas-hoy');
    tablaVentasHoy.innerHTML = '';

    if (ventasHoy.length === 0) {
        tablaVentasHoy.innerHTML = '<tr><td colspan="5" class="texto-centro">Aún no hay ventas registradas hoy</td></tr>';
    } else {
        ventasHoy.slice().reverse().forEach(v => {
            const resumenItems = v.items.map(i => `${i.cantidad}x ${i.nombre}`).join(', ');
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${v.hora}</td>
                <td>${v.vendedor}</td>
                <td>${resumenItems}</td>
                <td><strong>${formatoMoneda(v.total)}</strong></td>
                <td style="color: var(--verde); font-weight: bold;">+${formatoMoneda(v.ganancia)}</td>
            `;
            tablaVentasHoy.appendChild(tr);
        });
    }

    // Generar Gráfico Visual de Barras por Categoría
    renderizarGraficoCategorias(ventasMes);
}

function renderizarGraficoCategorias(ventasMes) {
    const contenedorGrafico = document.getElementById('grafico-categorias');
    contenedorGrafico.innerHTML = '';

    const categorias = ['Limpieza', 'Perfumería', 'Sueltos', 'Accesorios'];
    const totalesPorCategoria = { 'Limpieza': 0, 'Perfumería': 0, 'Sueltos': 0, 'Accesorios': 0 };

    ventasMes.forEach(venta => {
        venta.items.forEach(item => {
            if (totalesPorCategoria[item.categoria] !== undefined) {
                totalesPorCategoria[item.categoria] += item.precio * item.cantidad;
            }
        });
    });

    const maximoValor = Math.max(...Object.values(totalesPorCategoria), 1);

    categorias.forEach(cat => {
        const monto = totalesPorCategoria[cat];
        const porcentaje = Math.round((monto / maximoValor) * 100);

        const fila = document.createElement('div');
        fila.className = 'barra-fila';
        fila.innerHTML = `
            <div class="barra-etiqueta">
                <span>${cat}</span>
                <span>${formatoMoneda(monto)}</span>
            </div>
            <div class="barra-fondo">
                <div class="barra-relleno" style="width: ${porcentaje}%"></div>
            </div>
        `;
        contenedorGrafico.appendChild(fila);
    });
}

// ==========================================
// 7. RESPALDO DE DATOS (JSON)
// ==========================================
document.getElementById('btn-exportar').addEventListener('click', () => {
    const respaldo = {
        fechaRespaldo: new Date().toLocaleString(),
        productos,
        ventas,
        usuarios
    };
    const blob = new Blob([JSON.stringify(respaldo, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-negocio-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
});

// Función maestra para refrescar todas las vistas
function actualizarTodo() {
    renderizarInventario(inputBuscarInventario.value);
    renderizarListaVenta(inputBuscarVenta.value);
    actualizarReportes();
}

// Iniciar aplicación
verificarSesion();