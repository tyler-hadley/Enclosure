export type PanelType = 'barrierSeptumComposite' | 'barrierBackedComposite';
export type SideCount = 1 | 2 | 3 | 4;
export type MountingMethod = 'floor' | 'wall' | 'ceiling' | 'suspended';
export type EnclosureColor = 'gray' | 'white' | 'black' | 'tan';

export interface AddOnItem {
  enabled: boolean;
  quantity: number;
}

export interface AddOns {
  ventBaffle: AddOnItem;
  window: AddOnItem;
  slideByDoor: AddOnItem;
  stripCurtain: AddOnItem;
}

export interface ContactData {
  firstName: string;
  lastName: string;
  companyName: string;
  email: string;
  phone: string;
  address?: string;
  vendorRep?: string;
}

export interface SideLengths {
  front?: number;
  back?: number;
  left?: number;
  right?: number;
}

export interface EnclosureData {
  sideCount: SideCount;
  hasRoof: boolean;
  mountingMethod: MountingMethod;
  height: number;
  sideLengths: SideLengths;
  panelType: PanelType;
  addOns: AddOns;
  color: EnclosureColor;
}

export interface LineItem {
  label: string;
  area?: number;
  quantity?: number;
  unitPrice: number;
  total: number;
}

export interface QuoteBreakdown {
  lineItems: LineItem[];
  subtotal: number;
  total: number;
}

export interface FullQuoteData {
  contact: ContactData;
  enclosure: EnclosureData;
  breakdown: QuoteBreakdown;
  quoteNumber: string;
  quoteDate: string;
}
