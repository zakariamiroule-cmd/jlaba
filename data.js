// Product catalog and store configuration for ATELIER NŌR

const CURRENCIES = {
  MAD: { symbol: 'MAD', rate: 1, label: 'MAD', position: 'suffix' },
  EUR: { symbol: '€', rate: 0.092, label: 'EUR €', position: 'prefix' },
  GBP: { symbol: '£', rate: 0.079, label: 'GBP £', position: 'prefix' },
  USD: { symbol: '$', rate: 0.10, label: 'USD $', position: 'prefix' }
};

const PROMO_CODES = {
  WELCOME10: { discount: 0.10, label: '10% off your order' },
  WINTER20: { discount: 0.20, label: '20% seasonal privilege' }
};

// All base prices are stored in Moroccan Dirhams (MAD)
const FREE_SHIPPING_THRESHOLD = 1500;
const FLAT_SHIPPING_FEE = 120;

const PRODUCTS = [
  {
    id: 'atlas-embroidered-djellaba',
    name: 'Atlas Embroidered Djellaba',
    category: 'djellabas',
    material: 'Brushed Sand Crepe & Floral Embroidery',
    price: 3400,
    originalPrice: null,
    badge: 'NEW',
    isNew: true,
    featured: 1,
    image: 'images/studio/1-djellaba-beige-studio.png',
    colors: [
      {
        name: 'Warm Sand',
        hex: '#d8bf9b',
        image: 'images/studio/1-djellaba-beige-studio.png'
      },
      {
        name: 'Almond Ivory',
        hex: '#e9dfd0',
        image: 'images/studio/1-djellaba-beige-ivory-studio.png'
      }
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description:
      'A graceful hooded djellaba tailored in soft sand-toned crepe with delicate botanical embroidery along the neckline and sleeves. Finished with hand-braided sfifa edging and matching tassels down the center front.',
    details: [
      'Relaxed full-length A-line silhouette with classic pointed hood',
      'Hand-embroidered floral motifs in sage, rose, and muted gold thread',
      'Traditional braided sfifa front placket with delicate tassels',
      'Specialist dry clean only; steam lightly to refresh'
    ],
    stock: 7
  },
  {
    id: 'fez-floral-caftan',
    name: 'Fez Floral Ivory Caftan',
    category: 'caftans',
    material: 'Ivory Silk-Crepe & Gold Braiding',
    price: 4800,
    originalPrice: null,
    badge: 'LIMITED',
    isNew: true,
    featured: 2,
    image: 'images/studio/2-caftan-white-studio.png',
    colors: [
      {
        name: 'Warm Ivory',
        hex: '#f1ece2',
        image: 'images/studio/2-caftan-white-studio.png'
      },
      {
        name: 'Soft Champagne',
        hex: '#e4d8c3',
        image: 'images/studio/2-caftan-white-champagne-studio.png'
      }
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description:
      'An heirloom-inspired ceremonial caftan crafted in luminous ivory crepe. Vertical trails of pastel floral embroidery elongate the sweeping silhouette, framed by subtle gold sfifa trim and traditional aakad buttons.',
    details: [
      'Fitted bodice opening into a dramatic flared floor-length skirt',
      'Fine multicolored botanical embroidery across chest, sleeves, and front panels',
      'Hand-knotted aakad closures along the neckline',
      'Made in small batches; specialist dry clean only'
    ],
    stock: 4
  },
  {
    id: 'rif-hooded-djellaba',
    name: 'Rif Heritage Hooded Djellaba',
    category: 'djellabas',
    material: 'Chestnut Wool-Blend & Gold Sfifa',
    price: 2950,
    originalPrice: 3480,
    badge: '-15%',
    isNew: false,
    featured: 3,
    image: 'images/studio/3-hooded-brown-studio.png',
    colors: [
      {
        name: 'Chestnut Brown',
        hex: '#6e321e',
        image: 'images/studio/3-hooded-brown-studio.png'
      },
      {
        name: 'Deep Espresso',
        hex: '#432820',
        image: 'images/studio/3-hooded-brown-espresso-studio.png'
      }
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description:
      'Tailored from rich chestnut wool-blend fabric with crisp architectural drape. Elevated with intricate geometric gold embroidery along the front placket, cuffs, shoulders, and generous hood lined in warm gold.',
    details: [
      'Straight full-length cut with tailored side walking slits',
      'Contrast geometric gold sfifa trim along center, cuffs, and seams',
      'Lined hood and front zipper closure for effortless wear',
      'Dry clean recommended'
    ],
    stock: 6
  },
  {
    id: 'essaouira-sage-dress',
    name: 'Essaouira Sage Lace Dress',
    category: 'dresses',
    material: 'Sage Matte Crepe & Scalloped Lace',
    price: 2450,
    originalPrice: null,
    badge: 'NEW',
    isNew: true,
    featured: 4,
    image: 'images/studio/4-dress-green-studio.png',
    colors: [
      {
        name: 'Muted Sage',
        hex: '#aeb5a8',
        image: 'images/studio/4-dress-green-studio.png'
      },
      {
        name: 'Dusty Cream',
        hex: '#e5dfd6',
        image: 'images/studio/4-dress-green-cream-studio.png'
      }
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description:
      'Minimalist femininity in pale sage matte crepe. Vertical pintuck pleats shape a gently flared silhouette accented with scalloped ivory lace and blush floral embroidery down the V-neckline, center front, and cuffs.',
    details: [
      'Fluid long-sleeve silhouette with refined V-neckline',
      'Scalloped cream guipure lace trim accented with soft blush florals',
      'Structured vertical seam pleats for graceful drape and movement',
      'Gentle cold hand wash or specialist dry clean'
    ],
    stock: 9
  }
];

const SIZE_GUIDE = [
  { size: 'XS', chest: '32–34"', waist: '25–27"', hip: '35–37"', eu: '34 / 44' },
  { size: 'S', chest: '34–36"', waist: '27–29"', hip: '37–39"', eu: '36 / 46' },
  { size: 'M', chest: '36–39"', waist: '29–32"', hip: '39–42"', eu: '38 / 48' },
  { size: 'L', chest: '39–42"', waist: '32–35"', hip: '42–45"', eu: '40 / 50' },
  { size: 'XL', chest: '42–45"', waist: '35–38"', hip: '45–48"', eu: '42 / 52' }
];
