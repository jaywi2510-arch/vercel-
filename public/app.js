const STORAGE_KEY = 'p_di2_guillo_data_v1';

const DEFAULT_STATE = {
  online: true,
  activeTrip: null,
  requests: [
    { id: 'REQ-101', type: 'viaje', client: 'María Rodríguez', rating: 4.9, pickup: 'Av. Venezuela, Ensanche Ozama', dropoff: 'Calle El Conde, Zona Colonial', distance: '4.2 km', fare: 180, payment: 'Efectivo', pin: '4829' },
    { id: 'REQ-102', type: 'paquete', client: 'Farmacia Central RD', rating: 5, pickup: 'Av. Winston Churchill, Piantini', dropoff: 'Alma Rosa I, Santo Domingo Este', distance: '7.5 km', fare: 260, payment: 'Transferencia', pin: '7310', packageInfo: { size: 'Pequeño', weight: '1.2 kg', fragile: true, recipient: 'Luis Martínez' } },
    { id: 'REQ-103', type: 'viaje', client: 'Carlos Gómez', rating: 4.8, pickup: 'Megacentro, Santo Domingo Este', dropoff: 'Av. 27 de Febrero esq. Tiradentes', distance: '8.1 km', fare: 240, payment: 'Tarjeta', pin: '5514' }
  ],
  packages: [
    { id: 'PKG-901', sender: 'Tienda Bella Moda', recipient: 'Ana Sofía Pérez', dropoff: 'Los Mina, Santo Domingo Este', size: 'Mediano', weight: '2.5 kg', fragile: false, fare: 220, payment: 'Transferencia', pin: '6420', status: 'activo' }
  ],
  history: [
    { id: 'H-001', type: 'viaje', title: 'Megacentro → Zona Colonial', fare: 200, payment: 'Efectivo', date: 'Hoy, 10:15 AM' },
    { id: 'H-002', type: 'paquete', title: 'Paquete Piantini → Alma Rosa', fare: 280, payment: 'Transferencia', date: 'Hoy, 12:40 PM' }
  ],
  withdrawn: 0,
  bank: { name: 'Banco Popular', account: '' },
  emergencyContact: { name: '', phone: '' },
  profile: { name: '', cedula: '', phone: '', plate: '', license: '', vehicle: '', verified: false }
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return structuredClone(DEFAULT_STATE);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...saved,
      requests: Array.isArray(saved.requests) ? saved.requests : structuredClone(DEFAULT_STATE.requests),
      packages: Array.isArray(saved.packages) ? saved.packages : structuredClone(DEFAULT_STATE.packages),
      history: Array.isArray(saved.history) ? saved.history : structuredClone(DEFAULT_STATE.history),
      bank: { ...DEFAULT_STATE.bank, ...(saved.bank || {}) },
      emergencyContact: { ...DEFAULT_STATE.emergencyContact, ...(saved.emergencyContact || {}) },
      profile: { ...DEFAULT_STATE.profile, ...(saved.profile || {}) }
    };
  } catch (error) {
    console.warn('No se pudo leer el estado guardado; se usarán los datos de demostración.', error);
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('No se pudo guardar en localStorage.', error);
    showToast('No se pudo guardar en este dispositivo.', true);
  }
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function money(value) {
  return `RD$ ${Number(value || 0).toLocaleString('es-DO')}`;
}

function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.toggle('error', isError);
  toast.classList.remove('hidden');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.add('hidden'), 2800);
}

function renderOnlineStatus() {
  const label = document.getElementById('online-label');
  const dot = document.getElementById('online-dot');
  const track = document.getElementById('online-track');
  const pulse = document.getElementById('radar-pulse-container');
  const mapDot = document.getElementById('map-status-dot');
  const mapText = document.getElementById('map-status-text');

  label.textContent = state.online ? 'En Línea' : 'Offline';
  label.className = `text-[11px] font-bold ${state.online ? 'text-emerald-400' : 'text-gray-400'}`;
  dot.className = `switch-dot w-3.5 h-3.5 rounded-full ${state.online ? 'bg-emerald-400 translate-x-3.5' : 'bg-gray-400 translate-x-0'}`;
  track.className = `w-8 h-[18px] rounded-full p-0.5 flex items-center border ${state.online ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-gray-800 border-gray-600'}`;
  pulse.classList.toggle('hidden', !state.online);
  mapDot.className = `w-2 h-2 rounded-full ${state.online ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'}`;
  mapText.textContent = state.online
    ? (state.activeTrip ? 'Servicio en curso' : 'Buscando viajes y paquetes...')
    : 'Desconectado - Activa para recibir';
}

