const GALLERY_CATEGORIES = [
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'bathroom', label: 'Bathroom' },
  { id: 'living', label: 'Living Spaces' },
  { id: 'outdoor', label: 'Outdoor' },
];

const REAL_PROJECT_ITEMS = [
  {
    id: 'project-meadow-creek',
    category: 'bathroom',
    title: 'Custom Walk-In Shower',
    subtitle: 'Bathroom · Tile & Pebble Detail',
    imageUrl: 'assets/projects/meadow-creek-shower.jpg',
    alt: 'Custom walk-in shower with travertine tile and pebble accents',
    address: '13256 Meadow Creek Ln, Conroe, TX 77302',
    lat: 30.2661351,
    lng: -95.4432933,
    static: true,
  },
];

const STATIC_GALLERY_ITEMS = [
  {
    id: 'static-1',
    category: 'kitchen',
    title: 'Modern Farmhouse Kitchen',
    subtitle: 'Kitchen · Full Remodel',
    imageUrl: 'https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=800&q=80',
    alt: 'White shaker kitchen with marble island',
    static: true,
  },
  {
    id: 'static-2',
    category: 'bathroom',
    title: 'Spa Master Bath',
    subtitle: 'Bathroom · Walk-In Shower',
    imageUrl: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?w=800&q=80',
    alt: 'Walk-in shower with frameless glass',
    static: true,
  },
  {
    id: 'static-3',
    category: 'living',
    title: 'Open Concept Living',
    subtitle: 'Living · Wall Removal',
    imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
    alt: 'Open concept living and dining area',
    static: true,
  },
  {
    id: 'static-4',
    category: 'kitchen',
    title: 'Contemporary Navy Kitchen',
    subtitle: 'Kitchen · Cabinet Refacing',
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    alt: 'Modern kitchen with dark cabinetry',
    static: true,
  },
  {
    id: 'static-5',
    category: 'bathroom',
    title: 'Guest Bath Refresh',
    subtitle: 'Bathroom · Tile & Vanity',
    imageUrl: 'https://images.unsplash.com/photo-1631889993959-41b4e9c6e3c5?w=800&q=80',
    alt: 'Renovated guest bathroom with modern tile',
    static: true,
  },
  {
    id: 'static-7',
    category: 'living',
    title: 'Built-In Living Room',
    subtitle: 'Living · Custom Millwork',
    imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80',
    alt: 'Living room with built-in shelving',
    static: true,
  },
  {
    id: 'static-8',
    category: 'outdoor',
    title: 'Composite Deck Build',
    subtitle: 'Outdoor · Deck Construction',
    imageUrl: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=800&q=80',
    alt: 'Backyard deck with outdoor seating',
    static: true,
  },
  {
    id: 'static-9',
    category: 'kitchen',
    title: 'Bright & Airy Kitchen',
    subtitle: 'Kitchen · Countertop Upgrade',
    imageUrl: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80',
    alt: 'Bright kitchen with quartz countertops',
    static: true,
  },
  {
    id: 'static-10',
    category: 'bathroom',
    title: 'Freestanding Tub Suite',
    subtitle: 'Bathroom · Luxury Upgrade',
    imageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80',
    alt: 'Freestanding tub in renovated bathroom',
    static: true,
  },
  {
    id: 'static-12',
    category: 'living',
    title: 'Hardwood Floor Install',
    subtitle: 'Living · Flooring',
    imageUrl: 'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800&q=80',
    alt: 'Living space with hardwood flooring',
    static: true,
  },
];

function getCategoryLabel(categoryId) {
  return GALLERY_CATEGORIES.find(c => c.id === categoryId)?.label || categoryId;
}

function getAllStaticGalleryItems() {
  return [...REAL_PROJECT_ITEMS, ...STATIC_GALLERY_ITEMS];
}
