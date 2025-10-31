let users = JSON.parse(localStorage.getItem('users')) || [{username: 'admin', password: 'admin123', profileImg: ''}];
let currentUser = null;

// Mantener sesión iniciada
window.addEventListener('DOMContentLoaded', () => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        const userObj = JSON.parse(savedUser);
        const found = users.find(u => u.username === userObj.username && u.password === userObj.password);
        if (found) {
            currentUser = found;
            if (currentUser.username === 'admin') {
                mostrarMenu(true);
                if (typeof mostrarUsuarios === 'function') mostrarUsuarios();
            } else {
                mostrarMenu(false);
                if (typeof mostrarPerfil === 'function') mostrarPerfil();
            }
        }
    }
});

// Menú inicial solo si existe en localStorage
let menu = JSON.parse(localStorage.getItem('menu')) || [];
// Libro de menús (histórico de platos)
let libroMenu = JSON.parse(localStorage.getItem('libroMenu')) || [];

function saveUsers() {
    localStorage.setItem('users', JSON.stringify(users));
}

function saveMenu() {
    localStorage.setItem('menu', JSON.stringify(menu));
    // Actualizar libro de menús con nuevos platos
    menu.forEach(plato => {
        if (!libroMenu.some(p => p.nombre === plato.nombre)) {
            libroMenu.push({nombre: plato.nombre, img: plato.img || '', desc: plato.desc || '', precio: plato.precio || ''});
        } else {
            // Si ya existe, actualiza la imagen, descripción y precio si son nuevos
            let p = libroMenu.find(p => p.nombre === plato.nombre);
            if (plato.img && (!p.img || p.img !== plato.img)) p.img = plato.img;
            if (plato.desc && (!p.desc || p.desc !== plato.desc)) p.desc = plato.desc;
            if (plato.precio && (!p.precio || p.precio !== plato.precio)) p.precio = plato.precio;
        }
    });
    localStorage.setItem('libroMenu', JSON.stringify(libroMenu));
}

function login(event) {
    event.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    const found = users.find(u => u.username === user && u.password === pass);
    if (found && user === 'admin') {
        currentUser = found;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        mostrarMenu(true);
        mostrarUsuarios();
    } else if (found) {
        currentUser = found;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        mostrarMenu(false);
        mostrarPerfil();
    } else {
        document.getElementById('login-error').style.display = 'block';
        return false;
    }
    document.getElementById('login-error').style.display = 'none';
    return false;
}

function register(event) {
    event.preventDefault();
    const user = document.getElementById('reg-username').value.trim();
    const pass = document.getElementById('reg-password').value;
    const pass2 = document.getElementById('reg-password2').value;
    const telefono = document.getElementById('reg-telefono').value.trim();
    const error = document.getElementById('register-error');
    error.style.display = 'none';
    error.textContent = '';
    if (user.length < 4) {
        error.textContent = 'El usuario debe tener al menos 4 caracteres.';
        error.style.display = 'block';
        return false;
    }
    if (pass.length < 6) {
        error.textContent = 'La contraseña debe tener al menos 6 caracteres.';
        error.style.display = 'block';
        return false;
    }
    if (pass !== pass2) {
        error.textContent = 'Las contraseñas no coinciden.';
        error.style.display = 'block';
        return false;
    }
    if (user.toLowerCase() === 'admin') {
        error.textContent = 'No puedes registrar el usuario admin.';
        error.style.display = 'block';
        return false;
    }
    if (users.find(u => u.username === user)) {
        error.textContent = 'El usuario ya existe.';
        error.style.display = 'block';
        return false;
    }
    if (!/^\d{8,}$/.test(telefono)) {
        error.textContent = 'Ingresa un número de teléfono válido (mínimo 8 dígitos).';
        error.style.display = 'block';
        return false;
    }
    users.push({username: user, password: pass, telefono: telefono, profileImg: ''});
    saveUsers();
    document.getElementById('register-success').style.display = 'block';
    error.style.display = 'none';
    document.getElementById('register-form').reset();
    return false;
}

