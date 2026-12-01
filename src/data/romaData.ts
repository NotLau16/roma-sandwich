// Única fuente de verdad: productos, precios, horarios y contacto.
// price en null = sin precio publicado (se consulta presupuesto por WhatsApp). Valores en ARS.

export const siteUrl = "https://www.romasandwich.com.ar";

export const business = {
  name: "Roma Sandwich",
  handle: "@roma.sandwich",
  instagram: "https://www.instagram.com/roma.sandwich/",
  phone: "5493517526818",
  phoneDisplay: "+54 9 3517 52-6818",
  address: "Montevideo 712, X5000AXJ Córdoba, Argentina",
  placeId: "ChIJH0DMq5OjMpQRIxv_lN0FgqE",
  mapsEmbed: "https://www.google.com/maps?q=Montevideo+712,+X5000AXJ+C%C3%B3rdoba,+Argentina&output=embed",
  mapsLink:
    "https://www.google.com/maps/dir/?api=1&destination=Montevideo+712,+X5000AXJ+C%C3%B3rdoba,+Argentina&destination_place_id=ChIJH0DMq5OjMpQRIxv_lN0FgqE",
  mapsProfile:
    "https://www.google.com/maps/search/?api=1&query=Montevideo+712,+X5000AXJ+C%C3%B3rdoba,+Argentina&query_place_id=ChIJH0DMq5OjMpQRIxv_lN0FgqE",
  googleReviewUrl:
    "https://search.google.com/local/writereview?placeid=ChIJH0DMq5OjMpQRIxv_lN0FgqE",
  tagline: "Sandwichería y fábrica de sándwiches de miga, y mucho más. Todo elaborado con productos de calidad y, sobre todo, con mucho amor.",
};

// Editá acá los horarios (se muestran tal cual en la web).
export const hours = {
  note: "Escribinos por WhatsApp para pedidos programados y entregas en Córdoba.",
  rows: [
    { day: "Lunes a sábados", time: "9:00 a 21:00 hs" },
    { day: "Domingos y feriados", time: "Cerrado" },
  ],
  delivery: "Retiro por Montevideo 712 y envíos en Córdoba, a coordinar por WhatsApp.",
};

export type MigaItem = { name: string; price: number | null };
export type MigaGroup = { category: string; items: MigaItem[] };

export const migaPresentations = [
  { label: "1 combo (3 unidades)", shortLabel: "1 combo (3 uni)", combos: 1 },
  { label: "2 combos (6 unidades)", shortLabel: "2 combos (6 uni)", combos: 2 },
  { label: "4 combos (12 unidades)", shortLabel: "4 combos (12 uni)", combos: 4 },
  { label: "8 combos (24 unidades)", shortLabel: "8 combos (24 uni)", combos: 8 },
] as const;

export const migaNote = "Presentación en combos de 3 unidades según variedad base y combinaciones.";

type MigaTierPrices = {
  simple: number; // Queso, Verduras, Pickles
  medium: number; // Ananá, Palmito con Salsa Golf
  corn?: number; // Choclo (si difiere de medium)
  rkChamp?: number; // Roquefort, Champiñón (si difiere de medium)
  trio: number; // Morrones/Huevo/Aceituna, Rúcula/Huevo/Tomate
  cheeseArugula?: number; // Queso y Rúcula (si difiere de trio)
  cherry: number; // Ananá y Cereza
};

const miga12 = (base: string, p: MigaTierPrices): MigaItem[] => {
  const corn = p.corn ?? p.medium;
  const rkChamp = p.rkChamp ?? p.medium;
  const cheeseArugula = p.cheeseArugula ?? p.trio;

  return [
    { name: `${base} y Queso`, price: p.simple },
    { name: `${base} y Verduras`, price: p.simple },
    { name: `${base} y Pickles`, price: p.simple },
    { name: `${base} y Choclo`, price: corn },
    { name: `${base}, Morrones, Huevo y Aceituna`, price: p.trio },
    { name: `${base} y Ananá`, price: p.medium },
    { name: `${base} y Palmito con Salsa Golf`, price: p.medium },
    { name: `${base}, Rúcula, Huevo y Tomate`, price: p.trio },
    { name: `${base}, Queso y Rúcula`, price: cheeseArugula },
    { name: `${base}, Ananá y Cereza`, price: p.cherry },
    { name: `${base} y Roquefort`, price: rkChamp },
    { name: `${base} y Champiñón`, price: rkChamp },
  ];
};

