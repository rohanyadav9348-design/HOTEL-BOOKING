/* ==========================================================================
   booking.js — Room listing, room details, search/filter, and the booking
   flow (form validation, price calculation, confirmation, local history).
   ========================================================================== */

const LOCAL_HISTORY_KEY = 'aurelia_local_bookings';

function getQueryParam(name){
  return new URLSearchParams(window.location.search).get(name);
}
function formatMoney(n){
  return '$' + Number(n).toLocaleString('en-US');
}
function nightsBetween(checkIn, checkOut){
  const a = new Date(checkIn), b = new Date(checkOut);
  const diff = (b - a) / (1000 * 60 * 60 * 24);
  return diff > 0 ? Math.round(diff) : 0;
}

/* ---------- Room card template (shared by home + rooms page) ---------- */
function roomCardTemplate(room){
  return `
  <article class="room-card" data-reveal>
    <div class="thumb">
      <img src="${room.images[0]}" alt="${room.name}" loading="lazy">
      <span class="tag">${room.type}</span>
    </div>
    <div class="body">
      <h3>${room.name}</h3>
      <div class="meta">
        <span>&#128100; ${room.capacity} Guests</span>
        <span>&#128207; ${room.size} m&sup2;</span>
        <span>&#9733; ${room.rating}</span>
      </div>
      <p class="text-mute" style="font-size:1.4rem;">${room.description.slice(0, 90)}&hellip;</p>
      <div class="foot">
        <div class="price">${formatMoney(room.price)}<span> / night</span></div>
        <a class="btn btn-outline btn-sm" href="room-details.html?id=${room.id}">View Room</a>
      </div>
      ${!room.available ? '<span class="chip booked">Currently Booked</span>' : '<span class="chip available">Available</span>'}
    </div>
  </article>`;
}

/* ---------- Home page: featured rooms ---------- */
function renderFeaturedRooms(){
  const grid = document.querySelector('[data-featured-rooms]');
  if(!grid) return;
  grid.innerHTML = `<p class="text-mute">Loading featured rooms&hellip;</p>`;
  HotelAPI.getRooms().then(rooms => {
    const featured = [...rooms].sort((a,b) => b.rating - a.rating).slice(0, 3);
    grid.innerHTML = featured.map(roomCardTemplate).join('');
  }).catch(err => {
    grid.innerHTML = `<p class="text-mute">Could not load rooms: ${err.message}</p>`;
  });
}

/* ---------- Rooms page: full grid + filters ---------- */
function renderRoomsPage(){
  const grid = document.querySelector('[data-rooms-grid]');
  if(!grid) return;
  const filterForm = document.querySelector('[data-filter-form]');
  const resultCount = document.querySelector('[data-result-count]');

  function load(filters = {}){
    grid.innerHTML = Array(3).fill('<div class="room-card"><div class="thumb skeleton"></div><div class="body"><div class="skeleton" style="height:20px;width:70%;margin-bottom:10px;"></div><div class="skeleton" style="height:14px;width:40%;"></div></div></div>').join('');
    HotelAPI.getRooms(filters).then(rooms => {
      if(resultCount) resultCount.textContent = `${rooms.length} room${rooms.length === 1 ? '' : 's'} found`;
      grid.innerHTML = rooms.length
        ? rooms.map(roomCardTemplate).join('')
        : `<p class="text-mute">No rooms match those filters. Try widening your search.</p>`;
    }).catch(err => {
      grid.innerHTML = `<p class="text-mute">Something went wrong: ${err.message}</p>`;
      Toast?.show(err.message, 'error');
    });
  }

  /* preload query params coming from the home page search widget */
  const initial = {
    type: getQueryParam('type') || 'all',
    capacity: getQueryParam('guests') || '',
    query: getQueryParam('q') || ''
  };
  if(filterForm){
    if(initial.type && filterForm.elements['type']) filterForm.elements['type'].value = initial.type;
    if(initial.capacity && filterForm.elements['capacity']) filterForm.elements['capacity'].value = initial.capacity;
    if(initial.query && filterForm.elements['query']) filterForm.elements['query'].value = initial.query;

    filterForm.addEventListener('input', () => {
      const data = Object.fromEntries(new FormData(filterForm).entries());
      load(data);
    });
    filterForm.addEventListener('submit', (e) => e.preventDefault());
  }

  load(initial);
}

