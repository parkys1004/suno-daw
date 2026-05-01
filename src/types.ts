export enum DanceGenre {
  SALSA = 'Salsa',
  BACHATA = 'Bachata',
  KIZOMBA = 'Kizomba',
  ZOUK = 'Zouk',
  MERENGUE = 'Merengue'
}

export interface DanceEvent {
  id: string;
  title: string;
  date: string;
  location: {
    name: string;
    lat: number;
    lng: number;
    address: string;
  };
  genres: DanceGenre[];
  organizer: string;
  price?: number;
  imageUrl?: string;
  description: string;
}

export interface DashboardStats {
  totalEvents: number;
  activeDancers: number;
  newRegistrations: number;
  popularGenre: DanceGenre;
}
