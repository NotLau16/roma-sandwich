"use client";
import { useEffect, useState } from "react";
import {
  traditionalBreads,
  traditionalNote,
  traditionalExtras,
  traditionalGroups,
  gourmetBreads,
  gourmetVeggies,
  gourmetExtras,
  gourmetItems,
  migaPresentations,
  migaNote,
  migaIndividualNote,
  migaGroups,
  combosNote,
  specialCombos,
  picadas,
  tortasVarieties,
  specialAddonsNote,
  specialAddonsGroups,
  type Plan,
} from "@/data/romaData";
import {
  MAX_CART_ITEMS,
  MAX_CART_NOTE_LENGTH,
  STORAGE_KEY,
  buildCartWhatsAppMessage,
  buildTraditionalWithAddons,
  clampCartQuantity,
  formatPickedAddons,
  getMigaIndividualPrice,
  getRequiredAddonsCount,
  normalizePickedAddons,
  parseStoredCart,
  summarizeCart,
  type CartItem,
} from "@/lib/cart";
import { sanitizePlainText } from "@/lib/security";
import { wa, money } from "@/lib/whatsapp";

type PendingAddonSandwich = {
  name: string;
  bread: string;
  price: number | null;
  requiredAddons: 1 | 2;
};

type DisplayItem = {
  id: string;
  section: string;
  name: string;
  variant?: string;
  price: number | null;
  unitKind: "combo-miga" | "unit";
  initialQuantity?: number;
  addLabel?: string;
  subtext?: string;
  requiredAddons?: 1 | 2;
  onSelectAddons?: () => void;
};

type DisplayGroup = {
  category: string;
  items: DisplayItem[];
};

type CartActions = {
  getQuantity: (id: string) => number;
  getMatchingItems: (idPrefix: string) => CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, amount?: number) => void;
  setQuantity: (id: string, nextQty: number) => void;
};

const pill = (active: boolean) =>
  `rounded-full px-3.5 py-1 text-xs font-medium transition sm:text-sm ${
    active ? "bg-olive text-cream" : "bg-cream-card text-olive ring-1 ring-olive/30 hover:ring-olive"
  }`;

const filterChip = (active: boolean) =>
  `rounded-full px-3 py-1 text-xs font-medium transition ${
    active ? "bg-forest text-cream" : "bg-cream-card text-forest ring-1 ring-olive/30 hover:ring-forest"
  }`;

