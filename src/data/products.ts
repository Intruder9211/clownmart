/** The one product list for the homepage, menus and search. Prices and stock come from the database by SKU. */
export const categories = [
  { slug: "home-kitchen", name: "Home & Kitchen", full: "Home & Kitchen Organisers", image: "/images/banners/kitchen-open.jpg", alt: "Bright kitchen with open shelves", text: "Organise your space. Simplify your everyday routine." },
  { slug: "fitness", name: "Fitness", full: "Fitness Accessories", image: "/images/banners/fitness.jpg", alt: "Person doing floor exercises on a mat", text: "Small essentials. Bigger fitness possibilities." },
  { slug: "car-bike", name: "Car & Bike", full: "Car & Bike Accessories", image: "/images/banners/car.jpg", alt: "Driver's hand on a car steering wheel", text: "Make every ride more organised and convenient." },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

const p = (slug: string, key: string, name: string, category: CategorySlug, description: string) => ({
  id: slug,
  slug,
  sku: `DEMO-${key}`, // change to the real SKU when the real product is added in admin
  name,
  category,
  description,
  image: `/images/products/${slug}.svg`,
});

export const products = [
  p("drawer-organiser", "DRAWER", "Drawer Organiser", "home-kitchen", "A practical organiser for everyday storage."),
  p("adhesive-wall-hooks", "HOOKS", "Adhesive Wall Hooks", "home-kitchen", "Stick-on hooks for keys, towels and light bags."),
  p("cable-organisers", "CLIPS", "Cable Organisers", "home-kitchen", "Keep charging and computer cables in place."),
  p("fridge-storage-organisers", "FRIDGE", "Fridge Storage Organisers", "home-kitchen", "Open boxes that keep a fridge shelf sorted."),
  p("wardrobe-organiser", "WARDROBE", "Wardrobe / Clothes Organiser", "home-kitchen", "Shelves for folded clothes inside a wardrobe."),
  p("resistance-bands", "BAND", "Resistance Bands", "fitness", "Loop bands for warm-ups and strength exercises."),
  p("yoga-mat-strap", "STRAP", "Yoga Mat Strap", "fitness", "Carry a rolled yoga mat on your shoulder."),
  p("skipping-rope", "ROPE", "Skipping Rope", "fitness", "A rope with two grips for cardio practice."),
  p("hand-gripper", "GRIPPER", "Hand Gripper", "fitness", "A spring gripper for hand and forearm exercise."),
  p("gym-shaker-bottle", "SHAKER", "Gym Bottle / Shaker", "fitness", "A bottle with a screw lid for mixing drinks."),
  p("car-seat-gap-organiser", "SEATGAP", "Car Seat Gap Organiser", "car-bike", "Slim pockets for the gap beside the seat."),
  p("car-back-seat-organiser", "BACKSEAT", "Car Back-Seat Organiser", "car-bike", "Hanging pockets for the back of a front seat."),
  p("car-phone-holder", "CARPHONE", "Car Phone Holder", "car-bike", "A non-powered mount that holds your phone in view."),
  p("bike-phone-holder", "BIKEPHONE", "Bike Phone Holder", "car-bike", "A non-powered handlebar mount for your phone."),
  p("microfibre-cleaning-cloth", "CLOTH", "Microfibre Cleaning Cloth", "car-bike", "Soft cloths for dashboards, glass and screens."),
]; 

export const bySlugs = <T extends { slug: string }>(list: T[], slugs: string[]) => slugs.map((s) => list.find((x) => x.slug === s)!);
export const categoryHref = (slug: string) => `/products?category=${slug}`;