function renderRequests() {
  const list = document.getElementById('requests-list');
  const section = document.getElementById('requests-section');
  if (state.activeTrip) {
    section.classList.add('hidden');
    return;
  }
  section.classList.remove('hidden');
  if (!state.online) {
    list.innerHTML = '<div class="empty-card">Activa el switch <strong>En Línea</strong> para recibir viajes y paquetes.</div>';
    return;
  }
  if (!state.requests.length) {
    list.innerHTML = '<div class="empty-card">No hay solicitudes pendientes. Pulsa “Simular nueva” para generar una.</div>';
    return;
  }

  list.innerHTML = state.requests.map((request) => {
    const isPackage = request.type === 'paquete';
    const border = isPackage ? 'border-amber-500/40' : 'border-gray-800';
    const badge = isPackage ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300';
    return `<article class="bg-cardDark border ${border} rounded-2xl p-4 space-y-3">
      <div class="flex items-center justify-between"><span class="text-[11px] font-bold px-2.5 py-1 rounded-full ${badge}">${isPackage ? 'Envío de Paquete' : 'Viaje de Pasajero'}</span><span class="text-lg font-black text-emerald-400">${money(request.fare)}</span></div>
      <div class="flex items-center justify-between text-xs gap-2"><span class="font-bold text-white">${escapeHTML(request.client)} <span class="text-amber-400">★ ${escapeHTML(request.rating)}</span></span><span class="text-gray-400 text-right">${escapeHTML(request.distance)} • ${escapeHTML(request.payment)}</span></div>
      <div class="space-y-1.5 text-xs bg-bgDark/70 p-2.5 rounded-xl border border-gray-800/80"><p class="text-gray-300"><span class="text-emerald-400">●</span> ${escapeHTML(request.pickup)}</p><p class="text-gray-300"><span class="text-amber-400">■</span> ${escapeHTML(request.dropoff)}</p></div>
      <div class="grid grid-cols-2 gap-2.5 pt-1"><button data-action="reject" data-id="${escapeHTML(request.id)}" class="py-2.5 rounded-xl bg-gray-800 text-gray-300 font-bold text-xs">Rechazar</button><button data-action="accept" data-id="${escapeHTML(request.id)}" class="py-2.5 rounded-xl bg-emerald-500 text-gray-950 font-extrabold text-xs">Aceptar</button></div>
    </article>`;
  }).join('');
}

function renderActiveTrip() {
  const panel = document.getElementById('active-trip-panel');
  const trip = state.activeTrip;
  if (!trip) {
    panel.classList.add('hidden');
    return;
  }
  panel.classList.remove('hidden');
  document.getElementById('active-type-badge').textContent = trip.type === 'paquete' ? 'Paquete Activo' : 'Viaje Activo';
  document.getElementById('active-fare').textContent = money(trip.fare);
  document.getElementById('active-client').textContent = `${trip.client} (★ ${trip.rating})`;
  document.getElementById('active-payment').textContent = `Pago: ${trip.payment} • ${trip.distance}`;
  document.getElementById('active-pickup').textContent = trip.pickup;
  document.getElementById('active-dropoff').textContent = trip.dropoff;
  [1, 2, 3, 4].forEach((step) => {
    document.getElementById(`step-${step}-lbl`).className = step <= trip.step ? 'text-emerald-400 font-bold' : 'text-gray-500';
  });

  const pinBox = document.getElementById('pin-verify-box');
  const action = document.getElementById('active-action-btn');
  document.getElementById('pin-error').classList.add('hidden');
  pinBox.classList.toggle('hidden', trip.step !== 2);
  if (trip.step === 1) action.textContent = 'Llegué al punto de recogida';
  if (trip.step === 2) {
    document.getElementById('pin-hint').textContent = `PIN Demo: ${trip.pin}`;
    action.textContent = 'Verificar PIN e Iniciar';
  }
  if (trip.step === 3) action.textContent = trip.type === 'paquete' ? 'Llegué al destino (Finalizar)' : 'Finalizar Viaje y Cobrar';
}