export const migaGroups: MigaGroup[] = [
  {
    category: "Jamón Cocido",
    items: miga12("Jamón Cocido", { simple: 7500, medium: 10500, trio: 11100, cherry: 12300 }),
  },
  {
    category: "Paleta",
    items: miga12("Paleta", {
      simple: 6300,
      corn: 8700,
      medium: 10800,
      rkChamp: 9000,
      trio: 10800,
      cheeseArugula: 10500,
      cherry: 11700,
    }),
  },
  {
    category: "Salame",
    items: miga12("Salame", { simple: 7200, medium: 9900, trio: 10800, cherry: 12300 }),
  },
  {
    category: "Ternera",
    items: miga12("Ternera", { simple: 11700, medium: 13800, trio: 14700, cherry: 16200 }),
  },
  {
    category: "Pollo",
    items: miga12("Pollo", { simple: 11700, medium: 13800, trio: 14700, cherry: 16200 }),
  },
  {
    category: "Bondiola",
    items: miga12("Bondiola", { simple: 11400, medium: 13800, trio: 14700, cherry: 16200 }),
  },
  {
    category: "Jamón Crudo",
    items: miga12("Jamón Crudo", { simple: 11400, medium: 13800, trio: 14700, cherry: 16200 }),
  },
  {
    category: "Lomo Horneado",
    items: miga12("Lomo Horneado", { simple: 11400, medium: 13800, trio: 14700, cherry: 16200 }),
  },
  {
    category: "Vegetarianos",
    items: [
      { name: "Doble Queso", price: 7800 },
      { name: "Queso y Verduras", price: 7200 },
      { name: "Queso y Pickles", price: 7200 },
      { name: "Queso y Choclo", price: 9900 },
      { name: "Queso, Morrones, Huevo y Aceituna", price: 10800 },
      { name: "Queso, Rúcula, Huevo y Tomate", price: 10800 },
      { name: "Queso y Ananá", price: 9900 },
      { name: "Queso, Ananá y Cereza", price: 12300 },
      { name: "Queso y Roquefort", price: 9900 },
      { name: "Queso Roquefort y una Verdura a elección", price: 10800 },
    ],
  },
  {
    category: "Atún",
    items: [
      { name: "Atún y Queso", price: 11400 },
      { name: "Atún y Verduras", price: 11400 },
      { name: "Atún y Pickles", price: 11400 },
      { name: "Atún, Pickles y dos Verduras a elección", price: 12300 },
      { name: "Atún, Morrones, Huevo y Aceituna", price: 14700 },
      { name: "Atún, Queso, Huevo y Tomate", price: 14700 },
      { name: "Queso, Rúcula, Huevo y Tomate (Línea Atún)", price: 14700 },
    ],
  },
];

export type Plan = { name: string; serves: string; detail: string; price: number | null };
export const picadas: Plan[] = [
  { name: "Picada para 4", serves: "4 personas", detail: "Fiambres, quesos y acompañamientos de la casa.", price: null },
  { name: "Picada para 6", serves: "6 personas", detail: "Más variedad de fiambres y quesos, con acompañamientos.", price: null },
  { name: "Picada para 8", serves: "8 personas", detail: "Tabla grande para mesas compartidas.", price: null },
];

export type TortaSize = { label: string; serves: string; price: number };
export type TortaVariety = {
  id: string;
  name: string;
  badge: string;
  detail: string;
  sizes: TortaSize[];
};

export const tortasVarieties: TortaVariety[] = [
  {
    id: "comun",
    name: "Torta Salada Común",
    badge: "Decoración personalizada",
    detail: "Jamón y queso.",
    sizes: [
      { label: "Chica", serves: "6 a 8 personas", price: 45000 },
      { label: "Mediana", serves: "12 personas", price: 65000 },
      { label: "Grande", serves: "24 personas", price: 85000 },
    ],
  },
  {
    id: "especial",
    name: "Torta Salada Especial",
    badge: "Decoración personalizada",
    detail: "Fiambres a elección.",
    sizes: [
      { label: "Chica", serves: "6 a 8 personas", price: 60000 },
      { label: "Mediana", serves: "12 personas", price: 80000 },
      { label: "Grande", serves: "24 personas", price: 100000 },
    ],
  },
];

export const migaIndividualNote =
  "Venta por unidad individual. Disponible únicamente para retirar en nuestro local (Montevideo 712).";

