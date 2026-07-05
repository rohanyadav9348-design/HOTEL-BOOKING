/* ==========================================================================
   api.js — Mock Hotel Data API
   Every function returns a Promise and simulates network latency + failure,
   the same way a real fetch() call to a backend would. All reads/writes are
   persisted to localStorage so the "database" survives page reloads.
   ========================================================================== */

const DB_KEYS = {
  ROOMS: 'aurelia_rooms',
  BOOKINGS: 'aurelia_bookings',
  USERS: 'aurelia_users',
  SESSION: 'aurelia_session',
  ADMIN: 'aurelia_admin_session'
};

/* ---------- Seed data (used only the very first time the app runs) ---------- */
const SEED_ROOMS = [
  {
    id: 'RM-101', name: 'Garden Deluxe Room', type: 'Deluxe',
    price: 189, capacity: 2, size: 32, bed: '1 King Bed',
    rating: 4.7, reviews: 128,
    amenities: ['Free WiFi', 'Garden View', 'Mini Bar', 'Air Conditioning', 'Rain Shower'],
    images: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80&sat=-30',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1000&q=80'
    ],
    description: 'A calm, light-filled retreat overlooking the courtyard gardens, dressed in linen and warm oak.',
    available: true
  },
  {
    id: 'RM-102', name: 'Executive Suite', type: 'Suite',
    price: 349, capacity: 3, size: 54, bed: '1 King Bed + Sofa',
    rating: 4.9, reviews: 96,
    amenities: ['Free WiFi', 'City View', 'Private Lounge', 'Espresso Bar', 'Soaking Tub', 'Butler Service'],
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1000&q=80',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1000&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1000&q=80'
    ],
    description: 'Sweeping skyline views, a separate living room, and an in-room espresso bar for slow mornings.',
    available: true
  },
  {
    id: 'RM-103', name: 'Ocean View Room', type: 'Deluxe',
    price: 229, capacity: 2, size: 36, bed: '1 Queen Bed',
    rating: 4.6, reviews: 74,
    amenities: ['Free WiFi', 'Ocean View', 'Balcony', 'Mini Bar', 'Air Conditioning'],
    images: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80&sat=20',
      'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=1000&q=80',
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1000&q=80'
    ],
    description: 'Wake to the sound of the tide from a private balcony framed in brushed brass and driftwood oak.',
    available: true
  },
  {
    id: 'RM-104', name: 'The Aurelia Penthouse', type: 'Penthouse',
    price: 899, capacity: 4, size: 120, bed: '2 King Beds',
    rating: 5.0, reviews: 41,
    amenities: ['Free WiFi', 'Panoramic View', 'Private Terrace', 'Jacuzzi', 'Butler Service', 'Wine Cellar'],
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1000&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1000&q=80',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80'
    ],
    description: 'The house at its finest — a private terrace, wine cellar, and round-the-clock butler service.',
    available: true
  },
  {
    id: 'RM-105', name: 'Classic Twin Room', type: 'Classic',
    price: 139, capacity: 2, size: 26, bed: '2 Twin Beds',
    rating: 4.4, reviews: 152,
    amenities: ['Free WiFi', 'Air Conditioning', 'Work Desk', 'Mini Fridge'],
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1000&q=80&sat=-20',
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=1000&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1000&q=80'
    ],
    description: 'A bright, practical room for friends or colleagues travelling together, close to the atrium.',
    available: true
  },
  {
    id: 'RM-106', name: 'Family Garden Suite', type: 'Suite',
    price: 399, capacity: 5, size: 68, bed: '1 King + 2 Twin Beds',
    rating: 4.8, reviews: 63,
    amenities: ['Free WiFi', 'Garden View', 'Kitchenette', 'Two Bathrooms', 'Play Corner'],
    images: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1000&q=80&sat=-10',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80&sat=-10',
      'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=1000&q=80'
    ],
    description: 'Two connected bathrooms and a soft play corner make this the house favourite for families.',
    available: false
  }
];

/* ---------- Internal storage helpers ---------- */
function readDB(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  }catch(e){
    console.error('DB read error for', key, e);
    return fallback;
  }
}
function writeDB(key, value){
  try{
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  }catch(e){
    console.error('DB write error for', key, e);
    return false;
  }
}
function ensureSeeded(){
  if(!localStorage.getItem(DB_KEYS.ROOMS)) writeDB(DB_KEYS.ROOMS, SEED_ROOMS);
  if(!localStorage.getItem(DB_KEYS.BOOKINGS)) writeDB(DB_KEYS.BOOKINGS, []);
  if(!localStorage.getItem(DB_KEYS.USERS)) writeDB(DB_KEYS.USERS, []);
}
ensureSeeded();

/* simulate real network latency + the occasional failure, like a live API */
function simulateRequest(payload, { delay = 500, failRate = 0 } = {}){
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if(Math.random() < failRate){
        reject(new Error('Network error — please try again.'));
      }else{
        resolve(payload);
      }
    }, delay);
  });
}

