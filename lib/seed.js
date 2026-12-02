const base = Date.parse('2026-10-01T00:00:00Z');
const SIZED = ['XS', 'S', 'M', 'L', 'XL'];
const P = (id, name, gender, category, type, price, colors, desc, tag = '') => ({
  id: String(id), name, gender, category, type, price, description: desc, tag,
  colors: colors.map(name => ({ name, images: [] })),
  sizes: category === 'Accessories' ? [] : SIZED,
  active: true, createdAt: new Date(base - id * 86400000).toISOString()
});

export const SEED = [
  P(1, 'Essential Tee', 'Men', 'T-Shirts & Tops', 'tee', 1990, ['01 OFF WHITE', '09 BLACK', '56 OLIVE'], 'Heavyweight organic cotton jersey with a relaxed, boxy fit.', 'Bestseller'),
  P(2, 'Everyday Hoodie', 'Men', 'Hoodies & Sweatshirts', 'hoodie', 4990, ['03 GRAY', '69 NAVY', '09 BLACK'], '440gsm brushed fleece. Garment-dyed for a soft, lived-in feel.', 'New'),
  P(3, 'Linen Shirt', 'Women', 'Shirts', 'shirt', 3990, ['56 OLIVE', '01 OFF WHITE', '12 PINK'], 'Breathable European linen with mother-of-pearl buttons.'),
  P(4, 'Wide Leg Trouser', 'Women', 'Pants & Trousers', 'pants', 4490, ['09 BLACK', '30 NATURAL', '69 NAVY'], 'High-rise, fluid drape and a clean front with no pleats.', 'New'),
  P(5, 'Straight Denim', 'Men', 'Jeans', 'pants', 5490, ['64 BLUE', '09 BLACK'], 'Japanese selvedge denim. Cut straight, built to fade.'),
  P(6, 'Cropped Cardigan', 'Women', 'Sweaters & Cardigans', 'cardigan', 4990, ['01 OFF WHITE', '15 RED', '56 OLIVE'], 'Merino wool blend knit with a cropped, easy silhouette.', 'Bestseller'),
  P(7, 'Overshirt Jacket', 'Men', 'Jackets & Outerwear', 'jacket', 6990, ['56 OLIVE', '30 NATURAL', '69 NAVY'], 'Waxed cotton twill with chest pockets and a boxy cut.'),
  P(8, 'Ribbed Tank', 'Women', 'T-Shirts & Tops', 'tank', 1290, ['09 BLACK', '01 OFF WHITE', '15 RED', '12 PINK'], 'Stretch rib cotton. Fits close, layers well.'),
  P(9, 'Midi Slip Skirt', 'Women', 'Skirts & Dresses', 'skirt', 3990, ['12 PINK', '09 BLACK', '56 OLIVE'], 'Bias-cut satin with a soft sheen and elastic-free waist.', 'New'),
  P(10, 'Canvas Tote', 'None', 'Accessories', 'tote', 1490, ['30 NATURAL', '09 BLACK'], 'Thick organic canvas with an internal zip pocket.'),
  P(11, 'Wool Beanie', 'None', 'Accessories', 'beanie', 1290, ['03 GRAY', '69 NAVY', '15 RED'], 'Ribbed lambswool in a slouchy fit. Naturally warm.'),
  P(12, 'Quilted Vest', 'Men', 'Jackets & Outerwear', 'vest', 5990, ['09 BLACK', '56 OLIVE'], 'Recycled fill, water-resistant shell, lightweight warmth.')
];
