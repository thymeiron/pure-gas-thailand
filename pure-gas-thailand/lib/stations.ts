export const fuelTypes = ['benzine_95', 'bangchak_hi_premium_98_plus'] as const;

export type FuelType = (typeof fuelTypes)[number];

export const fuelLabels: Record<FuelType, string> = {
  benzine_95: 'เบนซิน 95 แท้',
  bangchak_hi_premium_98_plus: 'แก๊สโซฮอล์ 98+ (มีเอทานอล)',
};

export function normalizeSearch(value: string) {
  return value.normalize('NFC').trim().toLowerCase();
}

export function googleMapsDirections(latitude: number, longitude: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}
