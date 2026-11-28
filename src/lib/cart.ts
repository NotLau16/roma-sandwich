import {
  gourmetItems,
  migaGroups,
  picadas,
  specialAddonsGroups,
  specialCombos,
  tortasVarieties,
  traditionalGroups,
} from "@/data/romaData";
import { sanitizePlainText } from "@/lib/security";
import { money } from "@/lib/whatsapp";

export type CartItem = {
  id: string;
  section: string;
  name: string;
  variant?: string;
  quantity: number;
  unitKind: "combo-miga" | "unit";
};

export type SelectedAddons = Record<string, number>;

export const STORAGE_KEY = "roma-sandwich-cart-v1";
export const MAX_CART_ITEMS = 50;
export const MAX_ITEM_QUANTITY = 200;
export const MAX_CART_NOTE_LENGTH = 300;
const MAX_CART_FIELD_LENGTH = 160;
const MAX_STORED_CART_BYTES = 20_000;
const BLOCKED_OBJECT_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export const ALLOWED_SPECIAL_ADDONS = new Set<string>(
  specialAddonsGroups.flatMap((group) => group.items),
);

export const clampCartQuantity = (value: number): number =>
  Number.isFinite(value) ? Math.min(MAX_ITEM_QUANTITY, Math.max(0, Math.trunc(value))) : 0;

export const getMigaIndividualPrice = (comboPrice: number | null): number | null =>
  comboPrice === null ? null : Math.round(comboPrice / 3);

export const getItemIncludedAddonSlots = (item: CartItem): number => {
  if (!item.id.startsWith("trad::")) return 0;
  const lower = item.name.toLowerCase();
  if (lower.includes("un agregado especial")) return item.quantity;
  if (lower.includes("dos agregados especiales")) return item.quantity * 2;
  return 0;
};

export const getCartIncludedAddonSlots = (cart: CartItem[]): number =>
  cart.reduce((sum, item) => sum + getItemIncludedAddonSlots(item), 0);

export const clampSelectedAddons = (
  addons: unknown,
  maxSlots: number,
): SelectedAddons => {
  if (maxSlots <= 0 || typeof addons !== "object" || addons === null || Array.isArray(addons)) {
    return {};
  }

  const next: SelectedAddons = {};
  let remaining = Math.trunc(maxSlots);

  for (const [rawName, rawQty] of Object.entries(addons as Record<string, unknown>)) {
    if (remaining <= 0) break;
    if (
      BLOCKED_OBJECT_KEYS.has(rawName) ||
      !ALLOWED_SPECIAL_ADDONS.has(rawName) ||
      typeof rawQty !== "number" ||
      !Number.isInteger(rawQty) ||
      rawQty < 1
    ) {
      continue;
    }

    const bounded = Math.min(remaining, clampCartQuantity(rawQty));
    if (bounded > 0) {
      next[rawName] = bounded;
      remaining -= bounded;
    }
  }

  return next;
};

export const getCartItemUnitPrice = (item: CartItem): number | null => {
  if (item.id.startsWith("miga::")) {
    for (const group of migaGroups) {
      const found = group.items.find((entry) => entry.name === item.name);
      if (found) return found.price;
    }
    return null;
  }

  if (item.id.startsWith("miga-unit::")) {
    for (const group of migaGroups) {
      const found = group.items.find((entry) => entry.name === item.name);
      if (found) return getMigaIndividualPrice(found.price);
    }
    return null;
  }

  if (item.id.startsWith("trad::")) {
    for (const group of traditionalGroups) {
      const found = group.items.find((entry) => entry.name === item.name);
      if (found) {
        return item.variant === "Pan Pebete" ? found.pricePebete : found.priceTortuguita;
      }
    }
    return null;
  }

  if (item.id.startsWith("gourmet::")) {
    const found = gourmetItems.find((entry) => entry.name === item.name);
    if (!found) return null;
    return item.variant?.startsWith("Pan Focaccia") ? found.priceFocaccia : found.priceCiabatta;
  }

  if (item.id.startsWith("combo::")) {
    return specialCombos.find((plan) => plan.name === item.name)?.price ?? null;
  }

  if (item.id.startsWith("picada::")) {
    return picadas.find((plan) => plan.name === item.name)?.price ?? null;
  }

  if (item.id.startsWith("torta::")) {
    const [, varietyId, sizeLabel] = item.id.split("::");
    const variety = tortasVarieties.find((entry) => entry.id === varietyId);
    return variety?.sizes.find((size) => size.label === sizeLabel)?.price ?? null;
  }

  return null;
};

export const summarizeCart = (cart: CartItem[], addons: SelectedAddons = {}) => {
  let pricedTotal = 0;
  let hasUnpricedItems = false;
  let hasPickupOnlyItems = false;

  const detailed = cart.map((item) => {
    if (item.id.startsWith("miga-unit::")) {
      hasPickupOnlyItems = true;
    }
    const unitPrice = getCartItemUnitPrice(item);
    const linePrice = unitPrice === null ? null : unitPrice * item.quantity;
    if (linePrice === null) {
      hasUnpricedItems = true;
    } else {
      pricedTotal += linePrice;
    }
    return { item, unitPrice, linePrice };
  });

  const includedAddonSlots = getCartIncludedAddonSlots(cart);
  const safeAddons = clampSelectedAddons(addons, includedAddonSlots);
  const selectedAddonsList = Object.entries(safeAddons).map(([name, quantity]) => ({
    name,
    quantity,
  }));
  const selectedAddonCount = selectedAddonsList.reduce((sum, entry) => sum + entry.quantity, 0);
  const remainingAddonSlots = Math.max(0, includedAddonSlots - selectedAddonCount);

  return {
    detailed,
    pricedTotal,
    hasUnpricedItems,
    hasPickupOnlyItems,
    includedAddonSlots,
    selectedAddonsList,
    selectedAddonCount,
    remainingAddonSlots,
  };
};

