// Uniqlo-style colour names ("<code> <NAME>"). Hex values are approximate swatches.
// To add a colour, add a line here: it appears automatically in the admin form and store.
export const COLORS = {
  '00 WHITE': '#FFFFFF',
  '01 OFF WHITE': '#F2EFE6',
  '02 LIGHT GRAY': '#D9D9D9',
  '03 GRAY': '#BDBDBD',
  '05 GRAY': '#8E8E8E',
  '08 DARK GRAY': '#4A4A4A',
  '09 BLACK': '#1A1A1A',
  '12 PINK': '#E8A9B5',
  '15 RED': '#C8202F',
  '18 WINE': '#6E1F2E',
  '30 NATURAL': '#E6DCC8',
  '31 BEIGE': '#D2BC9B',
  '55 GREEN': '#4A7C4E',
  '56 OLIVE': '#6B6B3C',
  '60 LIGHT BLUE': '#A9C5E2',
  '64 BLUE': '#4F7CBA',
  '65 BLUE': '#3B66A8',
  '68 BLUE': '#2C4F8A',
  '69 NAVY': '#1F2A44'
};
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
export const DEFAULT_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
// Who the product is for. "Unisex" and "None" products show under All, Women and Men;
// "None" also hides the gender label.
export const GENDERS = ['Women', 'Men', 'Unisex', 'None'];
// Main product categories (edit this list to add or rename categories).
export const CATEGORIES = [
  'T-Shirts & Tops', 'Shirts', 'Hoodies & Sweatshirts', 'Sweaters & Cardigans', 'Jackets & Outerwear',
  'Pants & Trousers', 'Jeans', 'Skirts & Dresses', 'Innerwear', 'Accessories'
];
// Categories switched off for now: their products are not shown in the store. Remove a name to bring it back.
export const HIDDEN_CATEGORIES = ['Accessories'];
export const TAGS = ['', 'New', 'Bestseller', 'Sale'];
export const FREE_SHIP = 5000;
export const MAX_IMAGES = 6; // per colour
export const money = n => 'Rs ' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
