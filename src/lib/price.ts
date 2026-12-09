export function effectivePrice(price: number, salePrice: number | null | undefined): number {
  return salePrice && salePrice > 0 && salePrice < price ? salePrice : price;
}

export function discountPercent(price: number, salePrice: number | null | undefined): number {
  if (!salePrice || salePrice <= 0 || salePrice >= price || price <= 0) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function cartItemPrice(p: { price: number; salePrice: number | null }) {
  return effectivePrice(p.price, p.salePrice);
}
