import type { PgRow } from "./listings";
import type { Vacancy } from "./types";
import type { PgFormValues } from "@/components/PgForm";
import { DEFAULT_AREA, areaName } from "./constants";
import { cleanDetails } from "./details";

export function blankForm(phone: string): PgFormValues {
  return {
    name: "", area: DEFAULT_AREA, gender: "Boys", address: "", landmark: "", phone, whatsapp: "",
    food: "Veg meals", deposit: "", amenities: ["Wi-Fi"], about: "", lat: "", lng: "",
    vacancies: [{ sharing: "Double", rent: "", beds_free: "1", roommates: "Male" }],
    details: {},
  };
}

export function formFrom(pg: PgRow, vac: Vacancy[]): PgFormValues {
  return {
    id: pg.id, name: pg.name, area: areaName(pg.area), gender: pg.gender, address: pg.address, landmark: pg.landmark,
    phone: pg.phone, whatsapp: pg.whatsapp === pg.phone ? "" : pg.whatsapp, food: pg.food,
    deposit: pg.deposit == null ? "" : String(pg.deposit), amenities: pg.amenities ?? [], about: pg.about,
    lat: pg.lat == null ? "" : String(pg.lat), lng: pg.lng == null ? "" : String(pg.lng),
    vacancies: [...vac].sort((a, b) => a.sort - b.sort).map((v) => ({
      sharing: v.sharing, rent: String(v.rent), beds_free: String(v.beds_free), roommates: v.roommates,
    })),
    details: cleanDetails(pg.details),
  };
}