function renderMenu(esAdmin) {
    const ul = document.getElementById('menu-list');
    ul.innerHTML = '';
    menu.forEach((plato, idx) => {
        let li = document.createElement('li');
        li.className = plato.agotado ? 'agotado' : '';
        let imgHtml = plato.img ? `<img src='${plato.img}' class='menu-img' alt='${plato.nombre}'>` : '';
        let descHtml = plato.desc ? `<div class='menu-desc'>${plato.desc}</div>` : '';
        let precioHtml = plato.precio ? `<span class='menu-precio'>$${parseFloat(plato.precio).toFixed(2)}</span>` : '';
        if (esAdmin) {
            li.innerHTML = `<div class='menu-actions'>${imgHtml}<input type='text' value="${plato.nombre}" onchange="editarPlato(${idx}, this.value)">
                <input type='text' value="${plato.desc || ''}" placeholder='Descripción' style='width:110px;margin-left:0.5em;' onchange="editarDesc(${idx}, this.value)">
                <input type='number' value="${plato.precio || ''}" placeholder='Precio' min='0' step='0.01' style='width:70px;margin-left:0.5em;' onchange="editarPrecio(${idx}, this.value)">
                <button onclick="toggleAgotadoAdmin(${idx})">${plato.agotado ? 'Disponible' : 'Agotar'}</button>
                <button onclick="eliminarPlato(${idx})">Eliminar</button>
                ${plato.agotado ? '<span class=\"agotado-label\">Agotado</span>' : ''}
                ${descHtml}${precioHtml}
            </div>`;
        } else {
            li.innerHTML = `${imgHtml}<span>${plato.nombre}</span> ${precioHtml}` + (plato.agotado ? '<span class=\"agotado-label\">Agotado</span>' : '') + (!plato.agotado ? ` <button onclick="agregarAlCarrito(${idx})">Agregar</button>` : '') + descHtml;
        }
        ul.appendChild(li);
    });
    if (esAdmin) {
        let addLi = document.createElement('li');
        addLi.innerHTML = `<div class='menu-actions'>
            <input type='text' id='nuevo-plato' placeholder='Nuevo plato' style='width:110px;'>
            <input type='text' id='nuevo-desc' placeholder='Descripción' style='width:110px;'>
            <input type='number' id='nuevo-precio' placeholder='Precio' min='0' step='0.01' style='width:70px;'>
            <input type='file' id='nuevo-img' accept='image/*' capture='environment' style='width:120px;'>
            <button onclick='agregarPlato()'>Agregar</button>
        </div>`;
        ul.appendChild(addLi);
        renderLibroMenu();
    } else {
        let libroDiv = document.getElementById('libro-menu');
        if (libroDiv) libroDiv.style.display = 'none';
    }
}

function renderLibroMenu() {
    let libroDiv = document.getElementById('libro-menu');
    if (!libroDiv) {
        libroDiv = document.createElement('div');
        libroDiv.id = 'libro-menu';
        document.getElementById('menu-section').appendChild(libroDiv);
    }
    libroDiv.style.display = 'block';
    if (libroMenu.length === 0) {
        libroDiv.innerHTML = '<b>Libro de menús vacío.</b>';
        return;
    }
    let html = '<b>Libro de menús (histórico de platos):</b><ul style="margin:0.7em 0 0 0.7em;">';
    libroMenu.forEach((plato, idx) => {
        let imgHtml = plato.img ? `<img src='${plato.img}' class='menu-img-small' alt='${plato.nombre}'>` : '';
        let descHtml = plato.desc ? `<div class='menu-desc'>${plato.desc}</div>` : '';
        let precioHtml = plato.precio ? `<span class='menu-precio'>$${parseFloat(plato.precio).toFixed(2)}</span>` : '';
        html += `<li style='margin-bottom:0.3em;'>${imgHtml}${plato.nombre} ${precioHtml} <button onclick='agregarDesdeLibro(${idx})' style='font-size:0.9em;padding:0.2em 0.7em;'>Agregar al menú</button>${descHtml}</li>`;
    });
    html += '</ul>';
    libroDiv.innerHTML = html;
}

