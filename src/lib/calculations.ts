import { PRICING } from './pricing';
import type { EnclosureData, LineItem, QuoteBreakdown } from './types';

function computeWallAreas(enc: EnclosureData): Record<string, number> {
  const { sideCount, height, sideLengths: s } = enc;
  const areas: Record<string, number> = {};

  if (sideCount === 1) {
    if (s.front) areas['Front Wall'] = s.front * height;
  } else if (sideCount === 2) {
    if (s.front) areas['Wall 1'] = s.front * height;
    if (s.left) areas['Wall 2'] = s.left * height;
  } else if (sideCount === 3) {
    if (s.back) areas['Back Wall'] = s.back * height;
    if (s.left) areas['Left Side Wall'] = s.left * height;
    if (s.right) areas['Right Side Wall'] = s.right * height;
  } else if (sideCount === 4) {
    if (s.front) areas['Front Wall'] = s.front * height;
    if (s.back) areas['Back Wall'] = s.back * height;
    if (s.left) areas['Left Side Wall'] = s.left * height;
    if (s.right) areas['Right Side Wall'] = s.right * height;
  }

  return areas;
}

function computeRoofArea(enc: EnclosureData): number {
  if (!enc.hasRoof) return 0;
  const { sideCount, sideLengths: s } = enc;
  if (sideCount === 3) {
    const width = s.back ?? 0;
    const depth = s.left ?? 0;
    return width * depth;
  }
  if (sideCount === 4) {
    const width = s.front ?? s.back ?? 0;
    const depth = s.left ?? 0;
    return width * depth;
  }
  return 0;
}

const ADD_ON_LABELS: Record<string, string> = {
  ventBaffle: 'Vent Baffle',
  window: 'Window',
  slideByDoor: 'Slide-By Door',
  stripCurtain: 'Strip Curtain',
};

export function calculateQuote(enc: EnclosureData): QuoteBreakdown {
  const sqFtPrice = PRICING.panelSqFt[enc.panelType];
  const wallAreas = computeWallAreas(enc);
  const rArea = computeRoofArea(enc);
  const lineItems: LineItem[] = [];

  for (const [label, area] of Object.entries(wallAreas)) {
    lineItems.push({ label, area, unitPrice: sqFtPrice, total: area * sqFtPrice });
  }

  if (enc.hasRoof && rArea > 0) {
    lineItems.push({ label: 'Roof', area: rArea, unitPrice: sqFtPrice, total: rArea * sqFtPrice });
  }

  const addOnEntries = Object.entries(enc.addOns) as [keyof typeof PRICING.addOns, { enabled: boolean; quantity: number }][];
  for (const [key, addon] of addOnEntries) {
    if (addon.enabled && addon.quantity > 0) {
      const unitPrice = PRICING.addOns[key];
      lineItems.push({
        label: ADD_ON_LABELS[key],
        quantity: addon.quantity,
        unitPrice,
        total: unitPrice * addon.quantity,
      });
    }
  }

  const subtotal = lineItems.reduce((sum, li) => sum + li.total, 0);
  return { lineItems, subtotal, total: subtotal };
}
