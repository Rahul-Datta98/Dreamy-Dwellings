export type CategoryKey =
  | 'All'
  | 'Plants'
  | 'Planners (Pots)'
  | 'Figures'
  | 'Paintings'
  | 'Flower Sticks';

export type OccasionKey = 'Wedding' | 'Congratulations' | 'Anniversary' | 'Gift Items';

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryKey, 'All'>;
  slug: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  trending: boolean;
  deal?: boolean;
  occasions: OccasionKey[];
  material: string;
  dimensions: string;
  care: string;
  description: string;
  finish: string;
  inStock: boolean;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetCategory: CategoryKey;
  image: string;
  alt: string;
}

export interface CustomerReview {
  id: string;
  author: string;
  initial: string;
  rating: number;
  quote: string;
  sourceUrl: string;
  highlight?: string;
}

export const BRAND_INFO = {
  name: 'Dreamy Dwellings',
  company: 'Urbanloom Commerce Private Limited',
  tagline: 'Where Style Meets Imagination',
  foundedYear: 2024,
  founders: ['Rakesh Kumar', 'Ankit Goyal', 'Anuj Goyal'],
  phone: '9780310491',
  whatsapp: '916262462762',
  email: 'support@dreamydwellings.in',
  infoEmail: 'info@dreamydwellings.in',
  address: 'Taharpur Rd, GTB Enclave, Dilshad Garden, New Delhi, Delhi, 110095',
  mapUrl:
    'https://maps.google.com/?q=Taharpur+Rd,+GTB+Enclave,+Dilshad+Garden,+New+Delhi,+Delhi+110095',
  welcomeCopy:
    'Sculptural accents, lifelike botanicals, and gallery wall art—selected to bring warmth, calm, and quiet character into Indian homes.',
  lastUpdatedShipping: '14.10.2024',
};

export const HERO_MEDIA = {
  buddha: '/src/assets/images/hero_buddha_sanctuary_1798659358460.jpg',
  botanical: '/src/assets/images/hero_botanical_corner_1798659357886.jpg',
  wallArt: '/src/assets/images/hero_wall_art_gallery_1798659360193.jpg',
  vases: '/src/assets/images/feature_vases_still_life_1798659361315.jpg',
  gifting: '/src/assets/images/feature_gifting_moment_1798659359799.jpg',
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'peace-positivity',
    kicker: 'Sacred Sculptures',
    title: 'A quiet symbol of peace, positivity & grace',
    subtitle:
      'Hand-finished Buddha and Ganesha sculptures proportioned for entry consoles, sanctuaries, and living spaces.',
    ctaLabel: 'Explore Figures',
    targetCategory: 'Figures',
    image: HERO_MEDIA.buddha,
    alt: 'Matte porcelain and brushed gold Buddha head sculpture on travertine console',
  },
  {
    id: 'botanical-calm',
    kicker: 'Botanicals & Planters',
    title: 'Living greenery, effortlessly preserved',
    subtitle:
      'Architectural palms and blossom stems paired with fluted stoneware vessels that stay vibrant in every season.',
    ctaLabel: 'Shop Plants',
    targetCategory: 'Plants',
    image: HERO_MEDIA.botanical,
    alt: 'Sculptural indoor palm and blossom branches in fluted ivory and olive planters',
  },
  {
    id: 'gallery-walls',
    kicker: 'Signature Wall Art',
    title: 'Compose walls with depth and quiet warmth',
    subtitle:
      'Textured teal and gold-leaf canvases finished in brushed champagne frames to anchor modern interiors.',
    ctaLabel: 'View Wall Art',
    targetCategory: 'Paintings',
    image: HERO_MEDIA.wallArt,
    alt: 'Framed deep teal and antique gold abstract painting above walnut credenza',
  },
];

export const CATEGORY_ITEMS: { key: CategoryKey; label: string; shortLabel: string; countLabel?: string }[] = [
  { key: 'All', label: 'All Collections', shortLabel: 'All' },
  { key: 'Plants', label: 'Plants', shortLabel: 'Plants' },
  { key: 'Planners (Pots)', label: 'Planners (Pots)', shortLabel: 'Planters' },
  { key: 'Figures', label: 'Figures', shortLabel: 'Figures' },
  { key: 'Paintings', label: 'Paintings', shortLabel: 'Wall Art' },
  { key: 'Flower Sticks', label: 'Flower Sticks', shortLabel: 'Florals' },
];

export const PRICE_TIERS = [
  { label: 'All Prices', maxPrice: Infinity },
  { label: 'Under ₹500', maxPrice: 500 },
  { label: 'Under ₹2,500', maxPrice: 2500 },
  { label: 'Under ₹5,000', maxPrice: 5000 },
  { label: 'Under ₹10,000', maxPrice: 10000 },
  { label: 'Under ₹25,000', maxPrice: 25000 },
];

