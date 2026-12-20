/** Guides for people looking for a PG and for PG owners. Plain, practical advice, written by FindPG. */
export type Block = { h?: string; p?: string[]; list?: string[] };
export type Guide = { slug: string; title: string; description: string; audience: "tenants" | "owners"; updated: string; blocks: Block[] };

export const GUIDES: Guide[] = [
  {
    slug: "how-to-choose-a-pg-in-bangalore",
    title: "How to choose a PG in Bangalore",
    description: "A practical way to pick the right PG: where to look, what to compare, and the questions to ask before you visit.",
    audience: "tenants",
    updated: "20 December 2026",
    blocks: [
      { p: [
        "A PG (paying guest accommodation) gives you a furnished bed, usually with food, Wi-Fi and housekeeping, for one monthly rent. In Bangalore it's the quickest way to move to a new job or college without buying furniture or signing a long lease.",
        "The hard part is that most listings online say \"vacancy available\" whether or not a bed is actually free. On FindPG, owners update their free beds themselves, and every PG shows when it was last updated, so you can call the ones that have space today.",
      ] },
      { h: "1. Start from your commute, not the rent", p: [
        "Bangalore traffic decides more about your day than the room does. Pick two or three areas within an easy ride of your office or college, ideally near a metro station or on a direct bus route, and search those first.",
        "A PG that is ₹1,500 cheaper but adds an hour of travel every day usually costs you more in time, cab fares and sleep.",
      ] },
      { h: "2. Decide the sharing type", list: [
        "Single sharing: your own room. The most privacy and the highest rent.",
        "Double sharing: the most common choice, a balance of cost and privacy.",
        "Triple or four sharing: the lowest rent, best if you're out most of the day.",
        "Roommates: check whether the room is for men, women or mixed, and whether the PG is for boys, girls or co-living.",
      ] },
      { h: "3. Compare what the rent includes", p: ["Two PGs at the same rent can be very different. Check each of these before you compare prices:"], list: [
        "Food: veg only, or veg and non-veg; how many meals a day; meal timings that fit your work hours.",
        "Bathroom: attached to the room, or shared on the floor.",
        "AC or non-AC, and whether electricity is included or charged by the meter.",
        "Wi-Fi speed if you work from home, power backup, hot water, washing machine and housekeeping.",
        "Deposit, notice period and lock-in period. These matter as much as the rent when you leave.",
      ] },
      { h: "4. Ask about the house rules", list: [
        "Gate closing time, if any, and whether late entry is allowed for night shifts.",
        "Visitor rules, especially for family and friends.",
        "Whether cooking is allowed and whether there's a fridge you can use.",
        "How guests, noise and cleaning are handled in shared rooms.",
      ] },
      { h: "5. Shortlist, call, then visit", p: [
        "Call or WhatsApp two or three PGs that show free beds today. Ask the owner to confirm the bed is still free and the rent for your sharing type, then fix a time to visit.",
        "Visit before you pay anything. Our PG visit checklist lists what to look at in person.",
      ] },
    ],
  },
  {
    slug: "pg-visit-checklist",
    title: "PG visit checklist: what to check before you pay",
    description: "Everything to look at and ask during a PG visit in Bangalore, so there are no surprises after you move in.",
    audience: "tenants",
    updated: "20 December 2026",
    blocks: [
      { p: ["Photos online rarely show the whole picture. Take ten minutes during your visit to check these, and take your own photos of the room you're offered."] },
      { h: "The room", list: [
        "Is it the actual room and bed you'll get, not a show room?",
        "Bed, mattress, cupboard space with a lock, table and chair.",
        "Fan, lights and plug points that work; AC if you're paying for it.",
        "Windows, fresh air and no damp patches or smell.",
      ] },
      { h: "Bathroom and water", list: [
        "Attached or shared, and how many people share it.",
        "Hot water hours, water pressure, and whether water runs out in summer.",
        "How often bathrooms are cleaned.",
      ] },
      { h: "Food", list: [
        "Look at the kitchen and dining area. Ask to see the menu for the week.",
        "Meal timings, and whether food is kept for you if you come late.",
        "If you can, eat one meal there before you decide.",
      ] },
      { h: "Safety", list: [
        "CCTV at the entrance and a working lock on the main door.",
        "Fire extinguisher, and a clear way out of the building.",
        "Who has keys to the rooms, and whether there's a warden or manager on site.",
        "For women's PGs, ask how visitors are checked at the gate.",
      ] },
      { h: "Money and paperwork", list: [
        "Rent, deposit, and what's charged extra (electricity, laundry, maintenance).",
        "Notice period, lock-in period and how much of the deposit you get back, and when.",
        "Ask for a written agreement or receipt for the deposit and every rent payment.",
        "Never pay a deposit or \"token amount\" before you've visited and seen the room yourself.",
      ] },
      { h: "Talk to someone who lives there", p: ["A two-minute chat with a current resident tells you more about food, water and the owner than any listing. Ask what they'd change."] },
    ],
  },
  {
    slug: "pg-deposit-notice-period-and-agreement",
    title: "PG deposit, notice period and agreement: a plain guide",
    description: "What a PG deposit is for, how notice and lock-in periods work, and how to avoid losing money when you move out.",
    audience: "tenants",
    updated: "20 December 2026",
    blocks: [
      { p: ["Most disputes with PGs happen at move-out, over the deposit. Agreeing these points in writing on day one avoids almost all of them."] },
      { h: "Deposit", p: [
        "A PG deposit is money the owner holds while you stay and returns when you leave, minus anything you owe. Amounts vary a lot between PGs, so always ask for the exact figure and what can be taken out of it.",
      ], list: [
        "Get a receipt that shows the deposit amount, the date and the owner's name.",
        "Ask how many days after you leave the deposit is returned, and in what form.",
        "Photograph the room and furniture on the day you move in and the day you leave.",
      ] },
      { h: "Notice period", p: [
        "The notice period is how long before leaving you must tell the owner. If you leave without giving it, many PGs keep part of the deposit instead. Tell the owner in writing, by WhatsApp or SMS, so there's a dated record.",
      ] },
      { h: "Lock-in period", p: [
        "A lock-in is a minimum stay. If you leave before it ends, you may lose some or all of the deposit even with notice. If your job or course might change, ask for a PG with a short lock-in or none.",
      ] },
      { h: "Agreement", list: [
        "Even a one-page written agreement or a WhatsApp message listing rent, deposit, notice and lock-in is better than nothing.",
        "Check what's included in the rent and what's charged extra.",
        "Pay rent by bank transfer or UPI, or get a receipt for cash, so there's a record.",
      ] },
      { h: "When you move out", list: [
        "Give notice in writing on the agreed date.",
        "Clear any dues and return keys and access cards.",
        "Walk through the room with the owner, and share your move-in photos if there's a disagreement.",
      ] },
    ],
  },
  {
    slug: "guide-for-pg-owners",
    title: "How to fill beds faster: a guide for PG owners",
    description: "How to list your PG on FindPG for free, take photos that get calls, and keep your free beds up to date.",
    audience: "owners",
    updated: "20 December 2026",
    blocks: [
      { p: [
        "People searching for a PG call the places they trust have a bed free today. A clear listing that's kept up to date gets far more calls than a bigger listing that's months old. Listing on FindPG is free, with no commission: enquiries come straight to your phone and WhatsApp.",
      ] },
      { h: "1. Add the details people ask about", list: [
        "Rent for each sharing type, and the deposit.",
        "Food: veg or non-veg, and which meals.",
        "Gate closing time, notice period, lock-in and visitor rules.",
        "Amenities like AC, attached bathroom, Wi-Fi and power backup.",
        "The nearest landmark or metro station, so people know where you are.",
      ] },
      { h: "2. Take photos that get calls", list: [
        "At least four: a room, a bed, the bathroom and the building or dining area.",
        "Shoot in daylight with lights on, from a corner of the room so it looks its real size.",
        "Tidy the room first. Leave out people's faces and belongings.",
      ] },
      { h: "3. Keep your free beds live", p: [
        "When a bed fills or opens, tap − or + on your dashboard, or on the one-tap link you can save on your phone. If nothing changed, tap \"Beds are the same\" once a week. PGs not updated for 7 days move down the list with an \"out of date\" note.",
      ] },
      { h: "4. Answer quickly", p: [
        "Most people message several PGs at once and visit the first ones that reply. Replying within the hour, with the rent and a visit time, wins most bookings.",
      ] },
      { h: "5. Ask happy residents for a review", p: [
        "Reviews on your FindPG page help new people trust you. Anyone can post one with just their name, no account needed.",
      ] },
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
