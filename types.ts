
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
  created_at: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  tags?: string[];
  is_best_seller?: boolean;
  is_available: boolean;
  is_seasonal?: boolean;
  spice_level?: number;
  allergen_notes?: string;
}

export interface EventPost {
  id: string;
  title: string;
  date: string;
  description: string;
  image: string;
  is_upcoming: boolean;
}

export interface GalleryImage {
  id: string;
  src: string;
  category: string;
  caption: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  image?: string;
}