export const OCCASIONS: {
  key: OccasionKey;
  title: string;
  subtitle: string;
  category: CategoryKey;
  image: string;
}[] = [
  {
    key: 'Wedding',
    title: 'Wedding',
    subtitle: 'Graceful floral stems & heirloom vessels',
    category: 'Flower Sticks',
    image: '/src/assets/images/products/artificial-soft-pink-lily-flower-stick-dd-2.webp',
  },
  {
    key: 'Congratulations',
    title: 'Congratulations',
    subtitle: 'Statement wall art for new beginnings',
    category: 'Paintings',
    image: '/src/assets/images/products/golden-forest-canopy-on-teal-wall-art-142.webp',
  },
  {
    key: 'Anniversary',
    title: 'Anniversary',
    subtitle: 'Everlasting botanicals that stay in bloom',
    category: 'Plants',
    image: '/src/assets/images/products/artificial-orange-maple-style-spiral-trunk-tree-162.webp',
  },
  {
    key: 'Gift Items',
    title: 'Gift Items',
    subtitle: 'Serene sculptures & keepsake vases',
    category: 'Figures',
    image: '/src/assets/images/products/gold-tone-buddha-with-tiered-lotus-sculpture-36.webp',
  },
];

export const PRODUCTS: Product[] = [
  // Planners (Pots) & Vases
  {
    id: 'aura-spiral-vase',
    name: 'Aura Spiral Vase',
    category: 'Planners (Pots)',
    slug: 'aura-spiral-vase-238',
    price: 2499,
    image: '/src/assets/images/products/aura-spiral-vase.webp',
    trending: false,
    occasions: ['Gift Items', 'Anniversary'],
    material: 'Hand-finished glazed ceramic',
    dimensions: '32 cm H × 16 cm Dia',
    care: 'Wipe gently with a soft dry cloth. Suitable for dried stems or faux florals.',
    description:
      'A sculptural ceramic vessel distinguished by flowing spiral ridges that catch shifting daylight across sideboards and dining tables.',
    finish: 'Satin Ivory Ceramic',
    inStock: true,
  },
  {
    id: 'black-cutwork-vase',
    name: 'Black Cutwork Vase',
    category: 'Planners (Pots)',
    slug: 'black-cutwork-vase-239',
    price: 3999,
    image: '/src/assets/images/products/black-cutwork-vase.webp',
    trending: false,
    deal: true,
    compareAtPrice: 5499,
    occasions: ['Congratulations', 'Gift Items'],
    material: 'Glossy obsidian ceramic with gold-ringed relief & fluted brass neck',
    dimensions: '30 cm H × 18 cm Dia',
    care: 'Dust gently with a soft dry microfiber cloth to protect metallic luster.',
    description:
      'Glossy obsidian ceramic ringed in antique gold with a crystal collar and fluted brass neck.',
    finish: 'Obsidian Black & Brass',
    inStock: true,
  },
  {
    id: 'crimson-luxe-vase',
    name: 'Crimson Luxe Vase',
    category: 'Planners (Pots)',
    slug: 'crimson-luxe-vase-240',
    price: 3299,
    compareAtPrice: 3999,
    image: '/src/assets/images/products/crimson-luxe-vase.webp',
    trending: false,
    occasions: ['Wedding', 'Anniversary'],
    material: 'Kiln-fired crimson ceramic',
    dimensions: '34 cm H × 15 cm Dia',
    care: 'Avoid abrasive cleaners; wipe lightly with a damp lint-free cloth.',
    description:
      'Rich jewel-toned glazing gives this slender silhouette a warm focal presence beside neutral linens and timber furniture.',
    finish: 'Deep Crimson Glaze',
    inStock: true,
  },
  {
    id: 'royal-bloom-vase-245',
    name: 'Royal Bloom Vase',
    category: 'Planners (Pots)',
    slug: 'royal-bloom-vase-245',
    price: 4499,
    compareAtPrice: 5299,
    image: '/src/assets/images/products/royal-bloom-vase-245.webp',
    trending: true,
    occasions: ['Wedding', 'Gift Items'],
    material: 'Hand-glazed mottled ceramic with raised architectural relief',
    dimensions: '31 cm H × 17 cm Dia',
    care: 'Hand wipe only. Keep away from direct harsh chemical sprays.',
    description:
      'Warm amber-gold mottled glazing and subtle crystal accents frame raised pavilion relief—made for blossom stems or solo console display.',
    finish: 'Amber Gold Mottled Glaze',
    inStock: true,
  },
  {
    id: 'timeless-etch-vase-250',
    name: 'Timeless Etch Vase',
    category: 'Planners (Pots)',
    slug: 'timeless-etch-vase-250',
    price: 2799,
    image: '/src/assets/images/products/timeless-etch-vase-250.webp',
    trending: true,
    occasions: ['Congratulations', 'Anniversary'],
    material: 'Etched matte stoneware',
    dimensions: '29 cm H × 15 cm Dia',
    care: 'Spot clean with a dry cloth.',
    description:
      'Finely incised surface motifs add understated tactile craft to mantelpieces, coffee tables, and open wooden shelving.',
    finish: 'Natural Etched Stone',
    inStock: true,
  },
  {
    id: 'mustard-and-black-ribbed-decorative-pot-218',
    name: 'Mustard and Black Ribbed Decorative Pot',
    category: 'Planners (Pots)',
    slug: 'mustard-and-black-ribbed-decorative-pot-218',
    price: 2199,
    image: '/src/assets/images/products/mustard-and-black-ribbed-decorative-pot-218.webp',
    trending: false,
    occasions: ['Gift Items'],
    material: 'Dual-tone ribbed ceramic',
    dimensions: '24 cm H × 20 cm Dia',
    care: 'Wipe with a soft damp cloth; recommended with inner liner for live soil.',
    description:
      'Vertical fluting and warm ochre-black contrast turn everyday planters into grounded graphic accents for sunlit corners.',
    finish: 'Ochre & Matte Black',
    inStock: true,
  },
  {
    id: 'slate-blue-bell-shaped-decorative-vase-221',
    name: 'Slate Blue Bell-Shaped Decorative Vase',
    category: 'Planners (Pots)',
    slug: 'slate-blue-bell-shaped-decorative-vase-221',
    price: 2699,
    compareAtPrice: 3200,
    image: '/src/assets/images/products/slate-blue-bell-shaped-decorative-vase-221.webp',
    trending: false,
    occasions: ['Congratulations', 'Gift Items'],
    material: 'Glazed slate ceramic',
    dimensions: '27 cm H × 16 cm Dia',
    care: 'Wipe dry with soft cloth.',
    description:
      'A calm bell silhouette dressed in muted coastal slate tones that softens stone counters and crisp oak cabinetry.',
    finish: 'Muted Slate Glaze',
    inStock: true,
  },

  // Plants
  {
    id: 'artificial-sago-style-palm-plant-164',
    name: 'Artificial Sago-Style Palm Plant',
    category: 'Plants',
    slug: 'artificial-sago-style-palm-plant-164',
    price: 5299,
    compareAtPrice: 6200,
    image: '/src/assets/images/products/artificial-sago-style-palm-plant-164.webp',
    trending: true,
    occasions: ['Congratulations', 'Anniversary'],
    material: 'UV-stable botanical foliage & textured trunk',
    dimensions: '115 cm H × 65 cm Spread',
    care: 'Zero watering needed. Gently brush fronds with a soft feather duster monthly.',
    description:
      'Lifelike arching fronds radiate from a sculpted natural-look stem, adding effortless architectural greenery to shaded living spaces.',
    finish: 'Natural Botanical Green',
    inStock: true,
  },
  {
    id: 'artificial-multicolour-croton-style-leaf-plant-199',
    name: 'Artificial Multicolour Croton-Style Leaf Plant',
    category: 'Plants',
    slug: 'artificial-multicolour-croton-style-leaf-plant-199',
    price: 3199,
    image: '/src/assets/images/products/artificial-multicolour-croton-style-leaf-plant-199.webp',
    trending: true,
    occasions: ['Gift Items', 'Congratulations'],
    material: 'High-density silk-blend foliage',
    dimensions: '78 cm H × 48 cm Spread',
    care: 'Keep indoors or in covered balconies; wipe leaves with a lightly damp cloth.',
    description:
      'Variegated ribbons of amber, moss green, and russet lend rich organic colour without demanding sunlight or seasonal pruning.',
    finish: 'Variegated Autumn Moss',
    inStock: true,
  },
  {
    id: 'artificial-mixed-fern-and-broad-leaf-plant-197',
    name: 'Artificial Mixed Fern and Broad-Leaf Plant',
    category: 'Plants',
    slug: 'artificial-mixed-fern-and-broad-leaf-plant-197',
    price: 3599,
    compareAtPrice: 4299,
    image: '/src/assets/images/products/artificial-mixed-fern-and-broad-leaf-plant-197.webp',
    trending: false,
    occasions: ['Anniversary', 'Gift Items'],
    material: 'Botanical polymer leaves with weighted nursery base',
    dimensions: '82 cm H × 52 cm Spread',
    care: 'Shape wired stems by hand on arrival. Dust occasionally.',
    description:
      'A lush layering of delicate fern sprays and glossy broad leaves composed for tranquil entryways, study nooks, and bedroom corners.',
    finish: 'Layered Forest Green',
    inStock: true,
  },
  {
    id: 'artificial-orange-maple-style-spiral-trunk-tree-162',
    name: 'Artificial Orange Maple-Style Spiral Trunk Tree',
    category: 'Plants',
    slug: 'artificial-orange-maple-style-spiral-trunk-tree-162',
    price: 5899,
    image: '/src/assets/images/products/artificial-orange-maple-style-spiral-trunk-tree-162.webp',
    trending: false,
    deal: true,
    compareAtPrice: 7699,
    occasions: ['Anniversary', 'Wedding'],
    material: 'Hand-wrapped spiral trunk & autumn canopy leaves',
    dimensions: '140 cm H × 70 cm Spread',
    care: 'Position away from open flames. Lightly dust canopy seasonally.',
    description:
      'A sculpted spiral trunk crowned with warm amber maple foliage for effortless year-round colour.',
    finish: 'Autumn Maple Amber',
    inStock: true,
  },
  {
    id: 'artificial-twin-trunk-monstera-style-plant-189',
    name: 'Artificial Twin-Trunk Monstera-Style Plant',
    category: 'Plants',
    slug: 'artificial-twin-trunk-monstera-style-plant-189',
    price: 6499,
    image: '/src/assets/images/products/artificial-twin-trunk-monstera-style-plant-189.webp',
    trending: false,
    occasions: ['Congratulations', 'Gift Items'],
    material: 'Split-leaf realism foliage & dual sturdy stems',
    dimensions: '125 cm H × 68 cm Spread',
    care: 'Simply fan stems outward after unboxing; wipe leaves gently to refresh sheen.',
    description:
      'Iconic split foliage arranged across two balanced trunks delivers instant calm and scale beside low sofas and reading chairs.',
    finish: 'Deep Botanical Leaf',
    inStock: true,
  },

  // Figures
  {
    id: 'gold-tone-buddha-with-tiered-lotus-sculpture-36',
    name: 'Gold-Tone Buddha with Tiered Lotus Sculpture',
    category: 'Figures',
    slug: 'gold-tone-buddha-with-tiered-lotus-sculpture-36',
    price: 4899,
    compareAtPrice: 5999,
    image: '/src/assets/images/products/gold-tone-buddha-with-tiered-lotus-sculpture-36.webp',
    trending: true,
    occasions: ['Wedding', 'Gift Items', 'Congratulations'],
    material: 'Cast polyresin with antique gold-tone patina',
    dimensions: '38 cm H × 22 cm W',
    care: 'Buff gently with a dry cotton cloth; avoid water immersion.',
    description:
      'A serene meditative figure seated atop intricately sculpted lotus petals, bringing poise and warmth to foyers and sanctuaries.',
    finish: 'Brushed Antique Gold',
    inStock: true,
  },
  {
    id: 'resting-baby-buddha-in-yellow-and-gold-tone-robe-60',
    name: 'Resting Baby Buddha in Yellow and Gold-Tone Robe',
    category: 'Figures',
    slug: 'resting-baby-buddha-in-yellow-and-gold-tone-robe-60',
    price: 2299,
    image: '/src/assets/images/products/resting-baby-buddha-in-yellow-and-gold-tone-robe-60.webp',
    trending: true,
    occasions: ['Gift Items', 'Anniversary'],
    material: 'Hand-painted fine resin',
    dimensions: '21 cm H × 17 cm W',
    care: 'Keep away from prolonged dampness; wipe softly.',
    description:
      'Gentle expression and luminous saffron-gold drapery evoke peaceful stillness on work desks, bedside tables, and gift shelves.',
    finish: 'Saffron & Gold Patina',
    inStock: true,
  },
  {
    id: 'black-and-silver-tone-patterned-buddha-statue-33',
    name: 'Black and Silver-Tone Patterned Buddha Statue',
    category: 'Figures',
    slug: 'black-and-silver-tone-patterned-buddha-statue-33',
    price: 4299,
    compareAtPrice: 4999,
    image: '/src/assets/images/products/black-and-silver-tone-patterned-buddha-statue-33.webp',
    trending: false,
    occasions: ['Congratulations', 'Gift Items'],
    material: 'Sculpted resin with metallic silver relief',
    dimensions: '36 cm H × 21 cm W',
    care: 'Dry soft cloth only.',
    description:
      'A contemporary monochrome interpretation balancing deep obsidian robes with finely patterned silver-tone ornamentation.',
    finish: 'Obsidian & Silver',
    inStock: true,
  },
  {
    id: 'standing-baby-buddha-in-red-and-gold-tone-robe-59',
    name: 'Standing Baby Buddha in Red and Gold-Tone Robe',
    category: 'Figures',
    slug: 'standing-baby-buddha-in-red-and-gold-tone-robe-59',
    price: 2599,
    image: '/src/assets/images/products/standing-baby-buddha-in-red-and-gold-tone-robe-59.webp',
    trending: false,
    occasions: ['Wedding', 'Gift Items'],
    material: 'Hand-painted sculptural resin',
    dimensions: '24 cm H × 13 cm W',
    care: 'Dust regularly using a dry soft brush.',
    description:
      'Warm crimson robes accented in subtle gold bring welcoming joy and auspicious charm to entrance consoles and festive displays.',
    finish: 'Crimson & Gold',
    inStock: true,
  },
  {
    id: 'antique-cream-seated-ganesha-with-ornate-crown-73',
    name: 'Antique Cream Seated Ganesha with Ornate Crown',
    category: 'Figures',
    slug: 'antique-cream-seated-ganesha-with-ornate-crown-73',
    price: 5499,
    compareAtPrice: 6500,
    image: '/src/assets/images/products/antique-cream-seated-ganesha-with-ornate-crown-73.webp',
    trending: false,
    occasions: ['Wedding', 'Congratulations', 'Gift Items'],
    material: 'Artisanal stone-finish polyresin',
    dimensions: '30 cm H × 22 cm W',
    care: 'Wipe with dry cloth to preserve antique finish.',
    description:
      'Timeless auspicious artistry finished in muted heirloom ivory and delicate gold detailing—crafted for housewarmings and prayer rooms.',
    finish: 'Heirloom Antique Cream',
    inStock: true,
  },

  // Paintings
  {
    id: 'calm-buddha-portrait-with-autumn-leaves-wall-art-106',
    name: 'Calm Buddha Portrait with Autumn Leaves Wall Art',
    category: 'Paintings',
    slug: 'calm-buddha-portrait-with-autumn-leaves-wall-art-106',
    price: 6999,
    compareAtPrice: 8499,
    image: '/src/assets/images/products/calm-buddha-portrait-with-autumn-leaves-wall-art-106.webp',
    trending: true,
    occasions: ['Congratulations', 'Gift Items'],
    material: 'Framed high-definition textured canvas',
    dimensions: '75 cm × 100 cm (Framed)',
    care: 'Hang away from direct moisture; wipe frame gently with a dry cloth.',
    description:
      'Poetic botanical accents soften a tranquil meditative portrait, ready to hang with concealed gallery hardware.',
    finish: 'Brushed Warm Frame',
    inStock: true,
  },
  {
    id: 'golden-crosshatch-abstract-on-cream-wall-art-153',
    name: 'Golden Crosshatch Abstract on Cream Wall Art',
    category: 'Paintings',
    slug: 'golden-crosshatch-abstract-on-cream-wall-art-153',
    price: 5999,
    image: '/src/assets/images/products/golden-crosshatch-abstract-on-cream-wall-art-153.webp',
    trending: true,
    occasions: ['Congratulations', 'Anniversary'],
    material: 'Textured linen-effect print with metallic foil highlights',
    dimensions: '80 cm × 80 cm (Framed)',
    care: 'Dust gently; avoid harsh window cleaners on foil details.',
    description:
      'Intersecting warm gold strokes hover calmly across soft alabaster ground, offering versatile balance over sofas and dining buffets.',
    finish: 'Champagne Gold Accent',
    inStock: true,
  },
  {
    id: 'golden-forest-canopy-on-teal-wall-art-142',
    name: 'Golden Forest Canopy on Teal Wall Art',
    category: 'Paintings',
    slug: 'golden-forest-canopy-on-teal-wall-art-142',
    price: 7899,
    compareAtPrice: 9499,
    image: '/src/assets/images/products/golden-forest-canopy-on-teal-wall-art-142.webp',
    trending: false,
    occasions: ['Congratulations', 'Wedding'],
    material: 'Gallery-framed textured wall canvas',
    dimensions: '90 cm × 60 cm (Framed)',
    care: 'Keep out of prolonged direct midday sun to maintain deep teal richness.',
    description:
      'Luminous gilded woodland branches set against moody deep teal bring serene depth and gallery composure to contemporary living rooms.',
    finish: 'Deep Teal & Gold Leaf',
    inStock: true,
  },
  {
    id: 'golden-tree-pair-above-layered-waves-wall-art-138',
    name: 'Golden Tree Pair above Layered Waves Wall Art',
    category: 'Paintings',
    slug: 'golden-tree-pair-above-layered-waves-wall-art-138',
    price: 6499,
    image: '/src/assets/images/products/golden-tree-pair-above-layered-waves-wall-art-138.webp',
    trending: false,
    occasions: ['Anniversary', 'Wedding'],
    material: 'Framed relief-inspired wall artwork',
    dimensions: '85 cm × 65 cm (Framed)',
    care: 'Wipe lightly with a soft microfiber cloth.',
    description:
      'Paired trees echo harmony above fluid tonal hills, making this piece a natural focal centerpiece for bedrooms and lounges.',
    finish: 'Warm Ochre & Slate',
    inStock: true,
  },
  {
    id: 'round-golden-roses-in-colourful-vase-wall-art-101',
    name: 'Round Golden Roses in Colourful Vase Wall Art',
    category: 'Paintings',
    slug: 'round-golden-roses-in-colourful-vase-wall-art-101',
    price: 5299,
    compareAtPrice: 6200,
    image: '/src/assets/images/products/round-golden-roses-in-colourful-vase-wall-art-101.webp',
    trending: false,
    occasions: ['Wedding', 'Anniversary', 'Gift Items'],
    material: 'Circular framed metallic botanical artwork',
    dimensions: '70 cm Dia (Framed)',
    care: 'Dust frame edge with a dry soft cloth.',
    description:
      'A circular composition breaking straight wall lines with radiant metallic roses and vibrant floral warmth.',
    finish: 'Round Brass-Tone Frame',
    inStock: true,
  },

  // Flower Sticks
  {
    id: 'artificial-mint-blue-pom-pom-flower-bunch-dd-4',
    name: 'Artificial Mint Blue Pom-Pom Flower Bunch',
    category: 'Flower Sticks',
    slug: 'artificial-mint-blue-pom-pom-flower-bunch-dd-4',
    price: 1199,
    image: '/src/assets/images/products/artificial-mint-blue-pom-pom-flower-bunch-dd-4.webp',
    trending: true,
    occasions: ['Wedding', 'Gift Items'],
    material: 'Soft-touch fabric petals & bendable stems',
    dimensions: '62 cm Stem Height',
    care: 'Trim or bend stems to suit your vase height; light dusting keeps petals crisp.',
    description:
      'Airy clusters of cool mint-blue blooms bring gentle lift and fresh spring colour to clear glass and matte ivory ceramic vases.',
    finish: 'Mint Blue Botanical',
    inStock: true,
  },
  {
    id: 'artificial-pink-blossom-flower-stick-dd-8',
    name: 'Artificial Pink Blossom Flower Stick',
    category: 'Flower Sticks',
    slug: 'artificial-pink-blossom-flower-stick-dd-8',
    price: 1599,
    compareAtPrice: 1999,
    image: '/src/assets/images/products/artificial-pink-blossom-flower-stick-dd-8.webp',
    trending: true,
    occasions: ['Wedding', 'Anniversary'],
    material: 'Silk-blend delicate blossoms & wired branch',
    dimensions: '76 cm Stem Height',
    care: 'Reshape branches gently for a natural arc.',
    description:
      'Delicate rose-blush petals layered along an organic branch add effortless romance to tall entryway urns and dining tables.',
    finish: 'Soft Rose Blossom',
    inStock: true,
  },
  {
    id: 'artificial-soft-pink-lily-flower-stick-dd-2',
    name: 'Artificial Soft Pink Lily Flower Stick',
    category: 'Flower Sticks',
    slug: 'artificial-soft-pink-lily-flower-stick-dd-2',
    price: 1399,
    image: '/src/assets/images/products/artificial-soft-pink-lily-flower-stick-dd-2.webp',
    trending: false,
    occasions: ['Wedding', 'Anniversary', 'Gift Items'],
    material: 'Sculpted petal fabric with natural green foliage',
    dimensions: '72 cm Stem Height',
    care: 'Dust petals gently with a soft brush.',
    description:
      'Open-petaled blush lilies lend graceful poise and lasting elegance to ceramic cylinder vases and wedding centerpieces.',
    finish: 'Blush Pink Lily',
    inStock: true,
  },
  {
    id: 'artificial-yellow-lily-flower-stick-dd-7',
    name: 'Artificial Yellow Lily Flower Stick',
    category: 'Flower Sticks',
    slug: 'artificial-yellow-lily-flower-stick-dd-7',
    price: 1299,
    image: '/src/assets/images/products/artificial-yellow-lily-flower-stick-dd-7.webp',
    trending: false,
    occasions: ['Congratulations', 'Gift Items'],
    material: 'Real-touch petal fabric & flexible stem',
    dimensions: '72 cm Stem Height',
    care: 'Bend stem softly to fit narrow or wide-mouthed vessels.',
    description:
      'Sunlit golden-yellow lilies brighten breakfast tables, study consoles, and neutral living rooms with cheerful permanence.',
    finish: 'Sunlit Golden Lily',
    inStock: true,
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-ankush',
    author: 'Ankush Kumar',
    initial: 'A',
    rating: 5,
    quote:
      'Dreamy Dwellings has an amazing collection of home décor products. The designs feel elegant, premium, and unique, and the quality is really impressive. Their products can instantly add a beautiful and luxurious touch to any space.',
    highlight: 'Elegant designs & impressive quality',
    sourceUrl: 'https://www.google.com/maps/contrib/104142332252385753015/reviews?hl=en-IN',
  },
  {
    id: 'rev-deewanshu',
    author: 'Deewanshu Goyal',
    initial: 'D',
    rating: 5,
    quote:
      'Had a wonderful experience at Dreamy Dwellings! A special thanks to Aaryan and Gaurav for their excellent suggestions, especially the pebbles and mist that complemented the waterfall beautifully. Their taste, patience, and attention to detail made the selection so easy.',
    highlight: 'Warm service & styling guidance',
    sourceUrl: 'https://www.google.com/maps/contrib/101826030627496901072/reviews?hl=en-IN',
  },
  {
    id: 'rev-gazalpreet',
    author: 'Gazalpreet Kaur',
    initial: 'G',
    rating: 5,
    quote:
      'Really happy with the service. Aryan helped us to find the perfect plant. He was polite, attentive, and made the whole shopping experience easy and comfortable. Would definitely recommend!',
    highlight: 'Attentive plant selection help',
    sourceUrl: 'https://www.google.com/maps/contrib/114828887825718552888/reviews?hl=en-IN',
  },
  {
    id: 'rev-parneet',
    author: 'Parneet Dhillon',
    initial: 'P',
    rating: 5,
    quote: 'Their staff is very helpful, sweet, patient, and really cooperative.',
    highlight: 'Helpful & patient team',
    sourceUrl: 'https://www.google.com/maps/contrib/117297261198465372006/reviews?hl=en-IN',
  },
  {
    id: 'rev-chirag',
    author: 'Chirag Singla',
    initial: 'C',
    rating: 5,
    quote: 'Excellent service and variety.',
    highlight: 'Wide curated variety',
    sourceUrl: 'https://www.google.com/maps/contrib/103528994115655777675/reviews?hl=en-IN',
  },
  {
    id: 'rev-jass',
    author: 'JASS Sandhu',
    initial: 'J',
    rating: 5,
    quote: 'Very good items with good prices.',
    highlight: 'Thoughtful value',
    sourceUrl: 'https://www.google.com/maps/contrib/103431034658280861720/reviews?hl=en-IN',
  },
  {
    id: 'rev-sukhpal',
    author: 'Sukhpal Singh',
    initial: 'S',
    rating: 5,
    quote: 'Nice collection.',
    highlight: 'Verified Google review',
    sourceUrl: 'https://www.google.com/maps/contrib/108580445728825477029/reviews?hl=en-IN',
  },
  {
    id: 'rev-muskan',
    author: 'Muskan Passi',
    initial: 'M',
    rating: 5,
    quote: 'Very nice experience.',
    highlight: 'Smooth shopping experience',
    sourceUrl: 'https://www.google.com/maps/contrib/109700904597063910457/reviews?hl=en-IN',
  },
];

