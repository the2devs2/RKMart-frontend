// Turns API products/categories into the shape the storefront components use.

export const DELIVERY_MINUTES = 30;
export const PLACEHOLDER_IMAGE = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#f3f4f6"/><text x="100" y="108" font-family="sans-serif" font-size="14" fill="#9ca3af" text-anchor="middle">No image</text></svg>'
);

export function mapProduct(p) {
  const variants = (p.variants || []).map((v) => ({
    id: v.id,
    name: v.variant_name,
    price: Number(v.price),
    mrp: v.mrp != null ? Number(v.mrp) : null,
    stock: v.stock_quantity,
  }));
  const first = variants[0];
  const mrp = first?.mrp && first.mrp > first.price ? first.mrp : null;
  return {
    id: p.id,
    name: p.name,
    description: p.description || '',
    image: p.image || PLACEHOLDER_IMAGE,
    category: p.category_name || 'Other',
    categoryId: p.category_id != null ? String(p.category_id) : 'other',
    isFeatured: Boolean(p.is_featured),
    variants,
    options: variants.map((v) => v.name),
    weight: first?.name || '',
    price: first?.price ?? 0,
    mrp,
    discount: mrp ? `${Math.round(((mrp - first.price) / mrp) * 100)}% OFF` : null,
    stock: variants.reduce((sum, v) => sum + v.stock, 0),
  };
}

export function mapCategory(c) {
  return {
    id: String(c.id),
    slug: String(c.id),
    name: c.name,
    icon: c.image || PLACEHOLDER_IMAGE,
    itemCount: `${c.product_count ?? 0} item${c.product_count === 1 ? '' : 's'}`,
  };
}

// The variant (size/pack) the shopper has selected, with its own price and stock.
export function getVariant(product, optionName) {
  return product.variants?.find((v) => v.name === optionName) || product.variants?.[0] || null;
}

export function cartLineFor(product, optionName) {
  const variant = getVariant(product, optionName);
  if (!variant) return null;
  const hasMrp = variant.mrp && variant.mrp > variant.price;
  return {
    ...product,
    variantId: variant.id,
    selectedOption: variant.name,
    price: variant.price,
    mrp: hasMrp ? variant.mrp : null,
    stock: variant.stock,
  };
}

export const ORDER_STATUS = {
  pending: { label: 'Waiting for approval', color: 'bg-amber-100 text-amber-800', step: 0 },
  approved: { label: 'Approved - packing', color: 'bg-blue-100 text-blue-800', step: 1 },
  out_for_delivery: { label: 'Out for delivery', color: 'bg-indigo-100 text-indigo-800', step: 2 },
  delivered: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-800', step: 3 },
  rejected: { label: 'Rejected', color: 'bg-rose-100 text-rose-800', step: -1 },
  cancelled: { label: 'Cancelled', color: 'bg-gray-200 text-gray-700', step: -1 },
};

export const formatINR = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
export const formatDateTime = (d) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

// URL for a category's own page, e.g. /category/10-personal-care
export const categoryPath = (cat) =>
  `/category/${cat.id}-${String(cat.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

// Scroll to a block on the home page; goes to the home page first when on another page.
export function goToSection(navigate, id) {
  const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  if (window.location.pathname !== '/') {
    navigate('/');
    setTimeout(scroll, 200);
  } else {
    scroll();
  }
}
