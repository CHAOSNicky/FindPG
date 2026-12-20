import type { PgDetails } from "./details";

export type Vacancy = {
  id: string;
  sharing: string;
  rent: number;
  beds_free: number;
  roommates: string;
  sort: number;
};

export type Listing = {
  id: string;
  name: string;
  /** The stored area value (place guessed from the address when only a main area was picked). */
  area: string;
  city: string;
  mainArea: string;
  /** Place inside the main area, or "" when the PG only has a main area. */
  place: string;
  areaLabel: string;
  gender: string;
  address: string;
  landmark: string;
  phone: string;
  whatsapp: string;
  food: string;
  deposit: number | null;
  amenities: string[];
  about: string;
  lat: number | null;
  lng: number | null;
  photos: string[]; // public URLs
  vacancy_updated_at: string;
  vacancies: Vacancy[];
  rating?: { avg: number; count: number };
  /** The PG page address: /pg/<name-and-area> for live PGs, /pg/<id> otherwise. */
  path: string;
  details: PgDetails;
  /** When the PG was first listed. */
  since: string;
};