export const ABOUT_CONTENT = {
  vision:
    'At Dreamy Dwellings, we envision a world where every home is a canvas for creativity and comfort. Our goal is to redefine home décor by offering products that marry elegance with practicality. We strive to enrich your living spaces with unique pieces that reflect your style and enhance your everyday life.',
  story:
    'Founded in 2024 by visionaries Rakesh Kumar, Ankit Goyal, and Anuj Goyal, Dreamy Dwellings emerged from a passion for innovative design. Recognizing the growing need for personalized and sustainable home décor, we embarked on a journey to curate items that inspire and elevate interiors.',
  offerings: [
    {
      title: 'Chic Home Essentials',
      detail: 'Handpicked items that bring warmth and character to your space.',
    },
    {
      title: 'Sustainable Options',
      detail: 'Eco-conscious products that reflect our commitment to the environment.',
    },
    {
      title: 'Tailored Solutions',
      detail: 'Customizable décor that resonates with your individual style.',
    },
  ],
  principles: [
    {
      title: '01. Innovation',
      detail: 'We constantly explore new ideas and timeless design directions.',
    },
    {
      title: '02. Excellence',
      detail: 'Quality craftsmanship sits at the heart of everything we curate.',
    },
    {
      title: '03. Sustainability',
      detail: 'We prioritize environmentally mindful materials and practices.',
    },
    {
      title: '04. Customer Commitment',
      detail: 'Your happiness is our priority, backed by attentive guidance.',
    },
  ],
};