const toggleInList = (list: string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className={`h-5 w-5 shrink-0 text-forest transition-transform duration-200 ${
        open ? "rotate-180" : ""
      }`}
    >
      <path
        d="M5 7.5L10 12.5L15 7.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
      <path
        d="M5 5L15 15M15 5L5 15"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Accordion({
  id,
  title,
  meta,
  open,
  onToggle,
  variant = "section",
  children,
}: {
  id?: string;
  title: string;
  meta: string;
  open: boolean;
  onToggle: () => void;
  variant?: "section" | "category";
  children: React.ReactNode;
}) {
  const isSection = variant === "section";
  return (
    <div
      id={id}
      className={`scroll-mt-20 overflow-hidden rounded-2xl transition ${
        isSection
          ? "bg-cream ring-1 ring-olive/25"
          : "bg-cream-card ring-1 ring-olive/20"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={`flex w-full items-center justify-between gap-4 text-left transition hover:bg-olive/5 ${
          isSection ? "px-5 py-4 sm:px-6 sm:py-5" : "px-4 py-3.5"
        }`}
      >
        <div className="min-w-0">
          <span
            className={`block font-display text-forest ${
              isSection ? "text-xl font-semibold sm:text-2xl" : "text-lg font-medium"
            }`}
          >
            {title}
          </span>
          <span className="mt-0.5 block text-xs text-ink-soft sm:text-sm">{meta}</span>
        </div>
        <Chevron open={open} />
      </button>
      {open && (
        <div
          className={`border-t border-olive/15 ${
            isSection ? "px-5 py-5 sm:px-6" : "px-4 py-2"
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

function QuantityControl({
  name,
  quantity,
  addLabel = "+ Agregar",
  onAdd,
  onChange,
}: {
  name: string;
  quantity: number;
  addLabel?: string;
  onAdd: () => void;
  onChange: (nextQty: number) => void;
}) {
  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        className="shrink-0 rounded-full border border-forest/30 px-3 py-1 text-xs font-medium text-forest transition hover:border-forest hover:bg-forest hover:text-cream"
      >
        {addLabel}
      </button>
    );
  }

  return (
    <div className="inline-flex shrink-0 items-center rounded-full bg-forest text-cream shadow-sm">
      <button
        type="button"
        aria-label={`Quitar uno de ${name}`}
        onClick={() => onChange(quantity - 1)}
        className="px-2.5 py-1 text-xs font-semibold transition hover:opacity-80"
      >
        −
      </button>
      <span className="min-w-[1.5rem] text-center text-xs font-semibold tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Sumar uno a ${name}`}
        onClick={() => onChange(quantity + 1)}
        className="px-2.5 py-1 text-xs font-semibold transition hover:opacity-80"
      >
        +
      </button>
    </div>
  );
}

function ItemRow({ item, cart }: { item: DisplayItem; cart: CartActions }) {
  if (item.requiredAddons && item.onSelectAddons) {
    const matching = cart.getMatchingItems(`${item.id}::`);
    const totalQty = matching.reduce((sum, entry) => sum + entry.quantity, 0);
    const chosenSummary =
      matching.length > 0
        ? matching
            .map((entry) => {
              const detail = entry.variant?.split(" · ")[1] ?? entry.variant ?? "";
              return `${entry.quantity}× ${detail}`;
            })
            .join(" · ")
        : item.subtext;

    return (
      <li className="flex items-center justify-between gap-3 py-2.5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink sm:text-base">{item.name}</p>
          {chosenSummary && <p className="text-xs text-olive">{chosenSummary}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {item.price !== null && (
            <span className="text-sm font-semibold tabular-nums text-olive sm:text-base">
              {money(item.price)}
            </span>
          )}
          <button
            type="button"
            onClick={item.onSelectAddons}
            className="shrink-0 rounded-full border border-forest/30 px-3 py-1 text-xs font-medium text-forest transition hover:border-forest hover:bg-forest hover:text-cream"
          >
            {totalQty > 0 ? `+ Agregar otro (${totalQty})` : "+ Elegir"}
          </button>
        </div>
      </li>
    );
  }

  const qty = cart.getQuantity(item.id);
  const migaSubtext =
    item.unitKind === "combo-miga" && qty > 0
      ? `${qty} ${qty === 1 ? "combo" : "combos"} (${qty * 3} uni)`
      : undefined;
  const displaySubtext = migaSubtext ?? item.subtext;

  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink sm:text-base">{item.name}</p>
        {displaySubtext && <p className="text-xs text-olive">{displaySubtext}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {item.price !== null && (
          <span className="text-sm font-semibold tabular-nums text-olive sm:text-base">
            {money(item.price)}
          </span>
        )}
        <QuantityControl
          name={item.name}
          quantity={qty}
          addLabel={item.addLabel}
          onAdd={() =>
            cart.addItem(
              {
                id: item.id,
                section: item.section,
                name: item.name,
                variant: item.variant,
                unitKind: item.unitKind,
              },
              item.initialQuantity ?? 1,
            )
          }
          onChange={(nextQty) => cart.setQuantity(item.id, nextQty)}
        />
      </div>
    </li>
  );
}

function CategoryAccordionList({ groups, cart }: { groups: DisplayGroup[]; cart: CartActions }) {
  const [openCategories, setOpenCategories] = useState<string[]>([]);

  return (
    <div className="grid items-start gap-3 md:grid-cols-2">
      {groups.map((group) => {
        const isOpen = openCategories.includes(group.category);
        const totalInGroup = group.items.reduce((acc, i) => {
          if (i.requiredAddons) {
            return (
              acc +
              cart.getMatchingItems(`${i.id}::`).reduce((sum, entry) => sum + entry.quantity, 0)
            );
          }
          return acc + cart.getQuantity(i.id);
        }, 0);
        const meta =
          totalInGroup > 0
            ? `${group.items.length} variedades · ${totalInGroup} en tu pedido`
            : `${group.items.length} variedades`;

        return (
          <Accordion
            key={group.category}
            title={group.category}
            meta={meta}
            open={isOpen}
            onToggle={() => setOpenCategories((prev) => toggleInList(prev, group.category))}
            variant="category"
          >
            <ul className="divide-y divide-olive/15">
              {group.items.map((item) => (
                <ItemRow key={item.id} item={item} cart={cart} />
              ))}
            </ul>
          </Accordion>
        );
      })}
    </div>
  );
}

function MigaCatalog({ cart }: { cart: CartActions }) {
  const [combos, setCombos] = useState<number>(migaPresentations[0].combos);
  const pres = migaPresentations.find((p) => p.combos === combos)!;

  const groups: DisplayGroup[] = migaGroups.map((group) => ({
    category: group.category,
    items: group.items.map((item) => ({
      id: `miga::${item.name}`,
      section: "Sándwiches de Miga",
      name: item.name,
      price: item.price === null ? null : item.price * pres.combos,
      unitKind: "combo-miga",
      initialQuantity: pres.combos,
      addLabel: pres.combos === 1 ? "+ Agregar" : `+ Agregar (${pres.combos})`,
    })),
  }));

  return (
    <div>
      <p className="mb-4 text-sm text-ink-soft">{migaNote}</p>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-soft sm:text-sm">Presentación:</span>
        {migaPresentations.map((p) => (
          <button
            key={p.combos}
            type="button"
            onClick={() => setCombos(p.combos)}
            aria-pressed={combos === p.combos}
            className={pill(combos === p.combos)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <CategoryAccordionList groups={groups} cart={cart} />
    </div>
  );
}

function MigaIndividualCatalog({ cart }: { cart: CartActions }) {
  const groups: DisplayGroup[] = migaGroups.map((group) => ({
    category: group.category,
    items: group.items.map((item) => ({
      id: `miga-unit::${item.name}`,
      section: "Sándwiches de Miga Individual",
      name: item.name,
      variant: "Unidad · Solo retiro en local",
      price: getMigaIndividualPrice(item.price),
      unitKind: "unit",
    })),
  }));

  return (
    <div>
      <div className="mb-4 rounded-xl border border-amber-700/25 bg-amber-50 px-4 py-3 text-xs text-ink sm:text-sm">
        <span className="font-semibold text-forest">Solo retiro en el local (Montevideo 712):</span>{" "}
        {migaIndividualNote}
      </div>
      <CategoryAccordionList groups={groups} cart={cart} />
    </div>
  );
}

function ExtrasHint({ extras }: { extras: readonly { label: string; price: number }[] }) {
  return (
    <p className="mb-4 rounded-xl border border-olive/20 bg-cream-card/70 px-3.5 py-2 text-xs text-ink-soft sm:text-sm">
      <span className="font-medium text-forest">Adicionales opcionales:</span>{" "}
      {extras.map((e, i) => (
        <span key={e.label}>
          {i > 0 && " · "}
          {e.label} <strong className="font-semibold text-olive">{money(e.price)}</strong>
        </span>
      ))}{" "}
      <span className="text-ink-soft/80">
        (ver opciones en «Agregados Especiales»).
      </span>
    </p>
  );
}

function TraditionalCatalog({
  cart,
  onRequestAddonSandwich,
}: {
  cart: CartActions;
  onRequestAddonSandwich: (target: PendingAddonSandwich) => void;
}) {
  const [bread, setBread] = useState<(typeof traditionalBreads)[number]["id"]>("Tortuguita");

  const groups: DisplayGroup[] = traditionalGroups.map((group) => ({
    category: group.category,
    items: group.items.map((item) => {
      const price = bread === "Tortuguita" ? item.priceTortuguita : item.pricePebete;
      const requiredAddons = getRequiredAddonsCount(item.name);
      const baseItem: DisplayItem = {
        id: `trad::${item.name}::${bread}`,
        section: "Sándwich Tradicional",
        name: item.name,
        variant: bread,
        price,
        unitKind: "unit",
      };

      if (requiredAddons === 0) return baseItem;

      return {
        ...baseItem,
        requiredAddons,
        subtext: `Requiere elegir ${requiredAddons} ${
          requiredAddons === 1 ? "agregado especial" : "agregados especiales"
        }`,
        onSelectAddons: () =>
          onRequestAddonSandwich({
            name: item.name,
            bread,
            price,
            requiredAddons,
          }),
      };
    }),
  }));

  return (
    <div>
      <p className="mb-3 text-sm text-ink-soft">{traditionalNote}</p>
      <ExtrasHint extras={traditionalExtras} />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-soft sm:text-sm">Tipo de pan:</span>
        {traditionalBreads.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setBread(b.id)}
            aria-pressed={bread === b.id}
            className={pill(bread === b.id)}
          >
            {b.label}
          </button>
        ))}
      </div>

      <CategoryAccordionList groups={groups} cart={cart} />
    </div>
  );
}

function GourmetCatalog({ cart }: { cart: CartActions }) {
  const [bread, setBread] = useState<(typeof gourmetBreads)[number]["id"]>("Pan Ciabatta");
  const [selectedVeggies, setSelectedVeggies] = useState<string[]>([]);

  const toggleVeggie = (veggie: string) => {
    setSelectedVeggies((prev) => {
      if (prev.includes(veggie)) return prev.filter((v) => v !== veggie);
      return prev.length >= 2 ? [...prev.slice(1), veggie] : [...prev, veggie];
    });
  };

  return (
    <div>
      <p className="mb-3 text-sm text-ink-soft">
        Disponible en Pan Ciabatta y Pan Focaccia.{" "}
        <strong className="font-medium text-forest">
          Verduras a elección: {gourmetVeggies.join(", ")}.
        </strong>
      </p>
      <ExtrasHint extras={gourmetExtras} />

      <div className="mb-5 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-soft sm:text-sm">Tipo de pan:</span>
          {gourmetBreads.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBread(b.id)}
              aria-pressed={bread === b.id}
              className={pill(bread === b.id)}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-soft sm:text-sm">
            Verduras (opcional, hasta 2):
          </span>
          {gourmetVeggies.map((veggie) => {
            const active = selectedVeggies.includes(veggie);
            return (
              <button
                key={veggie}
                type="button"
                onClick={() => toggleVeggie(veggie)}
                aria-pressed={active}
                className={filterChip(active)}
              >
                {active ? `✓ ${veggie}` : veggie}
              </button>
            );
          })}
        </div>
      </div>

      <ul className="divide-y divide-olive/15 rounded-xl bg-cream-card px-4 py-1 ring-1 ring-olive/20">
        {gourmetItems.map((item) => {
          const allowsVeggies = item.name.toLowerCase().includes("verduras");
          const veggies = allowsVeggies && selectedVeggies.length > 0 ? selectedVeggies.join(" y ") : "";
          const variant = veggies ? `${bread} · Verduras: ${veggies}` : bread;
          const displayItem: DisplayItem = {
            id: `gourmet::${item.name}::${variant}`,
            section: "Línea Gourmet",
            name: item.name,
            variant,
            price: bread === "Pan Ciabatta" ? item.priceCiabatta : item.priceFocaccia,
            unitKind: "unit",
          };
          return <ItemRow key={displayItem.id} item={displayItem} cart={cart} />;
        })}
      </ul>
    </div>
  );
}

function PlansList({
  plans,
  sectionTitle,
  idPrefix,
  note,
  cols = 3,
  cart,
}: {
  plans: Plan[];
  sectionTitle: string;
  idPrefix: string;
  note?: string;
  cols?: 2 | 3;
  cart: CartActions;
}) {
  return (
    <div>
      {note && <p className="mb-4 text-sm text-ink-soft">{note}</p>}
      <div className={`grid gap-3 ${cols === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
        {plans.map((p) => {
          const id = `${idPrefix}::${p.name}`;
          const qty = cart.getQuantity(id);
          return (
            <article
              key={p.name}
              className="flex flex-col rounded-xl bg-cream-card p-4 ring-1 ring-olive/20"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h4 className="font-display text-xl text-forest">{p.name}</h4>
                {p.price !== null ? (
                  <span className="whitespace-nowrap font-semibold text-olive">
                    {money(p.price)}
                  </span>
                ) : (
                  <span className="whitespace-nowrap rounded-full bg-olive/10 px-2.5 py-0.5 text-xs font-semibold text-olive">
                    Consultar precio
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-olive">{p.serves}</p>
              <p className="mt-2 flex-1 text-sm text-ink-soft">{p.detail}</p>
              <div className="mt-3 flex items-center justify-end">
                <QuantityControl
                  name={p.name}
                  quantity={qty}
                  addLabel="+ Agregar al pedido"
                  onAdd={() =>
                    cart.addItem({
                      id,
                      section: sectionTitle,
                      name: p.name,
                      variant: p.serves,
                      unitKind: "unit",
                    })
                  }
                  onChange={(nextQty) => cart.setQuantity(id, nextQty)}
                />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function TortasCatalog({ cart }: { cart: CartActions }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {tortasVarieties.map((variety) => (
        <article
          key={variety.id}
          className="flex flex-col rounded-xl bg-cream-card p-5 ring-1 ring-olive/20"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="font-display text-xl text-forest">{variety.name}</h4>
              <p className="mt-0.5 text-sm text-ink-soft">{variety.detail}</p>
            </div>
            <span className="inline-flex shrink-0 items-center rounded-full border border-forest/20 bg-forest/5 px-3 py-1 text-xs font-semibold text-forest">
              {variety.badge}
            </span>
          </div>

          <ul className="mt-4 divide-y divide-olive/15 border-t border-olive/15">
            {variety.sizes.map((size) => {
              const id = `torta::${variety.id}::${size.label}`;
              const qty = cart.getQuantity(id);
              return (
                <li key={size.label} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink sm:text-base">{size.label}</p>
                    <p className="text-xs text-olive">{size.serves}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-semibold tabular-nums text-olive sm:text-base">
                      {money(size.price)}
                    </span>
                    <QuantityControl
                      name={`${variety.name} ${size.label}`}
                      quantity={qty}
                      onAdd={() =>
                        cart.addItem({
                          id,
                          section: "Tortas Saladas",
                          name: variety.name,
                          variant: `${size.label} · ${size.serves}`,
                          unitKind: "unit",
                        })
                      }
                      onChange={(nextQty) => cart.setQuantity(id, nextQty)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </article>
      ))}
    </div>
  );
}

function AgregadosCatalog() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">{specialAddonsNote}</p>

      <div className="rounded-xl border border-olive/25 bg-cream-card px-4 py-3 text-xs text-ink-soft sm:text-sm">
        <span className="font-semibold text-forest">Solo vista:</span> al elegir en{" "}
        <strong className="font-medium text-ink">Sándwiches Tradicionales</strong> cualquier
        opción con «un agregado especial» o «dos agregados especiales», se abre automáticamente este
        menú para que indiques exactamente qué lleva ese sándwich.
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-olive/20 bg-cream-card px-4 py-3 text-xs text-ink-soft sm:text-sm">
          <span className="font-semibold text-forest">En Sándwiches Tradicionales:</span>{" "}
          {traditionalExtras.map((e, i) => (
            <span key={e.label}>
              {i > 0 && " · "}
              {e.label} <strong className="font-semibold text-olive">{money(e.price)}</strong>
            </span>
          ))}
        </div>
        <div className="rounded-xl border border-olive/20 bg-cream-card px-4 py-3 text-xs text-ink-soft sm:text-sm">
          <span className="font-semibold text-forest">En Línea Gourmet:</span>{" "}
          {gourmetExtras.map((e, i) => (
            <span key={e.label}>
              {i > 0 && " · "}
              {e.label} <strong className="font-semibold text-olive">{money(e.price)}</strong>
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {specialAddonsGroups.map((group) => (
          <div key={group.title} className="rounded-xl bg-cream-card p-4 ring-1 ring-olive/20">
            <h4 className="font-display text-lg text-forest">{group.title}</h4>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-olive/25 bg-cream px-3 py-1 text-xs font-medium text-ink"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function AddonPickerModal({
  target,
  onClose,
  onConfirm,
}: {
  target: PendingAddonSandwich | null;
  onClose: () => void;
  onConfirm: (picked: Record<string, number>) => void;
}) {
  const [picked, setPicked] = useState<Record<string, number>>({});

  useEffect(() => {
    setPicked({});
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [target, onClose]);

  if (!target) return null;

  const required = target.requiredAddons;
  const normalized = normalizePickedAddons(picked, required);
  const totalPicked = normalized.reduce((sum, entry) => sum + entry.quantity, 0);
  const remaining = Math.max(0, required - totalPicked);
  const complete = totalPicked === required;

  const handleToggleOne = (name: string) => {
    setPicked((prev) => (prev[name] ? {} : { [name]: 1 }));
  };

  const handleStepTwo = (name: string, delta: number) => {
    setPicked((prev) => {
      const currentTotal = Object.values(prev).reduce((sum, q) => sum + q, 0);
      const currentQty = prev[name] ?? 0;
      if (delta > 0 && currentTotal >= required) return prev;
      const nextQty = Math.max(0, currentQty + delta);
      const nextMap = { ...prev };
      if (nextQty === 0) {
        delete nextMap[name];
      } else {
        nextMap[name] = nextQty;
      }
      return nextMap;
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Elegir agregados especiales"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-t-3xl bg-cream-card shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4 border-b border-olive/20 px-5 py-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-olive">
              {target.bread}
            </span>
            <h3 className="font-display text-xl font-semibold text-forest sm:text-2xl">
              {target.name}
            </h3>
            <p className="mt-0.5 text-xs text-ink-soft">
              {complete
                ? `Elegido: ${formatPickedAddons(normalized)}`
                : `Elegí obligatoriamente ${required} ${
                    required === 1 ? "agregado especial" : "agregados especiales"
                  } para este sándwich (te ${remaining === 1 ? "falta 1" : `faltan ${remaining}`}).`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de agregados"
            className="rounded-full p-1.5 text-ink-soft transition hover:bg-olive/10 hover:text-forest"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {specialAddonsGroups.map((group) => (
            <div key={group.title}>
              <h4 className="font-display text-base font-semibold text-forest">{group.title}</h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {group.items.map((item) => {
                  const qty = picked[item] ?? 0;

                  if (required === 1) {
                    const active = qty > 0;
                    return (
                      <li key={item}>
                        <button
                          type="button"
                          onClick={() => handleToggleOne(item)}
                          aria-pressed={active}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                            active
                              ? "bg-forest text-cream shadow-sm"
                              : "border border-olive/30 bg-cream text-ink hover:border-forest hover:text-forest"
                          }`}
                        >
                          {active ? `✓ ${item}` : item}
                        </button>
                      </li>
                    );
                  }

                  if (qty > 0) {
                    return (
                      <li key={item}>
                        <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1.5 text-xs font-medium text-cream shadow-sm sm:text-sm">
                          <button
                            type="button"
                            aria-label={`Quitar ${item}`}
                            onClick={() => handleStepTwo(item, -1)}
                            className="rounded-full px-1.5 font-semibold transition hover:bg-cream/20"
                          >
                            −
                          </button>
                          <span>
                            {item}
                            {qty > 1 ? ` ×${qty}` : ""}
                          </span>
                          <button
                            type="button"
                            aria-label={`Sumar ${item}`}
                            disabled={remaining === 0}
                            onClick={() => handleStepTwo(item, 1)}
                            className={`rounded-full px-1.5 font-semibold transition ${
                              remaining > 0
                                ? "hover:bg-cream/20"
                                : "cursor-not-allowed opacity-40"
                            }`}
                          >
                            +
                          </button>
                        </span>
                      </li>
                    );
                  }

                  return (
                    <li key={item}>
                      <button
                        type="button"
                        disabled={remaining === 0}
                        onClick={() => handleStepTwo(item, 1)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                          remaining > 0
                            ? "border-olive/30 bg-cream text-ink hover:border-forest hover:text-forest"
                            : "cursor-not-allowed border-olive/15 bg-cream/60 text-ink-soft/40"
                        }`}
                      >
                        + {item}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-olive/20 bg-cream px-5 py-4">
          <button
            type="button"
            disabled={!complete}
            onClick={() => onConfirm(picked)}
            className={`block w-full rounded-full px-5 py-3 text-center text-sm font-semibold transition ${
              complete
                ? "bg-forest text-cream hover:bg-forest-deep"
                : "cursor-not-allowed bg-olive/25 text-ink-soft"
            }`}
          >
            {complete
              ? `Agregar al pedido${target.price !== null ? ` — ${money(target.price)}` : ""}`
              : `Elegí ${remaining} ${remaining === 1 ? "agregado más" : "agregados más"}`}
          </button>
        </div>
      </div>
    </div>
  );
}

function CartDrawer({
  open,
  onClose,
  items,
  note,
  onNoteChange,
  onQuantityChange,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  note: string;
  onNoteChange: (value: string) => void;
  onQuantityChange: (id: string, nextQty: number) => void;
  onClear: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const waHref = wa(buildCartWhatsAppMessage(items, note));
  const { detailed, pricedTotal, hasUnpricedItems, hasPickupOnlyItems } = summarizeCart(items);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Tu pedido"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-cream-card shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-olive/20 px-5 py-4">
          <div>
            <h3 className="font-display text-2xl font-semibold text-forest">Tu pedido</h3>
            <p className="text-xs text-ink-soft">
              Enviá tu lista por WhatsApp para confirmar y coordinar tu pedido.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar carrito"
            className="rounded-full p-1.5 text-ink-soft transition hover:bg-olive/10 hover:text-forest"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-soft">
              Todavía no agregaste productos. Elegí del catálogo para armar tu pedido.
            </p>
          ) : (
            <>
              <ul className="divide-y divide-olive/15">
                {detailed.map(({ item, unitPrice, linePrice }) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 py-3.5">
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-olive">{item.section}</span>
                      <p className="font-medium text-ink">{item.name}</p>
                      {item.unitKind === "combo-miga" ? (
                        <p className="text-xs text-ink-soft">
                          {item.quantity} {item.quantity === 1 ? "combo" : "combos"} ({item.quantity * 3} unidades)
                        </p>
                      ) : (
                        item.variant && <p className="text-xs text-ink-soft">{item.variant}</p>
                      )}
                      <p className="mt-0.5 text-xs font-semibold text-olive">
                        {linePrice === null
                          ? "Consultar precio"
                          : item.quantity > 1 && unitPrice !== null
                            ? `${money(linePrice)} (${money(unitPrice)} c/u)`
                            : money(linePrice)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <QuantityControl
                        name={item.name}
                        quantity={item.quantity}
                        onAdd={() => onQuantityChange(item.id, 1)}
                        onChange={(nextQty) => onQuantityChange(item.id, nextQty)}
                      />
                      <button
                        type="button"
                        onClick={() => onQuantityChange(item.id, 0)}
                        className="text-xs text-ink-soft underline underline-offset-2 hover:text-ink"
                      >
                        Quitar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <label className="mt-5 block text-xs font-medium text-ink-soft">
                Aclaración opcional
                <textarea
                  rows={2}
                  maxLength={MAX_CART_NOTE_LENGTH}
                  value={note}
                  onChange={(e) =>
                    onNoteChange(
                      sanitizePlainText(e.target.value, {
                        maxLength: MAX_CART_NOTE_LENGTH,
                        preserveNewlines: true,
                      }),
                    )
                  }
                  placeholder="Ej: Retiro a las 13 hs, sin aceitunas..."
                  className="mt-1.5 w-full rounded-xl border border-olive/30 bg-cream px-3 py-2 text-sm text-ink placeholder:text-ink-soft/60"
                />
              </label>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-2 border-t border-olive/20 bg-cream px-5 py-4">
            {hasPickupOnlyItems && (
              <p className="rounded-lg border border-amber-700/25 bg-amber-50 px-3 py-2 text-xs text-ink">
                <strong className="font-semibold text-forest">Solo retiro en Montevideo 712:</strong>{" "}
                tu pedido incluye sándwiches de miga individuales.
              </p>
            )}
            <div className="flex items-baseline justify-between gap-2 pb-0.5">
              <span className="text-sm font-medium text-ink">
                {hasUnpricedItems ? "Subtotal (sin picadas)" : "Total"}
              </span>
              <span className="font-display text-xl font-semibold tabular-nums text-forest">
                {pricedTotal > 0 ? money(pricedTotal) : "A consultar"}
              </span>
            </div>
            {hasUnpricedItems && (
              <p className="pb-1 text-xs text-ink-soft">
                * Las picadas se cotizan a consultar por WhatsApp.
              </p>
            )}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full rounded-full bg-forest px-5 py-3 text-center text-sm font-semibold text-cream transition hover:bg-forest-deep"
            >
              Enviar pedido por WhatsApp
            </a>
            <button
              type="button"
              onClick={onClear}
              className="block w-full py-1 text-center text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Catalog() {
  const [openSections, setOpenSections] = useState<string[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [note, setNote] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingAddonSandwich, setPendingAddonSandwich] = useState<PendingAddonSandwich | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseStoredCart(saved);
        if (parsed) {
          setCartItems(parsed.items);
          setNote(parsed.note);
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      // Ignoramos errores de almacenamiento local en navegación restringida.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: cartItems, note }));
    } catch {
      // Sin persistencia cuando el navegador bloquea storage.
    }
  }, [cartItems, note, hydrated]);

  const cart: CartActions = {
    getQuantity: (id) => cartItems.find((item) => item.id === id)?.quantity ?? 0,
    getMatchingItems: (idPrefix) => cartItems.filter((item) => item.id.startsWith(idPrefix)),
    addItem: (newItem, amount = 1) =>
      setCartItems((prev) => {
        const delta = clampCartQuantity(amount);
        if (delta <= 0) return prev;
        const existing = prev.find((item) => item.id === newItem.id);
        if (existing) {
          const nextQty = clampCartQuantity(existing.quantity + delta);
          return prev.map((item) =>
            item.id === newItem.id ? { ...item, quantity: nextQty } : item,
          );
        }
        if (prev.length >= MAX_CART_ITEMS) return prev;
        return [...prev, { ...newItem, quantity: delta }];
      }),
    setQuantity: (id, nextQty) =>
      setCartItems((prev) => {
        const bounded = clampCartQuantity(nextQty);
        return bounded <= 0
          ? prev.filter((item) => item.id !== id)
          : prev.map((item) => (item.id === id ? { ...item, quantity: bounded } : item));
      }),
  };

  const handleConfirmAddons = (picked: Record<string, number>) => {
    if (!pendingAddonSandwich) return;
    const { id, variant } = buildTraditionalWithAddons(
      pendingAddonSandwich.name,
      pendingAddonSandwich.bread,
      picked,
    );
    cart.addItem(
      {
        id,
        section: "Sándwich Tradicional",
        name: pendingAddonSandwich.name,
        variant,
        unitKind: "unit",
      },
      1,
    );
    setPendingAddonSandwich(null);
  };

  const totalSelections = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const sections = [
    {
      id: "miga",
      title: "Sándwiches de Miga (Combos de 3 Unidades)",
      meta: `${migaGroups.length} variedades base · Combos de 3 unidades`,
      render: () => <MigaCatalog cart={cart} />,
    },
    {
      id: "miga-individual",
      title: "Sándwiches de Miga Individuales (Solo retiro en el local)",
      meta: `${migaGroups.length} variedades base · Por unidad · Solo retiro en Montevideo 712`,
      render: () => <MigaIndividualCatalog cart={cart} />,
    },
    {
      id: "tradicionales",
      title: "Sándwiches Tradicionales (Tortuguita / Pebete)",
      meta: `${traditionalGroups.length} variedades base · Tortuguita o Pebete`,
      render: () => (
        <TraditionalCatalog cart={cart} onRequestAddonSandwich={setPendingAddonSandwich} />
      ),
    },
    {
      id: "gourmet",
      title: "Línea Gourmet (Pan Ciabatta y Pan Focaccia)",
      meta: `${gourmetItems.length} combinaciones · Pan Ciabatta o Focaccia`,
      render: () => <GourmetCatalog cart={cart} />,
    },
    {
      id: "combos",
      title: "Combos Especiales",
      meta: `${specialCombos.length} combos con bebida incluida`,
      render: () => (
        <PlansList
          plans={specialCombos}
          sectionTitle="Combos Especiales"
          idPrefix="combo"
          note={combosNote}
          cols={2}
          cart={cart}
        />
      ),
    },
    {
      id: "picadas",
      title: "Picadas",
      meta: "Tablas para 4, 6 y 8 personas · Consultar precio",
      render: () => (
        <PlansList
          plans={picadas}
          sectionTitle="Picadas"
          idPrefix="picada"
          cart={cart}
        />
      ),
    },
    {
      id: "tortas",
      title: "Tortas Saladas",
      meta: "Común y Especial · Chica, Mediana y Grande · Decoración personalizada",
      render: () => <TortasCatalog cart={cart} />,
    },
    {
      id: "agregados",
      title: "Agregados Especiales",
      meta: "Salsas extra, fiambres, quesos y verduras disponibles (solo vista)",
      render: () => <AgregadosCatalog />,
    },
  ];

  return (
    <>
      {cartItems.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-forest px-4 py-3 text-cream">
          <p className="text-sm font-medium">
            Tu pedido: {cartItems.length} {cartItems.length === 1 ? "producto" : "productos"} ({totalSelections} {totalSelections === 1 ? "ítem" : "ítems"})
          </p>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-full bg-cream px-4 py-1.5 text-xs font-semibold text-forest transition hover:bg-white"
          >
            Ver carrito y total
          </button>
        </div>
      )}

      <div className="space-y-3">
        {sections.map((section) => (
          <Accordion
            key={section.id}
            title={section.title}
            meta={section.meta}
            open={openSections.includes(section.id)}
            onToggle={() => setOpenSections((prev) => toggleInList(prev, section.id))}
            variant="section"
          >
            {section.render()}
          </Accordion>
        ))}
      </div>

      {cartItems.length > 0 && !drawerOpen && (
        <div className="fixed bottom-5 left-4 z-40 sm:left-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2.5 rounded-full bg-forest px-4 py-2.5 text-sm font-medium text-cream shadow-xl ring-1 ring-cream/25 transition hover:bg-forest-deep"
          >
            <span>Carrito ({cartItems.length})</span>
            <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-forest">
              Ver pedido
            </span>
          </button>
        </div>
      )}

      <AddonPickerModal
        target={pendingAddonSandwich}
        onClose={() => setPendingAddonSandwich(null)}
        onConfirm={handleConfirmAddons}
      />

      <CartDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={cartItems}
        note={note}
        onNoteChange={setNote}
        onQuantityChange={cart.setQuantity}
        onClear={() => setCartItems([])}
      />
    </>
  );
}