function renderPackages() {
  const container = document.getElementById('packages-list');
  if (!state.packages.length) {
    container.innerHTML = '<div class="empty-card">No tienes paquetes asignados.</div>';
    return;
  }
  container.innerHTML = state.packages.map((pkg) => {
    const done = pkg.status === 'entregado';
    return `<article class="bg-cardDark border ${done ? 'border-emerald-500/40' : 'border-amber-500/40'} rounded-2xl p-4 space-y-2.5">
      <div class="flex items-center justify-between"><span class="text-xs font-bold ${done ? 'text-emerald-400' : 'text-amber-400'}">${done ? '✓ Entregado' : '● Entrega Pendiente'} • ${escapeHTML(pkg.id)}</span><span class="text-sm font-black text-white">${money(pkg.fare)}</span></div>
      <div class="text-xs space-y-1 text-gray-300"><p><strong>Remitente:</strong> ${escapeHTML(pkg.sender)}</p><p><strong>Destinatario:</strong> ${escapeHTML(pkg.recipient)}</p><p><strong>Destino:</strong> ${escapeHTML(pkg.dropoff)}</p><p class="text-gray-400">Tamaño: ${escapeHTML(pkg.size)} • Peso: ${escapeHTML(pkg.weight)} • ${pkg.fragile ? '⚠️ Frágil' : 'Estándar'}</p></div>
      ${done ? '' : `<div class="pt-2 border-t border-gray-800 space-y-2"><div class="flex items-center justify-between text-[11px]"><span class="text-amber-300 font-semibold">Código de entrega:</span><span class="font-mono text-amber-300">PIN Demo: ${escapeHTML(pkg.pin)}</span></div><div class="flex gap-2"><input id="pkg-pin-${escapeHTML(pkg.id)}" type="text" maxlength="4" inputmode="numeric" placeholder="PIN 4 dígitos" class="min-w-0 flex-1 bg-bgDark border border-gray-700 rounded-xl px-3 py-2 text-xs text-white text-center"><button data-action="deliver-package" data-id="${escapeHTML(pkg.id)}" class="px-4 py-2 rounded-xl bg-amber-500 text-gray-950 font-extrabold text-xs">Entregar</button></div></div>`}
    </article>`;
  }).join('');
}

function addHistory(type, title, fare, payment) {
  state.history.unshift({
    id: `H-${Date.now()}`,
    type,
    title,
    fare: Number(fare) || 0,
    payment,
    date: `Hoy, ${new Date().toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' })}`
  });
}

function renderEarnings() {
  const total = state.history.reduce((sum, item) => sum + (Number(item.fare) || 0), 0);
  const cash = state.history.filter((item) => item.payment === 'Efectivo').reduce((sum, item) => sum + (Number(item.fare) || 0), 0);
  const digital = total - cash;
  const available = Math.max(0, digital - (Number(state.withdrawn) || 0));
  document.getElementById('stat-today').textContent = money(total);
  document.getElementById('stat-trips').textContent = state.history.length;
  document.getElementById('earn-day').textContent = money(total);
  document.getElementById('earn-week').textContent = money(total + 3450);
  document.getElementById('earn-month').textContent = money(total + 14800);
  document.getElementById('earn-cash').textContent = money(cash);
  document.getElementById('earn-digital').textContent = money(digital);
  document.getElementById('earn-digital-available').textContent = money(available);
  document.getElementById('bank-select').value = state.bank.name || 'Banco Popular';
  document.getElementById('bank-account').value = state.bank.account || '';

  document.getElementById('history-list').innerHTML = state.history.map((item) => `<article class="bg-cardDark border border-gray-800 rounded-xl p-3 flex items-center justify-between gap-2">
    <div><p class="text-xs font-bold text-white">${escapeHTML(item.title)}</p><p class="text-[10px] text-gray-400">${escapeHTML(item.date)} • ${escapeHTML(item.payment)}</p></div>
    <span class="text-sm font-extrabold text-emerald-400 whitespace-nowrap">+${money(item.fare)}</span>
  </article>`).join('');
}