export const FAQS = [
  {
    q: 'How to Track my Order?',
    a: 'Log in to your account and go to “My Orders.” Click on the order you want to track to see its current status. Once your order is shipped, a tracking ID and courier link will appear there, and the same details are sent through email or SMS.',
  },
  {
    q: 'My item has reached the distribution center. What happens next?',
    a: 'Once your item reaches the nearest distribution center, it is handed over to the local delivery partner and scheduled for delivery. You will typically receive it within one to two business days, along with an SMS or email update.',
  },
  {
    q: 'What should I do if I am relocating or out of town?',
    a: 'If your order has not shipped yet, contact our Help Desk to update your address. If it has already shipped, share your order ID with the Help Desk so delivery can be rescheduled where possible.',
  },
  {
    q: 'Do you offer Cash on Delivery (COD) across India?',
    a: 'Yes, Cash on Delivery is available alongside secure prepaid payments via UPI, debit/credit cards, net banking, and wallets through Razorpay.',
  },
  {
    q: 'How long does shipping take?',
    a: 'Orders are cushioned and processed within 1–2 business days. Reliable standard shipping typically ensures delivery within 4–6 business days across India.',
  },
  {
    q: 'What is your return and replacement policy?',
    a: 'Replacements are offered within 7 days of delivery for incorrect items, manufacturing defects, or transit damage. Simply retain the original packaging and email info@dreamydwellings.in with two photos: one of the damaged part and one of the entire product.',
  },
  {
    q: 'Can I place bulk or corporate gifting orders?',
    a: 'Yes. We partner with interior designers, offices, weddings, and hospitality spaces for tailored bulk orders. Open Bulk Orders or call 9780310491.',
  },
];

