export const catalogueSections = [
  { slug: 'all', label: 'All drops', description: 'Explore the full collection.' },
  { slug: 'new', label: 'New drops', description: 'Pieces added in the last 30 days.' },
  { slug: 'pants', label: 'Pants', description: 'Trousers, denim and relaxed bottoms.' },
  { slug: 'tops', label: 'Tops', description: 'Everyday tees, shirts and layers.' },
  { slug: 'accessories', label: 'Accessories', description: 'The finishing details.' },
  { slug: 'sweat-suits', label: 'Sweat suits', description: 'Matching sweats and tracksuits.' },
] as const;

export type CatalogueSection = typeof catalogueSections[number]['slug'];

export function catalogueHref(section: CatalogueSection) {
  return section === 'all' ? '/catalogue' : '/catalogue/' + section;
}

export function categoryInSection(category: string, section: CatalogueSection) {
  const name = category.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (section === 'pants') return /\b(pants|trousers|jeans|denim|joggers|bottoms|shorts)\b/.test(name);
  if (section === 'tops') return /\b(tops?|tees?|tshirts?|t shirts?|shirts?|hoodies?|sweatshirts?|knitwear|jackets?)\b/.test(name);
  if (section === 'accessories') return /\b(accessories|accessory|belts?|pendants?|jewelry|jewellery|necklaces?|rings?|hats?|caps?|bags?|sunglasses)\b/.test(name);
  if (section === 'sweat-suits') return /\b(sweat ?suits|track ?suits|sweat sets|tracksuits|sweatsuits|lounge sets)\b/.test(name);
  return true;
}