function renderProfile() {
  const profile = state.profile;
  for (const [field, key] of [['prof-name', 'name'], ['prof-cedula', 'cedula'], ['prof-phone', 'phone'], ['prof-plate', 'plate'], ['prof-license', 'license'], ['prof-vehicle', 'vehicle']]) {
    document.getElementById(field).value = profile[key] || '';
  }
  document.getElementById('profile-display-name').textContent = profile.name || 'Rider P-di2-guilló';
  const badge = document.getElementById('profile-status-badge');
  badge.textContent = profile.verified ? '✓ Verificado' : 'Pendiente de verificación';
  badge.className = `text-[11px] font-bold ${profile.verified ? 'text-emerald-400' : 'text-amber-400'}`;
  document.getElementById('emg-name').value = state.emergencyContact.name || '';
  document.getElementById('emg-phone').value = state.emergencyContact.phone || '';
}

function renderAll() {
  renderOnlineStatus();
  renderActiveTrip();
  renderRequests();
  renderPackages();
  renderEarnings();
  renderProfile();
  if (window.lucide) window.lucide.createIcons();
}

document.querySelectorAll('.nav-item').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.tab-view').forEach((view) => view.classList.add('hidden'));
    document.getElementById(button.dataset.tab).classList.remove('hidden');
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.classList.remove('active');
      item.removeAttribute('aria-current');
    });
    button.classList.add('active');
    button.setAttribute('aria-current', 'page');
  });
});

document.getElementById('toggle-online').addEventListener('click', () => {
  state.online = !state.online;
  saveState();
  renderOnlineStatus();
  renderRequests();
  showToast(state.online ? 'Ahora estás EN LÍNEA y visible.' : 'Te has desconectado.');
});

document.getElementById('requests-list').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const request = state.requests.find((item) => item.id === button.dataset.id);
  if (!request) return;
  if (button.dataset.action === 'reject') {
    state.requests = state.requests.filter((item) => item.id !== request.id);
    saveState();
    renderRequests();
    showToast('Solicitud rechazada.');
  } else if (button.dataset.action === 'accept' && state.online && !state.activeTrip) {
    state.activeTrip = { ...request, step: 1 };
    state.requests = state.requests.filter((item) => item.id !== request.id);
    saveState();
    renderAll();
    showToast('¡Aceptado! Dirígete a recoger.');
  }
});

document.getElementById('active-action-btn').addEventListener('click', () => {
  const trip = state.activeTrip;
  if (!trip) return;
  if (trip.step === 1) {
    trip.step = 2;
  } else if (trip.step === 2) {
    if (document.getElementById('pin-input').value.trim() !== String(trip.pin)) {
      document.getElementById('pin-error').classList.remove('hidden');
      showToast('PIN incorrecto. Verifica con el cliente.', true);
      return;
    }
    document.getElementById('pin-input').value = '';
    trip.step = 3;
    showToast('PIN verificado. ¡Servicio en ruta!');
  } else if (trip.step === 3) {
    addHistory(trip.type, `${trip.pickup.split(',')[0]} → ${trip.dropoff.split(',')[0]}`, trip.fare, trip.payment);
    state.activeTrip = null;
    saveState();
    renderAll();
    showToast(`¡Excelente! Ganaste ${money(trip.fare)} (${trip.payment}).`);
    return;
  }
  saveState();
  renderActiveTrip();
});

document.getElementById('active-cancel-btn').addEventListener('click', () => {
  state.activeTrip = null;
  saveState();
  renderAll();
  showToast('Servicio cancelado.', true);
});