export const PLANT_SUBCATEGORIES = [
  { group: 'Indoor Foliage', items: ['Indoor Plants', 'Low Light Plants', 'Air Purifying Plants', 'Money Plants'] },
  { group: 'Outdoor & Statement', items: ['Outdoor Plants', 'Flowering Plants', 'Bonsai'] },
  { group: 'Desert & Sculptural', items: ['Succulents & Cactus', 'Cactus Varieties'] },
];

export const POPULAR_SEARCHES = [
  'Timeless Etch Vase',
  'Aura Spiral Vase',
  'Black Cutwork Vase',
  'Crimson Luxe Vase',
  'Royal Bloom Vase',
  'Buddha',
  'Ganesha',
  'Palm',
  'Wall Art',
  'Lily',
];

export const BULK_ORDER_ITEMS = [
  'Timeless Etch Vase',
  'Sleek Black Vase',
  'Rustic Ember Vase',
  'Rustic Cutwork Vase',
  'Rustic Charm Vase',
  'Royal Bloom Vase',
  'Heritage Glow Vase',
  'Green Zigzag Vase',
  'Flower Vase',
  'Eternal Mosaic Vase',
  'Crimson Luxe Vase',
  'Black Cutwork Vase',
  'Aura Spiral Vase',
  'Glossy Black Wide-Rim Decorative Pot',
  'Teal Horizontal-Ribbed Decorative Vase',
  'Grey Marble-Look Tapered Decorative Vase',
  'Charcoal and Ochre Mottled Decorative Pot',
  'Deep Blue Boat-Shaped Decorative Pot',
  'Mustard Yellow Asymmetric Decorative Vase',
  'Amber and Black Open-Centre Decorative Vase',
  'Turquoise Open-Centre Decorative Vase',
  'White Geometric Hourglass Decorative Vase',
  'White Slender Neck Decorative Vase',
  'White Multicolour Floral Curved Decorative Vase',
  'Black Stacked Geometric Decorative Vase',
  'White Stacked Geometric Decorative Vase',
  'Matte Black Ring Decorative Vase',
  'Distressed Whitewash Rounded Decorative Pot',
  'White Pebble-Texture Decorative Vase',
  'Slate Blue Bell-Shaped Decorative Vase',
  'Sage Green Globe Pedestal Decorative Vase',
  'Terracotta-Tone and Grey Banded Decorative Pot',
  'Mustard and Black Ribbed Decorative Pot',
  'Cream Speckled Rounded Decorative Pot',
  'White and Brown Floral Tapered Decorative Vase',
  'Brown Sculptural Loop Pattern Decorative Vase',
  'Rust Orange Leaf-Texture Tall Decorative Vase',
  'Tan and Black Loop Pattern Tall Decorative Vase',
];

