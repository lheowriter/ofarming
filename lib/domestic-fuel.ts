export const domesticFuelPrefix = "Domestic wholesale fuel · ";

export function isDomesticFuelInquiry(terms: string | null | undefined) {
  return terms?.startsWith(domesticFuelPrefix) ?? false;
}