document.getElementById('btn-refresh-requests').addEventListener('click', () => {
  if (!state.online || state.activeTrip) return;
  const demos = [
    { type: 'viaje', client: 'Pedro Almonte', pickup: 'Av. España, Santo Domingo Este', dropoff: 'BlueMall, Piantini', distance: '9.4 km', fare: 290, payment: 'Tarjeta' },
    { type: 'paquete', client: 'Repuestos Ozama', pickup: 'Av. San Vicente de Paúl', dropoff: 'Ensanche Naco', distance: '6.8 km', fare: 250, payment: 'Efectivo' }
  ];
  const demo = demos[Math.floor(Math.random() * demos.length)];
  state.requests.unshift({ id: `REQ-${Date.now()}`, rating: 4.9, pin: String(Math.floor(1000 + Math.random() * 9000)), ...demo });
  saveState();
  renderRequests();
  showToast('¡Nueva solicitud recibida en el radar!');
});

document.getElementById('packages-list').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action="deliver-package"]');
  if (!button) return;
  const pkg = state.packages.find((item) => item.id === button.dataset.id);
  if (!pkg || pkg.status === 'entregado') return;
  const input = document.getElementById(`pkg-pin-${pkg.id}`);
  if (!input || input.value.trim() !== String(pkg.pin)) {
    showToast('PIN de paquete incorrecto.', true);
    return;
  }
  pkg.status = 'entregado';
  addHistory('paquete', `Entrega a ${pkg.recipient}`, pkg.fare, pkg.payment);
  saveState();
  renderAll();
  showToast(`¡Paquete entregado! +${money(pkg.fare)} sumados.`);
});

document.getElementById('btn-withdraw').addEventListener('click', () => {
  const digital = state.history.filter((item) => item.payment !== 'Efectivo').reduce((sum, item) => sum + (Number(item.fare) || 0), 0);
  const available = Math.max(0, digital - (Number(state.withdrawn) || 0));
  state.bank = { name: document.getElementById('bank-select').value, account: document.getElementById('bank-account').value.trim() };
  if (available <= 0) {
    saveState();
    showToast('No tienes saldo digital disponible para retirar.', true);
    return;
  }
  state.withdrawn = (Number(state.withdrawn) || 0) + available;
  saveState();
  renderEarnings();
  showToast(`Retiro de ${money(available)} enviado a ${state.bank.name}.`);
});

function openSOS() {
  document.getElementById('sos-modal').classList.remove('hidden');
}
function closeSOS() {
  document.getElementById('sos-modal').classList.add('hidden');
}
document.getElementById('header-sos-btn').addEventListener('click', openSOS);
document.getElementById('big-sos-btn').addEventListener('click', openSOS);
document.getElementById('sos-close').addEventListener('click', closeSOS);
document.getElementById('sos-modal').addEventListener('click', (event) => {
  if (event.target.id === 'sos-modal') closeSOS();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeSOS();
});
document.getElementById('sos-call-contact').addEventListener('click', () => {
  showToast(`Alerta SOS enviada a ${state.emergencyContact.name || 'tu contacto'}.`);
  closeSOS();
});
document.getElementById('sos-share-loc').addEventListener('click', () => {
  showToast('Ubicación compartida con la central (demo).');
  closeSOS();
});
document.getElementById('btn-share-route').addEventListener('click', () => showToast('Enlace de ruta en vivo listo para compartir (demo).'));
document.getElementById('btn-save-emg').addEventListener('click', () => {
  state.emergencyContact = {
    name: document.getElementById('emg-name').value.trim(),
    phone: document.getElementById('emg-phone').value.trim()
  };
  saveState();
  showToast('Contacto de emergencia guardado.');
});

document.getElementById('profile-form').addEventListener('submit', (event) => {
  event.preventDefault();
  state.profile = {
    name: document.getElementById('prof-name').value.trim(),
    cedula: document.getElementById('prof-cedula').value.trim(),
    phone: document.getElementById('prof-phone').value.trim(),
    plate: document.getElementById('prof-plate').value.trim().toUpperCase(),
    license: document.getElementById('prof-license').value.trim(),
    vehicle: document.getElementById('prof-vehicle').value.trim(),
    verified: true
  };
  saveState();
  renderProfile();
  showToast('Perfil guardado (estado de verificación de demostración).');
});

renderAll();