export interface JournalEntry {
  id: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
  category: CategoryKey;
}

export const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'journal-balance-corners',
    date: 'Nov 01, 2024',
    readTime: '4 min read',
    title: 'How to Compose Quiet, Balanced Corners at Home',
    excerpt:
      'Pair sculptural height from a sago-style palm with low stoneware vessels and one serene Buddha focal point to let daylight guide every room.',
    image: HERO_MEDIA.botanical,
    category: 'Plants',
  },
  {
    id: 'journal-wall-art',
    date: 'Nov 01, 2024',
    readTime: '5 min read',
    title: 'Choosing Wall Art Scale for Living Rooms & Foyers',
    excerpt:
      'A practical guide to proportions, warm metallic undertones, and hanging heights above walnut credenzas, sofas, and reading alcoves.',
    image: HERO_MEDIA.wallArt,
    category: 'Paintings',
  },
  {
    id: 'journal-stoneware',
    date: 'Aug 09, 2024',
    readTime: '3 min read',
    title: 'Styling Cutwork & Etched Vases Across Every Season',
    excerpt:
      'Swap blush lily stems in spring for amber maple branches in autumn while letting architectural matte ceramic forms anchor the table year-round.',
    image: HERO_MEDIA.vases,
    category: 'Planners (Pots)',
  },
];