function agregarPlato() {
    let nombre = document.getElementById('nuevo-plato').value.trim();
    let desc = document.getElementById('nuevo-desc').value.trim();
    let precio = document.getElementById('nuevo-precio').value.trim();
    let fileInput = document.getElementById('nuevo-img');
    if (nombre.length > 0) {
        if (fileInput && fileInput.files && fileInput.files[0]) {
            let reader = new FileReader();
            reader.onload = function(e) {
                let imgData = e.target.result;
                menu.push({nombre, agotado: false, img: imgData, desc, precio});
                saveMenu();
                menu = JSON.parse(localStorage.getItem('menu')) || [];
                renderMenu(true);
                document.getElementById('nuevo-plato').value = '';
                document.getElementById('nuevo-desc').value = '';
                document.getElementById('nuevo-precio').value = '';
                fileInput.value = '';
            };
            reader.readAsDataURL(fileInput.files[0]);
        } else {
            menu.push({nombre, agotado: false, desc, precio});
            saveMenu();
            menu = JSON.parse(localStorage.getItem('menu')) || [];
            renderMenu(true);
            document.getElementById('nuevo-plato').value = '';
            document.getElementById('nuevo-desc').value = '';
            document.getElementById('nuevo-precio').value = '';
        }
    }
}

function editarDesc(idx, nuevaDesc) {
    menu[idx].desc = nuevaDesc;
    saveMenu();
    renderMenu(true);
}
function editarPrecio(idx, nuevoPrecio) {
    menu[idx].precio = nuevoPrecio;
    saveMenu();
    renderMenu(true);
}
function agregarDesdeLibro(idx) {
    const plato = libroMenu[idx];
    if (!menu.some(p => p.nombre === plato.nombre)) {
        menu.push({nombre: plato.nombre, agotado: false, img: plato.img || '', desc: plato.desc || '', precio: plato.precio || ''});
        saveMenu();
        renderMenu(true);
    }
}

