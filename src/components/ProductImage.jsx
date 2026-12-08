import { useEffect, useMemo, useState } from 'react';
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

const NAME_IMAGE_MAP = {
  'minimal charcoal wool coat': minimalWoolCoatImage,
  'contour denim trucker jacket': contourDenimJacketImage,
  'atelier tailored suiting ensemble': TAILORING_IMAGE,
  'classic minimal white t-shirt': classicWhiteTshirtImage,
  'studio linen button shirt': studioLinenShirtImage,
  'oatmeal cashmere ribbed knit': CASHMERE_IMAGE,
  'classic indigo denim jeans': classicBlueJeansImage,
  'wide-leg pleated trousers': TROUSERS_IMAGE,
  'emerald silk bias-cut midi dress': silkMidiDressImage,
  'aero nappa leather sneakers': FOOTWEAR_IMAGE,
  'midnight black wayfarers': midnightBlackWayfarersImage,
  'brushed titanium aviators': AVIATOR_IMAGE,
  'architect tortoise optical frames': SQUARE_OPTICAL_IMAGE,
  'obsidian calfskin tote': TOTE_IMAGE,
  'aero carry backpack': aeroCarryBackpackImage,
  'woven summer hat': wovenSummerHatImage,
  'gold layered necklace': goldLayeredNecklaceImage,
  'glass glow highlighter': glassGlowHighlighterImage,
  'mocha lip sculpt': mochaLipSculptImage,
  'cream veil concealer': creamVeilConcealerImage,
};

const CATEGORY_DEFAULT_IMAGE = {
  Outerwear: minimalWoolCoatImage,
  Tops: studioLinenShirtImage,
  Bottoms: TROUSERS_IMAGE,
  Dresses: silkMidiDressImage,
  Accessories: TOTE_IMAGE,
  Glasses: AVIATOR_IMAGE,
  Makeup: glassGlowHighlighterImage,
  Jewelry: goldLayeredNecklaceImage,
  Shoes: FOOTWEAR_IMAGE,
};

export function resolveLocalProductImage(product, rawSrc) {
  const src = rawSrc || product?.image || '';
  if (
    src &&
    !src.includes('images.unsplash.com') &&
    !src.includes('lh3.googleusercontent.com') &&
    !src.includes('-overlay.svg')
  ) {
    return src;
  }
  const byName = product?.name ? NAME_IMAGE_MAP[product.name.toLowerCase()] : undefined;
  if (byName) return byName;
  if (product?.category && CATEGORY_DEFAULT_IMAGE[product.category]) {
    return CATEGORY_DEFAULT_IMAGE[product.category];
  }
  return TAILORING_IMAGE;
}

function buildFallbackSvg(product) {
  const title = (product?.name || 'Fitsy Piece').replace(/[<>&"']/g, '');
  const category = (product?.category || 'Atelier').toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#141827"/>
          <stop offset="100%" stop-color="#1d243b"/>
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#g)" />
      <rect x="48" y="48" width="704" height="904" fill="none" stroke="#94a3b8" stroke-opacity="0.24" stroke-width="2" />
      <path d="M270 360 L330 270 L400 300 L470 270 L530 360 L490 400 L475 375 L475 630 L325 630 L325 375 L310 400 Z" fill="none" stroke="#93c5fd" stroke-opacity="0.7" stroke-width="5" stroke-linejoin="round"/>
      <text x="72" y="830" font-size="22" letter-spacing="6" fill="#93c5fd" font-family="sans-serif">${category}</text>
      <text x="72" y="885" font-size="38" font-weight="600" fill="#f8fafc" font-family="sans-serif">${title}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export default function ProductImage({ product, src, alt, className = '', ...rest }) {
  const resolvedSrc = useMemo(() => resolveLocalProductImage(product, src), [product, src]);
  const fallbackSrc = useMemo(() => buildFallbackSvg(product || { name: alt }), [product, alt]);
  const [currentSrc, setCurrentSrc] = useState(resolvedSrc || fallbackSrc);

  useEffect(() => {
    setCurrentSrc(resolvedSrc || fallbackSrc);
  }, [resolvedSrc, fallbackSrc]);

  return (
    <img
      {...rest}
      referrerPolicy="no-referrer"
      src={currentSrc}
      alt={alt || product?.name || 'Garment image'}
      className={className}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        }
      }}
    />
  );
}