export const COUPONS: { code: string; label: string; description: string; discountType: 'percent' | 'flat'; value: number; minSubtotal: number }[] = [
  {
    code: 'DREAMY10',
    label: '10% off your order',
    description: 'Complimentary seasonal privilege on all decor orders.',
    discountType: 'percent',
    value: 10,
    minSubtotal: 0,
  },
  {
    code: 'WELCOME500',
    label: '₹500 off first order',
    description: 'Applicable on curated baskets of ₹4,999 or above.',
    discountType: 'flat',
    value: 500,
    minSubtotal: 4999,
  },
];

export const CAREERS_OPENINGS = [
  {
    role: 'Visual Merchandising & Styling Lead',
    location: 'Dilshad Garden, New Delhi',
    type: 'Full-time',
    summary: 'Shape gallery displays, seasonal lookbooks, and editorial room compositions across our collections.',
  },
  {
    role: 'Customer Experience Specialist',
    location: 'New Delhi / Hybrid',
    type: 'Full-time',
    summary: 'Guide homeowners through plant care, gifting curation, order tracking, and bespoke styling requests.',
  },
  {
    role: 'Partnerships & Bulk Accounts Manager',
    location: 'Pan-India / Remote',
    type: 'Full-time',
    summary: 'Build lasting relationships with interior architects, boutique hotels, and corporate gifting partners.',
  },
];