function generateId(prefix){
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random()*90+10)}`;
}

/* ============================== ROOMS API ============================== */
const HotelAPI = {

  getRooms(filters = {}){
    return simulateRequest(null).then(() => {
      let rooms = readDB(DB_KEYS.ROOMS, []);
      if(filters.type && filters.type !== 'all'){
        rooms = rooms.filter(r => r.type.toLowerCase() === filters.type.toLowerCase());
      }
      if(filters.maxPrice){
        rooms = rooms.filter(r => r.price <= Number(filters.maxPrice));
      }
      if(filters.capacity){
        rooms = rooms.filter(r => r.capacity >= Number(filters.capacity));
      }
      if(filters.query){
        const q = filters.query.toLowerCase();
        rooms = rooms.filter(r => r.name.toLowerCase().includes(q) || r.type.toLowerCase().includes(q));
      }
      if(filters.availableOnly){
        rooms = rooms.filter(r => r.available);
      }
      return rooms;
    });
  },

  getRoomById(id){
    return simulateRequest(null).then(() => {
      const room = readDB(DB_KEYS.ROOMS, []).find(r => r.id === id);
      if(!room) throw new Error('Room not found.');
      return room;
    });
  },

  addRoom(room){
    return simulateRequest(null, { delay: 600 }).then(() => {
      const rooms = readDB(DB_KEYS.ROOMS, []);
      const newRoom = { id: generateId('RM'), available: true, rating: 0, reviews: 0, ...room };
      rooms.unshift(newRoom);
      writeDB(DB_KEYS.ROOMS, rooms);
      return newRoom;
    });
  },

  updateRoom(id, updates){
    return simulateRequest(null, { delay: 500 }).then(() => {
      const rooms = readDB(DB_KEYS.ROOMS, []);
      const idx = rooms.findIndex(r => r.id === id);
      if(idx === -1) throw new Error('Room not found.');
      rooms[idx] = { ...rooms[idx], ...updates };
      writeDB(DB_KEYS.ROOMS, rooms);
      return rooms[idx];
    });
  },

  deleteRoom(id){
    return simulateRequest(null, { delay: 400 }).then(() => {
      let rooms = readDB(DB_KEYS.ROOMS, []);
      rooms = rooms.filter(r => r.id !== id);
      writeDB(DB_KEYS.ROOMS, rooms);
      return true;
    });
  },

  /* ============================== BOOKINGS API ============================== */
  getBookings(){
    return simulateRequest(null).then(() => readDB(DB_KEYS.BOOKINGS, []));
  },

  addBooking(booking){
    return simulateRequest(null, { delay: 700 }).then(() => {
      const bookings = readDB(DB_KEYS.BOOKINGS, []);
      const newBooking = {
        id: generateId('BK'),
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        ...booking
      };
      bookings.unshift(newBooking);
      writeDB(DB_KEYS.BOOKINGS, bookings);
      return newBooking;
    });
  },

  updateBookingStatus(id, status){
    return simulateRequest(null, { delay: 300 }).then(() => {
      const bookings = readDB(DB_KEYS.BOOKINGS, []);
      const idx = bookings.findIndex(b => b.id === id);
      if(idx === -1) throw new Error('Booking not found.');
      bookings[idx].status = status;
      writeDB(DB_KEYS.BOOKINGS, bookings);
      return bookings[idx];
    });
  },

  deleteBooking(id){
    return simulateRequest(null, { delay: 300 }).then(() => {
      let bookings = readDB(DB_KEYS.BOOKINGS, []);
      bookings = bookings.filter(b => b.id !== id);
      writeDB(DB_KEYS.BOOKINGS, bookings);
      return true;
    });
  },

  /* ============================== AUTH (frontend-only) ============================== */
  signup(user){
    return simulateRequest(null, { delay: 500 }).then(() => {
      const users = readDB(DB_KEYS.USERS, []);
      if(users.some(u => u.email.toLowerCase() === user.email.toLowerCase())){
        throw new Error('An account with this email already exists.');
      }
      const newUser = { id: generateId('USR'), createdAt: new Date().toISOString(), ...user };
      users.push(newUser);
      writeDB(DB_KEYS.USERS, users);
      return newUser;
    });
  },

  login(email, password){
    return simulateRequest(null, { delay: 500 }).then(() => {
      const users = readDB(DB_KEYS.USERS, []);
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if(!user) throw new Error('Incorrect email or password.');
      return user;
    });
  },

  getUsers(){
    return simulateRequest(null).then(() => readDB(DB_KEYS.USERS, []));
  }
};

/* expose globally (no bundler in this project — plain <script> includes) */
window.HotelAPI = HotelAPI;
window.DB_KEYS = DB_KEYS;