/* ---------- Room details page ---------- */
function renderRoomDetails(){
  const wrap = document.querySelector('[data-room-details]');
  if(!wrap) return;
  const id = getQueryParam('id');
  if(!id){
    wrap.innerHTML = '<p>No room selected. <a href="rooms.html">Browse all rooms</a>.</p>';
    return;
  }
  Spinner.show();
  HotelAPI.getRoomById(id).then(room => {
    Spinner.hide();
    document.title = `${room.name} — The Aurelia`;
    wrap.innerHTML = `
      <div class="split">
        <div>
          <img data-main-photo src="${room.images[0]}" alt="${room.name}" style="width:100%;aspect-ratio:4/3;object-fit:cover;">
          <div data-thumbs style="display:flex;gap:10px;margin-top:10px;">
          </div>
        </div>
        <div>
          <span class="eyebrow">${room.type}</span>
          <h1 style="font-size:3.6rem;margin-block:10px;">${room.name}</h1>
          <div class="meta" style="display:flex;gap:20px;font-family:var(--font-mono);font-size:1.3rem;color:var(--text-mute-light);margin-bottom:16px;">
            <span>&#128100; ${room.capacity} Guests</span>
            <span>&#128207; ${room.size} m&sup2;</span>
            <span>&#128716; ${room.bed}</span>
            <span>&#9733; ${room.rating} (${room.reviews})</span>
          </div>
          <p>${room.description}</p>
          <div class="rule"><span></span></div>
          <h3 style="font-size:1.9rem;margin-bottom:12px;">Amenities</h3>
          <div class="badge-row">
            ${room.amenities.map(a => `<span class="chip available">${a}</span>`).join('')}
          </div>
          <div class="rule"><span></span></div>
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
            <div class="price" style="font-size:2.8rem;color:var(--wine);">${formatMoney(room.price)}<span style="font-size:1.4rem;"> / night</span></div>
            ${room.available
              ? `<a class="btn btn-gold" href="booking.html?id=${room.id}">Book This Room</a>`
              : `<button class="btn" disabled>Currently Unavailable</button>`}
          </div>
        </div>
      </div>`;
    createImageGallery('[data-main-photo]', '[data-thumbs]', room.images);
  }).catch(err => {
    Spinner.hide();
    wrap.innerHTML = `<p>${err.message} <a href="rooms.html">Browse all rooms</a>.</p>`;
  });
}

/* ---------- Booking page ---------- */
function initBookingPage(){
  const summaryEl = document.querySelector('[data-booking-summary]');
  const form = document.querySelector('[data-booking-form]');
  if(!form && !summaryEl) return;

  const id = getQueryParam('id');
  let selectedRoom = null;

  function renderSummary(room){
    if(!summaryEl) return;
    if(!room){
      summaryEl.innerHTML = `<p class="text-mute">Choose a room from the <a href="rooms.html">rooms page</a> to see pricing here, or pick one below.</p>`;
      return;
    }
    summaryEl.innerHTML = `
      <img src="${room.images[0]}" alt="${room.name}" style="width:100%;aspect-ratio:16/9;object-fit:cover;margin-bottom:16px;">
      <h3 style="font-size:2.2rem;">${room.name}</h3>
      <p class="text-mute" style="margin-bottom:16px;">${room.type} &middot; ${room.capacity} guests &middot; ${room.bed}</p>
      <div id="price-breakdown" style="font-family:var(--font-mono);font-size:1.4rem;"></div>`;
    updatePriceBreakdown(room);
  }

  function updatePriceBreakdown(room){
    const box = document.getElementById('price-breakdown');
    if(!box || !room) return;
    const checkIn = form.elements['checkIn']?.value;
    const checkOut = form.elements['checkOut']?.value;
    const nights = nightsBetween(checkIn, checkOut);
    const subtotal = nights * room.price;
    const taxes = Math.round(subtotal * 0.12);
    const total = subtotal + taxes;
    box.innerHTML = nights > 0 ? `
      <div style="display:flex;justify-content:space-between;"><span>${formatMoney(room.price)} &times; ${nights} night${nights>1?'s':''}</span><span>${formatMoney(subtotal)}</span></div>
      <div style="display:flex;justify-content:space-between;color:var(--text-mute-light);"><span>Taxes &amp; fees (12%)</span><span>${formatMoney(taxes)}</span></div>
      <div class="rule"><span></span></div>
      <div style="display:flex;justify-content:space-between;font-size:1.9rem;font-family:var(--font-display);"><strong>Total</strong><strong>${formatMoney(total)}</strong></div>
    ` : `<p class="text-mute">Select your check-in and check-out dates to see the total.</p>`;
  }

  if(id){
    Spinner.show();
    HotelAPI.getRoomById(id).then(room => {
      Spinner.hide();
      selectedRoom = room;
      renderSummary(room);
      const roomSelect = form?.elements['roomId'];
      if(roomSelect) roomSelect.value = room.id;
    }).catch(() => { Spinner.hide(); renderSummary(null); });
  }else{
    renderSummary(null);
  }

  /* populate the room dropdown for users who land here without a preselected room */
  const roomSelect = form?.elements['roomId'];
  if(roomSelect){
    HotelAPI.getRooms({ availableOnly: true }).then(rooms => {
      roomSelect.innerHTML = '<option value="">Select a room&hellip;</option>' +
        rooms.map(r => `<option value="${r.id}">${r.name} — ${formatMoney(r.price)}/night</option>`).join('');
      if(selectedRoom) roomSelect.value = selectedRoom.id;
      roomSelect.addEventListener('change', () => {
        HotelAPI.getRoomById(roomSelect.value).then(room => { selectedRoom = room; renderSummary(room); });
      });
    });
  }

  ['checkIn','checkOut'].forEach(name => {
    form?.elements[name]?.addEventListener('change', () => updatePriceBreakdown(selectedRoom));
  });

  if(!form) return;

  const rules = {
    fullName: [{ test: v => Validate.required(v) && Validate.minLength(v, 3), message: 'Please enter your full name.' }],
    email: [{ test: v => Validate.required(v) && Validate.email(v), message: 'Enter a valid email address.' }],
    phone: [{ test: v => Validate.required(v) && Validate.phone(v), message: 'Enter a valid phone number.' }],
    roomId: [{ test: v => Validate.required(v), message: 'Please select a room.' }],
    guests: [{ test: v => Validate.required(v) && Number(v) > 0, message: 'Enter the number of guests.' }],
    checkIn: [{ test: v => Validate.required(v) && Validate.futureDate(v), message: 'Choose a valid check-in date.' }],
    checkOut: [{ test: (v, f) => Validate.required(v) && Validate.dateAfter(v, f.elements['checkIn'].value), message: 'Check-out must be after check-in.' }]
  };

  bindFormValidation(form, rules, (data) => {
    Spinner.show();
    HotelAPI.getRoomById(data.roomId).then(room => {
      const nights = nightsBetween(data.checkIn, data.checkOut);
      if(Number(data.guests) > room.capacity){
        Spinner.hide();
        Toast.show(`This room fits up to ${room.capacity} guests.`, 'error');
        return;
      }
      const subtotal = nights * room.price;
      const taxes = Math.round(subtotal * 0.12);
      const booking = {
        roomId: room.id,
        roomName: room.name,
        guestName: data.fullName,
        email: data.email,
        phone: data.phone,
        guests: Number(data.guests),
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        nights,
        subtotal,
        taxes,
        total: subtotal + taxes,
        requests: data.requests || ''
      };
      return HotelAPI.addBooking(booking).then(saved => {
        Spinner.hide();
        saveToLocalHistory(saved);
        showConfirmation(saved);
        form.reset();
        renderBookingHistory();
      });
    }).catch(err => {
      Spinner.hide();
      Toast.show(err.message, 'error');
    });
  });

  renderBookingHistory();
}

