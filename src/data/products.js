import aeroCarryBackpackImage from '../assets/products/aero-carry-backpack.jpg';
import creamVeilConcealerImage from '../assets/products/cream-veil-concealer.jpg';
import glassGlowHighlighterImage from '../assets/products/glass-glow-highlighter.jpg';
import goldLayeredNecklaceImage from '../assets/products/gold-layered-necklace.jpg';
import midnightBlackWayfarersImage from '../assets/products/midnight-black-wayfarers.jpg';
import mochaLipSculptImage from '../assets/products/mocha-lip-sculpt.jpg';
import wovenSummerHatImage from '../assets/products/woven-summer-hat.jpg';
import classicWhiteTshirtImage from '../assets/products/classic-white-tshirt.png';
import studioLinenShirtImage from '../assets/products/studio-linen-shirt.png';
import classicBlueJeansImage from '../assets/products/classic-blue-jeans.png';
import contourDenimJacketImage from '../assets/products/contour-denim-jacket.png';
import minimalWoolCoatImage from '../assets/products/minimal-wool-coat.png';
import silkMidiDressImage from '../assets/products/silk-midi-dress.png';

const FOOTWEAR_IMAGE = '/src/assets/images/product_footwear_sneakers_1796734302969.jpg';
const TAILORING_IMAGE = '/src/assets/images/editorial_tailoring_showcase_1796734301615.jpg';
const AVIATOR_IMAGE = '/src/assets/images/product_aviator_eyewear_1796735946753.jpg';
const SQUARE_OPTICAL_IMAGE = '/src/assets/images/product_square_optical_1796735947482.jpg';
const CASHMERE_IMAGE = '/src/assets/images/product_cashmere_sweater_1796735948357.jpg';
const TROUSERS_IMAGE = '/src/assets/images/product_tailored_trousers_1796735946334.jpg';
const TOTE_IMAGE = '/src/assets/images/product_obsidian_tote_1796735947253.jpg';