// Carrito de compra
let carrito = [];
function renderCarrito() {
    let carritoBubble = document.getElementById('carrito-bubble');
    let carritoPanel = document.getElementById('carrito-panel');
    let chatPanel = document.getElementById('chat-panel');
    if (!carritoBubble) {
        carritoBubble = document.createElement('button');
        carritoBubble.id = 'carrito-bubble';
        carritoBubble.className = 'bubble-btn';
        carritoBubble.title = 'Ver carrito';
        carritoBubble.innerHTML = '🛒';
        carritoBubble.onclick = () => {
            if (chatPanel) chatPanel.classList.remove('active');
            carritoPanel.classList.toggle('active');
        };
        document.body.appendChild(carritoBubble);
    }
    if (!carritoPanel) {
        carritoPanel = document.createElement('div');
        carritoPanel.id = 'carrito-panel';
        carritoPanel.className = 'floating-panel';
        document.body.appendChild(carritoPanel);
    }
    // Indicador de cantidad
    if (carrito.length > 0) {
        carritoBubble.setAttribute('data-count', carrito.length);
    } else {
        carritoBubble.removeAttribute('data-count');
    }
    if (!currentUser || currentUser.username === 'admin') {
        carritoBubble.style.display = 'none';
        carritoPanel.classList.remove('active');
        return;
    }
    carritoBubble.style.display = 'flex';
    let html = `<button class='close-btn' onclick="document.getElementById('carrito-panel').classList.remove('active')">×</button>`;
    html += '<h3>Mi Plato</h3>';
    html += '<hr>';
    html += '<ul id="carrito-list">';
    carrito.forEach((item, i) => {
        html += `<li>${item} <button onclick='quitarDelCarrito(${i})' style='padding:0.3em 0.7em;font-size:0.95em;'>Quitar</button></li>`;
    });
    html += '</ul>';
    html += `<hr>`;
    html += `<button onclick='finalizarPedido()' style='width:100%;margin-top:0.5em;' ${carrito.length === 0 ? 'disabled' : ''}>Finalizar Pedido</button>`;
    if (timerInterval) html += `<div id='timer-pedido'></div>`;
    carritoPanel.innerHTML = html;
    if (timerInterval) mostrarTimer(0);
    // Animación al agregar producto
    setTimeout(() => {
        let ul = document.getElementById('carrito-list');
        if (ul) {
            let lis = ul.querySelectorAll('li');
            if (lis.length > 0) {
                lis[lis.length-1].classList.add('added');
                setTimeout(()=>{ lis[lis.length-1].classList.remove('added'); }, 400);
            }
        }
    }, 50);
}
function agregarAlCarrito(idx) {
    carrito.push(menu[idx].nombre);
    renderCarrito();
}
function quitarDelCarrito(i) {
    carrito.splice(i, 1);
    renderCarrito();
}
function finalizarPedido() {
    if (!currentUser) return;
    mostrarPedidoModal();
}
function mostrarPedidoModal() {
    let modal = document.getElementById('pedido-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'pedido-modal';
        document.body.appendChild(modal);
    }
    let datos = currentUser.datosEntrega || {};
    modal.innerHTML = `<form id='pedido-form' onsubmit='return enviarPedidoWhatsApp(event)'>
        <h3>Datos de Entrega</h3>
        <label>Dirección:</label>
        <input type='text' id='entrega-direccion' value='${datos.direccion || ''}' required>
        <label>Tipo:</label>
        <select id='entrega-tipo'>
            <option value='Casa' ${datos.tipo==='Casa'?'selected':''}>Casa</option>
            <option value='Apartamento' ${datos.tipo==='Apartamento'?'selected':''}>Apartamento</option>
        </select>
        <label>Número de apartamento (si aplica):</label>
        <input type='text' id='entrega-numero' value='${datos.numero || ''}'>
        <label>Nombre de quien recibe:</label>
        <input type='text' id='entrega-nombre' value='${datos.nombre || ''}' required>
        <div style='text-align:right; margin-top:1em;'>
            <button type='button' onclick='cerrarPedidoModal()' style='background:#bbb;'>Cancelar</button>
            <button type='submit'>Enviar Pedido</button>
        </div>
    </form>`;
    modal.style.display = 'flex';
}
function cerrarPedidoModal() {
    let modal = document.getElementById('pedido-modal');
    if (modal) modal.style.display = 'none';
}
function enviarPedidoWhatsApp(e) {
    e.preventDefault();
    let direccion = document.getElementById('entrega-direccion').value.trim();
    let tipo = document.getElementById('entrega-tipo').value;
    let numero = document.getElementById('entrega-numero').value.trim();
    let nombre = document.getElementById('entrega-nombre').value.trim();
    // Guardar en perfil
    currentUser.datosEntrega = {direccion, tipo, numero, nombre};
    saveUsers();
    // Guardar historial de compras
    let historialKey = 'historial_' + currentUser.username;
    let historial = JSON.parse(localStorage.getItem(historialKey)) || [];
    historial.push({fecha: new Date().toLocaleString(), items: [...carrito]});
    localStorage.setItem(historialKey, JSON.stringify(historial));
    // Mensaje para WhatsApp (incluye nombre de usuario)
    let pedido = carrito.map(p => `- ${p}`).join('%0A');
    let datos = `Usuario: ${currentUser.username}%0ADirección: ${direccion}%0ATipo: ${tipo}%0ANúmero: ${numero}%0ARecibe: ${nombre}`;
    let mensaje = `Hola, quiero pedir:%0A${pedido}%0A%0A${datos}`;
    let telefono = '573228418483'; // Número actualizado
    let url = `https://wa.me/${telefono}?text=${mensaje}`;
    window.open(url, '_blank');
    // Notificar al admin en el chat
    let mensajes = JSON.parse(localStorage.getItem('chat')) || [];
    mensajes.push({user: 'admin', text: `Nuevo pedido de ${currentUser.username} (Recibe: ${nombre}):\n${carrito.map(p=>'- '+p).join(' ')}\nDirección: ${direccion}, Tipo: ${tipo}, Número: ${numero}`});
    localStorage.setItem('chat', JSON.stringify(mensajes));
    renderChat();
    cerrarPedidoModal();
    iniciarCuentaRegresiva();
    carrito = [];
    renderCarrito();
    mostrarPerfil();
    return false;
}

