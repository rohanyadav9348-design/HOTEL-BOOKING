/* ==========================================================================
   admin.js — Admin Dashboard
   Frontend-only auth gate (demo credentials), then full CRUD over the mock
   API for rooms and bookings, plus derived stats/charts.
   ========================================================================== */

const ADMIN_CREDENTIALS = { username: 'admin', password: 'aurelia2026' };

function isAdminLoggedIn(){
  return sessionStorage.getItem(DB_KEYS.ADMIN) === 'true';
}

function initAdminLogin(){
  const gate = document.querySelector('[data-admin-login]');
  const shell = document.querySelector('.admin-shell');
  if(!gate || !shell) return;

  function unlock(){
    gate.style.display = 'none';
    shell.style.display = 'flex';
    initDashboard();
  }

  if(isAdminLoggedIn()){ unlock(); return; }

  const form = gate.querySelector('form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if(data.username === ADMIN_CREDENTIALS.username && data.password === ADMIN_CREDENTIALS.password){
      sessionStorage.setItem(DB_KEYS.ADMIN, 'true');
      Toast.show('Welcome back, Admin.', 'success');
      unlock();
    }else{
      Toast.show('Invalid admin credentials.', 'error');
    }
  });
}

function initDashboard(){
  /* section switching */
  document.querySelectorAll('.admin-nav button[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-nav button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.admin-view').forEach(v => v.classList.remove('active'));
      document.getElementById(btn.dataset.view)?.classList.add('active');
    });
  });

  document.querySelector('[data-admin-logout]')?.addEventListener('click', () => {
    sessionStorage.removeItem(DB_KEYS.ADMIN);
    window.location.reload();
  });

  loadStats();
  loadRoomsTable();
  loadBookingsTable();
  loadCustomers();
  bindRoomModal();
}

/* ---------- Stat cards + charts ---------- */
function loadStats(){
  Promise.all([HotelAPI.getRooms(), HotelAPI.getBookings()]).then(([rooms, bookings]) => {
    const revenue = bookings.filter(b => b.status !== 'cancelled').reduce((sum, b) => sum + (b.total || 0), 0);
    const occupied = rooms.filter(r => !r.available).length;
    const occupancyPct = rooms.length ? Math.round((occupied / rooms.length) * 100) : 0;

    const cardsWrap = document.querySelector('[data-stat-cards]');
    if(cardsWrap){
      cardsWrap.innerHTML = `
        <div class="stat-card"><span class="label">Total Rooms</span><span class="value">${rooms.length}</span><span class="delta up">${rooms.length - occupied} available</span></div>
        <div class="stat-card"><span class="label">Total Bookings</span><span class="value">${bookings.length}</span><span class="delta up">${bookings.filter(b=>b.status==='confirmed').length} confirmed</span></div>
        <div class="stat-card"><span class="label">Revenue</span><span class="value">$${revenue.toLocaleString()}</span><span class="delta up">All time</span></div>
        <div class="stat-card"><span class="label">Occupancy</span><span class="value">${occupancyPct}%</span><span class="delta ${occupancyPct>60?'up':'down'}">${occupied} of ${rooms.length} rooms</span></div>`;
    }

    renderDonut(occupancyPct);
    renderBarChart(bookings);
  });
}

function renderDonut(pct){
  const donut = document.querySelector('[data-occupancy-donut]');
  if(!donut) return;
  donut.setAttribute('data-pct', pct);
  donut.style.background = `conic-gradient(var(--gold) ${pct}%, var(--parchment-dim) ${pct}% 100%)`;
}

function renderBarChart(bookings){
  const chart = document.querySelector('[data-bookings-chart]');
  if(!chart) return;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const counts = new Array(12).fill(0);
  bookings.forEach(b => {
    const m = new Date(b.createdAt).getMonth();
    counts[m]++;
  });
  const max = Math.max(...counts, 1);
  chart.innerHTML = counts.map((c, i) => `
    <div class="bar" style="height:${(c / max) * 100}%;">
      <span>${months[i]}</span>
    </div>`).join('');
}

/* ---------- Rooms CRUD ---------- */
function loadRoomsTable(){
  const tbody = document.querySelector('[data-rooms-table] tbody');
  if(!tbody) return;
  HotelAPI.getRooms().then(rooms => {
    tbody.innerHTML = rooms.map(r => `
      <tr>
        <td><img src="${r.images[0]}" alt="" style="width:56px;height:42px;object-fit:cover;"></td>
        <td>${r.name}<br><span class="text-mute" style="font-size:1.15rem;">${r.id}</span></td>
        <td>${r.type}</td>
        <td>$${r.price}</td>
        <td>${r.capacity}</td>
        <td><span class="status-pill ${r.available ? 'confirmed' : 'cancelled'}">${r.available ? 'Available' : 'Booked'}</span></td>
        <td>
          <div class="row-actions">
            <button title="Edit" data-edit-room="${r.id}">&#9998;</button>
            <button title="Delete" data-delete-room="${r.id}">&#128465;</button>
          </div>
        </td>
      </tr>`).join('');

    tbody.querySelectorAll('[data-edit-room]').forEach(btn => {
      btn.addEventListener('click', () => openRoomModal(rooms.find(r => r.id === btn.dataset.editRoom)));
    });
    tbody.querySelectorAll('[data-delete-room]').forEach(btn => {
      btn.addEventListener('click', () => {
        if(!confirm('Delete this room permanently?')) return;
        HotelAPI.deleteRoom(btn.dataset.deleteRoom).then(() => {
          Toast.show('Room deleted.', 'success');
          loadRoomsTable();
          loadStats();
        });
      });
    });
  });
}

