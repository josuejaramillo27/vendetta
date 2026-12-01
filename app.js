/**
 * ==============================================================================
 * VENDETTA — CARNES · PIZZAS · PARRILLAS (SPA)
 * Vanilla JavaScript Architecture — Zero External Frameworks
 * ==============================================================================
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. CLAVES DE PERSISTENCIA EN LOCALSTORAGE
  // --------------------------------------------------------------------------
  const STORAGE_KEYS = {
    CONFIG: 'vendetta_config_v2',
    PRODUCTS: 'vendetta_products_v2',
    ORDERS: 'vendetta_orders_v2',
    RESERVATIONS: 'vendetta_reservations_v2',
    REVIEWS: 'vendetta_reviews_v2',
    CART: 'vendetta_cart_v2',
    ACTIVE_ORDER_ID: 'vendetta_active_order_id_v2',
    PROMO_SHOWN: 'vendetta_promo_viewed_v2'
  };

  // --------------------------------------------------------------------------
  // 2. IMÁGENES POR CATEGORÍA + FALLBACK SEGURO
  // --------------------------------------------------------------------------
  const CATEGORY_IMAGES = {
    promociones: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=650&q=80',
    parrillas: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=650&q=80',
    parrillas_alt: 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=650&q=80',
    chancho: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=650&q=80',
    pizzas: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=650&q=80',
    pizzas_alt: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=650&q=80',
    pollos_alitas: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=650&q=80',
    pollos_grill: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=650&q=80',
    combos: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=650&q=80',
    hamburguesas: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=650&q=80',
    ceviche: 'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?auto=format&fit=crop&w=650&q=80',
    piqueos_entradas: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=650&q=80',
    bebidas_tragos: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=650&q=80',
    guarniciones: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=650&q=80'
  };

  const FALLBACK_IMAGE = 'assets/logo-vendetta.png';

  // --------------------------------------------------------------------------
  // 3. CONFIGURACIÓN PREDETERMINADA Y CARTA OFICIAL DE VENDETTA (115 PLATOS)
  // --------------------------------------------------------------------------
  const DEFAULT_CONFIG = {
    restaurantName: 'Vendetta — Carnes · Pizzas · Parrillas',
    restaurantAddress: 'Local Principal Vendetta',
    restaurantLat: -12.09918,
    restaurantLng: -77.03708,
    costPerKm: 2.50,
    minDeliveryCost: 5.00,
    maxDistanceKm: 20,
    deliveryOpen: '12:00',
    deliveryClose: '23:30',
    pickupOpen: '12:00',
    pickupClose: '23:30',
    forceClosed: false,
    adminPin: '1234',
    whatsappNumber: '51987654321'
  };

  function makeProduct(id, name, category, price, description, image, options = {}) {
    return {
      id,
      name,
      category,
      price,
      variants: options.variants || null,
      tag: options.tag || '',
      description,
      image: image || CATEGORY_IMAGES[category] || CATEGORY_IMAGES.parrillas,
      active: options.active !== undefined ? options.active : true
    };
  }

  const DEFAULT_PRODUCTS = [
    // --- PROMOCIONES (1-3) ---
    makeProduct('p-1', 'Dúo Marino Promo', 'promociones', 45.00, 'Filete de pescado + Chicharrón de pescado o pollo.', CATEGORY_IMAGES.ceviche, { tag: 'Promoción' }),
    makeProduct('p-2', 'Parrilla Power', 'promociones', 64.90, 'Mollejitas, pancitas, anticuchos, chorizo, chuleta de cerdo y sangría de 1 Lt.', CATEGORY_IMAGES.parrillas, { tag: 'Destacada' }),
    makeProduct('p-3', 'Promo Pizza', 'promociones', 49.90, '1 Pizza (Americana, Peperoni, Napolitana o Margarita) + porción de alitas y gaseosa grande.', CATEGORY_IMAGES.pizzas, { tag: 'Promoción' }),

    // --- PARRILLAS ESPECIALES & BBQ (4-9) ---
    makeProduct('p-4', 'Parrilla Grande', 'parrillas', 55.00, 'Chuleta de chancho, piezas de pollo, porción de mollejas, anticuchos, chorizos, papas, ensalada y salsa. (Para 2 a 3 personas).', CATEGORY_IMAGES.parrillas, { tag: '2 a 3 pers.' }),
    makeProduct('p-5', 'Parrilla Familiar', 'parrillas', 80.00, 'Chuleta de chancho, piezas de pollo, porción de mollejas, anticuchos, chorizos, papas, ensalada y salsa. (Para 4 a 5 personas).', CATEGORY_IMAGES.parrillas_alt, { tag: '4 a 5 pers.' }),
    makeProduct('p-6', 'Parrilla Extrema', 'parrillas', 100.00, 'Chuleta de chancho, piezas de pollo, porción de mollejas, anticuchos, chorizos, papas, ensalada y salsa. (Para 6 a 8 personas).', CATEGORY_IMAGES.parrillas, { tag: '6 a 8 pers.' }),
    makeProduct('p-7', 'Ronda Parrillera', 'parrillas', 120.00, 'Patacones, pancitas, champiñones al ajo, mollejitas, 3 anticuchos, 3 brochetas, 2 chuletas de cerdo, gaseosa grande y 2 pollos parrilleros.', CATEGORY_IMAGES.parrillas_alt, { tag: 'Especial Casa' }),
    makeProduct('p-8', 'Parrilla BBQ (3 a 4 personas)', 'parrillas', 80.00, 'Chuleta de chancho, 7 alitas, porción de mollejas, pancitas, anticuchos, chorizo, papas, ensaladas y salsa.', CATEGORY_IMAGES.chancho, { tag: '3 a 4 pers.' }),
    makeProduct('p-9', 'Parrilla BBQ (5 a 7 personas)', 'parrillas', 135.00, 'Chuleta de chancho, mollejas, anticuchos, chorizo, 10 alitas, papas, ensaladas y salsa.', CATEGORY_IMAGES.parrillas, { tag: '5 a 7 pers.' }),

    // --- CHANCHO AL PALO, CILINDRO & BBQ (10-14) ---
    makeProduct('p-10', 'Chancho al Palo', 'chancho', 37.00, 'Crocante chancho al palo a las brasas con guarnición y salsas de la casa.', CATEGORY_IMAGES.chancho, {
      tag: 'A las Brasas',
      variants: [
        { label: 'Grande', price: 37.00 },
        { label: 'Familiar', price: 70.00 },
        { label: 'Extremo', price: 99.00 }
      ]
    }),
    makeProduct('p-11', 'Chancho al Cilindro', 'chancho', 22.00, 'Jugoso chancho ahumado al cilindro con piel crocante y acompañamientos.', CATEGORY_IMAGES.chancho, {
      tag: 'Al Cilindro',
      variants: [
        { label: 'Personal', price: 22.00 },
        { label: 'Grande', price: 35.00 },
        { label: 'Familiar', price: 69.00 },
        { label: 'Extremo', price: 99.00 }
      ]
    }),
    makeProduct('p-12', 'Costilla de Chancho', 'chancho', 23.00, 'Costilla de chancho a la parrilla/cilindro con guarnición.', CATEGORY_IMAGES.parrillas_alt),
    makeProduct('p-13', 'Costilla de Lechón a la BBQ', 'chancho', 35.00, 'Tiernas costillas de lechón glaseadas en salsa BBQ artesanal.', CATEGORY_IMAGES.chancho, {
      tag: 'BBQ',
      variants: [
        { label: 'Grande', price: 35.00 },
        { label: 'Familiar', price: 70.00 },
        { label: 'Extremo', price: 100.00 }
      ]
    }),
    makeProduct('p-14', 'Chancho con Patacones', 'chancho', 50.00, 'Porción generosa de chancho acompañado de patacones crocantes.', CATEGORY_IMAGES.chancho),

    // --- PIZZAS ARTESANALES (15-23) ---
    makeProduct('p-15', 'Pizza Americana', 'pizzas', 19.00, 'Jamón, queso y salsa de tomate.', CATEGORY_IMAGES.pizzas_alt, {
      variants: [
        { label: 'Personal', price: 19.00 },
        { label: 'Grande', price: 30.00 },
        { label: 'Familiar', price: 45.00 }
      ]
    }),
    makeProduct('p-16', 'Pizza Hawaina', 'pizzas', 22.00, 'Jamón, queso, piña y salsa de tomate.', CATEGORY_IMAGES.pizzas, {
      variants: [
        { label: 'Personal', price: 22.00 },
        { label: 'Grande', price: 39.00 },
        { label: 'Familiar', price: 50.00 }
      ]
    }),
    makeProduct('p-17', 'Pizza Argentina', 'pizzas', 22.00, 'Chorizo, cabanossi, jamón y salsa de tomate.', CATEGORY_IMAGES.pizzas_alt, {
      variants: [
        { label: 'Personal', price: 22.00 },
        { label: 'Grande', price: 39.00 },
        { label: 'Familiar', price: 50.00 }
      ]
    }),
    makeProduct('p-18', 'Pizza Campesina', 'pizzas', 25.00, 'Queso, jamón y salsa de tomate.', CATEGORY_IMAGES.pizzas, {
      variants: [
        { label: 'Personal', price: 25.00 },
        { label: 'Grande', price: 40.00 },
        { label: 'Familiar', price: 59.00 }
      ]
    }),
    makeProduct('p-19', 'Pizza Napolitana', 'pizzas', 22.00, 'Queso, jamón, piña y salsa de tomate.', CATEGORY_IMAGES.pizzas_alt, {
      variants: [
        { label: 'Personal', price: 22.00 },
        { label: 'Grande', price: 35.00 },
        { label: 'Familiar', price: 45.00 }
      ]
    }),
    makeProduct('p-20', 'Pizza Hawaina Chicken', 'pizzas', 25.00, 'Jamón, queso, piña, pollo y salsa de tomate.', CATEGORY_IMAGES.pizzas, {
      variants: [
        { label: 'Personal', price: 25.00 },
        { label: 'Grande', price: 40.00 },
        { label: 'Familiar', price: 65.00 }
      ]
    }),
    makeProduct('p-21', 'Pizza Diabla', 'pizzas', 22.00, 'Chorizo español, queso, cabanossi y salsa de tomate.', CATEGORY_IMAGES.pizzas_alt, {
      tag: 'Intensa',
      variants: [
        { label: 'Personal', price: 22.00 },
        { label: 'Grande', price: 35.00 },
        { label: 'Familiar', price: 45.00 }
      ]
    }),
    makeProduct('p-22', 'Pizza Mega Suprema', 'pizzas', 45.00, 'Pechuga de pollo, queso y salsa de tomate.', CATEGORY_IMAGES.pizzas, {
      tag: 'Suprema',
      variants: [
        { label: 'Grande', price: 45.00 },
        { label: 'Familiar', price: 55.00 }
      ]
    }),
    makeProduct('p-23', 'Pizza Peperoni', 'pizzas', 22.00, 'Peperoni, queso y salsa de tomate.', CATEGORY_IMAGES.pizzas_alt, {
      tag: 'Clásica',
      variants: [
        { label: 'Personal', price: 22.00 },
        { label: 'Grande', price: 35.00 },
        { label: 'Familiar', price: 45.00 }
      ]
    }),

    // --- POLLOS, GRILL CHICKEN & ALITAS (24-39) ---
    makeProduct('p-24', 'Pollo a la Parrilla', 'pollos_alitas', 15.00, 'Jugoso pollo a la parrilla con guarnición.', CATEGORY_IMAGES.pollos_grill),
    makeProduct('p-25', '1/4 de Pollo al Cilindro', 'pollos_alitas', 17.00, '1/4 pollo al cilindro, abundante papas fritas, camote asado, ensalada y salsas.', CATEGORY_IMAGES.pollos_grill),
    makeProduct('p-26', '1/2 de Pollo al Cilindro', 'pollos_alitas', 29.00, '1/2 pollo al cilindro, abundante papas fritas, camote asado, ensalada y salsas.', CATEGORY_IMAGES.pollos_grill),
    makeProduct('p-27', 'Pollo Entero al Cilindro', 'pollos_alitas', 55.00, '1 pollo al cilindro, abundante papas fritas, camote asado, ensalada y salsas.', CATEGORY_IMAGES.pollos_grill, { tag: 'Familiar' }),
    makeProduct('p-28', 'Combinado al Cilindro (Pollo + Costillas)', 'pollos_alitas', 60.00, '1/2 pollo al cilindro, costillas de chancho, papas sancochadas, patacones, camote, chorizo, cremas o salsas.', CATEGORY_IMAGES.chancho, { tag: 'Combinado' }),
    makeProduct('p-29', 'Grill Chicken Clásico', 'pollos_alitas', 25.00, 'Filete de pollo a la parrilla, tocino, queso, papas y ensalada.', CATEGORY_IMAGES.pollos_grill),
    makeProduct('p-30', 'Grill Chicken Especial', 'pollos_alitas', 30.00, 'Filete de pollo a la parrilla, chorizo español, tocino, queso, papas y ensalada.', CATEGORY_IMAGES.pollos_grill),
    makeProduct('p-31', 'Salchi Alitas', 'pollos_alitas', 25.00, 'Alitas crocantes con salchipapa y salsas.', CATEGORY_IMAGES.pollos_alitas),
    makeProduct('p-32', 'Alitas BBQ o Broster', 'pollos_alitas', 15.00, '5 piezas, abundante papas fritas, ensalada y salsas.', CATEGORY_IMAGES.pollos_alitas),
    makeProduct('p-33', 'Alitas a la Maracuyá', 'pollos_alitas', 15.00, '5 piezas, abundante papas fritas, ensalada y salsas.', CATEGORY_IMAGES.pollos_alitas),
    makeProduct('p-34', 'Alitas Búfalo', 'pollos_alitas', 20.00, 'Alitas bañadas en salsa búfalo con papas y salsas.', CATEGORY_IMAGES.pollos_alitas),
    makeProduct('p-35', 'Alitas Acevichadas', 'pollos_alitas', 23.00, 'Alitas bañadas en salsa acevichada con papas.', CATEGORY_IMAGES.pollos_alitas, { tag: 'Favorita' }),
    makeProduct('p-36', 'Mix Mediana', 'pollos_alitas', 29.00, '10 piezas de alitas, abundante papas fritas, ensalada y salsas.', CATEGORY_IMAGES.pollos_alitas),
    makeProduct('p-37', 'Mix Mediana Acevichada', 'pollos_alitas', 34.00, '10 piezas de alitas acevichadas, abundante papas fritas, ensalada y salsas.', CATEGORY_IMAGES.pollos_alitas),
    makeProduct('p-38', 'Fuente de Alitas x 20 Und.', 'pollos_alitas', 45.00, '20 piezas, abundante papas fritas, ensalada y salsas.', CATEGORY_IMAGES.pollos_alitas, { tag: '20 Piezas' }),
    makeProduct('p-39', 'Fuente de Alitas Acevichadas x 20 Und.', 'pollos_alitas', 50.00, '20 piezas acevichadas, abundante papas fritas, ensalada y salsas.', CATEGORY_IMAGES.pollos_alitas, { tag: '20 Piezas' }),

    // --- COMBOS & MIXTOS (40-50) ---
    makeProduct('p-40', 'Combo Selfie', 'combos', 25.00, 'Mollejitas y pancitas.', CATEGORY_IMAGES.combos),
    makeProduct('p-41', 'Combo Carnaval', 'combos', 30.00, 'Mollejitas, pancitas y anticuchos.', CATEGORY_IMAGES.combos),
    makeProduct('p-42', 'Combo Eclipse', 'combos', 35.00, '2 chorizos españoles, pancitas, mollejitas y papas.', CATEGORY_IMAGES.combos),
    makeProduct('p-43', 'Combo Holocausto', 'combos', 40.00, 'Mollejitas, pancitas, anticuchos, chuleta de cerdo y chorizo.', CATEGORY_IMAGES.parrillas),
    makeProduct('p-44', 'Combo Acorazado', 'combos', 70.00, '2 anticuchos, 2 chorizos, 2 brochetas, chancho al palo y alitas acevichadas o BBQ.', CATEGORY_IMAGES.parrillas_alt, { tag: 'Para Compartir' }),
    makeProduct('p-45', 'Combo Tsunami', 'combos', 70.00, '2 anticuchos, 2 chorizos, 2 brochetas, 1 chuleta de cerdo, champiñones a la parrilla y mollejitas.', CATEGORY_IMAGES.parrillas),
    makeProduct('p-46', 'Banquete La Vendetta', 'combos', 150.00, 'Mixtura de chuleta de chancho y pollo a la parrilla, 3 anticuchos, 4 chorizos, mollejitas, patacones, papas, ensaladas, salsas y gaseosa 1.5 Lt. (Para 8 a 12 personas).', CATEGORY_IMAGES.parrillas_alt, { tag: '8 a 12 pers.' }),
    makeProduct('p-47', 'Jalea La Vendetta', 'combos', 150.00, 'Costilla de chancho a la BBQ, porción familiar de alitas (12 piezas), 5 chorizos españoles y gaseosa 1.5 Lt. (Para 8 a 12 personas).', CATEGORY_IMAGES.chancho, { tag: '8 a 12 pers.' }),
    makeProduct('p-48', 'Mollejitas con Anticucho', 'combos', 25.00, 'Combo mixto a la parrilla.', CATEGORY_IMAGES.combos),
    makeProduct('p-49', 'Pancita con Anticucho', 'combos', 25.00, 'Combo mixto a la parrilla.', CATEGORY_IMAGES.combos),
    makeProduct('p-50', 'Mostrito', 'combos', 19.00, 'Crujiente mostrito al estilo de la casa.', CATEGORY_IMAGES.pollos_grill, {
      variants: [
        { label: 'Clásico', price: 19.00 },
        { label: 'Especial', price: 25.00 }
      ]
    }),

    // --- HAMBURGUESAS & WHOPPERS (51-60) ---
    makeProduct('p-51', 'Whopper Nuevo (Pollo, Tocino, Jamón y Queso)', 'hamburguesas', 15.00, 'Sándwich especial con papas fritas.', CATEGORY_IMAGES.hamburguesas),
    makeProduct('p-52', 'Whoppers Clásico', 'hamburguesas', 10.00, 'Filete de pollo a la parrilla, jamón, papas al hilo y ensalada.', CATEGORY_IMAGES.hamburguesas),
    makeProduct('p-53', 'Whoppers Parrillero', 'hamburguesas', 15.00, 'Filete de pollo a la parrilla, chorizo español, tocino, papas al hilo y ensalada.', CATEGORY_IMAGES.hamburguesas),
    makeProduct('p-54', 'Whoppers Club', 'hamburguesas', 20.00, 'Filete de pollo a la parrilla, chorizo español, jamón, tocino, queso, huevo, papas al hilo y ensalada.', CATEGORY_IMAGES.hamburguesas, { tag: 'Club' }),
    makeProduct('p-55', 'Parry Burguer Básica', 'hamburguesas', 8.00, 'Ensalada, carne o pollo, papas y cremas.', CATEGORY_IMAGES.hamburguesas, {
      variants: [
        { label: 'De Carne', price: 8.00 },
        { label: 'De Pollo', price: 9.00 }
      ]
    }),
    makeProduct('p-56', 'Parry Burguer Royal', 'hamburguesas', 10.00, 'Ensalada, queso, huevo frito, papas y cremas.', CATEGORY_IMAGES.hamburguesas, {
      variants: [
        { label: 'De Carne', price: 10.00 },
        { label: 'De Pollo', price: 11.00 }
      ]
    }),
    makeProduct('p-57', 'Parry Burguer Hawaiana', 'hamburguesas', 11.00, 'Salchicha ahumada, carne o pollo, piña, chorizo, papas al hilo, queso rallado y salsas.', CATEGORY_IMAGES.hamburguesas, {
      variants: [
        { label: 'De Carne', price: 11.00 },
        { label: 'De Pollo', price: 12.00 }
      ]
    }),
    makeProduct('p-58', 'Parry Burguer Doble', 'hamburguesas', 15.00, 'Doble carne o pollo, ensalada, papas y cremas.', CATEGORY_IMAGES.hamburguesas, {
      variants: [
        { label: 'De Carne', price: 15.00 },
        { label: 'De Pollo', price: 18.00 }
      ]
    }),
    makeProduct('p-59', 'Parry Burguer Completa', 'hamburguesas', 17.00, 'Carne o pollo, tocino a la parrilla, jamón, queso, huevos fritos, papas, ensalada y cremas.', CATEGORY_IMAGES.hamburguesas, {
      variants: [
        { label: 'De Carne', price: 17.00 },
        { label: 'De Pollo', price: 18.00 }
      ]
    }),
    makeProduct('p-60', 'Parry Burguer Completa Especial', 'hamburguesas', 20.00, 'Carne, queso, filete parrillero, tocino, papas, ensalada y cremas.', CATEGORY_IMAGES.hamburguesas, { tag: 'Especial' }),

    // --- CEVICHES & MARINOS (61-66) ---
    makeProduct('p-61', 'Filete de Cabrilla', 'ceviche', 30.00, 'Ceviche fresco de filete de cabrilla preparado al momento.', CATEGORY_IMAGES.ceviche, {
      variants: [
        { label: 'Personal', price: 30.00 },
        { label: 'Fuente', price: 50.00 }
      ]
    }),
    makeProduct('p-62', 'Ceviche Mixto', 'ceviche', 30.00, 'Ceviche mixto de pescado y mariscos en leche de tigre.', CATEGORY_IMAGES.ceviche, {
      variants: [
        { label: 'Personal', price: 30.00 },
        { label: 'Fuente', price: 55.00 }
      ]
    }),
    makeProduct('p-63', 'Filete de Caballa', 'ceviche', 35.00, 'Ceviche de filete de caballa fresco con camote y choclo.', CATEGORY_IMAGES.ceviche, {
      variants: [
        { label: 'Personal', price: 35.00 },
        { label: 'Fuente', price: 60.00 }
      ]
    }),
    makeProduct('p-64', 'Chicharrón de Pollo', 'ceviche', 28.00, 'Trozos crocantes de pollo con guarnición y salsas.', CATEGORY_IMAGES.pollos_alitas, {
      variants: [
        { label: 'Personal', price: 28.00 },
        { label: 'Fuente', price: 49.00 }
      ]
    }),
    makeProduct('p-65', 'Chicharrón de Pescado', 'ceviche', 30.00, 'Chicharrón crocante de pescado con yuca frita y salsa criolla.', CATEGORY_IMAGES.ceviche, {
      variants: [
        { label: 'Personal', price: 30.00 },
        { label: 'Fuente', price: 55.00 }
      ]
    }),
    makeProduct('p-66', 'Dúo Marino', 'ceviche', 40.00, 'Ceviche y chicharrón.', CATEGORY_IMAGES.ceviche),

    // --- PIQUEOS & ENTRADAS (67-88) ---
    makeProduct('p-67', 'Tequeños de Pollo', 'piqueos_entradas', 15.00, 'Crujientes tequeños rellenos de pollo con salsa guacamole o golf.', CATEGORY_IMAGES.piqueos_entradas),
    makeProduct('p-68', 'Tequeños de Chancho', 'piqueos_entradas', 15.00, 'Crujientes tequeños rellenos de chancho al cilindro con salsa.', CATEGORY_IMAGES.piqueos_entradas),
    makeProduct('p-69', 'Tequeños de Jamón y Queso', 'piqueos_entradas', 15.00, 'Clásicos tequeños dorados rellenos de jamón y queso.', CATEGORY_IMAGES.piqueos_entradas),
    makeProduct('p-70', 'Leche de Tigre', 'piqueos_entradas', 15.00, 'Concentrado fresco de leche de tigre con chicharrón de pota y cancha.', CATEGORY_IMAGES.ceviche),
    makeProduct('p-71', 'Patacones Acevichados (Entrada)', 'piqueos_entradas', 22.00, 'Patacones crocantes coronados con ceviche fresco.', CATEGORY_IMAGES.piqueos_entradas),
    makeProduct('p-72', 'Patacones de Chancho (Acevichados o BBQ)', 'piqueos_entradas', 30.00, 'Patacones crocantes servidos con chancho en salsa acevichada o BBQ.', CATEGORY_IMAGES.chancho),
    makeProduct('p-73', 'Anticuchos', 'piqueos_entradas', 15.00, 'Brochetas de corazón a la parrilla con papa dorada y choclo.', CATEGORY_IMAGES.parrillas),
    makeProduct('p-74', 'Brochetas', 'piqueos_entradas', 19.00, 'Brochetas mixtas a la parrilla con papas y salsas.', CATEGORY_IMAGES.parrillas),
    makeProduct('p-75', 'Anticucho + Brocheta', 'piqueos_entradas', 20.00, 'Combinación de anticucho y brocheta a la parrilla.', CATEGORY_IMAGES.parrillas),
    makeProduct('p-76', 'Mollejitas', 'piqueos_entradas', 15.00, 'Mollejitas doradas a la parrilla con papas y ají de la casa.', CATEGORY_IMAGES.parrillas_alt),
    makeProduct('p-77', 'Chuleta de Cerdo', 'piqueos_entradas', 19.00, 'Chuleta de cerdo jugosa sellada a la parrilla.', CATEGORY_IMAGES.chancho),
    makeProduct('p-78', 'Chuleta de Res', 'piqueos_entradas', 20.00, 'Chuleta de res a la parrilla con guarnición.', CATEGORY_IMAGES.parrillas_alt),
    makeProduct('p-79', 'Pollo Parrillero', 'piqueos_entradas', 15.00, 'Filete de pollo a la parrilla con papas y ensalada.', CATEGORY_IMAGES.pollos_grill),
    makeProduct('p-80', 'Marucha', 'piqueos_entradas', 22.00, 'Corte de res a la parrilla suave y jugoso.', CATEGORY_IMAGES.parrillas_alt),
    makeProduct('p-81', 'Pancita', 'piqueos_entradas', 17.00, 'Pancita crocante a la parrilla con papa dorada y ají.', CATEGORY_IMAGES.parrillas),
    makeProduct('p-82', 'Chorizo Español (2 und.)', 'piqueos_entradas', 12.00, '2 unidades de chorizo español a la parrilla.', CATEGORY_IMAGES.parrillas),
    makeProduct('p-83', 'Chorizo Parrillero (2 und.)', 'piqueos_entradas', 10.00, '2 unidades de chorizo parrillero clásico.', CATEGORY_IMAGES.parrillas),
    makeProduct('p-84', 'Patacones Acevichados (Piqueo)', 'piqueos_entradas', 25.00, 'Porción piqueo de patacones acevichados para compartir.', CATEGORY_IMAGES.piqueos_entradas),
    makeProduct('p-85', 'Patacones Rellenos (Chancho)', 'piqueos_entradas', 28.00, 'Patacones rellenos con jugoso chancho de la casa.', CATEGORY_IMAGES.chancho),
    makeProduct('p-86', 'Pollo Broster', 'piqueos_entradas', 23.00, 'Pollo broster crocante con papas fritas y cremas.', CATEGORY_IMAGES.pollos_alitas),
    makeProduct('p-87', 'Filete Parrillero', 'piqueos_entradas', 22.00, 'Filete a la parrilla con guarnición.', CATEGORY_IMAGES.parrillas_alt),
    makeProduct('p-88', 'Kilométrico', 'piqueos_entradas', 10.00, 'Piqueo clásico kilométrico al estilo Vendetta.', CATEGORY_IMAGES.piqueos_entradas),

    // --- TRAGOS, BEBIDAS & GUARNICIONES (89-115) ---
    makeProduct('p-89', 'Piña Colada', 'bebidas_tragos', 18.00, 'Cóctel clásico cremoso de piña, coco y ron.', CATEGORY_IMAGES.bebidas_tragos, { tag: 'Cóctel' }),
    makeProduct('p-90', 'Pisco Sour', 'bebidas_tragos', 18.00, 'Clásico pisco sour peruano batido al momento.', CATEGORY_IMAGES.bebidas_tragos, { tag: 'Cóctel' }),
    makeProduct('p-91', 'Daikiri', 'bebidas_tragos', 20.00, 'Refrescante cóctel frozen con ron y fruta.', CATEGORY_IMAGES.bebidas_tragos, { tag: 'Cóctel' }),
    makeProduct('p-92', 'Chilcano', 'bebidas_tragos', 20.00, 'Chilcano clásico de pisco con ginger ale y limón.', CATEGORY_IMAGES.bebidas_tragos, { tag: 'Cóctel' }),
    makeProduct('p-93', 'Cuba Libre', 'bebidas_tragos', 20.00, 'Ron añejo, bebida cola, hielo y rodaja de limón.', CATEGORY_IMAGES.bebidas_tragos, { tag: 'Cóctel' }),
    makeProduct('p-94', 'Mojito', 'bebidas_tragos', 18.00, 'Hierbabuena fresca, limón, ron blanco y soda.', CATEGORY_IMAGES.bebidas_tragos, { tag: 'Cóctel' }),
    makeProduct('p-95', 'Jarra de Chicha Morada 1 Lt.', 'bebidas_tragos', 9.00, 'Chicha morada artesanal preparada con maíz morado, piña y limón.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-96', 'Jarra de Chicha Morada 1/2 Lt.', 'bebidas_tragos', 5.00, 'Media jarra de chicha morada natural.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-97', 'Gaseosa Personal', 'bebidas_tragos', 5.00, 'Gaseosa personal bien helada.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-98', 'Gaseosa Grande 1.5 Lt.', 'bebidas_tragos', 11.00, 'Botella familiar de 1.5 Lt.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-99', 'Gaseosa Grande 2 1/2 Lt.', 'bebidas_tragos', 13.50, 'Botella grande de 2.5 Lt. para compartir.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-100', 'Agua Mineral', 'bebidas_tragos', 2.50, 'Agua mineral sin gas o con gas.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-101', 'Cerveza Grande', 'bebidas_tragos', 8.50, 'Cerveza de botella grande helada.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-102', 'Cerveza Negra / Trigo', 'bebidas_tragos', 10.00, 'Cerveza negra o de trigo bien fría.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-103', 'Cerveza en Lata', 'bebidas_tragos', 5.00, 'Cerveza en lata personal helada.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-104', 'Sangría Jarra', 'bebidas_tragos', 28.00, 'Jarra de sangría de la casa con frutas frescas.', CATEGORY_IMAGES.bebidas_tragos, { tag: 'Barra' }),
    makeProduct('p-105', 'Sangría 1/2 Jarra', 'bebidas_tragos', 17.00, 'Media jarra de sangría de la casa.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-106', 'Sporade', 'bebidas_tragos', 4.00, 'Bebida rehidratante bien fría.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-107', 'Limonada Frozen', 'bebidas_tragos', 12.00, 'Limonada frozen refrescante preparada al instante.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-108', 'Maracuyá Frozen', 'bebidas_tragos', 12.00, 'Refrescante frozen de pulpa de maracuyá.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-109', 'Jugos (Maracuyá, Piña o Durazno)', 'bebidas_tragos', 12.00, 'Jugo natural de fruta fresca a elección.', CATEGORY_IMAGES.bebidas_tragos),
    makeProduct('p-110', 'Camotes y Papas (Guarnición)', 'bebidas_tragos', 4.00, 'Porción adicional de camotes y papas.', CATEGORY_IMAGES.guarniciones, { tag: 'Guarnición' }),
    makeProduct('p-111', 'Plátanos Fritos (Guarnición)', 'bebidas_tragos', 4.00, 'Porción de plátanos dulces fritos.', CATEGORY_IMAGES.guarniciones, { tag: 'Guarnición' }),
    makeProduct('p-112', 'Papas Fritas (Guarnición)', 'bebidas_tragos', 6.00, 'Porción crocante de papas fritas.', CATEGORY_IMAGES.guarniciones, { tag: 'Guarnición' }),
    makeProduct('p-113', 'Ensalada (Guarnición)', 'bebidas_tragos', 6.00, 'Ensalada fresca de la casa.', CATEGORY_IMAGES.guarniciones, { tag: 'Guarnición' }),
    makeProduct('p-114', 'Arroz Blanco (Guarnición)', 'bebidas_tragos', 5.00, 'Porción de arroz blanco graneado.', CATEGORY_IMAGES.guarniciones, { tag: 'Guarnición' }),
    makeProduct('p-115', 'Arroz Chaufa (Guarnición)', 'bebidas_tragos', 15.00, 'Porción generosa de arroz chaufa al estilo Vendetta.', CATEGORY_IMAGES.guarniciones, { tag: 'Guarnición' })
  ];

  const DEFAULT_REVIEWS = [
    {
      id: 'rev-1',
      author: 'Carlos Mendoza',
      rating: 5,
      type: 'local',
      productName: null,
      comment: 'El ambiente nocturno es increíble y pedir directo desde la mesa fue rapidísimo. El chancho al cilindro salió súper crocante.',
      date: 'Ayer'
    },
    {
      id: 'rev-2',
      author: 'Valeria Paredes',
      rating: 5,
      type: 'delivery',
      productName: null,
      comment: 'Pedimos una Parrilla Familiar y Pizza Peperoni. Llegó caliente y pudimos ver en vivo cuando pasó a cocina y cuando salió.',
      date: 'Hace 2 días'
    },
    {
      id: 'rev-3',
      author: 'Rodrigo Castillo',
      rating: 5,
      type: 'producto',
      productName: 'Parrilla Power',
      comment: 'La Parrilla Power con sangría de litro es brutal para compartir. Excelente punto de las mollejitas y anticuchos.',
      date: 'Hace 5 días'
    }
  ];

  const DEFAULT_ORDERS = [
    {
      id: 'VDT-4102',
      date: '2026-11-30 20:15',
      customerName: 'Lucía Fernández',
      customerPhone: '984512390',
      fulfillmentType: 'mesa',
      tableNumber: '5',
      address: 'Mesa 5 (Salón)',
      coords: null,
      distanceKm: 0,
      deliveryCost: 0,
      subtotal: 64.90,
      total: 64.90,
      paymentMethod: 'yape',
      notes: 'Sangría bien helada por favor',
      status: 'en_cocina',
      items: [
        { cartKey: 'p-2', id: 'p-2', name: 'Parrilla Power', variant: null, price: 64.90, qty: 1 }
      ]
    },
    {
      id: 'VDT-4103',
      date: '2026-11-30 20:32',
      customerName: 'Diego Palacios',
      customerPhone: '940192837',
      fulfillmentType: 'delivery',
      tableNumber: null,
      address: 'Av. Principal 380',
      coords: { lat: -12.1228, lng: -77.0315 },
      distanceKm: 2.8,
      deliveryCost: 7.00,
      subtotal: 53.00,
      total: 60.00,
      paymentMethod: 'yape',
      notes: 'Enviar ají de la casa extra',
      status: 'enviado',
      items: [
        { cartKey: 'p-15__Grande', id: 'p-15', name: 'Pizza Americana', variant: 'Grande', price: 30.00, qty: 1 },
        { cartKey: 'p-35', id: 'p-35', name: 'Alitas Acevichadas', variant: null, price: 23.00, qty: 1 }
      ]
    }
  ];

  const DEFAULT_RESERVATIONS = [
    {
      id: 'RES-741',
      nombre: 'Andrés Vargas',
      telefono: '998877665',
      fecha: '2026-12-05',
      hora: '20:00',
      personas: '6',
      ocasion: 'Cumpleaños',
      notas: 'Mesa amplia cerca a la barra',
      estado: 'confirmada'
    }
  ];

  // --------------------------------------------------------------------------
  // 4. ESTADO GLOBAL
  // --------------------------------------------------------------------------
  const state = {
    config: loadStorage(STORAGE_KEYS.CONFIG, DEFAULT_CONFIG),
    products: loadStorage(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS),
    orders: loadStorage(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS),
    reservations: loadStorage(STORAGE_KEYS.RESERVATIONS, DEFAULT_RESERVATIONS),
    reviews: loadStorage(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS),
    cart: loadStorage(STORAGE_KEYS.CART, []),
    activeOrderId: loadStorage(STORAGE_KEYS.ACTIVE_ORDER_ID, null),

    currentView: 'menu',
    currentCategory: 'all',
    searchQuery: '',
    selectedVariants: {},
    selectedReviewStars: 5,
    selectedReviewFilter: 'all',
    cajaFilter: 'all',

    clientCoords: { lat: -12.1215, lng: -77.0305 },
    calculatedDistanceKm: 2.8,
    calculatedDeliveryCost: 7.00,
    fulfillmentMode: 'delivery',
    selectedPaymentMethod: 'yape',
    lastConfirmedOrder: null,

    secretLogoClicks: []
  };

  // --------------------------------------------------------------------------
  // 5. UTILIDADES & ICONOS LUCIDE
  // --------------------------------------------------------------------------
  function loadStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('Error guardando en localStorage', key, e);
    }
  }

  function formatMoney(amount) {
    return 'S/ ' + Number(amount || 0).toFixed(2);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(message, type = 'normal') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'danger' ? 'toast-danger' : type === 'success' ? 'toast-success' : ''}`;
    const iconName = type === 'danger' ? 'alert-triangle' : type === 'success' ? 'check-circle-2' : 'bell';
    toast.innerHTML = `<i data-lucide="${iconName}"></i> <span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function getModalityLabel(order) {
    if (order.fulfillmentType === 'mesa') {
      return `MESA #${order.tableNumber || '?'}`;
    }
    if (order.fulfillmentType === 'pickup') {
      return 'RECOJO EN LOCAL';
    }
    return 'DELIVERY';
  }

  function getOrderStatusInfo(order) {
    const map = {
      enviado: { label: 'Pedido enviado', desc: 'Esperando revisión en Caja', badgeClass: 'status-enviado' },
      en_cocina: { label: 'En cocina', desc: 'Nuestros parrilleros están preparando tu pedido', badgeClass: 'status-en_cocina' },
      listo: {
        label: 'Listo para entrega',
        desc: order.fulfillmentType === 'delivery'
          ? 'Tu pedido está listo esperando al repartidor'
          : order.fulfillmentType === 'mesa'
            ? 'Tu pedido está listo y saliendo hacia tu mesa'
            : 'Tu pedido está listo para recoger',
        badgeClass: 'status-listo'
      },
      en_camino: { label: 'En camino', desc: 'Tu pedido ya salió del local y va en camino', badgeClass: 'status-en_camino' },
      entregado: { label: 'Entregado', desc: 'Buen provecho', badgeClass: 'status-entregado' },
      cancelado: { label: 'Cancelado', desc: 'El pedido fue cancelado por caja', badgeClass: 'status-cancelado' }
    };
    return map[order.status] || map.enviado;
  }

  // --------------------------------------------------------------------------
  // 6. CÁLCULO DE HAVERSINE & HORARIOS
  // --------------------------------------------------------------------------
  function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
    const toRad = (value) => (value * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(2));
  }

  function updateDeliveryCostCalculation() {
    if (state.fulfillmentMode !== 'delivery') {
      state.calculatedDeliveryCost = 0;
      state.calculatedDistanceKm = 0;
    } else {
      const restLat = Number(state.config.restaurantLat);
      const restLng = Number(state.config.restaurantLng);
      const clientLat = Number(state.clientCoords.lat);
      const clientLng = Number(state.clientCoords.lng);

      const distance = calculateHaversineDistance(restLat, restLng, clientLat, clientLng);
      state.calculatedDistanceKm = distance;
      const rawCost = distance * Number(state.config.costPerKm);
      const finalCost = Math.max(Number(state.config.minDeliveryCost), rawCost);
      state.calculatedDeliveryCost = Number(finalCost.toFixed(2));
    }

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
      cartEstDeliveryEl.textContent = state.fulfillmentMode === 'delivery'
        ? `Desde ${formatMoney(state.calculatedDeliveryCost)}`
        : state.fulfillmentMode === 'mesa'
          ? 'Servicio en Mesa (S/ 0.00)'
          : 'Gratis (Recojo)';
    }

    renderCheckoutSummary();
  }

  function checkStoreOpenStatus(type = 'delivery') {
    if (state.config.forceClosed) {
      return {
        isOpen: false,
        reason: 'El restaurante se encuentra cerrado temporalmente.'
      };
    }

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const openTimeStr = type === 'delivery' ? state.config.deliveryOpen : state.config.pickupOpen;
    const closeTimeStr = type === 'delivery' ? state.config.deliveryClose : state.config.pickupClose;

    const [openH, openM] = openTimeStr.split(':').map(Number);
    const [closeH, closeM] = closeTimeStr.split(':').map(Number);
    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    let isOpen = false;
    if (closeMinutes > openMinutes) {
      isOpen = currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
    } else {
      isOpen = currentMinutes >= openMinutes || currentMinutes <= closeMinutes;
    }

    return {
      isOpen,
      reason: `Horario de atención: de ${openTimeStr} a ${closeTimeStr}.`
    };
  }

  function updateStoreStatusHeader() {
    const pill = document.getElementById('storeStatusPill');
    const text = document.getElementById('statusText');
    if (!pill || !text) return;

    const status = checkStoreOpenStatus('delivery');
    if (status.isOpen) {
      pill.className = 'store-status-pill open';
      text.textContent = 'Abierto ahora';
    } else {
      pill.className = 'store-status-pill closed';
      text.textContent = 'Cerrado actualmente';
    }
  }

  // --------------------------------------------------------------------------
  // 7. MOTOR DE CARRITO CON VARIANTES
  // --------------------------------------------------------------------------
  function getProductActiveVariant(product) {
    if (!product.variants || product.variants.length === 0) return null;
    const idx = state.selectedVariants[product.id] ?? 0;
    return product.variants[idx] || product.variants[0];
  }

  function getCartKey(productId, variantLabel) {
    return variantLabel ? `${productId}__${variantLabel}` : productId;
  }

  function getCartItemQuantity(cartKey) {
    const item = state.cart.find(i => i.cartKey === cartKey);
    return item ? item.qty : 0;
  }

  function addToCart(productId, delta = 1, explicitVariantLabel = null) {
    const product = state.products.find(p => p.id === productId);
    if (!product || !product.active) {
      showToast('Este plato no está disponible en este momento.', 'danger');
      return;
    }

    let variantObj = null;
    if (product.variants && product.variants.length > 0) {
      if (explicitVariantLabel) {
        variantObj = product.variants.find(v => v.label === explicitVariantLabel) || product.variants[0];
      } else {
        variantObj = getProductActiveVariant(product);
      }
    }

    const variantLabel = variantObj ? variantObj.label : null;
    const unitPrice = variantObj ? Number(variantObj.price) : Number(product.price);
    const cartKey = getCartKey(product.id, variantLabel);

    const existingIndex = state.cart.findIndex(i => i.cartKey === cartKey);
    if (existingIndex > -1) {
      state.cart[existingIndex].qty += delta;
      if (state.cart[existingIndex].qty <= 0) {
        state.cart.splice(existingIndex, 1);
      }
    } else if (delta > 0) {
      state.cart.push({
        cartKey,
        id: product.id,
        name: product.name,
        variant: variantLabel,
        price: unitPrice,
        image: product.image,
        qty: delta
      });
    }

    saveStorage(STORAGE_KEYS.CART, state.cart);
    renderCartDrawer();
    renderMenuProducts();
    updateCartHeaderBadge();

    if (delta > 0) {
      const labelText = variantLabel ? `${product.name} (${variantLabel})` : product.name;
      showToast(`Agregaste "${labelText}" al pedido`, 'success');
    }
  }

  function changeCartByKey(cartKey, delta) {
    const idx = state.cart.findIndex(i => i.cartKey === cartKey);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveStorage(STORAGE_KEYS.CART, state.cart);
    renderCartDrawer();
    renderMenuProducts();
    updateCartHeaderBadge();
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
          <div class="ces-icon"><i data-lucide="shopping-bag"></i></div>
          <h4>Tu pedido está vacío</h4>
          <p>Explora nuestras parrillas, chancho al cilindro, pizzas artesanales y combos.</p>
        </div>
      `;
      refreshIcons();
      return;
    }

    container.innerHTML = state.cart.map(item => `
      <div class="cart-item-row" data-key="${escapeHtml(item.cartKey)}">
        <img src="${escapeHtml(item.image)}" onerror="this.src='${FALLBACK_IMAGE}'" alt="${escapeHtml(item.name)}" class="cir-img" loading="lazy">
        <div class="cir-info">
          <span class="cir-title">${escapeHtml(item.name)}</span>
          ${item.variant ? `<span class="cir-variant">${escapeHtml(item.variant)}</span>` : ''}
          <span class="cir-unit-price">${formatMoney(item.price)} c/u</span>
        </div>
        <div class="cir-actions">
          <div class="qty-counter-group">
            <button class="qty-btn" onclick="window.VendettaApp.decrementCartKey('${escapeHtml(item.cartKey)}')">&minus;</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" onclick="window.VendettaApp.incrementCartKey('${escapeHtml(item.cartKey)}')">&plus;</button>
          </div>
          <span class="cir-total">${formatMoney(item.price * item.qty)}</span>
        </div>
      </div>
    `).join('');
  }

  // --------------------------------------------------------------------------
  // 8. CATEGORÍAS Y RENDERIZADO DE LA CARTA
  // --------------------------------------------------------------------------
  const CATEGORIES = [
    { id: 'all', label: 'Toda la Carta', icon: 'layout-grid' },
    { id: 'promociones', label: 'Promociones', icon: 'tag' },
    { id: 'parrillas', label: 'Parrillas & BBQ', icon: 'flame' },
    { id: 'chancho', label: 'Chancho al Palo & Cilindro', icon: 'beef' },
    { id: 'pizzas', label: 'Pizzas Artesanales', icon: 'pizza' },
    { id: 'pollos_alitas', label: 'Pollos & Alitas', icon: 'drumstick' },
    { id: 'combos', label: 'Combos & Mixtos', icon: 'layers' },
    { id: 'hamburguesas', label: 'Hamburguesas', icon: 'sandwich' },
    { id: 'ceviche', label: 'Ceviches & Marinos', icon: 'fish' },
    { id: 'piqueos_entradas', label: 'Piqueos & Entradas', icon: 'utensils' },
    { id: 'bebidas_tragos', label: 'Tragos, Bebidas & Extras', icon: 'wine' }
  ];

  function renderCategoryTabs() {
    const container = document.getElementById('categoryTabs');
    if (!container) return;

    container.innerHTML = CATEGORIES.map(cat => `
      <button class="category-chip ${state.currentCategory === cat.id ? 'active' : ''}" data-category="${cat.id}">
        <i data-lucide="${cat.icon}"></i>
        <span>${cat.label}</span>
      </button>
    `).join('');

    container.querySelectorAll('.category-chip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        state.currentCategory = e.currentTarget.dataset.category;
        renderCategoryTabs();
        renderMenuProducts();
      });
    });

    refreshIcons();
  }

  function renderMenuProducts() {
    const grid = document.getElementById('productsGrid');
    const counterEl = document.getElementById('productsCounter');
    const titleEl = document.getElementById('currentCategoryTitle');
    if (!grid) return;

    const q = state.searchQuery.toLowerCase().trim();
    const filtered = state.products.filter(p => {
      const matchesCategory = state.currentCategory === 'all' || p.category === state.currentCategory;
      const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    const activeCatObj = CATEGORIES.find(c => c.id === state.currentCategory);
    if (titleEl) titleEl.textContent = activeCatObj ? activeCatObj.label : 'Nuestra Carta';
    if (counterEl) counterEl.textContent = `Mostrando ${filtered.length} plato(s)`;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
          <div style="margin-bottom: 0.75rem; color: var(--color-gold);"><i data-lucide="search" style="width:36px;height:36px;"></i></div>
          <h3>No encontramos platos con esos términos</h3>
          <p>Prueba con otra categoría o limpia el buscador.</p>
        </div>
      `;
      refreshIcons();
      return;
    }

    grid.innerHTML = filtered.map(prod => {
      const hasVariants = prod.variants && prod.variants.length > 0;
      const selectedIdx = state.selectedVariants[prod.id] ?? 0;
      const activeVariant = hasVariants ? (prod.variants[selectedIdx] || prod.variants[0]) : null;
      const displayPrice = activeVariant ? activeVariant.price : prod.price;
      const cartKey = getCartKey(prod.id, activeVariant ? activeVariant.label : null);
      const qty = getCartItemQuantity(cartKey);
      const isSoldOut = !prod.active;

      const variantsHtml = hasVariants ? `
        <div class="variant-selector-box">
          <span class="variant-selector-label">Elige tamaño / opción</span>
          <div class="variant-pills">
            ${prod.variants.map((v, idx) => `
              <button type="button"
                class="variant-pill ${idx === selectedIdx ? 'active' : ''}"
                onclick="window.VendettaApp.selectVariant('${prod.id}', ${idx})">
                ${escapeHtml(v.label)} · ${formatMoney(v.price)}
              </button>
            `).join('')}
          </div>
        </div>
      ` : '';

      return `
        <article class="product-card ${isSoldOut ? 'sold-out' : ''}" data-id="${prod.id}">
          <div class="product-img-wrapper">
            <img src="${escapeHtml(prod.image)}" onerror="this.src='${FALLBACK_IMAGE}'" alt="${escapeHtml(prod.name)}" class="product-img" loading="lazy">
            ${prod.tag ? `<span class="product-tag">${escapeHtml(prod.tag)}</span>` : ''}
            ${isSoldOut ? `<span class="product-tag sold-out-badge">Agotado</span>` : ''}
          </div>
          <div class="product-card-body">
            <h3 class="product-card-title">${escapeHtml(prod.name)}</h3>
            <p class="product-card-desc">${escapeHtml(prod.description)}</p>
            ${variantsHtml}
            <div class="product-card-footer">
              <div class="product-price-tag">
                <span class="product-currency">S/</span>${Number(displayPrice).toFixed(2)}
              </div>
              <div class="product-action-wrapper">
                ${isSoldOut ? `
                  <button class="btn-outline btn-sm" disabled style="opacity: 0.6; cursor: not-allowed;">Agotado</button>
                ` : qty > 0 ? `
                  <div class="qty-counter-group">
                    <button class="qty-btn" onclick="window.VendettaApp.decrementCartKey('${escapeHtml(cartKey)}')">&minus;</button>
                    <span class="qty-value">${qty}</span>
                    <button class="qty-btn" onclick="window.VendettaApp.incrementCartKey('${escapeHtml(cartKey)}')">&plus;</button>
                  </div>
                ` : `
                  <button class="btn-add-to-cart" onclick="window.VendettaApp.addProductActive('${prod.id}')">
                    <i data-lucide="plus" style="width:14px;height:14px;"></i>
                    <span>Agregar</span>
                  </button>
                `}
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    refreshIcons();
  }

  // --------------------------------------------------------------------------
  // 9. CHECKOUT (DELIVERY / RECOJO / PRESENCIAL EN MESA)
  // --------------------------------------------------------------------------
  function setFulfillmentMode(mode) {
    state.fulfillmentMode = mode;

    const optDelivery = document.getElementById('optionDelivery');
    const optPickup = document.getElementById('optionPickup');
    const optMesa = document.getElementById('optionMesa');

    const deliveryBlock = document.getElementById('deliveryDetailsBlock');
    const pickupBlock = document.getElementById('pickupDetailsBlock');
    const mesaBlock = document.getElementById('mesaDetailsBlock');

    const addressInput = document.getElementById('orderAddress');
    const tableSelect = document.getElementById('orderTableNumber');

    [optDelivery, optPickup, optMesa].forEach(el => {
      if (el) el.classList.remove('active');
    });

    if (mode === 'delivery' && optDelivery) {
      optDelivery.classList.add('active');
      const r = optDelivery.querySelector('input');
      if (r) r.checked = true;
    } else if (mode === 'pickup' && optPickup) {
      optPickup.classList.add('active');
      const r = optPickup.querySelector('input');
      if (r) r.checked = true;
    } else if (mode === 'mesa' && optMesa) {
      optMesa.classList.add('active');
      const r = optMesa.querySelector('input');
      if (r) r.checked = true;
    }

    if (deliveryBlock) deliveryBlock.classList.toggle('hidden', mode !== 'delivery');
    if (pickupBlock) pickupBlock.classList.toggle('hidden', mode !== 'pickup');
    if (mesaBlock) mesaBlock.classList.toggle('hidden', mode !== 'mesa');

    if (addressInput) addressInput.required = (mode === 'delivery');
    if (tableSelect) tableSelect.required = (mode === 'mesa');

    updateDeliveryCostCalculation();
  }

  function openCheckout() {
    if (state.cart.length === 0) {
      showToast('Tu carrito está vacío. Agrega platos antes de continuar.', 'normal');
      return;
    }

    const status = checkStoreOpenStatus(state.fulfillmentMode === 'delivery' ? 'delivery' : 'pickup');
    if (!status.isOpen) {
      showToast(`Local fuera de horario: ${status.reason}`, 'danger');
      return;
    }

    const drawerBackdrop = document.getElementById('cartDrawerBackdrop');
    if (drawerBackdrop) drawerBackdrop.classList.remove('active');

    const pickupNameEl = document.getElementById('pickupStoreName');
    const pickupAddrEl = document.getElementById('pickupStoreAddress');
    if (pickupNameEl) pickupNameEl.textContent = state.config.restaurantName;
    if (pickupAddrEl) pickupAddrEl.textContent = state.config.restaurantAddress;

    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) checkoutModal.classList.add('active');

    setFulfillmentMode(state.fulfillmentMode);
    refreshIcons();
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
        <span>${item.qty}x ${escapeHtml(item.name)}${item.variant ? ` (${escapeHtml(item.variant)})` : ''}</span>
        <strong>${formatMoney(item.price * item.qty)}</strong>
      </div>
    `).join('');

    const subtotal = calculateCartSubtotal();
    const deliveryFee = state.fulfillmentMode === 'delivery' ? state.calculatedDeliveryCost : 0;
    const grandTotal = subtotal + deliveryFee;

    if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
    if (deliveryFeeEl) deliveryFeeEl.textContent = formatMoney(deliveryFee);
    if (grandTotalEl) grandTotalEl.textContent = formatMoney(grandTotal);
    if (deliveryLineEl) {
      deliveryLineEl.style.display = state.fulfillmentMode === 'delivery' ? 'flex' : 'none';
    }
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();

    const storeStatus = checkStoreOpenStatus(state.fulfillmentMode === 'delivery' ? 'delivery' : 'pickup');
    if (!storeStatus.isOpen) {
      showToast(`Restaurante fuera de horario: ${storeStatus.reason}`, 'danger');
      return;
    }

    const name = document.getElementById('orderName').value.trim();
    const phone = document.getElementById('orderPhone').value.trim();
    const reference = document.getElementById('orderReference') ? document.getElementById('orderReference').value.trim() : '';
    const notes = document.getElementById('orderNotes') ? document.getElementById('orderNotes').value.trim() : '';
    const tableNumber = document.getElementById('orderTableNumber') ? document.getElementById('orderTableNumber').value.trim() : '';

    let address = '';
    if (state.fulfillmentMode === 'delivery') {
      address = document.getElementById('orderAddress').value.trim();
      if (!address) {
        showToast('Ingresa la dirección exacta para el delivery.', 'danger');
        return;
      }
      if (state.calculatedDistanceKm > Number(state.config.maxDistanceKm)) {
        showToast(`Tu ubicación excede el radio máximo de cobertura (${state.config.maxDistanceKm} km).`, 'danger');
        return;
      }
    } else if (state.fulfillmentMode === 'mesa') {
      if (!tableNumber) {
        showToast('Selecciona tu número de mesa.', 'danger');
        return;
      }
      address = `Mesa ${tableNumber} (Consumo en Local)`;
    } else {
      address = `Recojo en Local (${state.config.restaurantAddress})`;
    }

    if (!name || !phone) {
      showToast('Por favor completa tu nombre y teléfono.', 'danger');
      return;
    }

    const subtotal = calculateCartSubtotal();
    const deliveryFee = state.fulfillmentMode === 'delivery' ? state.calculatedDeliveryCost : 0;
    const grandTotal = subtotal + deliveryFee;

    const orderId = 'VDT-' + Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const dateFormatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newOrder = {
      id: orderId,
      date: dateFormatted,
      customerName: name,
      customerPhone: phone,
      fulfillmentType: state.fulfillmentMode,
      tableNumber: state.fulfillmentMode === 'mesa' ? tableNumber : null,
      address: address + (state.fulfillmentMode === 'delivery' && reference ? ` (Ref: ${reference})` : ''),
      coords: state.fulfillmentMode === 'delivery' ? { ...state.clientCoords } : null,
      distanceKm: state.fulfillmentMode === 'delivery' ? state.calculatedDistanceKm : 0,
      deliveryCost: deliveryFee,
      subtotal,
      total: grandTotal,
      paymentMethod: state.selectedPaymentMethod,
      notes,
      status: 'enviado',
      items: state.cart.map(item => ({ ...item }))
    };

    state.orders.unshift(newOrder);
    saveStorage(STORAGE_KEYS.ORDERS, state.orders);

    // Guardar pedido activo para seguimiento en vivo
    state.activeOrderId = newOrder.id;
    saveStorage(STORAGE_KEYS.ACTIVE_ORDER_ID, state.activeOrderId);
    state.lastConfirmedOrder = newOrder;

    // Vaciar carrito
    state.cart = [];
    saveStorage(STORAGE_KEYS.CART, state.cart);
    renderCartDrawer();
    renderMenuProducts();
    updateCartHeaderBadge();
    updateActiveTrackingIndicators();

    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) checkoutModal.classList.remove('active');

    showOrderReceipt(newOrder);
  }

  function showOrderReceipt(order) {
    const receiptModal = document.getElementById('receiptModal');
    const cardContent = document.getElementById('receiptCardContent');
    const waBtn = document.getElementById('btnSendWhatsAppReceipt');
    if (!receiptModal || !cardContent) return;

    const modalityText = order.fulfillmentType === 'delivery'
      ? `Delivery (${order.distanceKm} km)`
      : order.fulfillmentType === 'mesa'
        ? `Presencial en Mesa ${order.tableNumber}`
        : 'Recojo en Local';

    cardContent.innerHTML = `
      <div class="rc-header-row">
        <span>Comanda #${order.id}</span>
        <span>${order.date}</span>
      </div>
      <div style="font-size: 0.82rem; color: var(--text-secondary); margin-top: 4px; line-height: 1.55;">
        <strong>Cliente:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.customerPhone)})<br>
        <strong>Modalidad:</strong> ${escapeHtml(modalityText)}<br>
        <strong>Detalle / Destino:</strong> ${escapeHtml(order.address)}<br>
        <strong>Pago:</strong> ${escapeHtml(order.paymentMethod.toUpperCase())}
      </div>
      <div class="rc-items-summary">
        ${order.items.map(i => `<div>&bull; ${i.qty}x ${escapeHtml(i.name)}${i.variant ? ` (${escapeHtml(i.variant)})` : ''} — ${formatMoney(i.price * i.qty)}</div>`).join('')}
      </div>
      <div style="font-size: 0.82rem; display: flex; justify-content: space-between; color: var(--text-secondary);">
        <span>Subtotal:</span>
        <span>${formatMoney(order.subtotal)}</span>
      </div>
      ${order.fulfillmentType === 'delivery' ? `
        <div style="font-size: 0.82rem; display: flex; justify-content: space-between; color: var(--text-secondary);">
          <span>Costo Delivery (${order.distanceKm} km):</span>
          <span>${formatMoney(order.deliveryCost)}</span>
        </div>
      ` : ''}
      <div class="rc-total-row">
        <span>TOTAL:</span>
        <span>${formatMoney(order.total)}</span>
      </div>
    `;

    if (waBtn) {
      const waMessage = encodeURIComponent(
        `*NUEVO PEDIDO VENDETTA #${order.id}*\n` +
        `Cliente: ${order.customerName}\n` +
        `Teléfono: ${order.customerPhone}\n` +
        `Modalidad: ${modalityText}\n` +
        `Destino: ${order.address}\n\n` +
        `*ITEMS:*\n` +
        order.items.map(i => `- ${i.qty}x ${i.name}${i.variant ? ` (${i.variant})` : ''} (${formatMoney(i.price * i.qty)})`).join('\n') + '\n\n' +
        `Subtotal: ${formatMoney(order.subtotal)}\n` +
        (order.fulfillmentType === 'delivery' ? `Envío: ${formatMoney(order.deliveryCost)}\n` : '') +
        `TOTAL A PAGAR: ${formatMoney(order.total)}\n` +
        `Método de Pago: ${order.paymentMethod.toUpperCase()}\n` +
        (order.notes ? `Notas: ${order.notes}\n` : '') +
        `\nEnviado desde Vendetta Web App`
      );
      waBtn.onclick = () => {
        window.open(`https://wa.me/${state.config.whatsappNumber}?text=${waMessage}`, '_blank');
      };
    }

    receiptModal.classList.add('active');
    refreshIcons();
  }

  // --------------------------------------------------------------------------
  // 10. SEGUIMIENTO EN VIVO DEL PEDIDO (SIN MAPA)
  // --------------------------------------------------------------------------
  function getActiveOrder() {
    if (!state.activeOrderId) return null;
    return state.orders.find(o => o.id === state.activeOrderId) || null;
  }

  function updateActiveTrackingIndicators() {
    const order = getActiveOrder();
    const headerBtn = document.getElementById('trackOrderHeaderBtn');
    const floatBtn = document.getElementById('floatingTrackOrderBtn');
    const floatStatus = document.getElementById('floatingTrackStatus');

    if (!order) {
      if (headerBtn) headerBtn.classList.add('hidden');
      if (floatBtn) floatBtn.classList.add('hidden');
      return;
    }

    const info = getOrderStatusInfo(order);
    if (headerBtn) headerBtn.classList.remove('hidden');
    if (floatBtn) floatBtn.classList.remove('hidden');
    if (floatStatus) floatStatus.textContent = `#${order.id} · ${info.label}`;

    const trackingModal = document.getElementById('trackingModal');
    if (trackingModal && trackingModal.classList.contains('active')) {
      renderTrackingModal();
    }
  }

  function renderTrackingModal() {
    const order = getActiveOrder();
    if (!order) return;

    const titleEl = document.getElementById('trackingOrderTitle');
    const metaEl = document.getElementById('trackingOrderMeta');
    const bannerEl = document.getElementById('trackingStatusBanner');
    const iconEl = document.getElementById('trackingMainIcon');
    const headlineEl = document.getElementById('trackingHeadline');
    const subheadlineEl = document.getElementById('trackingSubheadline');
    const step3CopyEl = document.getElementById('trackStep3Copy');
    const summaryEl = document.getElementById('trackingOrderSummary');
    const dismissBtn = document.getElementById('btnDismissTracking');

    const info = getOrderStatusInfo(order);
    if (titleEl) titleEl.textContent = `Pedido #${order.id}`;
    if (metaEl) metaEl.textContent = `${getModalityLabel(order)} · ${order.customerName} · ${formatMoney(order.total)}`;
    if (headlineEl) headlineEl.textContent = info.label;
    if (subheadlineEl) subheadlineEl.textContent = info.desc;

    if (step3CopyEl) {
      if (order.fulfillmentType === 'delivery') {
        step3CopyEl.textContent = order.status === 'en_camino'
          ? 'Tu pedido ya salió del local y va en camino'
          : 'Tu pedido está listo y saliendo a reparto';
      } else if (order.fulfillmentType === 'mesa') {
        step3CopyEl.textContent = 'Tu pedido está listo y saliendo hacia tu mesa';
      } else {
        step3CopyEl.textContent = 'Tu pedido está listo para recoger';
      }
    }

    if (bannerEl) {
      bannerEl.classList.toggle('is-cancelled', order.status === 'cancelado');
    }

    if (iconEl) {
      const iconMap = {
        enviado: 'clock',
        en_cocina: 'flame',
        listo: 'package-check',
        en_camino: 'bike',
        entregado: 'check-check',
        cancelado: 'x-circle'
      };
      iconEl.innerHTML = `<i data-lucide="${iconMap[order.status] || 'clock'}"></i>`;
    }

    const stepNumberMap = {
      enviado: 1,
      en_cocina: 2,
      listo: 3,
      en_camino: 3,
      entregado: 4,
      cancelado: 0
    };
    const currentStep = stepNumberMap[order.status] ?? 1;

    document.querySelectorAll('#trackingStepper .track-step').forEach(stepEl => {
      const stepNum = Number(stepEl.dataset.step);
      stepEl.classList.remove('completed', 'current');
      if (currentStep === 0) return;
      if (stepNum < currentStep || (currentStep === 4 && stepNum === 4)) {
        stepEl.classList.add('completed');
      } else if (stepNum === currentStep) {
        stepEl.classList.add('current');
      }
    });

    if (summaryEl) {
      summaryEl.innerHTML = `
        <strong style="color: var(--text-main); display:block; margin-bottom:0.35rem;">Detalle del pedido:</strong>
        ${order.items.map(i => `<div>${i.qty}x ${escapeHtml(i.name)}${i.variant ? ` (${escapeHtml(i.variant)})` : ''}</div>`).join('')}
      `;
    }

    if (dismissBtn) {
      dismissBtn.classList.toggle('hidden', order.status !== 'entregado' && order.status !== 'cancelado');
    }

    refreshIcons();
  }

  function openLiveTracking() {
    const order = getActiveOrder();
    if (!order) {
      showToast('No tienes un pedido activo en seguimiento.', 'normal');
      return;
    }
    const modal = document.getElementById('trackingModal');
    if (modal) {
      modal.classList.add('active');
      renderTrackingModal();
    }
  }

  // --------------------------------------------------------------------------
  // 11. GEOLOCALIZACIÓN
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
      btn.innerHTML = '<i data-lucide="loader-2"></i> <span>Obteniendo ubicación GPS...</span>';
      refreshIcons();
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        state.clientCoords = { lat: latitude, lng: longitude };
        if (coordsValue) coordsValue.textContent = `Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}`;
        if (badge) badge.textContent = `GPS: ±${Math.round(accuracy)}m`;

        updateDeliveryCostCalculation();
        showToast('Ubicación detectada por GPS.', 'success');

        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i data-lucide="map-pin"></i> <span>Detectar Mi Ubicación Actual (GPS)</span>';
          refreshIcons();
        }
      },
      (error) => {
        const msg = error.code === error.PERMISSION_DENIED
          ? 'Permiso de ubicación denegado. Selecciona una zona de la lista.'
          : 'No se pudo obtener la ubicación GPS.';
        showToast(msg, 'danger');
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i data-lucide="map-pin"></i> <span>Detectar Mi Ubicación Actual (GPS)</span>';
          refreshIcons();
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  // --------------------------------------------------------------------------
  // 12. RESERVAS & RESEÑAS
  // --------------------------------------------------------------------------
  function initReservationsModule() {
    const form = document.getElementById('reservasForm');
    const fechaInput = document.getElementById('resFecha');

    if (fechaInput) {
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
          showToast('Completa todos los campos requeridos.', 'danger');
          return;
        }

        const newReservation = {
          id: 'RES-' + Math.floor(100 + Math.random() * 900),
          nombre,
          telefono,
          fecha,
          hora,
          personas,
          ocasion: ocasion || 'Cena en Salón',
          notas: notas || 'Sin especificaciones',
          estado: 'confirmada'
        };

        state.reservations.unshift(newReservation);
        saveStorage(STORAGE_KEYS.RESERVATIONS, state.reservations);

        form.reset();
        if (fechaInput) fechaInput.value = new Date().toISOString().split('T')[0];
        showToast(`Reserva #${newReservation.id} confirmada para ${personas} personas el ${fecha} a las ${hora}.`, 'success');
      });
    }
  }

  function initReviewsModule() {
    const form = document.getElementById('reviewForm');
    const starBtns = document.querySelectorAll('#starRatingSelector .star-btn');
    const starHiddenInput = document.getElementById('selectedStarValue');
    const revTipo = document.getElementById('revTipo');
    const productGroup = document.getElementById('revProductSelectGroup');
    const productSelect = document.getElementById('revProductoId');
    const filterPills = document.querySelectorAll('.reviews-filter-pills .filter-pill');

    if (productSelect) {
      productSelect.innerHTML = state.products.map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`).join('');
    }

    if (revTipo && productGroup) {
      revTipo.addEventListener('change', () => {
        productGroup.classList.toggle('hidden', revTipo.value !== 'producto');
      });
    }

    starBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.value);
        state.selectedReviewStars = val;
        if (starHiddenInput) starHiddenInput.value = val;
        starBtns.forEach(b => b.classList.toggle('active', Number(b.dataset.value) <= val));
      });
    });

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
          productName,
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
        showToast('Gracias por compartir tu reseña.', 'success');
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

    const total = state.reviews.length;
    const avg = total > 0
      ? (state.reviews.reduce((acc, r) => acc + r.rating, 0) / total).toFixed(1)
      : '5.0';

    if (avgScoreEl) avgScoreEl.textContent = avg;
    if (avgStarsEl) {
      const rounded = Math.round(Number(avg));
      avgStarsEl.innerHTML = Array.from({ length: rounded }, () => '<i data-lucide="star" style="fill:var(--color-gold);"></i>').join('');
    }
    if (totalCountEl) totalCountEl.textContent = `Basado en ${total} opiniones verificadas`;

    const filtered = state.selectedReviewFilter === 'all'
      ? state.reviews
      : state.reviews.filter(r => r.type === state.selectedReviewFilter);

    if (filtered.length === 0) {
      feed.innerHTML = '<div style="text-align:center; padding:2rem; color:var(--text-muted);">No hay reseñas en esta categoría aún.</div>';
      refreshIcons();
      return;
    }

    feed.innerHTML = filtered.map(rev => {
      const iconName = rev.type === 'local' ? 'store' : rev.type === 'delivery' ? 'bike' : 'utensils';
      const typeLabel = rev.type === 'local'
        ? 'Experiencia en Salón'
        : rev.type === 'delivery'
          ? 'Delivery & Empaque'
          : `Plato: ${rev.productName || 'Especial'}`;
      const initials = rev.author.substring(0, 2).toUpperCase();
      const starsHtml = Array.from({ length: rev.rating }, () => '<i data-lucide="star"></i>').join('');

      return `
        <div class="review-card-item">
          <div class="rci-header">
            <div class="rci-author-group">
              <div class="rci-avatar">${escapeHtml(initials)}</div>
              <div>
                <span class="rci-author-name">${escapeHtml(rev.author)}</span>
                <div class="rci-date">${escapeHtml(rev.date)} &bull; Verificado</div>
              </div>
            </div>
            <div class="rci-stars">${starsHtml}</div>
          </div>
          <span class="rci-tag"><i data-lucide="${iconName}"></i> ${escapeHtml(typeLabel)}</span>
          <p class="rci-text">"${escapeHtml(rev.comment)}"</p>
        </div>
      `;
    }).join('');

    refreshIcons();
  }

  // --------------------------------------------------------------------------
  // 13. PANEL INTERNO: CAJA, COCINA (KDS), CARTA & CONFIGURACIÓN
  // --------------------------------------------------------------------------
  function parseVariantsInput(str) {
    if (!str || !str.trim()) return null;
    const parts = str.split(',').map(chunk => chunk.trim()).filter(Boolean);
    const parsed = [];
    for (const part of parts) {
      const [label, priceRaw] = part.split(':').map(s => s.trim());
      const price = Number(priceRaw);
      if (label && !Number.isNaN(price) && price > 0) {
        parsed.push({ label, price });
      }
    }
    return parsed.length > 0 ? parsed : null;
  }

  function formatVariantsInput(variants) {
    if (!variants || variants.length === 0) return '';
    return variants.map(v => `${v.label}:${Number(v.price).toFixed(2)}`).join(', ');
  }

  function initAdminModule() {
    const pinForm = document.getElementById('adminPinForm');
    const deliveryForm = document.getElementById('deliveryConfigForm');
    const hoursForm = document.getElementById('hoursConfigForm');
    const productForm = document.getElementById('adminProductForm');

    const tabBtns = document.querySelectorAll('.admin-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tabId = btn.dataset.tab;
        document.querySelectorAll('.admin-tab-pane').forEach(p => p.classList.remove('active'));
        const activePane = document.getElementById(`pane-${tabId}`);
        if (activePane) activePane.classList.add('active');
        renderAdminDashboard();
      });
    });

    // Filtros en Caja
    document.querySelectorAll('#cajaFilterPills .filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#cajaFilterPills .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.cajaFilter = pill.dataset.cajaFilter;
        renderCajaOrdersTable();
      });
    });

    const refreshOrdersBtn = document.getElementById('refreshOrdersBtn');
    if (refreshOrdersBtn) {
      refreshOrdersBtn.addEventListener('click', () => {
        state.orders = loadStorage(STORAGE_KEYS.ORDERS, state.orders);
        renderAdminDashboard();
        showToast('Lista de pedidos actualizada.', 'normal');
      });
    }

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
          showToast('Acceso concedido al panel operativo.', 'success');
        } else {
          if (errorMsg) errorMsg.classList.remove('hidden');
          pinInput.value = '';
          pinInput.focus();
        }
      });
    }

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
        state.config.whatsappNumber = document.getElementById('cfgWhatsappNumber').value.trim();
        const newPin = document.getElementById('cfgAdminPin').value.trim();
        if (/^\d{4}$/.test(newPin)) {
          state.config.adminPin = newPin;
        }

        saveStorage(STORAGE_KEYS.CONFIG, state.config);
        updateDeliveryCostCalculation();
        showToast('Configuración guardada correctamente.', 'success');
      });
    }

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
        showToast('Horarios y disponibilidad actualizados.', 'success');
      });
    }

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

    if (productForm) {
      productForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('editProductId').value;
        const name = document.getElementById('pName').value.trim();
        const category = document.getElementById('pCategory').value;
        const price = Number(document.getElementById('pPrice').value);
        const tag = document.getElementById('pTag').value.trim();
        const variants = parseVariantsInput(document.getElementById('pVariantsInput').value);
        const desc = document.getElementById('pDesc').value.trim();
        const image = document.getElementById('pImage').value.trim() || CATEGORY_IMAGES[category] || CATEGORY_IMAGES.parrillas;

        if (editId) {
          const index = state.products.findIndex(p => p.id === editId);
          if (index > -1) {
            state.products[index] = {
              ...state.products[index],
              name,
              category,
              price: variants ? variants[0].price : price,
              variants,
              tag,
              description: desc,
              image
            };
            showToast(`Plato "${name}" actualizado.`, 'success');
          }
        } else {
          state.products.unshift({
            id: 'p-' + Date.now(),
            name,
            category,
            price: variants ? variants[0].price : price,
            variants,
            tag,
            description: desc,
            image,
            active: true
          });
          showToast(`Plato "${name}" agregado a la carta.`, 'success');
        }

        saveStorage(STORAGE_KEYS.PRODUCTS, state.products);
        if (prodModal) prodModal.classList.remove('active');
        renderMenuProducts();
        renderAdminProductsTable();
      });
    }

    const btnReset = document.getElementById('btnResetDefaultMenu');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (confirm('¿Restablecer toda la carta a los 115 platos oficiales de Vendetta?')) {
          state.products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
          saveStorage(STORAGE_KEYS.PRODUCTS, state.products);
          renderMenuProducts();
          renderAdminProductsTable();
          showToast('Carta oficial de Vendetta restablecida.', 'normal');
        }
      });
    }
  }

  function openAdminPinPrompt() {
    const pinModal = document.getElementById('adminPinModal');
    const pinInput = document.getElementById('adminPinInput');
    const errorMsg = document.getElementById('pinErrorMsg');
    if (errorMsg) errorMsg.classList.add('hidden');
    if (pinModal) {
      pinModal.classList.add('active');
      if (pinInput) {
        pinInput.value = '';
        setTimeout(() => pinInput.focus(), 120);
      }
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

    document.querySelectorAll('.client-nav .nav-link').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === 'menu');
    });
    toggleClientSections('menu');
  }

  function populateAdminFormInputs() {
    const map = {
      cfgRestaurantName: state.config.restaurantName,
      cfgRestaurantAddress: state.config.restaurantAddress,
      cfgLat: state.config.restaurantLat,
      cfgLng: state.config.restaurantLng,
      cfgCostPerKm: state.config.costPerKm,
      cfgMinDeliveryCost: state.config.minDeliveryCost,
      cfgMaxDistanceKm: state.config.maxDistanceKm,
      cfgWhatsappNumber: state.config.whatsappNumber,
      cfgAdminPin: state.config.adminPin,
      cfgDeliveryOpen: state.config.deliveryOpen,
      cfgDeliveryClose: state.config.deliveryClose,
      cfgPickupOpen: state.config.pickupOpen,
      cfgPickupClose: state.config.pickupClose
    };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    });
    const fClosed = document.getElementById('cfgForceClosed');
    if (fClosed) fClosed.checked = Boolean(state.config.forceClosed);
  }

  function renderAdminDashboard() {
    const totalIncome = state.orders.reduce((sum, o) => sum + (o.status !== 'cancelado' ? o.total : 0), 0);
    const kitchenCount = state.orders.filter(o => o.status === 'en_cocina').length;
    const pendingCajaCount = state.orders.filter(o => o.status === 'enviado' || o.status === 'listo').length;

    const miEl = document.getElementById('metricTotalIncome');
    const mkEl = document.getElementById('metricKitchenOrders');
    const moEl = document.getElementById('metricTotalOrders');
    const mrEl = document.getElementById('metricTotalReservations');

    if (miEl) miEl.textContent = formatMoney(totalIncome);
    if (mkEl) mkEl.textContent = kitchenCount;
    if (moEl) moEl.textContent = state.orders.length;
    if (mrEl) mrEl.textContent = state.reservations.length;

    const badgeCaja = document.getElementById('badgeCajaCount');
    const badgeCocina = document.getElementById('badgeCocinaCount');
    if (badgeCaja) {
      badgeCaja.textContent = pendingCajaCount;
      badgeCaja.classList.toggle('hidden', pendingCajaCount === 0);
    }
    if (badgeCocina) {
      badgeCocina.textContent = kitchenCount;
      badgeCocina.classList.toggle('hidden', kitchenCount === 0);
    }

    renderCajaOrdersTable();
    renderKitchenKDS();
    renderAdminProductsTable();
    renderAdminReservationsTable();
    refreshIcons();
  }

  function renderCajaOrdersTable() {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;

    let filtered = state.orders;
    if (state.cajaFilter === 'finalizados') {
      filtered = state.orders.filter(o => o.status === 'en_camino' || o.status === 'entregado' || o.status === 'cancelado');
    } else if (state.cajaFilter !== 'all') {
      filtered = state.orders.filter(o => o.status === state.cajaFilter);
    }

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color:var(--text-muted); padding:2rem;">No hay pedidos en esta vista.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(o => {
      const statusInfo = getOrderStatusInfo(o);
      const itemsBrief = o.items.map(i => `${i.qty}x ${i.name}${i.variant ? ` (${i.variant})` : ''}`).join(', ');
      const modalityBadge = o.fulfillmentType === 'mesa'
        ? `<span class="kds-modality-pill mesa">MESA ${escapeHtml(o.tableNumber)}</span>`
        : o.fulfillmentType === 'delivery'
          ? '<span class="kds-modality-pill delivery">DELIVERY</span>'
          : '<span class="kds-modality-pill pickup">RECOJO</span>';

      let actionButtons = '';
      if (o.status === 'enviado') {
        actionButtons = `
          <button class="btn-primary btn-sm" onclick="window.VendettaApp.setOrderStatus('${o.id}', 'en_cocina')">
            Aceptar y Enviar a Cocina
          </button>
          <button class="btn-danger-outline btn-sm" onclick="window.VendettaApp.setOrderStatus('${o.id}', 'cancelado')">
            Cancelar
          </button>
        `;
      } else if (o.status === 'en_cocina') {
        actionButtons = `<span style="font-size:0.78rem; color:var(--text-secondary);">Preparándose en Cocina...</span>`;
      } else if (o.status === 'listo') {
        if (o.fulfillmentType === 'delivery') {
          actionButtons = `
            <button class="btn-success" onclick="window.VendettaApp.setOrderStatus('${o.id}', 'en_camino')">
              Despachar Delivery
            </button>
          `;
        } else {
          actionButtons = `
            <button class="btn-success" onclick="window.VendettaApp.setOrderStatus('${o.id}', 'entregado')">
              Marcar Servido / Entregado
            </button>
          `;
        }
      } else if (o.status === 'en_camino') {
        actionButtons = `
          <button class="btn-success" onclick="window.VendettaApp.setOrderStatus('${o.id}', 'entregado')">
            Confirmar Entrega
          </button>
        `;
      } else {
        actionButtons = `
          <button class="btn-text-danger" onclick="window.VendettaApp.deleteOrder('${o.id}')" title="Eliminar registro">
            Eliminar
          </button>
        `;
      }

      return `
        <tr>
          <td><strong>#${o.id}</strong><br><small style="color:var(--text-muted);">${escapeHtml(o.date)}</small></td>
          <td>${escapeHtml(o.customerName)}<br><small style="color:var(--text-secondary);">${escapeHtml(o.customerPhone)}</small></td>
          <td>${modalityBadge}<br><small style="color:var(--text-muted);">${escapeHtml(o.address)}</small></td>
          <td style="max-width:240px;" title="${escapeHtml(itemsBrief)}">
            <div>${escapeHtml(itemsBrief)}</div>
            ${o.notes ? `<small style="color:var(--color-gold);">Nota: ${escapeHtml(o.notes)}</small>` : ''}
          </td>
          <td>
            ${o.fulfillmentType === 'delivery' ? `${o.distanceKm} km (${formatMoney(o.deliveryCost)})` : 'Sin envío'}
            <br><small style="color:var(--text-muted);">${escapeHtml(o.paymentMethod.toUpperCase())}</small>
          </td>
          <td><strong class="text-gold">${formatMoney(o.total)}</strong></td>
          <td><span class="status-badge ${statusInfo.badgeClass}">${escapeHtml(statusInfo.label)}</span></td>
          <td><div class="caja-actions-cell">${actionButtons}</div></td>
        </tr>
      `;
    }).join('');
  }

  function renderKitchenKDS() {
    const kdsGrid = document.getElementById('kdsGrid');
    if (!kdsGrid) return;

    const kitchenOrders = state.orders.filter(o => o.status === 'en_cocina');

    if (kitchenOrders.length === 0) {
      kdsGrid.innerHTML = `
        <div class="kds-empty-state">
          <i data-lucide="check-circle-2" style="width:40px; height:40px; color:var(--color-success-light); margin-bottom:0.65rem;"></i>
          <h4>Sin comandas pendientes en Cocina</h4>
          <p>Cuando Caja acepte un pedido entrante aparecerá aquí automáticamente.</p>
        </div>
      `;
      refreshIcons();
      return;
    }

    kdsGrid.innerHTML = kitchenOrders.map(o => {
      const modClass = o.fulfillmentType === 'mesa' ? 'mesa' : o.fulfillmentType === 'delivery' ? 'delivery' : 'pickup';
      const modText = getModalityLabel(o);

      return `
        <article class="kds-ticket-card">
          <div class="kds-ticket-header">
            <div>
              <div class="kds-order-id">#${o.id}</div>
              <div class="kds-order-time">${escapeHtml(o.date)}</div>
            </div>
            <span class="kds-modality-pill ${modClass}">${escapeHtml(modText)}</span>
          </div>

          <div class="kds-customer-line">
            Cliente: <strong>${escapeHtml(o.customerName)}</strong>
          </div>

          <div class="kds-items-list">
            ${o.items.map(item => `
              <div class="kds-item-row">
                <span class="kds-item-qty">${item.qty}</span>
                <div>
                  <span class="kds-item-name">${escapeHtml(item.name)}</span>
                  ${item.variant ? `<span class="kds-item-variant">Opción: ${escapeHtml(item.variant)}</span>` : ''}
                </div>
              </div>
            `).join('')}
          </div>

          ${o.notes ? `<div class="kds-notes-box"><strong>Nota del cliente:</strong> ${escapeHtml(o.notes)}</div>` : ''}

          <button class="btn-kds-ready" onclick="window.VendettaApp.setOrderStatus('${o.id}', 'listo')">
            <i data-lucide="check-check"></i>
            <span>Marcar como Listo</span>
          </button>
        </article>
      `;
    }).join('');

    refreshIcons();
  }

  function renderAdminProductsTable() {
    const tbody = document.getElementById('adminProductsTableBody');
    if (!tbody) return;

    tbody.innerHTML = state.products.map(p => {
      const priceText = p.variants && p.variants.length > 0
        ? p.variants.map(v => `${v.label}: ${formatMoney(v.price)}`).join(' | ')
        : formatMoney(p.price);

      return `
        <tr>
          <td><img src="${escapeHtml(p.image)}" onerror="this.src='${FALLBACK_IMAGE}'" alt="${escapeHtml(p.name)}" style="width:44px;height:44px;border-radius:6px;object-fit:cover;"></td>
          <td>
            <strong>${escapeHtml(p.name)}</strong>
            ${p.variants ? `<br><small style="color:var(--color-gold);">${p.variants.length} variantes</small>` : ''}
            <br><small style="color:var(--text-muted);">${escapeHtml(p.description.substring(0, 48))}...</small>
          </td>
          <td><span>${escapeHtml(p.category)}</span></td>
          <td style="max-width:210px;"><strong style="font-size:0.78rem;">${escapeHtml(priceText)}</strong></td>
          <td>
            <button class="status-badge ${p.active ? 'status-entregado' : 'status-cancelado'}" onclick="window.VendettaApp.toggleProductActive('${p.id}')">
              ${p.active ? 'Disponible' : 'Agotado'}
            </button>
          </td>
          <td>
            <div style="display:flex; gap:6px;">
              <button class="btn-sm btn-outline" onclick="window.VendettaApp.editProduct('${p.id}')" aria-label="Editar"><i data-lucide="pencil" style="width:14px;height:14px;"></i></button>
              <button class="btn-sm btn-danger-outline" onclick="window.VendettaApp.deleteProduct('${p.id}')" aria-label="Eliminar"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    refreshIcons();
  }

  function renderAdminReservationsTable() {
    const tbody = document.getElementById('reservationsTableBody');
    if (!tbody) return;

    if (state.reservations.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color:var(--text-muted); padding:2rem;">No hay reservas registradas.</td></tr>';
      return;
    }

    tbody.innerHTML = state.reservations.map(r => `
      <tr>
        <td><strong>#${r.id}</strong></td>
        <td>${escapeHtml(r.nombre)}</td>
        <td>${escapeHtml(r.telefono)}</td>
        <td>${escapeHtml(r.fecha)} &bull; <strong>${escapeHtml(r.hora)}</strong></td>
        <td>${escapeHtml(r.personas)} personas</td>
        <td>${escapeHtml(r.ocasion)}<br><small style="color:var(--text-muted);">${escapeHtml(r.notas)}</small></td>
        <td><span class="status-badge ${r.estado === 'confirmada' ? 'status-entregado' : 'status-cancelado'}">${escapeHtml(r.estado)}</span></td>
        <td>
          <button class="btn-sm btn-danger-outline" onclick="window.VendettaApp.deleteReservation('${r.id}')">Cancelar</button>
        </td>
      </tr>
    `).join('');
  }

  // --------------------------------------------------------------------------
  // 14. NAVEGACIÓN & PROMOCIONES
  // --------------------------------------------------------------------------
  function toggleClientSections(targetView) {
    const menuSec = document.getElementById('menuSection');
    const heroSec = document.querySelector('.hero-section');
    const menuCtrl = document.getElementById('menuControlBar');
    const reservasSec = document.getElementById('reservasSection');
    const resenasSec = document.getElementById('resenasSection');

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

  function initPromoModalAndTimer() {
    const promoModal = document.getElementById('offersModal');
    const closePromoBtn = document.getElementById('closeOffersModal');
    const claimHeroBtn = document.getElementById('claimHeroPromoBtn');
    const claimModalBtn = document.getElementById('claimPromoModalBtn');

    if (claimHeroBtn) {
      claimHeroBtn.addEventListener('click', () => {
        addToCart('p-2', 1); // Parrilla Power
        const drawerBackdrop = document.getElementById('cartDrawerBackdrop');
        if (drawerBackdrop) drawerBackdrop.classList.add('active');
      });
    }

    if (claimModalBtn) {
      claimModalBtn.addEventListener('click', () => {
        addToCart('p-3', 1); // Promo Pizza
        if (promoModal) promoModal.classList.remove('active');
        const drawerBackdrop = document.getElementById('cartDrawerBackdrop');
        if (drawerBackdrop) drawerBackdrop.classList.add('active');
      });
    }

    if (closePromoBtn && promoModal) {
      closePromoBtn.addEventListener('click', () => promoModal.classList.remove('active'));
    }

    const hasSeenPromo = sessionStorage.getItem(STORAGE_KEYS.PROMO_SHOWN);
    if (!hasSeenPromo && promoModal) {
      setTimeout(() => {
        promoModal.classList.add('active');
        sessionStorage.setItem(STORAGE_KEYS.PROMO_SHOWN, 'true');
      }, 1200);
    }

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
  // 15. EVENT LISTENERS & ACCESO SECRETO ADMIN
  // --------------------------------------------------------------------------
  function initEventListeners() {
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
      closeCartDrawerBtn.addEventListener('click', () => cartDrawerBackdrop.classList.remove('active'));
    }
    if (cartDrawerBackdrop) {
      cartDrawerBackdrop.addEventListener('click', (e) => {
        if (e.target === cartDrawerBackdrop) cartDrawerBackdrop.classList.remove('active');
      });
    }
    if (btnClearCart) btnClearCart.addEventListener('click', clearCart);
    if (btnGoToCheckout) btnGoToCheckout.addEventListener('click', openCheckout);

    const closeCheckoutBtn = document.getElementById('closeCheckoutModal');
    const checkoutModal = document.getElementById('checkoutModal');
    if (closeCheckoutBtn && checkoutModal) {
      closeCheckoutBtn.addEventListener('click', () => checkoutModal.classList.remove('active'));
    }

    const btnCloseReceipt = document.getElementById('btnCloseReceiptBtn');
    const receiptModal = document.getElementById('receiptModal');
    if (btnCloseReceipt && receiptModal) {
      btnCloseReceipt.addEventListener('click', () => receiptModal.classList.remove('active'));
    }

    const btnOpenLiveTrackingFromReceipt = document.getElementById('btnOpenLiveTrackingFromReceipt');
    if (btnOpenLiveTrackingFromReceipt) {
      btnOpenLiveTrackingFromReceipt.addEventListener('click', () => {
        if (receiptModal) receiptModal.classList.remove('active');
        openLiveTracking();
      });
    }

    // Seguimiento en vivo
    const trackHeaderBtn = document.getElementById('trackOrderHeaderBtn');
    const floatingTrackBtn = document.getElementById('floatingTrackOrderBtn');
    const closeTrackingBtn = document.getElementById('closeTrackingModal');
    const trackingModal = document.getElementById('trackingModal');
    const btnRefreshTracking = document.getElementById('btnRefreshTracking');
    const btnDismissTracking = document.getElementById('btnDismissTracking');

    if (trackHeaderBtn) trackHeaderBtn.addEventListener('click', openLiveTracking);
    if (floatingTrackBtn) floatingTrackBtn.addEventListener('click', openLiveTracking);
    if (closeTrackingBtn && trackingModal) {
      closeTrackingBtn.addEventListener('click', () => trackingModal.classList.remove('active'));
    }
    if (btnRefreshTracking) {
      btnRefreshTracking.addEventListener('click', () => {
        state.orders = loadStorage(STORAGE_KEYS.ORDERS, state.orders);
        renderTrackingModal();
        updateActiveTrackingIndicators();
        showToast('Estado del pedido actualizado.', 'normal');
      });
    }
    if (btnDismissTracking) {
      btnDismissTracking.addEventListener('click', () => {
        state.activeOrderId = null;
        saveStorage(STORAGE_KEYS.ACTIVE_ORDER_ID, null);
        if (trackingModal) trackingModal.classList.remove('active');
        updateActiveTrackingIndicators();
      });
    }

    // Checkout form & fulfillment options
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) checkoutForm.addEventListener('submit', handleCheckoutSubmit);

    const optDelivery = document.getElementById('optionDelivery');
    const optPickup = document.getElementById('optionPickup');
    const optMesa = document.getElementById('optionMesa');
    if (optDelivery) optDelivery.addEventListener('click', () => setFulfillmentMode('delivery'));
    if (optPickup) optPickup.addEventListener('click', () => setFulfillmentMode('pickup'));
    if (optMesa) optMesa.addEventListener('click', () => setFulfillmentMode('mesa'));

    const pmOptions = document.querySelectorAll('.pm-option');
    pmOptions.forEach(opt => {
      opt.addEventListener('click', () => {
        pmOptions.forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        state.selectedPaymentMethod = opt.querySelector('input').value;
      });
    });

    const btnGeolocate = document.getElementById('btnGeolocate');
    if (btnGeolocate) btnGeolocate.addEventListener('click', triggerGeolocation);

    const districtSelect = document.getElementById('districtPresetsSelect');
    if (districtSelect) {
      districtSelect.addEventListener('change', (e) => {
        if (!e.target.value) return;
        const [lat, lng, name] = e.target.value.split(',');
        state.clientCoords = { lat: Number(lat), lng: Number(lng) };
        const coordsVal = document.getElementById('coordsValue');
        const badge = document.getElementById('geoAccuracyBadge');
        if (coordsVal) coordsVal.textContent = `Lat: ${Number(lat).toFixed(4)}, Lng: ${Number(lng).toFixed(4)}`;
        if (badge) badge.textContent = `Zona: ${name}`;
        updateDeliveryCostCalculation();
        showToast(`Coordenadas asignadas para ${name}`, 'normal');
      });
    }

    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        if (clearSearchBtn) clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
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

    document.querySelectorAll('.footer-col a[data-view]').forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const view = a.dataset.view;
        switchToClientView();
        clientNavLinks.forEach(l => l.classList.toggle('active', l.dataset.view === view));
        toggleClientSections(view);
      });
    });

    // --- ACCESO SECRETO AL PANEL ADMIN ---
    // 1. 5 clics/toques rápidos en menos de 2.5 segundos sobre el logo
    const logoBtn = document.getElementById('brandLogoBtn');
    if (logoBtn) {
      logoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const now = Date.now();
        state.secretLogoClicks = state.secretLogoClicks.filter(ts => now - ts < 2500);
        state.secretLogoClicks.push(now);

        if (state.secretLogoClicks.length >= 5) {
          state.secretLogoClicks = [];
          openAdminPinPrompt();
          return;
        }
        switchToClientView();
      });
    }

    // 2. Atajo de teclado Ctrl + Shift + A
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        openAdminPinPrompt();
      }
    });

    const closePinModal = document.getElementById('closePinModal');
    const pinModal = document.getElementById('adminPinModal');
    const exitAdminBtn = document.getElementById('exitAdminBtn');
    if (closePinModal && pinModal) {
      closePinModal.addEventListener('click', () => pinModal.classList.remove('active'));
    }
    if (exitAdminBtn) {
      exitAdminBtn.addEventListener('click', switchToClientView);
    }

    // Sincronización en tiempo real entre pestañas (Caja/Cocina <-> Cliente)
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.ORDERS) {
        state.orders = loadStorage(STORAGE_KEYS.ORDERS, state.orders);
        updateActiveTrackingIndicators();
        if (state.currentView === 'admin') renderAdminDashboard();
      }
      if (e.key === STORAGE_KEYS.PRODUCTS) {
        state.products = loadStorage(STORAGE_KEYS.PRODUCTS, state.products);
        renderMenuProducts();
        if (state.currentView === 'admin') renderAdminProductsTable();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 16. SOPORTE QR EN MESA (?mesa=X)
  // --------------------------------------------------------------------------
  function checkQrTableParam() {
    try {
      const params = new URLSearchParams(window.location.search);
      const mesa = params.get('mesa');
      if (mesa) {
        const tableNum = parseInt(mesa, 10);
        if (tableNum >= 1 && tableNum <= 20) {
          state.fulfillmentMode = 'mesa';
          const select = document.getElementById('orderTableNumber');
          if (select) select.value = String(tableNum);
          showToast(`Mesa ${tableNum} detectada automáticamente.`, 'success');
        }
      }
    } catch (e) {
      // Ignorar si URLSearchParams falla
    }
  }

  // --------------------------------------------------------------------------
  // 17. API PÚBLICA EN WINDOW
  // --------------------------------------------------------------------------
  window.VendettaApp = {
    selectVariant: (productId, variantIndex) => {
      state.selectedVariants[productId] = variantIndex;
      renderMenuProducts();
    },
    addProductActive: (productId) => addToCart(productId, 1),
    incrementCartKey: (cartKey) => changeCartByKey(cartKey, 1),
    decrementCartKey: (cartKey) => changeCartByKey(cartKey, -1),

    setOrderStatus: (orderId, newStatus) => {
      const order = state.orders.find(o => o.id === orderId);
      if (order) {
        order.status = newStatus;
        saveStorage(STORAGE_KEYS.ORDERS, state.orders);
        renderAdminDashboard();
        updateActiveTrackingIndicators();
        const info = getOrderStatusInfo(order);
        showToast(`Pedido #${orderId} actualizado: ${info.label}`, 'success');
      }
    },
    deleteOrder: (orderId) => {
      if (confirm(`¿Eliminar permanentemente el registro del pedido #${orderId}?`)) {
        state.orders = state.orders.filter(o => o.id !== orderId);
        saveStorage(STORAGE_KEYS.ORDERS, state.orders);
        renderAdminDashboard();
        updateActiveTrackingIndicators();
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
        document.getElementById('pVariantsInput').value = formatVariantsInput(p.variants);
        document.getElementById('pDesc').value = p.description;
        document.getElementById('pImage').value = p.image;
        prodModal.classList.add('active');
      }
    },
    deleteProduct: (productId) => {
      const p = state.products.find(prod => prod.id === productId);
      if (confirm(`¿Eliminar el plato "${p ? p.name : ''}" de la carta?`)) {
        state.products = state.products.filter(prod => prod.id !== productId);
        saveStorage(STORAGE_KEYS.PRODUCTS, state.products);
        renderAdminProductsTable();
        renderMenuProducts();
        showToast('Plato eliminado.', 'normal');
      }
    },
    deleteReservation: (resId) => {
      if (confirm(`¿Cancelar la reserva #${resId}?`)) {
        state.reservations = state.reservations.filter(r => r.id !== resId);
        saveStorage(STORAGE_KEYS.RESERVATIONS, state.reservations);
        renderAdminReservationsTable();
        showToast('Reserva cancelada.', 'normal');
      }
    }
  };

  // --------------------------------------------------------------------------
  // 18. BOOTSTRAP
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
    checkQrTableParam();
    updateDeliveryCostCalculation();
    updateActiveTrackingIndicators();
    refreshIcons();

    setInterval(updateStoreStatusHeader, 60000);
    setInterval(() => {
      const latestOrders = loadStorage(STORAGE_KEYS.ORDERS, null);
      if (latestOrders && JSON.stringify(latestOrders) !== JSON.stringify(state.orders)) {
        state.orders = latestOrders;
        updateActiveTrackingIndicators();
        if (state.currentView === 'admin') renderAdminDashboard();
      }
    }, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