// Cuenta regresiva de 10 minutos
let timerInterval = null;
function iniciarCuentaRegresiva() {
    let carritoDiv = document.getElementById('carrito-section');
    if (!carritoDiv) return;
    let tiempo = 10 * 60; // 10 minutos en segundos
    mostrarTimer(tiempo);
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        tiempo--;
        mostrarTimer(tiempo);
        if (tiempo <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            // Notificar al admin en el chat
            let mensajes = JSON.parse(localStorage.getItem('chat')) || [];
            mensajes.push({user: 'admin', text: `¡Atención! El pedido de ${currentUser.username} lleva más de 10 minutos esperando.`});
            localStorage.setItem('chat', JSON.stringify(mensajes));
            renderChat();
            mostrarTimer(0, true);
        }
    }, 1000);
}
function mostrarTimer(tiempo, finalizado) {
    let carritoDiv = document.getElementById('carrito-section');
    let timerDiv = document.getElementById('timer-pedido');
    if (!timerDiv) {
        timerDiv = document.createElement('div');
        timerDiv.id = 'timer-pedido';
        timerDiv.style.marginTop = '1em';
        timerDiv.style.fontWeight = 'bold';
        timerDiv.style.color = '#c0392b';
        carritoDiv.appendChild(timerDiv);
    }
    if (finalizado) {
        timerDiv.innerHTML = '¡Tiempo de preparación finalizado!';
    } else {
        let min = Math.floor(tiempo/60);
        let seg = tiempo%60;
        timerDiv.innerHTML = `Tiempo estimado de preparación: ${min.toString().padStart(2,'0')}:${seg.toString().padStart(2,'0')}`;
    }
}
function renderChat() {
    let chatBubble = document.getElementById('chat-bubble');
    let chatPanel = document.getElementById('chat-panel');
    let carritoPanel = document.getElementById('carrito-panel');
    if (!chatBubble) {
        chatBubble = document.createElement('button');
        chatBubble.id = 'chat-bubble';
        chatBubble.className = 'bubble-chat';
        chatBubble.title = 'Chat';
        chatBubble.innerHTML = '💬';
        chatBubble.onclick = () => {
            if (carritoPanel) carritoPanel.classList.remove('active');
            chatPanel.classList.toggle('active');
        };
        document.body.appendChild(chatBubble);
    }
    if (!chatPanel) {
        chatPanel = document.createElement('div');
        chatPanel.id = 'chat-panel';
        chatPanel.className = 'floating-panel';
        chatPanel.style.bottom = '230px';
        document.body.appendChild(chatPanel);
    }
    if (!currentUser) {
        chatBubble.style.display = 'none';
        chatPanel.classList.remove('active');
        return;
    }
    chatBubble.style.display = 'flex';
    let mensajes = JSON.parse(localStorage.getItem('chat')) || [];
    let html = `<button class='close-btn' onclick="document.getElementById('chat-panel').classList.remove('active')">×</button>`;
    html += '<h3>Chat con el administrador</h3><div id="chat-messages" style="max-height:180px;overflow-y:auto;background:#fff;border-radius:6px;padding:0.7em;margin-bottom:0.7em;border:1px solid #d6eaf8;">';
    mensajes.forEach(m => {
        html += `<div class='chat-msg ${m.user === 'admin' ? 'admin' : 'user'}'><b>${m.user}:</b> ${m.text}</div>`;
    });
    html += '</div>';
    html += `<form onsubmit='return enviarMensaje(event)'><input type='text' id='chat-input' placeholder='Escribe un mensaje...' required style='width:65%;font-size:1em;padding:0.5em 0.7em;'> <button type='submit' style='font-size:1em;padding:0.5em 0.7em;'>Enviar</button></form>`;
    if (currentUser.username === 'admin' && timerInterval) {
        html += `<button onclick='finalizarPreparacion()' style='background:#27ae60;margin-top:1em;width:100%;'>Finalizar preparación y notificar cliente</button>`;
    }
    chatPanel.innerHTML = html;
    setTimeout(() => {
        let msgBox = document.getElementById('chat-messages');
        if(msgBox) msgBox.scrollTop = msgBox.scrollHeight;
    }, 100);
}
function enviarMensaje(e) {
    e.preventDefault();
    let input = document.getElementById('chat-input');
    let mensajes = JSON.parse(localStorage.getItem('chat')) || [];
    mensajes.push({user: currentUser.username, text: input.value});
    localStorage.setItem('chat', JSON.stringify(mensajes));
    input.value = '';
    renderChat();
    return false;
}
function finalizarPreparacion() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    // Notificar al cliente
    let mensajes = JSON.parse(localStorage.getItem('chat')) || [];
    mensajes.push({user: 'admin', text: '¡Tu pedido va en camino!'});
    localStorage.setItem('chat', JSON.stringify(mensajes));
    renderChat();
    let timerDiv = document.getElementById('timer-pedido');
    if (timerDiv) timerDiv.innerHTML = '¡Tu pedido va en camino!';
}
function mostrarPerfil() {
    const section = document.getElementById('profile-section');
    if (!currentUser) {
        section.style.display = 'none';
        return;
    }
    section.style.display = 'block';
    let historial = JSON.parse(localStorage.getItem('historial_' + currentUser.username)) || [];
    let html = `<h3>¡Hola, ${currentUser.username}!</h3>`;
    html += `<div class='profile-data'>
        <b>Usuario:</b> ${currentUser.username}<br>
        <b>Teléfono:</b> <span id='profile-telefono'>${currentUser.telefono || '-'}</span>
        <span class='profile-edit'><button onclick='editarTelefono()'>Editar teléfono</button></span>
    </div>`;
    html += `<div class='profile-history'>
        <h4>Historial de compras</h4>`;
    if (historial.length === 0) {
        html += `<div style='color:#a93226;'>Aún no has realizado pedidos. ¡Haz tu primer pedido y disfruta de Sabor de la Casa!</div>`;
    } else {
        html += `<ul>`;
        historial.slice(-5).reverse().forEach(p => {
            html += `<li><b>${p.fecha}</b>: ${p.items.join(', ')}</li>`;
        });
        html += `</ul>`;
    }
    html += `</div>`;
    section.innerHTML = html;
}
function editarTelefono() {
    const telSpan = document.getElementById('profile-telefono');
    if (!telSpan) return;
    telSpan.innerHTML = `<input type='tel' id='edit-tel' value='${currentUser.telefono || ''}' pattern='[0-9]{8,}' style='width:110px;'> <button onclick='guardarTelefono()'>Guardar</button>`;
}
function guardarTelefono() {
    const input = document.getElementById('edit-tel');
    if (!input) return;
    const nuevoTel = input.value.trim();
    if (!/^\d{8,}$/.test(nuevoTel)) {
        alert('Ingresa un número de teléfono válido (mínimo 8 dígitos).');
        return;
    }
    currentUser.telefono = nuevoTel;
    saveUsers();
    mostrarPerfil();
}
function mostrarMenu(esAdmin) {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('menu-section').style.display = 'block';
    renderMenu(esAdmin);
    document.getElementById('logout-btn').style.display = 'inline-block';
    document.getElementById('admin-users').style.display = esAdmin ? 'block' : 'none';
    document.getElementById('profile-section').style.display = esAdmin ? 'none' : 'block';
    renderCarrito();
    renderChat();
    mostrarPerfil();
}

