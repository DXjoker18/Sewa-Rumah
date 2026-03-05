export interface Room {
  id: number;
  name: string;
  type: 'Kontrakan' | 'Kos' | 'Kamar';
  price: number;
  status: 'Available' | 'Occupied';
  description: string;
  facilities: string; // Comma separated or JSON string
  image_url?: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  room_id: number | null;
  room_name?: string;
  join_date: string;
  ktp_photo?: string;
  customer_photo?: string;
  kk_photo?: string;
  nik?: string;
  address?: string;
  emergency_contact?: string;
}

export interface Payment {
  id: number;
  customer_id: number;
  customer_name?: string;
  customer_phone?: string;
  amount: number;
  date: string;
  status: 'Pending' | 'Paid';
  notes: string;
}
