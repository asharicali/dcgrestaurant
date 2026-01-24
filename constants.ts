
import { MenuItem, EventPost, GalleryImage, Review } from './types';

export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER'
}

export interface WhitelistedUser {
  email: string;
  role: UserRole;
  name: string;
}

export const COLORS = {
  sand: '#fdf6ec',
  sun: '#facc15',
  brown: '#3d2b1f',
  green: '#166534',
  blue: '#0369a1',
};

export const CONTACT_INFO = {
  address: "Candelaria Bypass Road, Brgy. Masin Sur, Candelaria, Quezon, Philippines",
  phone: "+63 942 051 7505",
  hours: "9:00 AM - 9:00 PM Daily",
  facebook: "https://facebook.com/DagatCusinaGubatOfficial",
  instagram: "https://instagram.com/DagatCusinaGubat", // Placeholder for future update
};

export const CATEGORIES = [
  "All", "Seafood", "Grilled", "Soups", "Chicken", "Beef", "Desserts", "Drinks"
];

export const GALLERY_CATEGORIES = [
  "Ambience", "Food", "Events", "Guests"
];

export const WHITELISTED_USERS: WhitelistedUser[] = [
  { email: 'owner@dagatcusina.com', role: UserRole.ADMIN, name: 'Dagat Owner' },
  { email: 'manager@dagatcusina.com', role: UserRole.MANAGER, name: 'Restaurant Manager' },
  { email: 'admin@example.com', role: UserRole.ADMIN, name: 'Dev Admin' }
];

export const MOCK_MENU: MenuItem[] = [
  {
    id: '1',
    name: 'Grilled Blue Marlin',
    description: 'Fresh blue marlin steak grilled over charcoal with secret native basting sauce.',
    price: 450,
    category: 'Seafood',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=600',
    tags: ['Fresh'],
    // Fix: Object literal may only specify known properties, but 'isBestSeller' does not exist in type 'MenuItem'. Did you mean to write 'is_best_seller'?
    is_best_seller: true,
    // Fix: Object literal may only specify known properties, but 'isAvailable' does not exist in type 'MenuItem'. Did you mean to write 'is_available'?
    is_available: true,
    spice_level: 0,
    allergen_notes: 'Contains fish'
  },
  {
    id: '2',
    name: 'Bulalo Quezon',
    description: 'Slow-cooked beef shanks with fresh vegetables in a savory broth.',
    price: 580,
    category: 'Soups',
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=600',
    tags: ['Family Size'],
    // Fix: Object literal may only specify known properties, but 'isAvailable' does not exist in type 'MenuItem'. Did you mean to write 'is_available'?
    is_available: true,
    spice_level: 0,
  }
];

export const MOCK_EVENTS: EventPost[] = [
  {
    id: 'e1',
    title: 'Acoustic Sessions with The Locals',
    date: '2024-03-23',
    description: 'Starting 6:00 PM. No entrance fee. Best with Grilled Blue Marlin!',
    image: 'https://images.unsplash.com/photo-1514525253361-bee8718a74a2?q=80&w=800',
    // Fix: Object literal may only specify known properties, but 'isUpcoming' does not exist in type 'EventPost'. Did you mean to write 'is_upcoming'?
    is_upcoming: true
  },
  {
    id: 'e2',
    title: 'Family Buffet Day',
    date: '2024-03-24',
    description: '11:00 AM - 3:00 PM. Unlimited seafood platter and local desserts.',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=800',
    // Fix: Object literal may only specify known properties, but 'isUpcoming' does not exist in type 'EventPost'. Did you mean to write 'is_upcoming'?
    is_upcoming: true
  }
];

export const MOCK_GALLERY: GalleryImage[] = [
  { id: 'g1', src: 'https://picsum.photos/seed/dagat1/800/800', category: 'Ambience', caption: 'Our native kubo setup' },
  { id: 'g2', src: 'https://picsum.photos/seed/dagat2/800/1000', category: 'Food', caption: 'Fresh Seafood Platter' },
  { id: 'g3', src: 'https://picsum.photos/seed/dagat3/1000/800', category: 'Events', caption: 'Acoustic Saturday Nights' }
];

export const MOCK_REVIEWS: Review[] = [
  { 
    id: 'r1', 
    name: 'Maria Santos', 
    rating: 5, 
    comment: 'The best seafood in Candelaria! The rustic vibe is so relaxing.', 
    date: '2024-03-15',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200'
  },
  { 
    id: 'r2', 
    name: 'Juan Dela Cruz', 
    rating: 5, 
    comment: 'Authentic taste of Quezon. Perfect for family reunions.', 
    date: '2024-03-10',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200'
  }
];