function logout() {
    document.getElementById('menu-section').style.display = 'none';
    document.getElementById('login-section').style.display = 'block';
    document.getElementById('profile-section').style.display = 'none';
    currentUser = null;
    localStorage.removeItem('currentUser');
}

function editarPlato(idx, nuevoNombre) {
    menu[idx].nombre = nuevoNombre;
    saveMenu();
    renderMenu(true);
}
function toggleAgotadoAdmin(idx) {
    menu[idx].agotado = !menu[idx].agotado;
    saveMenu();
    renderMenu(true);
}
function eliminarPlato(idx) {
    menu.splice(idx, 1);
    saveMenu();
    renderMenu(true);
}

// Chatbot flotante de ayuda para admin
function renderHelpBot() {
    if (!currentUser || currentUser.username !== 'admin') {
        let helpBtn = document.getElementById('help-bot-btn');
        let helpPanel = document.getElementById('help-bot-panel');
        if (helpBtn) helpBtn.remove();
        if (helpPanel) helpPanel.remove();
        return;
    }
    let helpBtn = document.getElementById('help-bot-btn');
    if (!helpBtn) {
        helpBtn = document.createElement('button');
        helpBtn.id = 'help-bot-btn';
        helpBtn.title = 'Ayuda para admin';
        helpBtn.innerHTML = '❓';
        helpBtn.style.position = 'fixed';
        helpBtn.style.bottom = '150px';
        helpBtn.style.right = '80px';
        helpBtn.style.zIndex = '2200';
        helpBtn.style.background = '#f1c40f';
        helpBtn.style.color = '#333';
        helpBtn.style.borderRadius = '50%';
        helpBtn.style.width = '44px';
        helpBtn.style.height = '44px';
        helpBtn.style.fontSize = '1.7em';
        helpBtn.style.boxShadow = '0 4px 16px rgba(241,196,15,0.18)';
        helpBtn.style.border = 'none';
        helpBtn.style.cursor = 'pointer';
        helpBtn.onclick = () => toggleHelpBot();
        document.body.appendChild(helpBtn);
    }
    renderHelpBotPanel();
}

