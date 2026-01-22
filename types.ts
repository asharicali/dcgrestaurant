
export enum ReservationStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  SEATED = 'Seated',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled'
}

export interface Reservation {
  id: string;
  name: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  pax: number;
  notes?: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  tags: string[];
  isBestSeller?: boolean;
  isAvailable: boolean;
  isSeasonal?: boolean;
  spiceLevel?: number; // 0: none, 1: mild, 2: med, 3: hot
  allergenNotes?: string;
}

export interface EventPost {
  id: string;
  title: string;
  date: string;
  description: string;
  image: string;
  isUpcoming: boolean;
}

export interface GalleryImage {
  id: string;
  src: string;
  category: string; // Used as subtitle
  caption: string;  // Used as title
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  image?: string;
}

export interface CapacityRule {
  dayOfWeek: number; // 0-6
  openTime: string;
  closeTime: string;
  slotMinutes: number;
  maxPaxPerSlot: number;
}
