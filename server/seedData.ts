import type {
  CompanyProfile,
  EmailConfig,
  GalleryItem,
  Product,
  ProductCategory,
  WebsiteContent,
} from '../src/types/vajra';

export const DEFAULT_EMAIL_CONFIG: EmailConfig = {
  businessGmail: '',
  senderName: 'VAJRA Tile Adhesive',
  enableBusinessAlerts: true,
  enableCustomerConfirmation: true,
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_PROFILE: CompanyProfile = {
  companyName: 'VAJRA Construction Chemicals',
  brandName: 'VAJRA TILE ADHESIVE',
  ownerName: 'To be updated by Administrator',
  fullAddress: 'Naveen Filling Station (Bharat Petroleum), 129/B1, Main Road, Near Forest Bunglow',
  villageTown: 'Ramapura, Hanur Taluk',
  pinCode: '571444',
  district: 'Chamarajanagar District',
  state: 'Karnataka',
  country: 'India',
  contactNumber: 'To be updated by Administrator',
  whatsappNumber: '9019131541',
  emailAddress: 'gopag3342@gmail.com',
  mapsLabel: 'VAJRA — Near Naveen Filling Station (Bharat Petroleum), Ramapura',
  mapsLat: 12.0038,
  mapsLng: 77.3963,
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Naveen+Filling+Station+Bharat+Petroleum+129%2FB1+Main+Road+Ramapura+Hanur+Karnataka+571444',
};

export const DEFAULT_CATEGORIES: ProductCategory[] = [
  {
    id: 'cat-tile-adhesive',
    name: 'VAJRA Tile Adhesive',
    slug: 'vajra-tile-adhesive',
    description: 'Polymer-modified cementitious adhesives engineered for interior and exterior tile fixing.',
    order: 1,
  },
  {
    id: 'cat-tile-wash',
    name: 'VAJRA Tile Wash',
    slug: 'vajra-tile-wash',
    description: 'Post-installation heavy-duty surface wash for ceramic, vitrified, and stone tiles.',
    order: 2,
  },
  {
    id: 'cat-grout-cleaner',
    name: 'VAJRA Grout Cleaner',
    slug: 'vajra-grout-cleaner',
    description: 'Targeted deep-cleaning solution formulated for tile joints and grout lines.',
    order: 3,
  },
  {
    id: 'cat-tile-grout',
    name: 'VAJRA Tile Grout',
    slug: 'vajra-tile-grout',
    description: 'Smooth, color-consistent joint filler for ceramic, porcelain, and stone installations.',
    order: 4,
  },
  {
    id: 'cat-waterproofing',
    name: 'VAJRA Waterproofing',
    slug: 'vajra-waterproofing',
    description: 'Protective moisture barrier coatings designed for wet areas, roofs, and masonry.',
    order: 5,
  },
];

const NOW_ISO = new Date().toISOString();

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-vajra-c1-tile-adhesive',
    categoryId: 'cat-tile-adhesive',
    categoryName: 'VAJRA Tile Adhesive',
    name: 'VAJRA C1 Tile Adhesive',
    image: '/src/assets/images/vajra_tile_adhesive_1796290764570.jpg',
    description:
      'Standard grade polymer-modified cementitious tile adhesive formulated for interior wall and floor fixing of ceramic and clay tiles over cementitious substrates.',
    features: [
      'C1 Grade standard formulation for everyday residential and commercial tiling',
      'Smooth notched-trowel workability with steady open time',
      'Ideal for ceramic floor and interior wall installations',
      'Supplied in moisture-resistant 20 kg industrial packaging',
    ],
    availableSizes: ['20 kg Bag (Standard)'],
    packagingInfo: 'Laminated moisture-barrier 20 kg industrial sack with Royal Blue & Yellow VAJRA C1 branding.',
    usageInstructions:
      'Clean substrate thoroughly, mix C1 powder gradually with clean water to a uniform lump-free paste, allow 5 minutes slaking, comb with notched trowel, and press ceramic tiles firmly into place.',
    price: 'Price on Request',
    status: 'active',
    updatedAt: NOW_ISO,
  },
  {
    id: 'prod-vajra-c2-tile-adhesive',
    categoryId: 'cat-tile-adhesive',
    categoryName: 'VAJRA Tile Adhesive',
    name: 'VAJRA C2 Tile Adhesive',
    image: '/src/assets/images/vajra_hero_packaging_1796290764962.jpg',
    description:
      'Improved high-bond polymer-enriched tile adhesive engineered for vitrified tiles, porcelain slabs, dense natural stone, and demanding floor or facade installations.',
    features: [
      'C2 Grade enhanced polymer formulation for demanding substrates',
      'Designed for vitrified, porcelain, and low-porosity tile fixing',
      'Controlled slip resistance on interior and exterior walls',
      'Supplied in heavy-duty 20 kg moisture-protected bags',
    ],
    availableSizes: ['20 kg Bag (Heavy-Duty)'],
    packagingInfo: 'Heavy-duty laminated 20 kg industrial sack with Royal Blue & Bright Yellow VAJRA C2 grade markings.',
    usageInstructions:
      'Ensure substrate is clean, sound, and level. Mix C2 powder gradually with clean potable water, slake 5 minutes, comb with appropriately sized notched trowel, and back-butter large vitrified tiles for full contact.',
    price: 'Price on Request',
    status: 'active',
    updatedAt: NOW_ISO,
  },
  {
    id: 'prod-vajra-tile-wash',
    categoryId: 'cat-tile-wash',
    categoryName: 'VAJRA Tile Wash',
    name: 'VAJRA Tile Wash',
    image: '/src/assets/images/vajra_tile_wash_1796290764726.jpg',
    description:
      'Professional-grade tile surface cleaner formulated to lift construction residue, haze, and everyday grime from ceramic and porcelain surfaces.',
    features: [
      'Formulated for post-installation tile surface cleaning',
      'Suitable for ceramic, porcelain, and glazed finishes',
      'Easy dilution and rinse application',
    ],
    availableSizes: ['1 L Bottle', '5 L HDPE Canister'],
    packagingInfo: 'Heavy-duty Royal Blue & Yellow HDPE canister with tamper-evident cap.',
    usageInstructions:
      'Pre-wet the tiled area with clean water, apply diluted solution evenly, scrub gently with a non-abrasive pad after 3–5 minutes, and rinse thoroughly with clean water.',
    price: 'Price on Request',
    status: 'draft',
    updatedAt: NOW_ISO,
  },
  {
    id: 'prod-vajra-grout-cleaner',
    categoryId: 'cat-grout-cleaner',
    categoryName: 'VAJRA Grout Cleaner',
    name: 'VAJRA Grout Cleaner',
    image: '/src/assets/images/vajra_grout_cleaner_1796290765344.jpg',
    description:
      'Fast-acting joint cleaning solution crafted to restore grout lines in kitchens, bathrooms, lobbies, and commercial floors.',
    features: [
      'Targets embedded dirt along tile joints',
      'Ergonomic handle bottle for controlled pouring',
      'Designed for routine and deep maintenance',
    ],
    availableSizes: ['500 ml Bottle', '1 L Bottle'],
    packagingInfo: 'Ergonomic grip Royal Blue & Yellow industrial bottle.',
    usageInstructions:
      'Apply directly along grout lines, allow short dwell time without drying, agitate with a stiff nylon brush, and wipe or rinse clean.',
    price: 'Price on Request',
    status: 'draft',
    updatedAt: NOW_ISO,
  },
  {
    id: 'prod-vajra-tile-grout',
    categoryId: 'cat-tile-grout',
    categoryName: 'VAJRA Tile Grout',
    name: 'VAJRA Tile Grout',
    image: '/src/assets/images/vajra_tile_grout_1796290766410.jpg',
    description:
      'Fine cementitious joint filler offering smooth finish, color consistency, and dependable joint sealing for tiled floors and walls.',
    features: [
      'Smooth creamy consistency for easy joint filling',
      'Low shrinkage formulation for neat tile joints',
      'Available in curated architectural shade options',
    ],
    availableSizes: ['500 g Pouch', '1 kg Tub'],
    packagingInfo: 'Resealable laminated pouch and rigid 1 kg tub.',
    usageInstructions:
      'Ensure tile joints are clean and dry 24 hours after tile fixing. Mix grout with clean water, press diagonally into joints with a rubber float, and sponge clean after initial set.',
    price: 'Price on Request',
    status: 'draft',
    updatedAt: NOW_ISO,
  },
  {
    id: 'prod-vajra-waterproofing',
    categoryId: 'cat-waterproofing',
    categoryName: 'VAJRA Waterproofing',
    name: 'VAJRA Waterproofing',
    image: '/src/assets/images/vajra_waterproofing_1796290766466.jpg',
    description:
      'Protective waterproofing compound formulated for concrete substrates, wet areas, terraces, and masonry protection prior to tiling.',
    features: [
      'Forms a continuous protective moisture barrier',
      'Brush or roller application over primed concrete',
      'Compatible with cementitious tile adhesive systems',
    ],
    availableSizes: ['5 L Pail', '20 L Industrial Pail'],
    packagingInfo: 'Heavy-duty Royal Blue cylindrical pail with sealed lid.',
    usageInstructions:
      'Repair cracks and clean substrate. Apply two cross-coats by brush or roller, allowing full drying between coats before tiling or water testing.',
    price: 'Price on Request',
    status: 'draft',
    updatedAt: NOW_ISO,
  },
];

