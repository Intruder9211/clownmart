// Demo catalogue. `npm run demo:add` creates it, `npm run demo:remove` takes it out again.
import { mkdirSync, writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  ["home-kitchen", "Home and kitchen", "#ece7db", "#172b3a"],
  ["fitness", "Fitness", "#e9ecee", "#172b3a"],
  ["car-bike", "Car and bike", "#f0ebe0", "#172b3a"],
];

// category, sku, name, sale price, purchase cost, description, illustration
const r = (x, y, w, h, o = 1, rx = 14) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" opacity="${o}"/>`;
const c = (x, y, rad, o = 1) => `<circle cx="${x}" cy="${y}" r="${rad}" opacity="${o}"/>`;
const line = (d, w = 18, o = 1) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;

const products = [
  [0, "DRAWER", "Drawer organiser set (8 pieces)", 249, 85, "Eight trays in mixed sizes to give small things in a drawer their own place.", r(90, 100, 100, 200) + r(204, 100, 106, 92, 0.6) + r(204, 208, 48, 92, 0.8) + r(262, 208, 48, 92, 0.4)],
  [0, "HOOKS", "Adhesive wall hooks (pack of 10)", 149, 40, "Stick-on hooks for keys, towels and light bags, with no drilling.", [0, 1, 2].map((i) => r(90 + i * 85, 110, 56, 100) + line(`M${118 + i * 85} 205v45a24 24 0 0 0 38 0`, 16)).join("")],
  [0, "CLIPS", "Cable organiser clips (pack of 10)", 149, 50, "Small clips that hold charging and computer cables along a desk edge.", line("M80 130C200 80 120 320 320 270", 16, 0.5) + r(108, 130, 56, 56) + r(176, 186, 56, 56) + r(250, 236, 56, 56)],
  [0, "FRIDGE", "Fridge storage organisers (set of 4)", 349, 120, "Open boxes that keep bottles, fruit and packets sorted on a fridge shelf.", r(90, 110, 104, 80) + r(206, 110, 104, 80, 0.7) + r(90, 204, 104, 80, 0.55) + r(206, 204, 104, 80, 0.85)],
  [0, "WARDROBE", "Wardrobe clothes organiser", 245, 100, "A hanging shelf unit for folded clothes inside a wardrobe.", line("M200 70v30", 12) + r(120, 100, 160, 64) + r(120, 174, 160, 64, 0.7) + r(120, 248, 160, 64, 0.45)],
  [1, "BAND", "Resistance band", 209, 62, "A loop band for warm-ups and strength exercises at home.", line("M110 140c60-80 200-20 180 80s-150 110-190 40 -20-80 10-120z", 30)],
  [1, "STRAP", "Yoga mat carry strap", 249, 70, "An adjustable strap to carry a rolled yoga mat on your shoulder.", r(80, 190, 240, 90, 0.5, 45) + c(125, 235, 45) + line("M130 190C170 60 250 60 280 190", 16)],
  [1, "ROPE", "Skipping rope", 149, 50, "A rope with two grips for cardio practice.", r(105, 80, 40, 110) + r(255, 80, 40, 110) + line("M125 190c-10 190 170 190 150 0", 12)],
  [1, "GRIPPER", "Hand gripper", 179, 60, "A spring gripper for hand and forearm exercise.", line("M160 130l-30 180", 40) + line("M240 130l30 180", 40) + line("M160 130a40 40 0 1 1 80 0", 16, 0.7)],
  [1, "SHAKER", "Gym shaker bottle", 149, 70, "A shaker bottle with a screw lid for mixing drinks.", r(150, 70, 100, 36) + r(135, 110, 130, 220, 1, 26) + r(155, 170, 90, 16, 0.35, 8) + r(155, 210, 90, 16, 0.35, 8)],
  [2, "SEATGAP", "Car seat gap organiser (pair)", 389, 95, "Slim pockets that sit between the seat and the console, so small items do not slip down.", r(110, 90, 70, 220) + r(220, 90, 70, 220, 0.7) + r(122, 110, 46, 60, 0.35) + r(232, 110, 46, 60, 0.35)],
  [2, "BACKSEAT", "Car back-seat organiser", 399, 150, "A hanging organiser with pockets for the back of a front seat.", r(110, 70, 180, 260, 0.45, 24) + r(130, 100, 140, 70) + r(130, 190, 65, 110) + r(205, 190, 65, 110)],
  [2, "CARPHONE", "Car phone holder", 299, 150, "A mount that holds your phone in view while you drive. No battery needed.", r(155, 70, 100, 180, 1, 18) + r(120, 190, 170, 40) + line("M205 235v60", 22) + r(150, 295, 110, 30)],
  [2, "BIKEPHONE", "Bike phone holder", 299, 120, "A handlebar mount for your phone. No battery needed.", line("M70 290h260", 30, 0.6) + r(150, 80, 100, 170, 1, 18) + line("M130 120l20 20M270 120l-20 20M130 220l20-20M270 220l-20-20", 14) + r(180, 250, 40, 40)],
  [2, "CLOTH", "Microfibre cleaning cloths (pack of 4)", 249, 100, "Soft cloths for dashboards, glass and screens.", r(80, 90, 150, 150, 0.4) + r(110, 120, 150, 150, 0.6) + r(140, 150, 150, 150) + line("M160 280l110-110", 8, 0.35)],
];

