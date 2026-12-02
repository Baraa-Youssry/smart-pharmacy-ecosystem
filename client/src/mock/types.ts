// Shared mock "database" types. These mirror the future REST API shapes.

export type Role = 'patient' | 'pharmacy';

export interface User {
  id: string;
  name: string;
  email: string;
  /** DEMO ONLY — stored in plain text in localStorage. A real backend must hash with bcryptjs. */
  password: string;
  role: Role;
  createdAt: string;
}

export interface Pharmacy {
  id: string;
  ownerUserId: string;
  nameAr: string;
  nameEn: string;
  address: string;
  phone: string;
  hours: string;
  lat: number;
  lng: number;
}

export interface Medicine {
  id: string;
  nameAr: string;
  nameEn: string;
  activeIngredient: string;
  categoryAr: string;
  categoryEn: string;
  rxRequired: boolean;
  description: string;
}

export interface StockItem {
  id: string;
  pharmacyId: string;
  medicineId: string;
  price: number;
  quantity: number;
  updatedAt: string;
}

export type ReservationStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled';

export interface Reservation {
  id: string;
  patientId: string;
  pharmacyId: string;
  medicineId: string;
  quantity: number;
  /** Price snapshot taken when the reservation was created. */
  unitPrice: number;
  status: ReservationStatus;
  createdAt: string;
}

/** Everything the mock backend stores in localStorage. */
export interface DbState {
  users: User[];
  pharmacies: Pharmacy[];
  medicines: Medicine[];
  stock: StockItem[];
  reservations: Reservation[];
}