function saveToLocalHistory(booking){
  const history = JSON.parse(localStorage.getItem(LOCAL_HISTORY_KEY) || '[]');
  history.unshift(booking);
  localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
}

function showConfirmation(booking){
  const modal = document.getElementById('confirmation-modal');
  if(!modal) return;
  modal.querySelector('[data-confirm-body]').innerHTML = `
    <p>Thank you, ${booking.guestName.split(' ')[0]}. Your stay at <strong>${booking.roomName}</strong> is confirmed.</p>
    <p class="confirmation-code">${booking.id}</p>
    <p class="text-mute" style="font-size:1.3rem;">${booking.checkIn} &rarr; ${booking.checkOut} &middot; ${booking.nights} night(s) &middot; Total ${formatMoney(booking.total)}</p>
    <p class="text-mute" style="font-size:1.3rem;margin-top:10px;">A confirmation has been saved to your booking history below.</p>`;
  openModal('confirmation-modal');
  Toast.show('Booking confirmed!', 'success');
}

function renderBookingHistory(){
  const list = document.querySelector('[data-booking-history]');
  if(!list) return;
  const history = JSON.parse(localStorage.getItem(LOCAL_HISTORY_KEY) || '[]');
  if(!history.length){
    list.innerHTML = `<p class="text-mute">You haven't made any bookings on this device yet.</p>`;
    return;
  }
  list.innerHTML = `
    <div class="table-wrap">
      <table class="admin-table">
        <thead><tr><th>Confirmation</th><th>Room</th><th>Dates</th><th>Guests</th><th>Total</th></tr></thead>
        <tbody>
          ${history.map(b => `
            <tr>
              <td><span class="confirmation-code" style="margin:0;">${b.id}</span></td>
              <td>${b.roomName}</td>
              <td>${b.checkIn} &rarr; ${b.checkOut}</td>
              <td>${b.guests}</td>
              <td>${formatMoney(b.total)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <button class="btn btn-outline btn-sm" style="margin-top:16px;" data-clear-history>Clear History</button>`;

  list.querySelector('[data-clear-history]')?.addEventListener('click', () => {
    localStorage.removeItem(LOCAL_HISTORY_KEY);
    renderBookingHistory();
    Toast.show('Booking history cleared.', 'info');
  });
}

/* ---------- Home page search widget → redirects to rooms.html with filters ---------- */
function initSearchWidget(){
  const form = document.querySelector('[data-search-widget]');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const params = new URLSearchParams();
    if(data.type) params.set('type', data.type);
    if(data.guests) params.set('guests', data.guests);
    window.location.href = `rooms.html?${params.toString()}`;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderFeaturedRooms();
  renderRoomsPage();
  renderRoomDetails();
  initBookingPage();
  initSearchWidget();
});
