export function convertCurrency(amount: number, rates: number): number {
  const amountInBase = amount / rates;

  return Number(amountInBase.toFixed(2));
}