function bindRoomModal(){
  document.querySelector('[data-add-room-btn]')?.addEventListener('click', () => openRoomModal(null));

  const form = document.querySelector('[data-room-form]');
  if(!form) return;

  const rules = {
    name: [{ test: Validate.required, message: 'Room name is required.' }],
    type: [{ test: Validate.required, message: 'Select a room type.' }],
    price: [{ test: v => Validate.required(v) && Number(v) > 0, message: 'Enter a valid price.' }],
    capacity: [{ test: v => Validate.required(v) && Number(v) > 0, message: 'Enter a valid capacity.' }],
    size: [{ test: v => Validate.required(v) && Number(v) > 0, message: 'Enter a valid room size.' }],
    description: [{ test: v => Validate.minLength(v, 10), message: 'Description should be at least 10 characters.' }]
  };

  bindFormValidation(form, rules, (data) => {
    const payload = {
      name: data.name,
      type: data.type,
      price: Number(data.price),
      capacity: Number(data.capacity),
      size: Number(data.size),
      bed: data.bed || '1 King Bed',
      description: data.description,
      amenities: data.amenities ? data.amenities.split(',').map(s => s.trim()).filter(Boolean) : [],
      images: data.image ? [data.image] : ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80'],
      available: data.available === 'on'
    };
    const editingId = form.dataset.editingId;
    const request = editingId ? HotelAPI.updateRoom(editingId, payload) : HotelAPI.addRoom(payload);
    request.then(() => {
      Toast.show(editingId ? 'Room updated.' : 'Room added.', 'success');
      closeModal('room-modal');
      loadRoomsTable();
      loadStats();
    }).catch(err => Toast.show(err.message, 'error'));
  });
}

function openRoomModal(room){
  const form = document.querySelector('[data-room-form]');
  const title = document.querySelector('[data-room-modal-title]');
  if(!form) return;
  form.reset();
  form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));

  if(room){
    title.textContent = 'Edit Room';
    form.dataset.editingId = room.id;
    form.elements['name'].value = room.name;
    form.elements['type'].value = room.type;
    form.elements['price'].value = room.price;
    form.elements['capacity'].value = room.capacity;
    form.elements['size'].value = room.size;
    form.elements['bed'].value = room.bed;
    form.elements['description'].value = room.description;
    form.elements['amenities'].value = room.amenities.join(', ');
    form.elements['image'].value = room.images[0];
    form.elements['available'].checked = room.available;
  }else{
    title.textContent = 'Add New Room';
    delete form.dataset.editingId;
  }
  openModal('room-modal');
}

/* ---------- Bookings management ---------- */
function loadBookingsTable(){
  const tbody = document.querySelector('[data-bookings-table] tbody');
  if(!tbody) return;
  HotelAPI.getBookings().then(bookings => {
    tbody.innerHTML = bookings.length ? bookings.map(b => `
      <tr>
        <td><span class="confirmation-code" style="margin:0;">${b.id}</span></td>
        <td>${b.guestName}<br><span class="text-mute" style="font-size:1.15rem;">${b.email}</span></td>
        <td>${b.roomName}</td>
        <td>${b.checkIn} &rarr; ${b.checkOut}</td>
        <td>$${b.total}</td>
        <td>
          <select data-status-select="${b.id}" class="status-select">
            <option value="confirmed" ${b.status==='confirmed'?'selected':''}>Confirmed</option>
            <option value="pending" ${b.status==='pending'?'selected':''}>Pending</option>
            <option value="cancelled" ${b.status==='cancelled'?'selected':''}>Cancelled</option>
          </select>
        </td>
        <td><div class="row-actions"><button title="Delete" data-delete-booking="${b.id}">&#128465;</button></div></td>
      </tr>`).join('') : `<tr><td colspan="7" class="text-mute">No bookings yet.</td></tr>`;

    tbody.querySelectorAll('[data-status-select]').forEach(sel => {
      sel.addEventListener('change', () => {
        HotelAPI.updateBookingStatus(sel.dataset.statusSelect, sel.value).then(() => {
          Toast.show('Booking status updated.', 'success');
          loadStats();
        });
      });
    });
    tbody.querySelectorAll('[data-delete-booking]').forEach(btn => {
      btn.addEventListener('click', () => {
        if(!confirm('Remove this booking record?')) return;
        HotelAPI.deleteBooking(btn.dataset.deleteBooking).then(() => {
          Toast.show('Booking removed.', 'success');
          loadBookingsTable();
          loadStats();
          loadCustomers();
        });
      });
    });
  });
}

/* ---------- Customers (derived from bookings) ---------- */
function loadCustomers(){
  const tbody = document.querySelector('[data-customers-table] tbody');
  if(!tbody) return;
  HotelAPI.getBookings().then(bookings => {
    const map = new Map();
    bookings.forEach(b => {
      if(!map.has(b.email)){
        map.set(b.email, { name: b.guestName, email: b.email, phone: b.phone, bookings: 0, spend: 0 });
      }
      const c = map.get(b.email);
      c.bookings++;
      c.spend += b.total || 0;
    });
    const customers = [...map.values()].sort((a,b) => b.spend - a.spend);
    tbody.innerHTML = customers.length ? customers.map(c => `
      <tr>
        <td>${c.name}</td>
        <td>${c.email}</td>
        <td>${c.phone || '—'}</td>
        <td>${c.bookings}</td>
        <td>$${c.spend.toLocaleString()}</td>
      </tr>`).join('') : `<tr><td colspan="5" class="text-mute">No customers yet.</td></tr>`;
  });
}

document.addEventListener('DOMContentLoaded', initAdminLogin);