export type TraditionalItem = { name: string; priceTortuguita: number | null; pricePebete: number | null };
export type TraditionalGroup = { category: string; items: TraditionalItem[] };
export type GourmetItem = { name: string; priceCiabatta: number | null; priceFocaccia: number | null };

export const traditionalBreads = [
  { id: "Tortuguita", label: "Tortuguita" },
  { id: "Pan Pebete", label: "Pan Pebete" },
] as const;

export const traditionalNote =
  "Opciones elaboradas en el momento con dos variedades de pan (Tortuguita / Pan Pebete).";

export const traditionalExtras = [
  { label: "Extra queso", price: 700 },
  { label: "Una verdura", price: 700 },
  { label: "Un agregado especial", price: 1500 },
] as const;

const traditional4 = (
  base: string,
  prices: readonly [number, number, number],
  specialBase = base,
): TraditionalItem[] => [
  { name: `${base} y Queso`, priceTortuguita: prices[0], pricePebete: prices[0] },
  { name: `${base} y Verduras`, priceTortuguita: prices[0], pricePebete: prices[0] },
  { name: `${specialBase} y un Agregado Especial`, priceTortuguita: prices[1], pricePebete: prices[1] },
  { name: `${specialBase} y dos Agregados Especiales`, priceTortuguita: prices[2], pricePebete: prices[2] },
];

export const traditionalGroups: TraditionalGroup[] = [
  { category: "Paleta", items: traditional4("Paleta", [2000, 3000, 3500]) },
  { category: "Salame", items: traditional4("Salame", [2500, 3500, 4000]) },
  { category: "Jamón Cocido", items: traditional4("Jamón Cocido", [2500, 3500, 4000]) },
  { category: "Jamón Crudo", items: traditional4("Jamón Crudo", [4000, 5000, 5500], "Jamón Crudo / Salame") },
  { category: "Bondiola", items: traditional4("Bondiola", [4000, 5000, 5500]) },
  { category: "Lomo Horneado", items: traditional4("Lomo Horneado", [4000, 5000, 5500]) },
  { category: "Ternera", items: traditional4("Ternera", [4000, 5000, 5500]) },
  {
    category: "Vegetariano",
    items: [
      { name: "Doble Queso", priceTortuguita: 2500, pricePebete: 2500 },
      { name: "Queso y Verduras", priceTortuguita: 2500, pricePebete: 2500 },
      { name: "Queso y un Agregado Especial", priceTortuguita: 3500, pricePebete: 3500 },
      { name: "Queso y dos Agregados Especiales", priceTortuguita: 4000, pricePebete: 4000 },
    ],
  },
];

export const gourmetBreads = [
  { id: "Pan Ciabatta", label: "Pan Ciabatta" },
  { id: "Pan Focaccia", label: "Pan Focaccia" },
] as const;

export const gourmetVeggies = ["Tomate", "Huevo", "Lechuga", "Aceituna", "Zanahoria"] as const;

export const gourmetNote = "Verduras a elección: Tomate, Huevo, Lechuga, Aceituna y Zanahoria.";

export const gourmetExtras = [
  { label: "Extra queso", price: 1000 },
  { label: "Una verdura", price: 1000 },
  { label: "Un agregado especial", price: 2000 },
] as const;

export const gourmetItems: GourmetItem[] = [
  { name: "Jamón Cocido, Queso y dos Verduras", priceCiabatta: 8000, priceFocaccia: 8000 },
  { name: "Salame, Queso y dos Verduras a elección", priceCiabatta: 8000, priceFocaccia: 8000 },
  { name: "Doble Queso y dos Verduras a elección", priceCiabatta: 8000, priceFocaccia: 8000 },
  { name: "Ternera, Queso y dos Verduras a elección", priceCiabatta: 9500, priceFocaccia: 9500 },
  { name: "Bondiola, Queso y dos Verduras a elección", priceCiabatta: 9500, priceFocaccia: 9500 },
  { name: "Doble Queso, Tomate, Roquefort y Nueces", priceCiabatta: 10500, priceFocaccia: 10500 },
  { name: "Jamón Crudo, Rúcula, Tomate y Nueces", priceCiabatta: 11500, priceFocaccia: 11500 },
  { name: "Ternera, Morrones, Huevo y Aceitunas", priceCiabatta: 11500, priceFocaccia: 11500 },
];

