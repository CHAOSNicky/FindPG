import { ogImage } from "./og";
import { liveListings } from "./listings";
import { inPlace } from "./match";
import { cityOfMain, type MainArea } from "./areas";

export async function areaOg(main: MainArea, place?: string) {
  const where = place ? `${place}, ${main.name}` : main.name;
  let chips: string[] = [];
  try {
    const here = (await liveListings()).filter((p) => p.city === cityOfMain(main) && p.mainArea === main.name && (!place || inPlace(p, place)));
    const beds = here.reduce((a, p) => a + p.vacancies.reduce((b, v) => b + v.beds_free, 0), 0);
    const rents = here.flatMap((p) => p.vacancies.filter((v) => v.beds_free > 0).map((v) => v.rent));
    if (beds > 0) chips = [`${beds} bed${beds === 1 ? "" : "s"} free now`, ...(rents.length ? [`From ₹${Math.min(...rents).toLocaleString("en-IN")}`] : [])];
  } catch {
    // Draw the card without numbers if the database can't be reached.
  }
  return ogImage({ kicker: `Live vacancies · ${cityOfMain(main)}`, title: `PGs in ${where}`, line: "Beds free right now, updated by PG owners.", chips });
}