export function parseStoredCart(
  raw: string,
): { items: CartItem[]; note: string; addons: SelectedAddons } | null {
  if (!raw || raw.length > MAX_STORED_CART_BYTES) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return null;
  }

  const record = parsed as Record<string, unknown>;
  const deduped = new Map<string, CartItem>();

  if (Array.isArray(record.items)) {
    for (const entry of record.items) {
      if (deduped.size >= MAX_CART_ITEMS) break;
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) continue;

      const candidate = entry as Record<string, unknown>;
      let id = sanitizePlainText(candidate.id, { maxLength: MAX_CART_FIELD_LENGTH }).trim();
      const section = sanitizePlainText(candidate.section, { maxLength: MAX_CART_FIELD_LENGTH }).trim();
      const name = sanitizePlainText(candidate.name, { maxLength: MAX_CART_FIELD_LENGTH }).trim();
      let variant = sanitizePlainText(candidate.variant, { maxLength: MAX_CART_FIELD_LENGTH }).trim();
      const unitKind = candidate.unitKind;
      const rawQty = candidate.quantity;

      if (
        !id ||
        BLOCKED_OBJECT_KEYS.has(id) ||
        !section ||
        !name ||
        (unitKind !== "combo-miga" && unitKind !== "unit") ||
        typeof rawQty !== "number" ||
        !Number.isInteger(rawQty) ||
        rawQty < 1
      ) {
        continue;
      }

      if (id.startsWith("trad::") && id.endsWith("::Pan Árabe")) {
        id = `${id.slice(0, -"::Pan Árabe".length)}::Tortuguita`;
      }
      if (variant === "Pan Árabe") {
        variant = "Tortuguita";
      }

      const quantity = clampCartQuantity(rawQty);
      if (quantity < 1) continue;

      deduped.set(id, {
        id,
        section,
        name,
        ...(variant ? { variant } : {}),
        quantity,
        unitKind,
      });
    }
  }

  const items = Array.from(deduped.values());
  const note = sanitizePlainText(record.note, {
    maxLength: MAX_CART_NOTE_LENGTH,
    preserveNewlines: true,
  });
  const addons = clampSelectedAddons(record.addons, getCartIncludedAddonSlots(items));

  return { items, note, addons };
}

const formatCartLine = (item: CartItem, linePrice: number | null) => {
  const priceText = linePrice === null ? "Consultar precio" : money(linePrice);
  if (item.unitKind === "combo-miga") {
    const comboWord = item.quantity === 1 ? "combo" : "combos";
    return `• ${item.quantity} ${comboWord} (${item.quantity * 3} uni) — ${item.name} (${item.section}) — ${priceText}`;
  }
  const variantText = item.variant ? ` (${item.variant})` : "";
  return `• ${item.quantity}x ${item.name}${variantText} — ${item.section} — ${priceText}`;
};

export const buildCartWhatsAppMessage = (
  cart: CartItem[],
  note: string,
  addons: SelectedAddons = {},
) => {
  const {
    detailed,
    pricedTotal,
    hasUnpricedItems,
    hasPickupOnlyItems,
    selectedAddonsList,
  } = summarizeCart(cart, addons);

  const lines = detailed.map(({ item, linePrice }) => formatCartLine(item, linePrice)).join("\n");
  const addonsBlock =
    selectedAddonsList.length > 0
      ? `\n\n• Agregados especiales elegidos (incluidos): ${selectedAddonsList
          .map((entry) => (entry.quantity > 1 ? `${entry.name} (x${entry.quantity})` : entry.name))
          .join(", ")}`
      : "";
  const pickupBlock = hasPickupOnlyItems
    ? "\n• Modalidad: Retiro en el local (Montevideo 712) — incluye sándwiches de miga individuales."
    : "";
  const cleanNote = note.trim();
  const noteBlock = cleanNote ? `\n\nAclaración: ${cleanNote}` : "";

  if (!hasUnpricedItems) {
    return `Hola Roma Sandwich! Quiero hacer el siguiente pedido:\n\n${lines}${addonsBlock}${pickupBlock}\n\nTotal: ${money(pricedTotal)}${noteBlock}\n\n¡Gracias! 🥪`;
  }

  if (pricedTotal > 0) {
    return `Hola Roma Sandwich! Quiero hacer el siguiente pedido:\n\n${lines}${addonsBlock}${pickupBlock}\n\nSubtotal (sin picadas): ${money(pricedTotal)}\n* Quedo atento al valor de la picada.${noteBlock}\n\n¡Gracias! 🥪`;
  }

  return `Hola Roma Sandwich! Quiero consultar por el siguiente pedido:\n\n${lines}${addonsBlock}${pickupBlock}${noteBlock}\n\n¿Cuál sería el precio total? ¡Gracias! 🥪`;
};