const CATALOG_BLUEPRINTS = [
  {
    category: 'Outerwear',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Charcoal', 'Indigo Slate', 'Chalk'],
    items: [
      {
        id: 1,
        _id: 'prod_001',
        name: 'Minimal Charcoal Wool Coat',
        price: 186,
        rating: 4.9,
        accent: 'Double-faced virgin wool',
        badge: 'Signature',
        inventory: 25,
        image: minimalWoolCoatImage,
      },
      {
        id: 2,
        _id: 'prod_002',
        name: 'Contour Denim Trucker Jacket',
        price: 92,
        rating: 4.7,
        accent: 'Structured selvedge utility',
        badge: 'Best Seller',
        inventory: 45,
        image: contourDenimJacketImage,
      },
      {
        id: 3,
        _id: 'prod_003',
        name: 'Atelier Tailored Suiting Ensemble',
        price: 265,
        rating: 4.8,
        accent: 'Architectural shoulder drape',
        badge: 'Runway Edit',
        inventory: 18,
        image: TAILORING_IMAGE,
      },
    ],
  },
  {
    category: 'Tops',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Optic White', 'Warm Ecru', 'Slate'],
    items: [
      {
        id: 4,
        _id: 'prod_004',
        name: 'Classic Minimal White T-Shirt',
        price: 45,
        rating: 4.9,
        accent: '280gsm organic combed cotton',
        badge: 'Essential',
        inventory: 85,
        image: classicWhiteTshirtImage,
      },
      {
        id: 5,
        _id: 'prod_005',
        name: 'Studio Linen Button Shirt',
        price: 68,
        rating: 4.8,
        accent: 'Breathable Belgian flax',
        badge: 'New In',
        inventory: 54,
        image: studioLinenShirtImage,
      },
      {
        id: 6,
        _id: 'prod_006',
        name: 'Oatmeal Cashmere Ribbed Knit',
        price: 185,
        rating: 4.9,
        accent: 'Grade-A Mongolian cashmere',
        badge: 'Atelier Knit',
        inventory: 22,
        image: CASHMERE_IMAGE,
      },
    ],
  },
  {
    category: 'Bottoms',
    vtoType: 'lower-body',
    sizes: ['26', '28', '30', '32', '34'],
    colors: ['Raw Indigo', 'Graphite'],
    items: [
      {
        id: 7,
        _id: 'prod_007',
        name: 'Classic Indigo Denim Jeans',
        price: 110,
        rating: 4.8,
        accent: 'Straight selvedge leg',
        badge: 'Core',
        inventory: 62,
        image: classicBlueJeansImage,
      },
      {
        id: 8,
        _id: 'prod_008',
        name: 'Wide-Leg Pleated Trousers',
        price: 145,
        rating: 4.8,
        accent: 'Double-pleat Italian wool',
        badge: 'Tailored',
        inventory: 34,
        image: TROUSERS_IMAGE,
      },
    ],
  },
  {
    category: 'Dresses',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Deep Emerald', 'Obsidian'],
    items: [
      {
        id: 9,
        _id: 'prod_009',
        name: 'Emerald Silk Bias-Cut Midi Dress',
        price: 210,
        rating: 4.9,
        accent: '19mm mulberry silk satin',
        badge: 'Evening Edit',
        inventory: 19,
        image: silkMidiDressImage,
      },
    ],
  },
  {
    category: 'Shoes',
    vtoType: 'feet',
    sizes: ['7', '8', '9', '10', '11'],
    colors: ['Chalk / Stone', 'Obsidian'],
    items: [
      {
        id: 10,
        _id: 'prod_010',
        name: 'Aero Nappa Leather Sneakers',
        price: 220,
        rating: 4.9,
        accent: 'Italian calfskin low-top',
        badge: 'Limited Run',
        inventory: 28,
        image: FOOTWEAR_IMAGE,
      },
    ],
  },
  {
    category: 'Glasses',
    vtoType: 'face',
    sizes: ['One Size'],
    colors: ['Matte Black', 'Brushed Titanium'],
    items: [
      {
        id: 11,
        _id: 'prod_011',
        name: 'Midnight Black Wayfarers',
        price: 126,
        rating: 4.8,
        accent: 'Polarized UV400 acetate',
        badge: 'AR Ready',
        inventory: 48,
        tryOn: { overlayKey: 'wayfarer', widthMultiplier: 1.12, bridgeOffsetY: 0 },
        image: midnightBlackWayfarersImage,
      },
      {
        id: 12,
        _id: 'prod_012',
        name: 'Brushed Titanium Aviators',
        price: 149,
        rating: 4.8,
        accent: 'Featherweight titanium wire',
        badge: 'AR Ready',
        inventory: 36,
        tryOn: { overlayKey: 'aviator', widthMultiplier: 1.18, bridgeOffsetY: -0.01 },
        image: AVIATOR_IMAGE,
      },
      {
        id: 13,
        _id: 'prod_013',
        name: 'Architect Tortoise Optical Frames',
        price: 142,
        rating: 4.7,
        accent: 'Sculpted Japanese acetate',
        badge: 'AR Ready',
        inventory: 31,
        tryOn: { overlayKey: 'square', widthMultiplier: 1.1, bridgeOffsetY: 0 },
        image: SQUARE_OPTICAL_IMAGE,
      },
    ],
  },
  {
    category: 'Accessories',
    vtoType: 'accessories',
    sizes: ['One Size'],
    colors: ['Obsidian', 'Natural Straw'],
    items: [
      {
        id: 14,
        _id: 'prod_014',
        name: 'Obsidian Calfskin Tote',
        price: 395,
        rating: 4.9,
        accent: 'Full-grain leather & palladium',
        badge: 'Signature',
        inventory: 16,
        image: TOTE_IMAGE,
      },
      {
        id: 15,
        _id: 'prod_015',
        name: 'Aero Carry Backpack',
        price: 138,
        rating: 4.7,
        accent: 'Ballistic nylon commuter pack',
        badge: 'Commute',
        inventory: 40,
        image: aeroCarryBackpackImage,
      },
      {
        id: 16,
        _id: 'prod_016',
        name: 'Woven Summer Hat',
        price: 38,
        rating: 4.5,
        accent: 'Hand-braided raffia weave',
        badge: 'Seasonal',
        inventory: 33,
        image: wovenSummerHatImage,
      },
    ],
  },
  {
    category: 'Jewelry',
    vtoType: 'neck',
    sizes: ['One Size'],
    colors: ['18k Gold Vermeil'],
    items: [
      {
        id: 17,
        _id: 'prod_017',
        name: 'Gold Layered Necklace',
        price: 52,
        rating: 4.7,
        accent: '18k gold plated chain duo',
        badge: 'Bestseller',
        inventory: 42,
        image: goldLayeredNecklaceImage,
      },
    ],
  },
  {
    category: 'Makeup',
    vtoType: 'face',
    sizes: ['Standard'],
    colors: ['Neutral Porcelain', 'Warm Mocha'],
    items: [
      {
        id: 18,
        _id: 'prod_018',
        name: 'Glass Glow Highlighter',
        price: 29,
        rating: 4.6,
        accent: 'Weightless luminous balm',
        badge: 'Atelier Beauty',
        inventory: 64,
        image: glassGlowHighlighterImage,
      },
      {
        id: 19,
        _id: 'prod_019',
        name: 'Mocha Lip Sculpt',
        price: 26,
        rating: 4.5,
        accent: 'Velvet contour lip tint',
        badge: 'Neutral Edit',
        inventory: 70,
        image: mochaLipSculptImage,
      },
      {
        id: 20,
        _id: 'prod_020',
        name: 'Cream Veil Concealer',
        price: 27,
        rating: 4.5,
        accent: 'Buildable satin finish',
        badge: 'Everyday',
        inventory: 58,
        image: creamVeilConcealerImage,
      },
    ],
  },
];

export const PRODUCTS = CATALOG_BLUEPRINTS.flatMap((group) =>
  group.items.map((item) => ({
    category: group.category,
    vtoType: group.vtoType,
    sizes: group.sizes,
    colors: group.colors,
    description: `${item.name} pairs ${item.accent.toLowerCase()} with measured proportions, engineered for balanced drape and virtual silhouette preview.`,
    ...item,
  }))
);

export const CATEGORIES = ['All', ...CATALOG_BLUEPRINTS.map((group) => group.category)];

export function getProductById(id) {
  return PRODUCTS.find((product) => String(product.id) === String(id) || String(product._id) === String(id));
}
