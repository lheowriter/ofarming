const quantity = /^(\d{1,12}|\d{1,3}(?:,\d{3}){1,3})(?:\.(\d{1,3}))?\s*(mt|metric ton(?:ne)?s?|gal(?:lon)?s?|lit(?:er|re)s?|l)\s*(?:(?:\/\s*|per\s+)(day|week|month)|(?:daily|weekly|monthly))$/i;

function parseVolume(value: string | null | undefined) {
  const text = value?.trim().toLowerCase() ?? "";
  const match = quantity.exec(text);
  if (!match) return null;
  const [, whole, fraction, reportedUnit, interval] = match;
  const amount = Number(whole.replaceAll(",", "")) * 1000 + Number((fraction ?? "").padEnd(3, "0"));
  if (!Number.isSafeInteger(amount) || amount <= 0) return null;
  const unit = reportedUnit.startsWith("g") ? "gallons" : reportedUnit.startsWith("l") ? "liters" : "metric tons";
  const period = interval ?? (text.endsWith("daily") ? "day" : text.endsWith("weekly") ? "week" : "month");
  return { amount, unit, period };
}

export function volumeFlag(buyerValue: string | null, supplierValue: string | null) {
  const buyer = parseVolume(buyerValue);
  const supplier = parseVolume(supplierValue);
  if (!buyer || !supplier) {
    return "Volume comparison needs a single quantity, unit and supply frequency from both parties.";
  }
  if (buyer.unit !== supplier.unit || buyer.period !== supplier.period) {
    return "Volume comparison needs matching units and supply frequencies.";
  }
  const difference = buyer.amount - supplier.amount;
  if (difference <= 0) return null;
  const amount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 }).format(difference / 1000);
  return `Reported volume shortfall: ${amount} ${buyer.unit} per ${buyer.period}.`;
}