export const specialAddonsNote =
  "Opciones disponibles para sumar o elegir en los productos que indican «un agregado especial», «dos agregados especiales» o «verduras a elección» (Sándwiches Tradicionales y Línea Gourmet).";

export const specialAddonsGroups = [
  {
    title: "Salsas extra",
    items: ["Pesto", "Ketchup", "Mostaza", "Palta", "Escabeche de berenjena"],
  },
  {
    title: "Fiambres y quesos",
    items: [
      "Paleta",
      "Jamón Cocido",
      "Salame",
      "Jamón Crudo",
      "Bondiola",
      "Lomo Horneado",
      "Ternera",
      "Pollo",
      "Atún",
      "Queso",
      "Roquefort",
    ],
  },
  {
    title: "Verduras y especiales",
    items: [
      "Tomate",
      "Lechuga",
      "Huevo",
      "Aceituna",
      "Zanahoria",
      "Rúcula",
      "Morrones",
      "Choclo",
      "Pickles",
      "Palmitos con Salsa Golf",
      "Champiñón",
      "Nueces",
      "Ananá",
      "Cereza",
    ],
  },
] as const;

export const combosNote =
  "Opciones promocionales con bebida incluida para compartir o resolver el almuerzo y la merienda.";

export const specialCombos: Plan[] = [
  {
    name: "Combo Clásico 1",
    serves: "1 docena + Coca-Cola 1.5 L",
    detail:
      "1 docena de sándwiches de miga triangular de paleta y queso o paleta y verdura + Coca-Cola de 1.5 litros.",
    price: 30000,
  },
  {
    name: "Combo Clásico 2",
    serves: "1 docena + Coca-Cola 1.5 L",
    detail:
      "1 docena de sándwiches de miga triangular de jamón cocido y queso o jamón cocido y verdura + Coca-Cola de 1.5 litros.",
    price: 35500,
  },
  {
    name: "Combo Familiar 1",
    serves: "2 docenas + Coca-Cola 1.5 L",
    detail:
      "2 docenas de sándwiches de miga triangular de paleta y queso o paleta y verdura + Coca-Cola de 1.5 litros.",
    price: 56000,
  },
  {
    name: "Combo Familiar 2",
    serves: "2 docenas + Coca-Cola 1.5 L",
    detail:
      "2 docenas de sándwiches de miga triangular de jamón cocido y queso o jamón cocido y verdura + Coca-Cola de 1.5 litros.",
    price: 67000,
  },
  {
    name: "Combo Break 1",
    serves: "Individual + Coca-Cola 500 ml",
    detail:
      "Tortuguita o pebete de jamón cocido o salame con queso y dos verduras a elección + Coca-Cola de 500 ml.",
    price: 6200,
  },
  {
    name: "Combo Break 2",
    serves: "Individual + Coca-Cola 500 ml",
    detail:
      "Tortuguita o pebete de lomo horneado, bondiola, jamón crudo o ternera con queso y dos verduras a elección + Coca-Cola de 500 ml.",
    price: 7700,
  },
];

export const cateringServices = [
  "Sándwiches de miga",
  "Sándwiches Tradicionales (Tortuguita / Pebete)",
  "Línea Gourmet (Pan Ciabatta / Focaccia)",
  "Combos Especiales",
  "Picadas",
  "Tortas saladas",
  "Mesa salada completa",
];
export const cateringEvents = [
  "Evento corporativo / Oficina",
  "Cumpleaños o aniversario",
  "Reunión familiar",
  "Recepción o brindis",
  "Otro evento",
];

export type SocialChannel = {
  id: "instagram";
  name: string;
  handle: string;
  url: string;
  description: string;
};

export const socialChannels: SocialChannel[] = [
  {
    id: "instagram",
    name: "Instagram",
    handle: "@roma.sandwich",
    url: "https://www.instagram.com/roma.sandwich/",
    description:
      "Promos del día, lanzamientos y el detrás de escena artesanal de nuestra fábrica.",
  },
];

export const whyUs = [
  { title: "Elaboración artesanal y fresca", text: "Hacemos todo en nuestra fábrica, cada día." },
  {
    title: "Variedad en un solo lugar",
    text: "Miga, tradicionales, ciabatta, focaccia, combos, picadas, tortas saladas y catering.",
  },
  { title: "Atención directa por WhatsApp", text: "Hablás con quien arma tu pedido." },
  { title: "Retiro y envíos en Córdoba", text: "Pasá por Montevideo 712 o coordinamos la entrega." },
];