let helpBotStep = 0;
const helpBotSteps = [
    {
        msg: '¡Bienvenido, admin! Aquí puedes gestionar el menú del día. Usa el campo "Nuevo plato" para agregar un plato, puedes subir una foto, descripción y precio.',
        highlight: '#menu-list'
    },
    {
        msg: 'Para cada plato puedes editar el nombre, descripción, precio o imagen. Usa los botones para marcarlo como agotado o eliminarlo.',
        highlight: '#menu-list'
    },
    {
        msg: 'El "Libro de menús" guarda todos los platos que has agregado. Puedes volver a agregarlos al menú del día con un clic.',
        highlight: '#libro-menu'
    },
    {
        msg: 'Recuerda que solo tú (admin) puedes ver y gestionar el libro de menús y los controles de edición.',
        highlight: '#libro-menu'
    },
    {
        msg: '¿Necesitas más ayuda? Haz clic en este botón cuando quieras y te guiaré de nuevo.',
        highlight: '#help-bot-btn'
    }
];

function renderHelpBotPanel() {
    let helpPanel = document.getElementById('help-bot-panel');
    if (!helpPanel) {
        helpPanel = document.createElement('div');
        helpPanel.id = 'help-bot-panel';
        helpPanel.style.position = 'fixed';
        helpPanel.style.bottom = '210px';
        helpPanel.style.right = '40px';
        helpPanel.style.zIndex = '2300';
        helpPanel.style.background = '#fffbe6';
        helpPanel.style.border = '2px solid #f1c40f';
        helpPanel.style.borderRadius = '16px';
        helpPanel.style.boxShadow = '0 4px 24px rgba(241,196,15,0.13)';
        helpPanel.style.minWidth = '260px';
        helpPanel.style.maxWidth = '90vw';
        helpPanel.style.padding = '1em 1em 0.7em 1em';
        helpPanel.style.display = 'none';
        helpPanel.style.fontSize = '1.05em';
        helpPanel.style.color = '#7a6600';
        helpPanel.style.transition = 'opacity 0.2s';
        document.body.appendChild(helpPanel);
    }
    helpPanel.innerHTML = `<b>Asistente de ayuda</b><br><div style='margin:0.7em 0 1em 0;'>${helpBotSteps[helpBotStep].msg}</div>
        <div style='text-align:right;'>
            <button onclick='nextHelpBotStep()' style='background:#f1c40f;color:#333;margin-right:0.5em;'>Siguiente</button>
            <button onclick='closeHelpBot()' style='background:#bbb;'>Cerrar</button>
        </div>`;
}

function toggleHelpBot() {
    let helpPanel = document.getElementById('help-bot-panel');
    if (!helpPanel) return;
    if (helpPanel.style.display === 'block') {
        helpPanel.style.display = 'none';
        removeHelpHighlight();
    } else {
        helpBotStep = 0;
        helpPanel.style.display = 'block';
        highlightHelpElement();
    }
}
function nextHelpBotStep() {
    helpBotStep++;
    if (helpBotStep >= helpBotSteps.length) helpBotStep = 0;
    renderHelpBotPanel();
    highlightHelpElement();
}
function closeHelpBot() {
    let helpPanel = document.getElementById('help-bot-panel');
    if (helpPanel) helpPanel.style.display = 'none';
    removeHelpHighlight();
}
function highlightHelpElement() {
    removeHelpHighlight();
    let sel = helpBotSteps[helpBotStep].highlight;
    if (sel) {
        let el = document.querySelector(sel);
        if (el) {
            el.style.boxShadow = '0 0 0 3px #f1c40f, 0 4px 24px rgba(241,196,15,0.13)';
            el.style.transition = 'box-shadow 0.2s';
        }
    }
}
function removeHelpHighlight() {
    ['#menu-list','#libro-menu','#help-bot-btn'].forEach(sel => {
        let el = document.querySelector(sel);
        if (el) el.style.boxShadow = '';
    });
}
// Llamar al renderHelpBot cada vez que se muestre el menú
const oldMostrarMenu = mostrarMenu;
mostrarMenu = function(esAdmin) {
    oldMostrarMenu(esAdmin);
    renderHelpBot();
};