const slugs = {"DRAWER": "drawer-organiser", "HOOKS": "adhesive-wall-hooks", "CLIPS": "cable-organisers", "FRIDGE": "fridge-storage-organisers", "WARDROBE": "wardrobe-organiser", "BAND": "resistance-bands", "STRAP": "yoga-mat-strap", "ROPE": "skipping-rope", "GRIPPER": "hand-gripper", "SHAKER": "gym-shaker-bottle", "SEATGAP": "car-seat-gap-organiser", "BACKSEAT": "car-back-seat-organiser", "CARPHONE": "car-phone-holder", "BIKEPHONE": "bike-phone-holder", "CLOTH": "microfibre-cleaning-cloth"};

const svg = (bg, fg, shape) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><radialGradient id="g" cx="35%" cy="25%" r="90%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs><rect width="400" height="400" fill="url(#g)"/><ellipse cx="200" cy="350" rx="130" ry="16" fill="#172b3a" opacity=".08"/><g fill="${fg}" color="${fg}">${shape.replace(/<(rect|circle)([^>]*?) opacity="0\.\d+"/g, '<$1$2 fill="#ddaa55"').replace(/<path([^>]*?) opacity="0\.\d+"/g, '<path$1 color="#ddaa55"')}</g></svg>`;

async function add() {
  mkdirSync("public/images/products", { recursive: true });
  const ids = [];
  for (const [slug, name] of categories) ids.push((await prisma.category.upsert({ where: { slug }, create: { slug, name }, update: {} })).id);
  let added = 0;
  for (const [cat, key, name, price, costPrice, description, shape] of products) {
    const [, , bg, fg] = categories[cat];
    const file = `${slugs[key]}.svg`;
    writeFileSync(`public/images/products/${file}`, svg(bg, fg, shape));
    const sku = `DEMO-${key}`;
    // existing demo rows get the current picture; no made-up MRP, so no fake discount
    const found = await prisma.product.findUnique({ where: { sku } });
    if (found) {
      await prisma.product.update({ where: { sku }, data: { images: [`/images/products/${file}`], mrp: found.price } });
      continue;
    }
    await prisma.$transaction(async (tx) => {
      const p = await tx.product.create({ data: { sku, name, description, price, mrp: price, costPrice, stock: 10, safetyStock: 2, images: [`/images/products/${file}`], categoryId: ids[cat] } });
      await tx.stockMovement.create({ data: { productId: p.id, change: 10, reason: "OPENING" } });
    });
    added++;
  }
  console.log(`added ${added} demo products`);
}

async function remove() {
  const demo = await prisma.product.findMany({ where: { sku: { startsWith: "DEMO-" } }, include: { _count: { select: { items: true } } } });
  let deleted = 0;
  for (const p of demo) {
    // a product with orders is only hidden, so order history stays intact
    if (p._count.items) await prisma.product.update({ where: { id: p.id }, data: { active: false } });
    else {
      await prisma.$transaction([
        prisma.stockMovement.deleteMany({ where: { productId: p.id } }),
        prisma.review.deleteMany({ where: { productId: p.id } }),
        prisma.wishlistItem.deleteMany({ where: { productId: p.id } }),
        prisma.product.delete({ where: { id: p.id } }),
      ]);
      deleted++;
    }
  }
  console.log(`deleted ${deleted}, hidden ${demo.length - deleted}`);
}

await (process.argv[2] === "remove" ? remove() : add());
await prisma.$disconnect();
