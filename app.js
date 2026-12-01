/**
 * ==============================================================================
 * VENDETTA RESTAURANT SPA - CORE JAVASCRIPT ENGINE
 * Architecture: Vanilla JavaScript (Zero Frameworks) - State Driven Architecture
 * Features:
 *   - LocalStorage Data Persistence
 *   - Haversine Distance Calculation & Dynamic Delivery Fee
 *   - HTML5 Geolocation API integration
 *   - Reactive Shopping Cart & Dynamic Checkout
 *   - Real-time Business Hours & Order Blocking Logic
 *   - Table Reservations & Review System
 *   - Admin Panel Protected with PIN & Live Analytics Dashboard
 * ==============================================================================
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. CLAVES DE PERSISTENCIA EN LOCALSTORAGE
  // --------------------------------------------------------------------------
  const STORAGE_KEYS = {
    CONFIG: 'vendetta_config_v1',
    PRODUCTS: 'vendetta_products_v1',
    ORDERS: 'vendetta_orders_v1',
    RESERVATIONS: 'vendetta_reservations_v1',
    REVIEWS: 'vendetta_reviews_v1',
    CART: 'vendetta_cart_v1',
    PROMO_SHOWN: 'vendetta_promo_viewed_v1'
  };

  // --------------------------------------------------------------------------
  // 2. DATOS SEMILLA PREDETERMINADOS (SEED DATA)
  // --------------------------------------------------------------------------
  const DEFAULT_CONFIG = {
    restaurantName: 'Vendetta - Sede Principal',
    restaurantAddress: 'Av. Conquistadores 780, San Isidro, Lima',
    restaurantLat: -12.09918,
    restaurantLng: -77.03708,
    costPerKm: 2.50,          // S/ por kilómetro
    minDeliveryCost: 5.00,    // Tarifa base mínima en S/
    maxDistanceKm: 20,        // Radio de cobertura máximo en km
    deliveryOpen: '12:00',    // Horario de apertura delivery
    deliveryClose: '23:30',   // Horario de cierre delivery
    pickupOpen: '12:00',      // Horario de apertura recojo
    pickupClose: '23:00',     // Horario de cierre recojo
    forceClosed: false,       // Bloqueo manual de emergencia
    adminPin: '1234',         // PIN simple de acceso
    whatsappNumber: '51987654321'
  };

  const DEFAULT_PRODUCTS = [
    {
      id: 'p-1',
      name: 'Pizza Tartufo e Funghi',
      category: 'pizzas',
      price: 52.00,
      tag: "Chef's Choice",
      description: 'Masa madre 72h al horno de leña, mozzarella fior di latte, crema de trufa negra, hongos porcini y aceite de oliva virgen extra.',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-2',
      name: 'Pizza Margherita Di Bufala D.O.P.',
      category: 'pizzas',
      price: 44.00,
      tag: 'Clásica Napolitana',
      description: 'Tomates San Marzano D.O.P., mozzarella di bufala campana fresca, albahaca fresca y toque de parmesano reggiano 24 meses.',
      image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-3',
      name: 'Pizza Vendetta Diavola',
      category: 'pizzas',
      price: 48.00,
      tag: 'Picante Piccante',
      description: 'Salame piccante artesanal de Calabria, pepperoni crispy, peperoncino fresco, mozzarella y gotas de miel infusionada en ají.',
      image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-4',
      name: 'Pizza Prosciutto di Parma e Rúcula',
      category: 'pizzas',
      price: 54.00,
      tag: 'Favorita',
      description: 'Prosciutto di Parma curado 18 meses, rúcula baby fresca, lascas de Grana Padano y reducción balsámica de Módena.',
      image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-5',
      name: 'Fettuccine al Ragù di Ossobuco',
      category: 'pastas',
      price: 49.00,
      tag: 'Cocción 8 Horas',
      description: 'Pasta fresca hecha a mano al huevo, estofado lento de ossobuco al vino tinto Chianti, mirepoix y tuétano caramelizado.',
      image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-6',
      name: 'Lasagna Tradizionale al Forno',
      category: 'pastas',
      price: 42.00,
      tag: 'Horno de Leña',
      description: 'Capas finas de pasta artesanal, bechamel sedosa de nuez moscada, ragù bolognese clásico y costra crocante de parmesano.',
      image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-7',
      name: 'Risotto ai Frutti di Mare',
      category: 'pastas',
      price: 56.00,
      tag: 'Especial Marino',
      description: 'Arroz Carnaroli mantecado con bisque de langostinos, calamares a la parrilla, conchas de abanico, azafrán y vino blanco.',
      image: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-8',
      name: 'Bife Ancho Angus al Carbón (350g)',
      category: 'cortes',
      price: 68.00,
      tag: 'Corte Prémium',
      description: 'Corte seleccionado de res Angus sellado a fuego alto con mantequilla de romero y ajo confitado. Acompañado de papas rústicas al romero.',
      image: 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-9',
      name: 'Carpaccio di Manzo Clásico',
      category: 'entradas',
      price: 38.00,
      tag: 'Antipasto',
      description: 'Finas láminas de lomo fino crudo marinadas en limón sutil, alcaparras baby, aceite de oliva extra virgen y grissinis crocantes.',
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-10',
      name: 'Burrata Pugliese con Pesto Genovés',
      category: 'entradas',
      price: 41.00,
      tag: 'Fresco & Cremoso',
      description: 'Burrata de 200g rellena de stracciatella, tomates confitados al horno, pesto tradicional de albahaca con piñones y focaccia tostada.',
      image: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985c?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-11',
      name: 'Tiramisú Tradizionale di Treviso',
      category: 'postres',
      price: 24.00,
      tag: 'Receta Secreta',
      description: 'Bizcotelas Savoiardi empapadas en café espresso italiano y licor Amaretto Disaronno, crema sedosa de queso mascarpone y cacao puro.',
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-12',
      name: 'Cannoli Siciliani Crocanti (2 und)',
      category: 'postres',
      price: 22.00,
      tag: 'Auténtico Sicilia',
      description: 'Masa frita crocante aromatizada con canela, rellena de ricotta fresca de oveja, gotas de chocolate belga y pistachos de Bronte.',
      image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-13',
      name: 'Vino Chianti Classico DOCG (750ml)',
      category: 'bebidas',
      price: 85.00,
      tag: 'Toscana, Italia',
      description: 'Vino tinto de cuerpo medio con notas a frutos rojos maduros, violetas y roble francés. Maridaje ideal para pizzas y carnes.',
      image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=600&q=80',
      active: true
    },
    {
      id: 'p-14',
      name: 'Limonada de Hierbaluisa & Jengibre',
      category: 'bebidas',
      price: 15.00,
      tag: 'Artesanal',
      description: 'Refrescante infusión en frío de hierbaluisa con jugo de limón fresco recién exprimido y toque sutil de jengibre.',
      image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
      active: true
    }
  ];

  const DEFAULT_REVIEWS = [
    {
      id: 'rev-1',
      author: 'Giancarlo V.',
      rating: 5,
      type: 'local',
      productName: null,
      comment: 'La mejor pizza al horno de leña en San Isidro sin discusión. La masa tiene un alveolado perfecto y el aceite picante de la casa es adictivo.',
      date: 'Ayer'
    },
    {
      id: 'rev-2',
      author: 'Valeria M.',
      rating: 5,
      type: 'delivery',
      productName: null,
      comment: 'El delivery llegó en 35 minutos exactos a Miraflores. La caja térmica especial mantuvo la pizza crocante como si estuviera recién salida del horno.',
      date: 'Hace 3 días'
    },
    {
      id: 'rev-3',
      author: 'Rodrigo Benítez',
      rating: 5,
      type: 'producto',
      productName: 'Fettuccine al Ragù di Ossobuco',
      comment: 'El ragù de ossobuco es simplemente celestial. La carne se deshace sola con el tenedor. Porción generosa y sabor auténtico italiano.',
      date: 'Hace 5 días'
    },
    {
      id: 'rev-4',
      author: 'Luciana Farfán',
      rating: 4,
      type: 'producto',
      productName: 'Pizza Tartufo e Funghi',
      comment: 'Aroma a trufa delicioso que inunda la sala. Recomiendo agregarle una copa de Chianti.',
      date: 'Hace 1 semana'
    }
  ];

  const DEFAULT_ORDERS = [
    {
      id: 'VDT-8241',
      date: '2026-10-11 20:15',
      customerName: 'Renato Silva',
      customerPhone: '984512390',
      fulfillmentType: 'delivery',
      address: 'Av. Larco 1040, Miraflores',
      coords: { lat: -12.1265, lng: -77.0298 },
      distanceKm: 3.2,
      deliveryCost: 8.00,
      subtotal: 96.00,
      total: 104.00,
      paymentMethod: 'yape',
      status: 'entregado',
      items: [
        { id: 'p-1', name: 'Pizza Tartufo e Funghi', price: 52.00, qty: 1 },
        { id: 'p-2', name: 'Pizza Margherita Di Bufala D.O.P.', price: 44.00, qty: 1 }
      ]
    },
    {
      id: 'VDT-8242',
      date: '2026-10-11 21:05',
      customerName: 'Camila Romero',
      customerPhone: '971204859',
      fulfillmentType: 'pickup',
      address: 'Recojo en Local',
      coords: null,
      distanceKm: 0,
      deliveryCost: 0,
      subtotal: 68.00,
      total: 68.00,
      paymentMethod: 'tarjeta',
      status: 'cocina',
      items: [
        { id: 'p-8', name: 'Bife Ancho Angus al Carbón', price: 68.00, qty: 1 }
      ]
    },
    {
      id: 'VDT-8243',
      date: '2026-10-11 21:40',
      customerName: 'Diego Palacios',
      customerPhone: '940192837',
      fulfillmentType: 'delivery',
      address: 'Calle Schell 380, Miraflores',
      coords: { lat: -12.1228, lng: -77.0315 },
      distanceKm: 2.8,
      deliveryCost: 7.00,
      subtotal: 70.00,
      total: 77.00,
      paymentMethod: 'yape',
      status: 'camino',
      items: [
        { id: 'p-3', name: 'Pizza Vendetta Diavola', price: 48.00, qty: 1 },
        { id: 'p-12', name: 'Cannoli Siciliani Crocanti (2 und)', price: 22.00, qty: 1 }
      ]
    }
  ];

  const DEFAULT_RESERVATIONS = [
    {
      id: 'RES-741',
      nombre: 'Enzo Ferrari',
      telefono: '998877665',
      fecha: '2026-10-15',
      hora: '20:30',
      personas: '4',
      ocasion: 'Aniversario',
      notas: 'Mesa con vista a la cava de vinos',
      estado: 'confirmada'
    },
    {
      id: 'RES-742',
      nombre: 'Mariana Alva',
      telefono: '955443322',
      fecha: '2026-10-16',
      hora: '21:30',
      personas: '2',
      ocasion: 'Cena Romántica',
      notas: 'Una copa de cortesía',
      estado: 'confirmada'
    }
  ];

  // --------------------------------------------------------------------------
  // 3. ESTADO GLOBAL DE LA APLICACIÓN (APPLICATION STATE)
  // --------------------------------------------------------------------------
  const state = {
    config: loadStorage(STORAGE_KEYS.CONFIG, DEFAULT_CONFIG),
    products: loadStorage(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS),
    orders: loadStorage(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS),
    reservations: loadStorage(STORAGE_KEYS.RESERVATIONS, DEFAULT_RESERVATIONS),
    reviews: loadStorage(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS),
    cart: loadStorage(STORAGE_KEYS.CART, []),
    
    // UI State
    currentView: 'menu',      // 'menu' | 'reservas' | 'resenas' | 'admin'
    currentCategory: 'all',   // 'all' | 'pizzas' | 'pastas' | ...
    searchQuery: '',
    selectedReviewStars: 5,
    selectedReviewFilter: 'all',
    
    // Delivery Calculator Checkout State
    clientCoords: { lat: -12.1215, lng: -77.0305 }, // Default: Parque Kennedy
    calculatedDistanceKm: 2.8,
    calculatedDeliveryCost: 7.00,
    fulfillmentMode: 'delivery', // 'delivery' | 'pickup'
    selectedPaymentMethod: 'yape',
    lastConfirmedOrder: null
  };

  // --------------------------------------------------------------------------
  // 4. FUNCIONES DE UTILIDAD Y ALMACENAMIENTO
  // --------------------------------------------------------------------------
  function loadStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      console.warn('Error reading from localStorage', key, e);
      return fallback;
    }
  }

  function saveStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('Error writing to localStorage', key, e);
    }
  }

  function formatMoney(amount) {
    return 'S/ ' + Number(amount || 0).toFixed(2);
  }

  function showToast(message, type = 'normal') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'danger' ? 'toast-danger' : type === 'success' ? 'toast-success' : ''}`;
    
    const icon = type === 'danger' ? '⚠️' : type === 'success' ? '✅' : '🔔';
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // --------------------------------------------------------------------------
  // 5. CÁLCULO DE HAVERSINE (FÓRMULA MATEMÁTICA EN JS PURO)
  // --------------------------------------------------------------------------
  /**
   * Calcula la distancia del gran círculo entre dos puntos de la Tierra
   * dados sus valores de latitud y longitud en grados decimales.
   * R = 6371 km (radio medio de la Tierra).
   */
  function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
    const toRad = (value) => (value * Math.PI) / 180;
    const R = 6371; // Radio terrestre en kilómetros

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceKm = R * c;

    return Number(distanceKm.toFixed(2));
  }

  function updateDeliveryCostCalculation() {
    if (state.fulfillmentMode === 'pickup') {
      state.calculatedDeliveryCost = 0;
      state.calculatedDistanceKm = 0;
    } else {
      const restLat = Number(state.config.restaurantLat);
      const restLng = Number(state.config.restaurantLng);
      const clientLat = Number(state.clientCoords.lat);
      const clientLng = Number(state.clientCoords.lng);

      const distance = calculateHaversineDistance(restLat, restLng, clientLat, clientLng);
      state.calculatedDistanceKm = distance;

      // Cálculo del costo de envío:
      // Tarifa = Max(tarifaBaseMinima, distancia * costoPorKm)
      const rawCost = distance * Number(state.config.costPerKm);
      const finalCost = Math.max(Number(state.config.minDeliveryCost), rawCost);
      state.calculatedDeliveryCost = Number(finalCost.toFixed(2));
    }

    // Actualizar visualmente la tarjeta de Haversine
    const distEl = document.getElementById('hcDistanceText');
    const rateEl = document.getElementById('hcRateText');
    const costEl = document.getElementById('hcCostText');
    const originEl = document.getElementById('hcOriginText');
    const coDeliveryFeeEl = document.getElementById('coDeliveryFee');
    const cartEstDeliveryEl = document.getElementById('cartEstimatedDeliveryText');

    if (originEl) originEl.textContent = state.config.restaurantName;
    if (distEl) distEl.textContent = `${state.calculatedDistanceKm} km`;
    if (rateEl) rateEl.textContent = `${formatMoney(state.config.costPerKm)} / km (Min. ${formatMoney(state.config.minDeliveryCost)})`;
    if (costEl) costEl.textContent = formatMoney(state.calculatedDeliveryCost);
    if (coDeliveryFeeEl) coDeliveryFeeEl.textContent = formatMoney(state.calculatedDeliveryCost);
    if (cartEstDeliveryEl) {
      cartEstDeliveryEl.textContent = state.fulfillmentMode === 'pickup' 
        ? 'Gratis (Recojo)' 
        : `Desde ${formatMoney(state.calculatedDeliveryCost)}`;
    }

    renderCheckoutSummary();
  }

  // --------------------------------------------------------------------------
  // 6. CONTROL DE HORARIOS COMERCIALES Y BLOQUEO DE TIENDA
  // --------------------------------------------------------------------------
  function checkStoreOpenStatus(type = 'delivery') {
    if (state.config.forceClosed) {
      return {
        isOpen: false,
        reason: 'El restaurante se encuentra cerrado temporalmente por descanso o mantenimiento.'
      };
    }

    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentTimeInMinutes = currentHours * 60 + currentMinutes;

    const openTimeStr = type === 'delivery' ? state.config.deliveryOpen : state.config.pickupOpen;
    const closeTimeStr = type === 'delivery' ? state.config.deliveryClose : state.config.pickupClose;

    const [openH, openM] = openTimeStr.split(':').map(Number);
    const [closeH, closeM] = closeTimeStr.split(':').map(Number);

    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    // Manejo de horarios regulares y que cruzan medianoche
    let isOpen = false;
    if (closeMinutes > openMinutes) {
      isOpen = currentTimeInMinutes >= openMinutes && currentTimeInMinutes <= closeMinutes;
    } else {
      // Abre tarde y cierra en la madrugada (ej: 18:00 a 02:00)
      isOpen = currentTimeInMinutes >= openMinutes || currentTimeInMinutes <= closeMinutes;
    }

    return {
      isOpen,
      reason: `Horario de atención para ${type === 'delivery' ? 'Delivery' : 'Recojo'}: de ${openTimeStr} a ${closeTimeStr}.`
    };
  }

  function updateStoreStatusHeader() {
    const pill = document.getElementById('storeStatusPill');
    const text = document.getElementById('statusText');
    if (!pill || !text) return;

    const status = checkStoreOpenStatus('delivery');
    if (status.isOpen) {
      pill.className = 'store-status-pill open';
      text.textContent = 'Abierto para Pedidos';
    } else {
      pill.className = 'store-status-pill closed';
      text.textContent = 'Cerrado Actualmente';
    }
  }

  // --------------------------------------------------------------------------
  // 7. GESTIÓN DEL CARRITO DE COMPRAS (SHOPPING CART ENGINE)
  // --------------------------------------------------------------------------
  function getCartItemQuantity(productId) {
    const item = state.cart.find(i => i.id === productId);
    return item ? item.qty : 0;
  }

  function addToCart(productId, delta = 1) {
    const product = state.products.find(p => p.id === productId);
    if (!product || !product.active) {
      showToast('Este plato no está disponible en este momento.', 'danger');
      return;
    }

    const existingIndex = state.cart.findIndex(i => i.id === productId);
    if (existingIndex > -1) {
      state.cart[existingIndex].qty += delta;
      if (state.cart[existingIndex].qty <= 0) {
        state.cart.splice(existingIndex, 1);
      }
    } else if (delta > 0) {
      state.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        qty: delta
      });
    }

    saveStorage(STORAGE_KEYS.CART, state.cart);
    renderCartDrawer();
    renderMenuProducts();
    updateCartHeaderBadge();

    if (delta > 0) {
      showToast(`Agregaste "${product.name}" al carrito`, 'success');
    }
  }

  function clearCart() {
    if (state.cart.length === 0) return;
    state.cart = [];
    saveStorage(STORAGE_KEYS.CART, state.cart);
    renderCartDrawer();
    renderMenuProducts();
    updateCartHeaderBadge();
    showToast('El carrito ha sido vaciado.', 'normal');
  }

  function calculateCartSubtotal() {
    return state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }

  function updateCartHeaderBadge() {
    const badge = document.getElementById('cartBadgeCount');
    const preview = document.getElementById('cartTotalPreview');
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = calculateCartSubtotal();

    if (badge) badge.textContent = totalQty;
    if (preview) preview.textContent = formatMoney(subtotal);
  }

  function renderCartDrawer() {
    const container = document.getElementById('cartItemsContainer');
    const itemsCountTag = document.getElementById('drawerItemsCount');
    const subtotalEl = document.getElementById('cartSubtotalText');
    const totalEl = document.getElementById('cartDrawerTotalText');
    const checkoutBtn = document.getElementById('btnGoToCheckout');

    if (!container) return;

    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = calculateCartSubtotal();

    if (itemsCountTag) itemsCountTag.textContent = `${totalQty} items`;
    if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
    if (totalEl) totalEl.textContent = formatMoney(subtotal);

    if (checkoutBtn) {
      checkoutBtn.disabled = state.cart.length === 0;
      checkoutBtn.style.opacity = state.cart.length === 0 ? '0.5' : '1';
    }

    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty-state">
          <div class="ces-icon">🍕</div>
          <h4>Tu carrito está vacío</h4>
          <p>Explora nuestras pizzas al horno de leña, pastas frescas y postres tradicionales.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = state.cart.map(item => `
      <div class="cart-item-row" data-id="${item.id}">
        <img src="${item.image}" alt="${item.name}" class="cir-img" loading="lazy">
        <div class="cir-info">
          <span class="cir-title">${item.name}</span>
          <span class="cir-unit-price">${formatMoney(item.price)} c/u</span>
        </div>
        <div class="cir-actions">
          <div class="qty-counter-group">
            <button class="qty-btn" onclick="window.VendettaApp.decrementCart('${item.id}')">&minus;</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" onclick="window.VendettaApp.incrementCart('${item.id}')">&plus;</button>
          </div>
          <span class="cir-total">${formatMoney(item.price * item.qty)}</span>
        </div>
      </div>
    `).join('');
  }

  // --------------------------------------------------------------------------
  // 8. RENDERIZADO DEL MENÚ Y FILTRADO REACTIVO
  // --------------------------------------------------------------------------
  const CATEGORIES = [
    { id: 'all', label: 'Toda la Carta' },
    { id: 'pizzas', label: '🍕 Pizzas al Horno' },
    { id: 'pastas', label: '🍝 Pastas & Risottos' },
    { id: 'cortes', label: '🥩 Cortes al Carbón' },
    { id: 'entradas', label: '🥗 Antipasti' },
    { id: 'postres', label: '🍰 Postres' },
    { id: 'bebidas', label: '🍷 Bebidas & Vinos' }
  ];

  function renderCategoryTabs() {
    const container = document.getElementById('categoryTabs');
    if (!container) return;

    container.innerHTML = CATEGORIES.map(cat => `
      <button class="category-chip ${state.currentCategory === cat.id ? 'active' : ''}" data-category="${cat.id}">
        ${cat.label}
      </button>
    `).join('');

    container.querySelectorAll('.category-chip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        state.currentCategory = e.currentTarget.dataset.category;
        renderCategoryTabs();
        renderMenuProducts();
      });
    });
  }

  function renderMenuProducts() {
    const grid = document.getElementById('productsGrid');
    const counterEl = document.getElementById('productsCounter');
    const titleEl = document.getElementById('currentCategoryTitle');
    if (!grid) return;

    let filtered = state.products.filter(p => {
      const matchesCategory = state.currentCategory === 'all' || p.category === state.currentCategory;
      const q = state.searchQuery.toLowerCase().trim();
      const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    const activeCatObj = CATEGORIES.find(c => c.id === state.currentCategory);
    if (titleEl) titleEl.textContent = activeCatObj ? activeCatObj.label : 'Nuestra Carta';
    if (counterEl) counterEl.textContent = `Mostrando ${filtered.length} plato(s)`;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
          <p style="font-size: 2.5rem; margin-bottom: 0.5rem;">🔍</p>
          <h3>No encontramos platos con esos términos</h3>
          <p>Prueba con otra categoría o limpia el buscador.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(prod => {
      const qty = getCartItemQuantity(prod.id);
      const isSoldOut = !prod.active;

      return `
        <article class="product-card ${isSoldOut ? 'sold-out' : ''}" data-id="${prod.id}">
          <div class="product-img-wrapper">
            <img src="${prod.image}" alt="${prod.name}" class="product-img" loading="lazy">
            ${prod.tag ? `<span class="product-tag">${prod.tag}</span>` : ''}
            ${isSoldOut ? `<span class="product-tag sold-out-badge">Agotado</span>` : ''}
          </div>
          <div class="product-card-body">
            <h3 class="product-card-title">${prod.name}</h3>
            <p class="product-card-desc">${prod.description}</p>
            <div class="product-card-footer">
              <div class="product-price-tag">
                <span class="product-currency">S/</span>${Number(prod.price).toFixed(2)}
              </div>
              <div class="product-action-wrapper">
                ${isSoldOut ? `
                  <button class="btn-outline btn-sm" disabled style="opacity: 0.6; cursor: not-allowed;">Agotado</button>
                ` : qty > 0 ? `
                  <div class="qty-counter-group">
                    <button class="qty-btn" onclick="window.VendettaApp.decrementCart('${prod.id}')">&minus;</button>
                    <span class="qty-value">${qty}</span>
                    <button class="qty-btn" onclick="window.VendettaApp.incrementCart('${prod.id}')">&plus;</button>
                  </div>
                ` : `
                  <button class="btn-add-to-cart" onclick="window.VendettaApp.incrementCart('${prod.id}')">
                    <span>+</span> Agregar
                  </button>
                `}
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // --------------------------------------------------------------------------
  // 9. CHECKOUT & FINALIZACIÓN DE COMPRA
  // --------------------------------------------------------------------------
  function openCheckout() {
    if (state.cart.length === 0) {
      showToast('Tu carrito está vacío. Agrega platos antes de pagar.', 'normal');
      return;
    }

    // Comprobar horarios de atención
    const status = checkStoreOpenStatus(state.fulfillmentMode);
    if (!status.isOpen) {
      showToast(`¡Atención! ${status.reason}`, 'danger');
      alert(`⚠️ AVISO DE ATENCIÓN:\n\n${status.reason}\n\nPuedes explorar nuestra carta, pero no podemos procesar pedidos en este momento.`);
      return;
    }

    // Cerrar drawer
    const drawerBackdrop = document.getElementById('cartDrawerBackdrop');
    if (drawerBackdrop) drawerBackdrop.classList.remove('active');

    // Abrir modal de checkout
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) checkoutModal.classList.add('active');

    updateDeliveryCostCalculation();
  }

  function renderCheckoutSummary() {
    const listEl = document.getElementById('checkoutItemsList');
    const subtotalEl = document.getElementById('coSubtotal');
    const deliveryFeeEl = document.getElementById('coDeliveryFee');
    const grandTotalEl = document.getElementById('coGrandTotal');
    const deliveryLineEl = document.getElementById('coDeliveryLine');

    if (!listEl) return;

    listEl.innerHTML = state.cart.map(item => `
      <div class="cs-item-line">
        <span>${item.qty}x ${item.name}</span>
        <strong>${formatMoney(item.price * item.qty)}</strong>
      </div>
    `).join('');

    const subtotal = calculateCartSubtotal();
    const deliveryFee = state.fulfillmentMode === 'pickup' ? 0 : state.calculatedDeliveryCost;
    const grandTotal = subtotal + deliveryFee;

    if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
    if (deliveryFeeEl) deliveryFeeEl.textContent = formatMoney(deliveryFee);
    if (grandTotalEl) grandTotalEl.textContent = formatMoney(grandTotal);

    if (deliveryLineEl) {
      deliveryLineEl.style.display = state.fulfillmentMode === 'pickup' ? 'none' : 'flex';
    }
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();

    // Validar estado de la tienda nuevamente
    const storeStatus = checkStoreOpenStatus(state.fulfillmentMode);
    if (!storeStatus.isOpen) {
      showToast(`Restaurante fuera de horario: ${storeStatus.reason}`, 'danger');
      return;
    }

    const name = document.getElementById('orderName').value.trim();
    const phone = document.getElementById('orderPhone').value.trim();
    const address = state.fulfillmentMode === 'delivery' 
      ? document.getElementById('orderAddress').value.trim() 
      : 'Recojo en Local (Sede San Isidro)';
    const reference = document.getElementById('orderReference') ? document.getElementById('orderReference').value.trim() : '';
    const notes = document.getElementById('orderNotes') ? document.getElementById('orderNotes').value.trim() : '';

    if (!name || !phone || (state.fulfillmentMode === 'delivery' && !address)) {
      showToast('Por favor completa los campos obligatorios.', 'danger');
      return;
    }

    // Validar radio de entrega
    if (state.fulfillmentMode === 'delivery' && state.calculatedDistanceKm > Number(state.config.maxDistanceKm)) {
      showToast(`Tu ubicación excede nuestro radio máximo de entrega (${state.config.maxDistanceKm} km).`, 'danger');
      alert(`⚠️ Distancia excedida (${state.calculatedDistanceKm} km).\nNuestro radio de despacho máximo es de ${state.config.maxDistanceKm} km desde nuestra cocina.`);
      return;
    }

    const subtotal = calculateCartSubtotal();
    const deliveryFee = state.fulfillmentMode === 'pickup' ? 0 : state.calculatedDeliveryCost;
    const grandTotal = subtotal + deliveryFee;

    // Generar ID único de pedido
    const orderId = 'VDT-' + Math.floor(1000 + Math.random() * 9000);
    const dateFormatted = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const newOrder = {
      id: orderId,
      date: dateFormatted,
      customerName: name,
      customerPhone: phone,
      fulfillmentType: state.fulfillmentMode,
      address: address + (reference ? ` (Ref: ${reference})` : ''),
      coords: state.fulfillmentMode === 'delivery' ? { ...state.clientCoords } : null,
      distanceKm: state.calculatedDistanceKm,
      deliveryCost: deliveryFee,
      subtotal: subtotal,
      total: grandTotal,
      paymentMethod: state.selectedPaymentMethod,
      notes: notes,
      status: 'pendiente',
      items: [...state.cart]
    };

    // Guardar en pedidos (localStorage)
    state.orders.unshift(newOrder);
    saveStorage(STORAGE_KEYS.ORDERS, state.orders);

    // Guardar último pedido para el recibo
    state.lastConfirmedOrder = newOrder;

    // Vaciar carrito
    state.cart = [];
    saveStorage(STORAGE_KEYS.CART, state.cart);
    renderCartDrawer();
    renderMenuProducts();
    updateCartHeaderBadge();

    // Cerrar modal de checkout y abrir modal de recibo
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) checkoutModal.classList.remove('active');

    showOrderReceipt(newOrder);
  }

  function showOrderReceipt(order) {
    const receiptModal = document.getElementById('receiptModal');
    const cardContent = document.getElementById('receiptCardContent');
    const waBtn = document.getElementById('btnSendWhatsAppReceipt');

    if (!receiptModal || !cardContent) return;

    cardContent.innerHTML = `
      <div class="rc-header-row">
        <span>Comanda #${order.id}</span>
        <span>${order.date}</span>
      </div>
      <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 4px;">
        <strong>Cliente:</strong> ${order.customerName} (${order.customerPhone})<br>
        <strong>Modalidad:</strong> ${order.fulfillmentType === 'delivery' ? `🛵 Delivery (${order.distanceKm} km)` : '🥡 Recojo en Local'}<br>
        <strong>Destino:</strong> ${order.address}<br>
        <strong>Pago:</strong> ${order.paymentMethod.toUpperCase()}
      </div>
      <div class="rc-items-summary">
        ${order.items.map(i => `<div>• ${i.qty}x ${i.name} - ${formatMoney(i.price * i.qty)}</div>`).join('')}
      </div>
      <div style="font-size: 0.8rem; display: flex; justify-content: space-between; color: var(--text-secondary);">
        <span>Subtotal:</span>
        <span>${formatMoney(order.subtotal)}</span>
      </div>
      ${order.fulfillmentType === 'delivery' ? `
        <div style="font-size: 0.8rem; display: flex; justify-content: space-between; color: var(--text-secondary);">
          <span>Costo Delivery (${order.distanceKm} km):</span>
          <span>${formatMoney(order.deliveryCost)}</span>
        </div>
      ` : ''}
      <div class="rc-total-row">
        <span>TOTAL:</span>
        <span>${formatMoney(order.total)}</span>
      </div>
    `;

    // Configurar enlace directo a WhatsApp
    if (waBtn) {
      const waMessage = encodeURIComponent(
        `🔥 *NUEVO PEDIDO VENDETTA #${order.id}*\n` +
        `👤 *Cliente:* ${order.customerName}\n` +
        `📞 *Teléfono:* ${order.customerPhone}\n` +
        `🛵 *Modalidad:* ${order.fulfillmentType === 'delivery' ? `Delivery (${order.distanceKm} km)` : 'Recojo en Local'}\n` +
        `📍 *Dirección:* ${order.address}\n\n` +
        `🍽️ *ITEMS:*\n` +
        order.items.map(i => `  • ${i.qty}x ${i.name} (${formatMoney(i.price * i.qty)})`).join('\n') + '\n\n' +
        `💵 *Subtotal:* ${formatMoney(order.subtotal)}\n` +
        (order.fulfillmentType === 'delivery' ? `🛵 *Envío:* ${formatMoney(order.deliveryCost)}\n` : '') +
        `💰 *TOTAL A PAGAR:* ${formatMoney(order.total)}\n` +
        `💳 *Método de Pago:* ${order.paymentMethod.toUpperCase()}\n` +
        (order.notes ? `📝 *Notas:* ${order.notes}\n` : '') +
        `\n_Enviado desde Vendetta Web App_`
      );

      waBtn.onclick = () => {
        window.open(`https://wa.me/${state.config.whatsappNumber}?text=${waMessage}`, '_blank');
      };
    }

    receiptModal.classList.add('active');
  }

  // --------------------------------------------------------------------------
  // 10. GEOLOCALIZACIÓN DEL NAVEGADOR (HTML5 GEOLOCATION API)
  // --------------------------------------------------------------------------
  function triggerGeolocation() {
    const btn = document.getElementById('btnGeolocate');
    const badge = document.getElementById('geoAccuracyBadge');
    const coordsValue = document.getElementById('coordsValue');

    if (!navigator.geolocation) {
      showToast('Tu navegador no soporta geolocalización por GPS.', 'danger');
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>⏳</span> <span>Obteniendo coordenadas satelitales...</span>';
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        state.clientCoords = { lat: latitude, lng: longitude };

        if (coordsValue) {
          coordsValue.textContent = `Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}`;
        }
        if (badge) {
          badge.textContent = `GPS Precisión: ±${Math.round(accuracy)}m`;
          badge.style.background = 'rgba(16, 185, 129, 0.2)';
        }

        updateDeliveryCostCalculation();
        showToast('¡Ubicación detectada exitosamente por GPS!', 'success');

        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<span class="geo-icon">📍</span> <span>Detectar Mi Ubicación Actual (GPS)</span>';
        }
      },
      (error) => {
        let msg = 'No se pudo obtener la ubicación GPS.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Permiso de ubicación denegado por el usuario. Selecciona un distrito de la lista.';
        }
        showToast(msg, 'danger');

        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<span class="geo-icon">📍</span> <span>Detectar Mi Ubicación Actual (GPS)</span>';
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }

  // --------------------------------------------------------------------------
  // 11. SISTEMA DE RESERVAS DE MESA
  // --------------------------------------------------------------------------
  function initReservationsModule() {
    const form = document.getElementById('reservasForm');
    const fechaInput = document.getElementById('resFecha');

    if (fechaInput) {
      // Establecer fecha mínima: hoy
      const today = new Date().toISOString().split('T')[0];
      fechaInput.min = today;
      fechaInput.value = today;
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nombre = document.getElementById('resNombre').value.trim();
        const telefono = document.getElementById('resTelefono').value.trim();
        const fecha = document.getElementById('resFecha').value;
        const hora = document.getElementById('resHora').value;
        const personas = document.getElementById('resPersonas').value;
        const ocasion = document.getElementById('resOcasion').value.trim();
        const notas = document.getElementById('resNotas').value.trim();

        if (!nombre || !telefono || !fecha || !hora || !personas) {
          showToast('Por favor completa todos los campos requeridos.', 'danger');
          return;
        }

        const newReservation = {
          id: 'RES-' + Math.floor(100 + Math.random() * 900),
          nombre,
          telefono,
          fecha,
          hora,
          personas,
          ocasion: ocasion || 'Cena Casual',
          notas: notas || 'Sin especificaciones',
          estado: 'confirmada'
        };

        state.reservations.unshift(newReservation);
        saveStorage(STORAGE_KEYS.RESERVATIONS, state.reservations);

        form.reset();
        if (fechaInput) fechaInput.value = new Date().toISOString().split('T')[0];

        showToast(`¡Reserva #${newReservation.id} registrada con éxito para ${personas} personas!`, 'success');
        alert(`🎉 ¡RESERVA CONFIRMADA EN VENDETTA!\n\nCódigo: #${newReservation.id}\nA nombre de: ${nombre}\nFecha: ${fecha} a las ${hora}\nPersonas: ${personas}\n\nTe esperamos en Av. Conquistadores 780, San Isidro.`);
      });
    }
  }

  // --------------------------------------------------------------------------
  // 12. SISTEMA DE RESEÑAS Y CALIFICACIONES
  // --------------------------------------------------------------------------
  function initReviewsModule() {
    const form = document.getElementById('reviewForm');
    const starBtns = document.querySelectorAll('#starRatingSelector .star-btn');
    const starHiddenInput = document.getElementById('selectedStarValue');
    const revTipo = document.getElementById('revTipo');
    const productGroup = document.getElementById('revProductSelectGroup');
    const productSelect = document.getElementById('revProductoId');
    const filterPills = document.querySelectorAll('.reviews-filter-pills .filter-pill');

    // Poblar selector de productos en reseñas
    if (productSelect) {
      productSelect.innerHTML = state.products.map(p => `<option value="${p.name}">${p.name}</option>`).join('');
    }

    if (revTipo && productGroup) {
      revTipo.addEventListener('change', () => {
        if (revTipo.value === 'producto') {
          productGroup.classList.remove('hidden');
        } else {
          productGroup.classList.add('hidden');
        }
      });
    }

    // Selector de Estrellas Interactivo
    starBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.value);
        state.selectedReviewStars = val;
        if (starHiddenInput) starHiddenInput.value = val;

        starBtns.forEach(b => {
          const bVal = Number(b.dataset.value);
          if (bVal <= val) {
            b.classList.add('active');
          } else {
            b.classList.remove('active');
          }
        });
      });
    });

    // Filtros de reseñas
    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.selectedReviewFilter = pill.dataset.filter;
        renderReviewsFeed();
      });
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nombre = document.getElementById('revNombre').value.trim();
        const comentario = document.getElementById('revComentario').value.trim();
        const tipo = revTipo.value;
        const productName = tipo === 'producto' ? productSelect.value : null;

        if (!nombre || !comentario) {
          showToast('Completa tu nombre y comentario.', 'danger');
          return;
        }

        const newReview = {
          id: 'rev-' + Date.now(),
          author: nombre,
          rating: state.selectedReviewStars,
          type: tipo,
          productName: productName,
          comment: comentario,
          date: 'Reciente'
        };

        state.reviews.unshift(newReview);
        saveStorage(STORAGE_KEYS.REVIEWS, state.reviews);

        form.reset();
        state.selectedReviewStars = 5;
        if (starHiddenInput) starHiddenInput.value = 5;
        starBtns.forEach(b => b.classList.add('active'));
        if (productGroup) productGroup.classList.add('hidden');

        renderReviewsFeed();
        showToast('¡Gracias por tu reseña! Ya está visible en nuestra comunidad.', 'success');
      });
    }

    renderReviewsFeed();
  }

  function renderReviewsFeed() {
    const feed = document.getElementById('reviewsFeed');
    const avgScoreEl = document.getElementById('averageScore');
    const avgStarsEl = document.getElementById('averageStars');
    const totalCountEl = document.getElementById('totalReviewsCount');

    if (!feed) return;

    // Calcular promedio
    const total = state.reviews.length;
    const avg = total > 0 
      ? (state.reviews.reduce((acc, r) => acc + r.rating, 0) / total).toFixed(1)
      : '5.0';

    if (avgScoreEl) avgScoreEl.textContent = avg;
    if (avgStarsEl) avgStarsEl.textContent = '⭐'.repeat(Math.round(Number(avg)));
    if (totalCountEl) totalCountEl.textContent = `Basado en ${total} opiniones verificadas`;

    let filtered = state.reviews;
    if (state.selectedReviewFilter !== 'all') {
      filtered = state.reviews.filter(r => r.type === state.selectedReviewFilter);
    }

    if (filtered.length === 0) {
      feed.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
          <p>No hay reseñas en esta categoría aún. ¡Sé el primero en compartir la tuya!</p>
        </div>
      `;
      return;
    }

    feed.innerHTML = filtered.map(rev => {
      const typeLabel = rev.type === 'local' ? '🏛️ Experiencia en Salón' : rev.type === 'delivery' ? '🛵 Empaque & Delivery' : `🍕 Plato: ${rev.productName || 'Especial'}`;
      const initials = rev.author.substring(0, 2).toUpperCase();

      return `
        <div class="review-card-item">
          <div class="rci-header">
            <div class="rci-author-group">
              <div class="rci-avatar">${initials}</div>
              <div>
                <span class="rci-author-name">${rev.author}</span>
                <div class="rci-date">${rev.date} • Verificado</div>
              </div>
            </div>
            <div class="rci-stars">${'⭐'.repeat(rev.rating)}</div>
          </div>
          <span class="rci-tag">${typeLabel}</span>
          <p class="rci-text">"${rev.comment}"</p>
        </div>
      `;
    }).join('');
  }

  // --------------------------------------------------------------------------
  // 13. PANEL ADMINISTRADOR & CONTROL DE TIENDA
  // --------------------------------------------------------------------------
  function initAdminModule() {
    // Formularios del Admin
    const pinForm = document.getElementById('adminPinForm');
    const deliveryForm = document.getElementById('deliveryConfigForm');
    const hoursForm = document.getElementById('hoursConfigForm');
    const productForm = document.getElementById('adminProductForm');

    // Manejo de pestañas del Admin
    const tabBtns = document.querySelectorAll('.admin-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const tabId = btn.dataset.tab;
        document.querySelectorAll('.admin-tab-pane').forEach(p => p.classList.remove('active'));
        const activePane = document.getElementById(`pane-${tabId}`);
        if (activePane) activePane.classList.add('active');
      });
    });

    // Validación de PIN Admin
    if (pinForm) {
      pinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pinInput = document.getElementById('adminPinInput');
        const errorMsg = document.getElementById('pinErrorMsg');
        const pinModal = document.getElementById('adminPinModal');

        if (pinInput.value === state.config.adminPin) {
          if (errorMsg) errorMsg.classList.add('hidden');
          pinInput.value = '';
          if (pinModal) pinModal.classList.remove('active');
          switchToAdminView();
          showToast('Bienvenido al Hub Administrativo de Vendetta', 'success');
        } else {
          if (errorMsg) errorMsg.classList.remove('hidden');
          pinInput.value = '';
          pinInput.focus();
        }
      });
    }

    // Configuración de Delivery
    if (deliveryForm) {
      deliveryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.config.restaurantName = document.getElementById('cfgRestaurantName').value.trim();
        state.config.restaurantAddress = document.getElementById('cfgRestaurantAddress').value.trim();
        state.config.restaurantLat = Number(document.getElementById('cfgLat').value);
        state.config.restaurantLng = Number(document.getElementById('cfgLng').value);
        state.config.costPerKm = Number(document.getElementById('cfgCostPerKm').value);
        state.config.minDeliveryCost = Number(document.getElementById('cfgMinDeliveryCost').value);
        state.config.maxDistanceKm = Number(document.getElementById('cfgMaxDistanceKm').value);

        saveStorage(STORAGE_KEYS.CONFIG, state.config);
        updateDeliveryCostCalculation();
        showToast('Configuración de Delivery guardada correctamente.', 'success');
      });
    }

    // Configuración de Horarios
    if (hoursForm) {
      hoursForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.config.deliveryOpen = document.getElementById('cfgDeliveryOpen').value;
        state.config.deliveryClose = document.getElementById('cfgDeliveryClose').value;
        state.config.pickupOpen = document.getElementById('cfgPickupOpen').value;
        state.config.pickupClose = document.getElementById('cfgPickupClose').value;
        state.config.forceClosed = document.getElementById('cfgForceClosed').checked;

        saveStorage(STORAGE_KEYS.CONFIG, state.config);
        updateStoreStatusHeader();
        showToast('Horarios y disponibilidad comercial actualizados.', 'success');
      });
    }

    // Modal de Nuevo Plato
    const openNewProdBtn = document.getElementById('btnOpenNewProductModal');
    const closeProdModal = document.getElementById('closeProductModal');
    const prodModal = document.getElementById('productModal');

    if (openNewProdBtn && prodModal) {
      openNewProdBtn.addEventListener('click', () => {
        document.getElementById('productModalTitle').textContent = 'Agregar Plato a la Carta';
        document.getElementById('editProductId').value = '';
        productForm.reset();
        prodModal.classList.add('active');
      });
    }

    if (closeProdModal && prodModal) {
      closeProdModal.addEventListener('click', () => prodModal.classList.remove('active'));
    }

    // Guardar / Editar Plato
    if (productForm) {
      productForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('editProductId').value;
        const name = document.getElementById('pName').value.trim();
        const category = document.getElementById('pCategory').value;
        const price = Number(document.getElementById('pPrice').value);
        const tag = document.getElementById('pTag').value.trim();
        const desc = document.getElementById('pDesc').value.trim();
        const image = document.getElementById('pImage').value.trim();

        if (editId) {
          // Edición
          const index = state.products.findIndex(p => p.id === editId);
          if (index > -1) {
            state.products[index] = {
              ...state.products[index],
              name, category, price, tag, description: desc, image
            };
            showToast(`Plato "${name}" actualizado.`, 'success');
          }
        } else {
          // Creación
          const newId = 'p-' + Date.now();
          state.products.unshift({
            id: newId,
            name,
            category,
            price,
            tag: tag || 'Nuevo',
            description: desc,
            image,
            active: true
          });
          showToast(`Plato "${name}" agregado al menú.`, 'success');
        }

        saveStorage(STORAGE_KEYS.PRODUCTS, state.products);
        if (prodModal) prodModal.classList.remove('active');
        renderMenuProducts();
        renderAdminProductsTable();
      });
    }

    // Resetear carta a valores de fábrica
    const btnReset = document.getElementById('btnResetDefaultMenu');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (confirm('¿Deseas restablecer todos los platos a la configuración original de fábrica?')) {
          state.products = [...DEFAULT_PRODUCTS];
          saveStorage(STORAGE_KEYS.PRODUCTS, state.products);
          renderMenuProducts();
          renderAdminProductsTable();
          showToast('Carta restablecida a predeterminados.', 'normal');
        }
      });
    }
  }

  function switchToAdminView() {
    state.currentView = 'admin';
    const clientView = document.getElementById('clientViewContainer');
    const adminView = document.getElementById('adminViewContainer');

    if (clientView) clientView.classList.add('hidden');
    if (adminView) adminView.classList.remove('hidden');

    renderAdminDashboard();
    populateAdminFormInputs();
  }

  function switchToClientView() {
    state.currentView = 'menu';
    const clientView = document.getElementById('clientViewContainer');
    const adminView = document.getElementById('adminViewContainer');

    if (adminView) adminView.classList.add('hidden');
    if (clientView) clientView.classList.remove('hidden');

    // Asegurar que la carta esté visible
    document.querySelectorAll('.client-nav .nav-link').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === 'menu');
    });
    toggleClientSections('menu');
  }

  function populateAdminFormInputs() {
    // Configuración de Delivery
    const cfgName = document.getElementById('cfgRestaurantName');
    const cfgAddr = document.getElementById('cfgRestaurantAddress');
    const cfgLat = document.getElementById('cfgLat');
    const cfgLng = document.getElementById('cfgLng');
    const cfgCost = document.getElementById('cfgCostPerKm');
    const cfgMin = document.getElementById('cfgMinDeliveryCost');
    const cfgMax = document.getElementById('cfgMaxDistanceKm');

    if (cfgName) cfgName.value = state.config.restaurantName;
    if (cfgAddr) cfgAddr.value = state.config.restaurantAddress;
    if (cfgLat) cfgLat.value = state.config.restaurantLat;
    if (cfgLng) cfgLng.value = state.config.restaurantLng;
    if (cfgCost) cfgCost.value = state.config.costPerKm;
    if (cfgMin) cfgMin.value = state.config.minDeliveryCost;
    if (cfgMax) cfgMax.value = state.config.maxDistanceKm;

    // Horarios
    const dOpen = document.getElementById('cfgDeliveryOpen');
    const dClose = document.getElementById('cfgDeliveryClose');
    const pOpen = document.getElementById('cfgPickupOpen');
    const pClose = document.getElementById('cfgPickupClose');
    const fClosed = document.getElementById('cfgForceClosed');

    if (dOpen) dOpen.value = state.config.deliveryOpen;
    if (dClose) dClose.value = state.config.deliveryClose;
    if (pOpen) pOpen.value = state.config.pickupOpen;
    if (pClose) pClose.value = state.config.pickupClose;
    if (fClosed) fClosed.checked = state.config.forceClosed;
  }

  function renderAdminDashboard() {
    // Métricas Clave
    const totalIncome = state.orders.reduce((sum, o) => sum + (o.status !== 'cancelado' ? o.total : 0), 0);
    const totalOrders = state.orders.length;
    const totalReservations = state.reservations.length;
    const avgRating = state.reviews.length > 0
      ? (state.reviews.reduce((acc, r) => acc + r.rating, 0) / state.reviews.length).toFixed(1)
      : '5.0';

    const miEl = document.getElementById('metricTotalIncome');
    const moEl = document.getElementById('metricTotalOrders');
    const mrEl = document.getElementById('metricTotalReservations');
    const maEl = document.getElementById('metricAvgRating');

    if (miEl) miEl.textContent = formatMoney(totalIncome);
    if (moEl) moEl.textContent = totalOrders;
    if (mrEl) mrEl.textContent = totalReservations;
    if (maEl) maEl.textContent = `${avgRating} ⭐`;

    renderAdminOrdersTable();
    renderAdminProductsTable();
    renderAdminReservationsTable();
  }

  function renderAdminOrdersTable() {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;

    if (state.orders.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 2rem;">No hay pedidos registrados en el sistema.</td></tr>`;
      return;
    }

    tbody.innerHTML = state.orders.map(o => {
      const itemsBrief = o.items.map(i => `${i.qty}x ${i.name}`).join(', ');
      return `
        <tr>
          <td><strong>#${o.id}</strong><br><small style="color: var(--text-muted);">${o.date}</small></td>
          <td>${o.customerName}<br><small>${o.customerPhone}</small></td>
          <td><span class="status-badge ${o.fulfillmentType === 'delivery' ? 'status-cocina' : 'status-pendiente'}">${o.fulfillmentType.toUpperCase()}</span></td>
          <td style="max-width: 220px;" title="${itemsBrief}"><div style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${itemsBrief}</div></td>
          <td>${o.fulfillmentType === 'delivery' ? `${o.distanceKm} km (${formatMoney(o.deliveryCost)})` : 'S/ 0.00 (Local)'}</td>
          <td><strong class="text-gold">${formatMoney(o.total)}</strong></td>
          <td>
            <select class="table-status-select" onchange="window.VendettaApp.updateOrderStatus('${o.id}', this.value)">
              <option value="pendiente" ${o.status === 'pendiente' ? 'selected' : ''}>⏳ Pendiente</option>
              <option value="cocina" ${o.status === 'cocina' ? 'selected' : ''}>👨‍🍳 En Cocina</option>
              <option value="camino" ${o.status === 'camino' ? 'selected' : ''}>🛵 En Camino</option>
              <option value="entregado" ${o.status === 'entregado' ? 'selected' : ''}>✅ Entregado</option>
              <option value="cancelado" ${o.status === 'cancelado' ? 'selected' : ''}>❌ Cancelado</option>
            </select>
          </td>
          <td>
            <button class="btn-text-danger" onclick="window.VendettaApp.deleteOrder('${o.id}')" title="Eliminar registro">&times;</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderAdminProductsTable() {
    const tbody = document.getElementById('adminProductsTableBody');
    if (!tbody) return;

    tbody.innerHTML = state.products.map(p => `
      <tr>
        <td><img src="${p.image}" alt="${p.name}" style="width: 44px; height: 44px; border-radius: 6px; object-fit: cover;"></td>
        <td><strong>${p.name}</strong><br><small style="color: var(--text-muted);">${p.description.substring(0, 45)}...</small></td>
        <td><span style="text-transform: capitalize;">${p.category}</span></td>
        <td><strong>${formatMoney(p.price)}</strong></td>
        <td>
          <button class="status-badge ${p.active ? 'status-entregado' : 'status-cancelado'}" onclick="window.VendettaApp.toggleProductActive('${p.id}')">
            ${p.active ? 'Disponible' : 'Agotado'}
          </button>
        </td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn-sm btn-outline" onclick="window.VendettaApp.editProduct('${p.id}')">✏️</button>
            <button class="btn-sm btn-danger-outline" onclick="window.VendettaApp.deleteProduct('${p.id}')">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function renderAdminReservationsTable() {
    const tbody = document.getElementById('reservationsTableBody');
    if (!tbody) return;

    if (state.reservations.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 2rem;">No hay reservas registradas.</td></tr>`;
      return;
    }

    tbody.innerHTML = state.reservations.map(r => `
      <tr>
        <td><strong>#${r.id}</strong></td>
        <td>${r.nombre}</td>
        <td>${r.telefono}</td>
        <td>${r.fecha} • <strong>${r.hora}</strong></td>
        <td>👥 ${r.personas} personas</td>
        <td>${r.ocasion} <br><small style="color: var(--text-muted);">${r.notas}</small></td>
        <td><span class="status-badge ${r.estado === 'confirmada' ? 'status-entregado' : 'status-cancelado'}">${r.estado}</span></td>
        <td>
          <button class="btn-sm btn-danger-outline" onclick="window.VendettaApp.deleteReservation('${r.id}')">Cancelar</button>
        </td>
      </tr>
    `).join('');
  }

  // --------------------------------------------------------------------------
  // 14. NAVEGACIÓN Y CAMBIO DE VISTAS EN EL DOM
  // --------------------------------------------------------------------------
  function toggleClientSections(targetView) {
    const menuSec = document.getElementById('menuSection');
    const heroSec = document.querySelector('.hero-section');
    const menuCtrl = document.getElementById('menuControlBar');
    const reservasSec = document.getElementById('reservasSection');
    const resenasSec = document.getElementById('resenasSection');

    // Ocultar todas las secciones dinámicas
    [menuSec, heroSec, menuCtrl, reservasSec, resenasSec].forEach(el => {
      if (el) el.classList.add('hidden');
    });

    if (targetView === 'menu') {
      if (menuSec) menuSec.classList.remove('hidden');
      if (heroSec) heroSec.classList.remove('hidden');
      if (menuCtrl) menuCtrl.classList.remove('hidden');
    } else if (targetView === 'reservas') {
      if (reservasSec) reservasSec.classList.remove('hidden');
    } else if (targetView === 'resenas') {
      if (resenasSec) resenasSec.classList.remove('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // 15. MODAL DE OFERTAS & CONTADOR REGRESIVO
  // --------------------------------------------------------------------------
  function initPromoModalAndTimer() {
    const promoModal = document.getElementById('offersModal');
    const closePromoBtn = document.getElementById('closeOffersModal');
    const claimHeroBtn = document.getElementById('claimHeroPromoBtn');
    const claimModalBtn = document.getElementById('claimPromoModalBtn');
    const heroTrigger = document.getElementById('heroPromoTrigger');

    // Función para agregar el combo promo al carrito
    const addPromoCombo = () => {
      // Agregar Pizza Tartufo + Lasagna Tradizionale
      addToCart('p-1', 1);
      addToCart('p-6', 1);
      addToCart('p-11', 2); // 2 Tiramisú
      if (promoModal) promoModal.classList.remove('active');

      // Abrir carrito directamente para deleitar al usuario
      const drawerBackdrop = document.getElementById('cartDrawerBackdrop');
      if (drawerBackdrop) drawerBackdrop.classList.add('active');

      showToast('¡Combo Vendetta Suprema agregado con descuento especial!', 'success');
    };

    if (claimHeroBtn) claimHeroBtn.addEventListener('click', addPromoCombo);
    if (claimModalBtn) claimModalBtn.addEventListener('click', addPromoCombo);

    if (closePromoBtn && promoModal) {
      closePromoBtn.addEventListener('click', () => {
        promoModal.classList.remove('active');
      });
    }

    // Al cargar por primera vez, mostrar el banner tras 1.2 segundos
    const hasSeenPromo = sessionStorage.getItem(STORAGE_KEYS.PROMO_SHOWN);
    if (!hasSeenPromo && promoModal) {
      setTimeout(() => {
        promoModal.classList.add('active');
        sessionStorage.setItem(STORAGE_KEYS.PROMO_SHOWN, 'true');
      }, 1200);
    }

    // Temporizador de cuenta regresiva simulado
    const timerText = document.getElementById('promoTimerText');
    if (timerText) {
      let secondsLeft = 4 * 3600 + 28 * 60 + 15;
      setInterval(() => {
        if (secondsLeft > 0) secondsLeft--;
        const h = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
        const m = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
        const s = String(secondsLeft % 60).padStart(2, '0');
        timerText.textContent = `${h}h ${m}m ${s}s`;
      }, 1000);
    }
  }

  // --------------------------------------------------------------------------
  // 16. EVENT LISTENERS GENERALES & BINDINGS
  // --------------------------------------------------------------------------
  function initEventListeners() {
    // Carrito Drawer apertura / cierre
    const openCartBtn = document.getElementById('openCartBtn');
    const closeCartDrawerBtn = document.getElementById('closeCartDrawerBtn');
    const cartDrawerBackdrop = document.getElementById('cartDrawerBackdrop');
    const btnClearCart = document.getElementById('btnClearCart');
    const btnGoToCheckout = document.getElementById('btnGoToCheckout');

    if (openCartBtn && cartDrawerBackdrop) {
      openCartBtn.addEventListener('click', () => {
        renderCartDrawer();
        cartDrawerBackdrop.classList.add('active');
      });
    }

    if (closeCartDrawerBtn && cartDrawerBackdrop) {
      closeCartDrawerBtn.addEventListener('click', () => {
        cartDrawerBackdrop.classList.remove('active');
      });
    }

    if (cartDrawerBackdrop) {
      cartDrawerBackdrop.addEventListener('click', (e) => {
        if (e.target === cartDrawerBackdrop) {
          cartDrawerBackdrop.classList.remove('active');
        }
      });
    }

    if (btnClearCart) btnClearCart.addEventListener('click', clearCart);
    if (btnGoToCheckout) btnGoToCheckout.addEventListener('click', openCheckout);

    // Modal Checkout cierre
    const closeCheckoutBtn = document.getElementById('closeCheckoutModal');
    const checkoutModal = document.getElementById('checkoutModal');
    if (closeCheckoutBtn && checkoutModal) {
      closeCheckoutBtn.addEventListener('click', () => checkoutModal.classList.remove('active'));
    }

    // Modal Recibo cierre
    const btnCloseReceipt = document.getElementById('btnCloseReceiptBtn');
    const receiptModal = document.getElementById('receiptModal');
    if (btnCloseReceipt && receiptModal) {
      btnCloseReceipt.addEventListener('click', () => receiptModal.classList.remove('active'));
    }

    // Checkout Form Submit
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) checkoutForm.addEventListener('submit', handleCheckoutSubmit);

    // Toggle Modalidad Delivery vs Recojo
    const optDelivery = document.getElementById('optionDelivery');
    const optPickup = document.getElementById('optionPickup');
    const deliveryBlock = document.getElementById('deliveryDetailsBlock');
    const pickupBlock = document.getElementById('pickupDetailsBlock');

    if (optDelivery && optPickup) {
      optDelivery.addEventListener('click', () => {
        optDelivery.classList.add('active');
        optPickup.classList.remove('active');
        state.fulfillmentMode = 'delivery';
        if (deliveryBlock) deliveryBlock.classList.remove('hidden');
        if (pickupBlock) pickupBlock.classList.add('hidden');
        updateDeliveryCostCalculation();
      });

      optPickup.addEventListener('click', () => {
        optPickup.classList.add('active');
        optDelivery.classList.remove('active');
        state.fulfillmentMode = 'pickup';
        if (deliveryBlock) deliveryBlock.classList.add('hidden');
        if (pickupBlock) pickupBlock.classList.remove('hidden');
        updateDeliveryCostCalculation();
      });
    }

    // Métodos de Pago
    const pmOptions = document.querySelectorAll('.pm-option');
    pmOptions.forEach(opt => {
      opt.addEventListener('click', () => {
        pmOptions.forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        state.selectedPaymentMethod = opt.querySelector('input').value;
      });
    });

    // Geolocalización botón GPS
    const btnGeolocate = document.getElementById('btnGeolocate');
    if (btnGeolocate) btnGeolocate.addEventListener('click', triggerGeolocation);

    // Presets de Distritos de Lima
    const districtSelect = document.getElementById('districtPresetsSelect');
    if (districtSelect) {
      districtSelect.addEventListener('change', (e) => {
        if (!e.target.value) return;
        const [lat, lng, name] = e.target.value.split(',');
        state.clientCoords = { lat: Number(lat), lng: Number(lng) };

        const coordsVal = document.getElementById('coordsValue');
        const badge = document.getElementById('geoAccuracyBadge');
        if (coordsVal) coordsVal.textContent = `Lat: ${Number(lat).toFixed(4)}, Lng: ${Number(lng).toFixed(4)}`;
        if (badge) {
          badge.textContent = `Punto: ${name}`;
          badge.style.background = 'rgba(245, 158, 11, 0.2)';
        }

        updateDeliveryCostCalculation();
        showToast(`Coordenadas asignadas para ${name}`, 'normal');
      });
    }

    // Búsqueda en el Menú
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        if (clearSearchBtn) {
          clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
        }
        renderMenuProducts();
      });
    }

    if (clearSearchBtn && searchInput) {
      clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        state.searchQuery = '';
        clearSearchBtn.classList.add('hidden');
        renderMenuProducts();
      });
    }

    // Navegación Cliente (Carta / Reservas / Reseñas)
    const clientNavLinks = document.querySelectorAll('.client-nav .nav-link');
    clientNavLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const view = e.currentTarget.dataset.view;
        clientNavLinks.forEach(l => l.classList.remove('active'));
        e.currentTarget.classList.add('active');
        state.currentView = view;
        toggleClientSections(view);
      });
    });

    // Logo click vuelve a carta
    const logoBtn = document.getElementById('brandLogoBtn');
    if (logoBtn) {
      logoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        switchToClientView();
      });
    }

    // Enlaces de footer
    document.querySelectorAll('.footer-col a[data-view]').forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const view = a.dataset.view;
        switchToClientView();
        clientNavLinks.forEach(l => l.classList.toggle('active', l.dataset.view === view));
        toggleClientSections(view);
      });
    });

    // Acceso al Panel Admin (PIN Modal)
    const adminAccessBtn = document.getElementById('adminAccessBtn');
    const footerAdminLink = document.getElementById('footerAdminLink');
    const pinModal = document.getElementById('adminPinModal');
    const closePinModal = document.getElementById('closePinModal');
    const exitAdminBtn = document.getElementById('exitAdminBtn');

    const openAdminPrompt = (e) => {
      e.preventDefault();
      if (pinModal) {
        pinModal.classList.add('active');
        const pinInput = document.getElementById('adminPinInput');
        if (pinInput) {
          pinInput.value = '';
          setTimeout(() => pinInput.focus(), 150);
        }
      }
    };

    if (adminAccessBtn) adminAccessBtn.addEventListener('click', openAdminPrompt);
    if (footerAdminLink) footerAdminLink.addEventListener('click', openAdminPrompt);
    if (closePinModal && pinModal) {
      closePinModal.addEventListener('click', () => pinModal.classList.remove('active'));
    }
    if (exitAdminBtn) {
      exitAdminBtn.addEventListener('click', switchToClientView);
    }
  }

  // --------------------------------------------------------------------------
  // 17. API PÚBLICA EN WINDOW (PARA INTERACCIÓN INLINE EN HTML)
  // --------------------------------------------------------------------------
  window.VendettaApp = {
    incrementCart: (productId) => addToCart(productId, 1),
    decrementCart: (productId) => addToCart(productId, -1),
    
    // Acciones Admin
    updateOrderStatus: (orderId, newStatus) => {
      const order = state.orders.find(o => o.id === orderId);
      if (order) {
        order.status = newStatus;
        saveStorage(STORAGE_KEYS.ORDERS, state.orders);
        renderAdminDashboard();
        showToast(`Pedido #${orderId} actualizado a "${newStatus}".`, 'success');
      }
    },
    deleteOrder: (orderId) => {
      if (confirm(`¿Eliminar permanentemente el registro del pedido #${orderId}?`)) {
        state.orders = state.orders.filter(o => o.id !== orderId);
        saveStorage(STORAGE_KEYS.ORDERS, state.orders);
        renderAdminDashboard();
        showToast('Pedido eliminado.', 'normal');
      }
    },
    toggleProductActive: (productId) => {
      const p = state.products.find(prod => prod.id === productId);
      if (p) {
        p.active = !p.active;
        saveStorage(STORAGE_KEYS.PRODUCTS, state.products);
        renderAdminProductsTable();
        renderMenuProducts();
        showToast(`Plato "${p.name}" marcado como ${p.active ? 'Disponible' : 'Agotado'}.`, 'normal');
      }
    },
    editProduct: (productId) => {
      const p = state.products.find(prod => prod.id === productId);
      const prodModal = document.getElementById('productModal');
      if (p && prodModal) {
        document.getElementById('productModalTitle').textContent = 'Editar Plato de la Carta';
        document.getElementById('editProductId').value = p.id;
        document.getElementById('pName').value = p.name;
        document.getElementById('pCategory').value = p.category;
        document.getElementById('pPrice').value = p.price;
        document.getElementById('pTag').value = p.tag || '';
        document.getElementById('pDesc').value = p.description;
        document.getElementById('pImage').value = p.image;
        prodModal.classList.add('active');
      }
    },
    deleteProduct: (productId) => {
      const p = state.products.find(prod => prod.id === productId);
      if (confirm(`¿Deseas eliminar el plato "${p ? p.name : ''}" de la carta?`)) {
        state.products = state.products.filter(prod => prod.id !== productId);
        saveStorage(STORAGE_KEYS.PRODUCTS, state.products);
        renderAdminProductsTable();
        renderMenuProducts();
        showToast('Plato eliminado de la carta.', 'normal');
      }
    },
    deleteReservation: (resId) => {
      if (confirm(`¿Cancelar y retirar la reserva #${resId}?`)) {
        state.reservations = state.reservations.filter(r => r.id !== resId);
        saveStorage(STORAGE_KEYS.RESERVATIONS, state.reservations);
        renderAdminReservationsTable();
        showToast('Reserva cancelada.', 'normal');
      }
    }
  };

  // --------------------------------------------------------------------------
  // 18. INICIALIZACIÓN PRINCIPAL DE LA APLICACIÓN (BOOTSTRAP)
  // --------------------------------------------------------------------------
  function init() {
    updateStoreStatusHeader();
    renderCategoryTabs();
    renderMenuProducts();
    updateCartHeaderBadge();
    renderCartDrawer();
    initReservationsModule();
    initReviewsModule();
    initAdminModule();
    initPromoModalAndTimer();
    initEventListeners();
    updateDeliveryCostCalculation();

    // Actualizar estado de tienda cada minuto
    setInterval(updateStoreStatusHeader, 60000);

    console.log('%c🔥 Vendetta SPA Initialized Successfully | Powered by Vanilla JS', 'color: #f59e0b; font-weight: bold; font-size: 13px;');
  }

  // Ejecutar al cargar el DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
