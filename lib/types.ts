export type Product = {
  id: string; legacy_id: string | null; name: string; slug: string;
  description: string; specs: Record<string, unknown>; price_paise: number;
  compare_at_paise: number | null; category: string; badge: string | null;
  published: boolean; images: string[];
  variants: { id: string; label: string; stock: number; active: boolean; size?:string|null; colour?:string|null }[];
};
export const MAX_CART_QUANTITY=10;
export type CartLine = { productId: string; variantId: string; name: string; image: string; label: string; price: number; qty: number; maxQty?:number };
export const money = (paise: number) => new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',maximumFractionDigits:paise % 100 ? 2 : 0}).format(paise/100);