export const DEFAULT_CONTENT: WebsiteContent = {
  heroTagline: 'Tile Adhesive & Construction Chemicals',
  heroHeadline: 'Dependable Bonding for Modern Tile & Stone Architecture',
  heroSubheadline:
    'VAJRA delivers practical, job-site ready tile adhesives, grouts, surface cleaners, and waterproofing solutions built for contractors, builders, and regional dealers.',
  heroPrimaryCta: 'Explore Products',
  heroSecondaryCta: 'Contact Us',
  aboutTitle: 'Built Around Reliable Site Performance and Dealer Partnerships',
  aboutIntro:
    'VAJRA is dedicated to supplying consistent, easy-to-apply construction chemical products tailored to everyday residential and commercial tiling projects.',
  aboutOverview:
    'From polymer-modified tile adhesives to joint grouts, surface washes, and waterproofing compounds, every VAJRA package is formulated for clean mixing, predictable working time, and straightforward site application.',
  aboutBusinessInfo:
    'Headquartered in Ramapura, Hanur Taluk, Chamarajanagar District, Karnataka (571444), supplying contractors, builders, and regional dealers.',
  whyChoose: [
    {
      id: 'wc-quality',
      title: 'Product Quality',
      description:
        'Consistent batch formulation and moisture-protected industrial packaging built to keep material fresh from warehouse to job site.',
    },
    {
      id: 'wc-service',
      title: 'Professional Service',
      description:
        'Clear product guidance, transparent order coordination, and responsive dispatch communication for contractors and trade buyers.',
    },
    {
      id: 'wc-support',
      title: 'Customer Support',
      description:
        'Direct enquiry channels via web form, phone, and WhatsApp to help buyers select the right product and pack size for their project.',
    },
    {
      id: 'wc-info',
      title: 'Product Information',
      description:
        'Honest, practical application instructions, surface preparation checklists, and safety guidance provided for every product category.',
    },
    {
      id: 'wc-dealer',
      title: 'Dealer Support',
      description:
        'Dedicated onboarding for regional dealers and distributors with straightforward enquiry tracking and retail packaging visibility.',
    },
  ],
  usageGuides: [
    {
      id: 'guide-c1-adhesive',
      productName: 'VAJRA C1 Tile Adhesive',
      surfacePrep:
        'Ensure the cementitious floor or interior wall plaster is structurally sound, fully cured, clean, and free of dust, grease, loose paint, or curing compounds.',
      steps: [
        'Pour clean potable water into a clean mixing bucket first, then gradually add VAJRA C1 Tile Adhesive powder.',
        'Mix thoroughly with a slow-speed mechanical mixer or trowel until a smooth, lump-free paste forms.',
        'Allow the mixed C1 mortar to stand (slake) for 5 minutes, then remix briefly without adding extra water.',
        'Spread mortar onto the substrate using the flat side of the trowel, then comb evenly with a notched trowel.',
        'Press ceramic tiles firmly into the wet C1 bed with a slight twisting motion to achieve full contact.',
      ],
      safetyNotes: [
        'Wear protective gloves, dust mask, and safety eyewear during dry C1 powder handling and mixing.',
        'Work in a well-ventilated area and avoid prolonged skin contact with wet cementitious paste.',
        'Store unopened 20 kg C1 bags off the floor in a cool, dry place away from dampness.',
      ],
    },
    {
      id: 'guide-c2-adhesive',
      productName: 'VAJRA C2 Tile Adhesive',
      surfacePrep:
        'Verify that concrete, screed, or plaster substrates are clean, level, sound, and free from laitance or release agents for heavy vitrified or stone fixing.',
      steps: [
        'Add VAJRA C2 Tile Adhesive powder gradually into clean potable water inside a clean mixing drum.',
        'Mix mechanically at low speed to obtain a uniform, creamy, lump-free polymer-enriched paste.',
        'Allow the mixed C2 mortar to slake for 5 minutes and remix briefly before application.',
        'Comb the mortar onto the substrate with an appropriately sized notched trowel and back-butter large-format vitrified or porcelain tiles.',
        'Bed tiles firmly into place with gentle sliding pressure and maintain uniform spacer joints.',
      ],
      safetyNotes: [
        'Wear protective gloves, dust mask, and safety goggles while mixing and troweling C2 adhesive.',
        'Do not add excess water or cement to the mixed batch once setting begins.',
        'Store sealed 20 kg C2 bags in a dry covered warehouse elevated on pallets.',
      ],
    },
    {
      id: 'guide-wash',
      productName: 'VAJRA Tile Wash',
      surfacePrep:
        'Sweep loose dust and debris off the tiled surface. Test on a small inconspicuous area before full application on natural stone.',
      steps: [
        'Pre-wet the tiled area thoroughly with clean water.',
        'Dilute VAJRA Tile Wash with clean water according to residue severity.',
        'Apply evenly across manageable sections and allow 3 to 5 minutes of contact time without letting it dry.',
        'Scrub gently with a non-abrasive scrubbing pad or soft brush.',
        'Rinse thoroughly with plenty of clean water and wipe dry.',
      ],
      safetyNotes: [
        'Wear chemical-resistant gloves and eye protection when diluting or scrubbing.',
        'Never mix VAJRA Tile Wash with bleach or other household cleaners.',
        'Keep container tightly sealed and out of reach of children.',
      ],
    },
    {
      id: 'guide-grout-cleaner',
      productName: 'VAJRA Grout Cleaner',
      surfacePrep:
        'Ensure newly grouted joints are completely cured before deep cleaning. Vacuum or sweep loose grit from the floor.',
      steps: [
        'Dampen surrounding tiles lightly with clean water.',
        'Apply VAJRA Grout Cleaner directly along the tile joints.',
        'Wait 2 to 4 minutes to loosen embedded dirt without allowing the liquid to evaporate.',
        'Agitate along the grout lines with a stiff nylon grout brush.',
        'Wipe away lifted residue with a damp sponge and rinse clean with fresh water.',
      ],
      safetyNotes: [
        'Use protective gloves and ensure adequate bathroom or room ventilation.',
        'Avoid contact with acid-sensitive polished marble unless spot-tested first.',
        'Wash hands thoroughly after handling.',
      ],
    },
    {
      id: 'guide-grout',
      productName: 'VAJRA Tile Grout',
      surfacePrep:
        'Wait at least 24 hours after adhesive installation. Rake out excess adhesive and clean dust from all tile joints.',
      steps: [
        'Add VAJRA Tile Grout powder gradually to clean water in a clean container and stir to a smooth paste.',
        'Allow the mix to rest for 3 minutes, then remix lightly.',
        'Press grout firmly into joints using a hard rubber grout float held at a 45-degree angle.',
        'Remove excess grout diagonally across the tile face.',
        'Once grout begins to stiffen (15–20 minutes), wipe gently with a damp sponge and buff clean after drying.',
      ],
      safetyNotes: [
        'Wear gloves and a dust mask while mixing dry powder.',
        'Do not clean joints with excessive water, which can cause color variation.',
        'Store unused powder in an airtight dry container.',
      ],
    },
    {
      id: 'guide-waterproofing',
      productName: 'VAJRA Waterproofing',
      surfacePrep:
        'Clean concrete or masonry thoroughly. Repair honeycombs, cracks, and pipe penetrations with repair mortar before coating.',
      steps: [
        'Pre-wet the cleaned substrate to a saturated surface-dry (SSD) state with no standing water.',
        'Stir VAJRA Waterproofing compound thoroughly before use.',
        'Apply the first coat evenly with a stiff brush or roller in one direction.',
        'Allow the first coat to dry completely (typically 4–6 hours depending on ambient conditions).',
        'Apply the second coat perpendicular to the first coat and allow full curing before tiling.',
      ],
      safetyNotes: [
        'Wear protective eyewear, gloves, and suitable work clothing during application.',
        'Do not apply during active rain or on surfaces exposed to standing water.',
        'Clean brushes and rollers with water immediately after application.',
      ],
    },
  ],
};

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gal-hero',
    title: 'VAJRA Tile Adhesive Site Application',
    category: 'Brand Visuals',
    imageUrl: '/src/assets/images/vajra_hero_packaging_1796290764962.jpg',
    caption: '20 kg VAJRA Tile Adhesive bag alongside notched trowel and large-format porcelain tiles.',
    createdAt: NOW_ISO,
  },
  {
    id: 'gal-adhesive',
    title: 'VAJRA Tile Adhesive 20 kg Packaging',
    category: 'Product Packaging',
    imageUrl: '/src/assets/images/vajra_tile_adhesive_1796290764570.jpg',
    caption: 'Royal Blue, Bright Yellow, and White moisture-resistant polymer-modified adhesive bag.',
    createdAt: NOW_ISO,
  },
  {
    id: 'gal-wash',
    title: 'VAJRA Tile Wash 5L Canister',
    category: 'Product Packaging',
    imageUrl: '/src/assets/images/vajra_tile_wash_1796290764726.jpg',
    caption: 'Industrial 5-liter HDPE canister packaging for post-tiling surface wash.',
    createdAt: NOW_ISO,
  },
  {
    id: 'gal-cleaner',
    title: 'VAJRA Grout Cleaner 1L Bottle',
    category: 'Product Packaging',
    imageUrl: '/src/assets/images/vajra_grout_cleaner_1796290765344.jpg',
    caption: 'Ergonomic 1-liter grip bottle for targeted grout joint cleaning.',
    createdAt: NOW_ISO,
  },
  {
    id: 'gal-grout',
    title: 'VAJRA Tile Grout Pouch & Tub',
    category: 'Product Packaging',
    imageUrl: '/src/assets/images/vajra_tile_grout_1796290766410.jpg',
    caption: 'Laminated 500g pouch and 1kg tub with joint shade swatch samples.',
    createdAt: NOW_ISO,
  },
  {
    id: 'gal-waterproofing',
    title: 'VAJRA Waterproofing 20L Pail',
    category: 'Business Gallery',
    imageUrl: '/src/assets/images/vajra_waterproofing_1796290766466.jpg',
    caption: 'Heavy-duty 20L cylindrical pail for wet-area and terrace waterproofing.',
    createdAt: NOW_ISO,
  },
];
