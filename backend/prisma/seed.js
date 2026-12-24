import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const WILAYAS_58 = [
  { code: 1, nameFr: "Adrar", nameAr: "أدرار", homePriceDzd: 1200, stopDeskPriceDzd: 800, returnFeeDzd: 400, deliveryDays: "48-96h" },
  { code: 2, nameFr: "Chlef", nameAr: "الشلف", homePriceDzd: 700, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 3, nameFr: "Laghouat", nameAr: "الأغواط", homePriceDzd: 900, stopDeskPriceDzd: 550, returnFeeDzd: 350, deliveryDays: "24-72h" },
  { code: 4, nameFr: "Oum El Bouaghi", nameAr: "أم البواقي", homePriceDzd: 750, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 5, nameFr: "Batna", nameAr: "باتنة", homePriceDzd: 750, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 6, nameFr: "Béjaïa", nameAr: "بجاية", homePriceDzd: 700, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 7, nameFr: "Biskra", nameAr: "بسكرة", homePriceDzd: 850, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 8, nameFr: "Béchar", nameAr: "بشار", homePriceDzd: 1100, stopDeskPriceDzd: 700, returnFeeDzd: 400, deliveryDays: "48-96h" },
  { code: 9, nameFr: "Blida", nameAr: "البليدة", homePriceDzd: 550, stopDeskPriceDzd: 350, returnFeeDzd: 250, deliveryDays: "24-48h" },
  { code: 10, nameFr: "Bouira", nameAr: "البويرة", homePriceDzd: 650, stopDeskPriceDzd: 400, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 11, nameFr: "Tamanrasset", nameAr: "تمنراست", homePriceDzd: 1400, stopDeskPriceDzd: 950, returnFeeDzd: 450, deliveryDays: "72-120h" },
  { code: 12, nameFr: "Tébessa", nameAr: "تبسة", homePriceDzd: 850, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 13, nameFr: "Tlemcen", nameAr: "تلمسان", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 14, nameFr: "Tiaret", nameAr: "تيارت", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 15, nameFr: "Tizi Ouzou", nameAr: "تيزي وزو", homePriceDzd: 650, stopDeskPriceDzd: 400, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 16, nameFr: "Alger", nameAr: "الجزائر", homePriceDzd: 500, stopDeskPriceDzd: 300, returnFeeDzd: 250, deliveryDays: "24h" },
  { code: 17, nameFr: "Djelfa", nameAr: "الجلفة", homePriceDzd: 850, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 18, nameFr: "Jijel", nameAr: "جيجل", homePriceDzd: 750, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 19, nameFr: "Sétif", nameAr: "سطيف", homePriceDzd: 700, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 20, nameFr: "Saïda", nameAr: "سعيدة", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 21, nameFr: "Skikda", nameAr: "سكيكدة", homePriceDzd: 750, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 22, nameFr: "Sidi Bel Abbès", nameAr: "سيدي بلعباس", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 23, nameFr: "Annaba", nameAr: "عنابة", homePriceDzd: 750, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 24, nameFr: "Guelma", nameAr: "قالمة", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 25, nameFr: "Constantine", nameAr: "قسنطينة", homePriceDzd: 700, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 26, nameFr: "Médéa", nameAr: "المدية", homePriceDzd: 650, stopDeskPriceDzd: 400, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 27, nameFr: "Mostaganem", nameAr: "مستغانم", homePriceDzd: 750, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 28, nameFr: "M'Sila", nameAr: "المسيلة", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 29, nameFr: "Mascara", nameAr: "معسكر", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 30, nameFr: "Ouargla", nameAr: "ورقلة", homePriceDzd: 950, stopDeskPriceDzd: 600, returnFeeDzd: 350, deliveryDays: "48-72h" },
  { code: 31, nameFr: "Oran", nameAr: "وهران", homePriceDzd: 700, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 32, nameFr: "El Bayadh", nameAr: "البيض", homePriceDzd: 1000, stopDeskPriceDzd: 650, returnFeeDzd: 350, deliveryDays: "48-72h" },
  { code: 33, nameFr: "Illizi", nameAr: "إليزي", homePriceDzd: 1500, stopDeskPriceDzd: 1000, returnFeeDzd: 500, deliveryDays: "72-120h" },
  { code: 34, nameFr: "Bordj Bou Arréridj", nameAr: "برج بوعريريج", homePriceDzd: 700, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 35, nameFr: "Boumerdès", nameAr: "بومرداس", homePriceDzd: 550, stopDeskPriceDzd: 350, returnFeeDzd: 250, deliveryDays: "24-48h" },
  { code: 36, nameFr: "El Tarf", nameAr: "الطارف", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 37, nameFr: "Tindouf", nameAr: "تندوف", homePriceDzd: 1500, stopDeskPriceDzd: 1000, returnFeeDzd: 500, deliveryDays: "72-120h" },
  { code: 38, nameFr: "Tissemsilt", nameAr: "تيسمسيلت", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 39, nameFr: "El Oued", nameAr: "الوادي", homePriceDzd: 950, stopDeskPriceDzd: 600, returnFeeDzd: 350, deliveryDays: "48-72h" },
  { code: 40, nameFr: "Khenchela", nameAr: "خنشلة", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 41, nameFr: "Souk Ahras", nameAr: "سوق أهراس", homePriceDzd: 850, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 42, nameFr: "Tipaza", nameAr: "تيبازة", homePriceDzd: 550, stopDeskPriceDzd: 350, returnFeeDzd: 250, deliveryDays: "24-48h" },
  { code: 43, nameFr: "Mila", nameAr: "ميلة", homePriceDzd: 750, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 44, nameFr: "Aïn Defla", nameAr: "عين الدفلى", homePriceDzd: 650, stopDeskPriceDzd: 400, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 45, nameFr: "Naâma", nameAr: "النعامة", homePriceDzd: 1000, stopDeskPriceDzd: 650, returnFeeDzd: 350, deliveryDays: "48-72h" },
  { code: 46, nameFr: "Aïn Témouchent", nameAr: "عين تموشنت", homePriceDzd: 800, stopDeskPriceDzd: 500, returnFeeDzd: 300, deliveryDays: "24-72h" },
  { code: 47, nameFr: "Ghardaïa", nameAr: "غرداية", homePriceDzd: 950, stopDeskPriceDzd: 600, returnFeeDzd: 350, deliveryDays: "48-72h" },
  { code: 48, nameFr: "Relizane", nameAr: "غليزان", homePriceDzd: 750, stopDeskPriceDzd: 450, returnFeeDzd: 300, deliveryDays: "24-48h" },
  { code: 49, nameFr: "Timimoun", nameAr: "تيميمون", homePriceDzd: 1200, stopDeskPriceDzd: 800, returnFeeDzd: 400, deliveryDays: "48-96h" },
  { code: 50, nameFr: "Bordj Badji Mokhtar", nameAr: "برج باجي مختار", homePriceDzd: 1500, stopDeskPriceDzd: 1000, returnFeeDzd: 500, deliveryDays: "72-120h" },
  { code: 51, nameFr: "Ouled Djellal", nameAr: "أولاد جلال", homePriceDzd: 900, stopDeskPriceDzd: 550, returnFeeDzd: 350, deliveryDays: "24-72h" },
  { code: 52, nameFr: "Béni Abbès", nameAr: "بني عباس", homePriceDzd: 1200, stopDeskPriceDzd: 800, returnFeeDzd: 400, deliveryDays: "48-96h" },
  { code: 53, nameFr: "In Salah", nameAr: "عين صالح", homePriceDzd: 1300, stopDeskPriceDzd: 850, returnFeeDzd: 450, deliveryDays: "72-96h" },
  { code: 54, nameFr: "In Guezzam", nameAr: "عين قزام", homePriceDzd: 1500, stopDeskPriceDzd: 1000, returnFeeDzd: 500, deliveryDays: "72-120h" },
  { code: 55, nameFr: "Touggourt", nameAr: "تقرت", homePriceDzd: 950, stopDeskPriceDzd: 600, returnFeeDzd: 350, deliveryDays: "48-72h" },
  { code: 56, nameFr: "Djanet", nameAr: "جانت", homePriceDzd: 1500, stopDeskPriceDzd: 1000, returnFeeDzd: 500, deliveryDays: "72-120h" },
  { code: 57, nameFr: "El M'Ghair", nameAr: "المغير", homePriceDzd: 900, stopDeskPriceDzd: 550, returnFeeDzd: 350, deliveryDays: "48-72h" },
  { code: 58, nameFr: "El Meniaa", nameAr: "المنيعة", homePriceDzd: 1100, stopDeskPriceDzd: 700, returnFeeDzd: 400, deliveryDays: "48-96h" },
];

async function main() {
  console.log("🌱 Seeding Outily database...");

  // 1. Ensure PostgreSQL sequence for atomic order references (OUT-1001, OUT-1002...)
  await prisma.$executeRawUnsafe(
    `CREATE SEQUENCE IF NOT EXISTS order_ref_seq START 1001;`
  );

  // 2. Seed all 58 Algerian Wilayas
  for (const w of WILAYAS_58) {
    await prisma.wilayaRate.upsert({
      where: { code: w.code },
      update: {
        nameFr: w.nameFr,
        nameAr: w.nameAr,
      },
      create: {
        code: w.code,
        nameFr: w.nameFr,
        nameAr: w.nameAr,
        homePriceDzd: w.homePriceDzd,
        stopDeskPriceDzd: w.stopDeskPriceDzd,
        returnFeeDzd: w.returnFeeDzd,
        deliveryDays: w.deliveryDays,
        isActive: true,
        communesJson: [`${w.nameFr} Centre`],
      },
    });
  }
  console.log("✅ 58 Wilayas seeded.");

  // 3. Seed Staff Users (ADMIN & CONFIRMATEUR)
  const adminHash = await bcrypt.hash("Admin@123456", 12);
  const confirmHash = await bcrypt.hash("Confirm@123456", 12);

  await prisma.user.upsert({
    where: { email: "admin@outily.dz" },
    update: {},
    create: {
      name: "Admin Outily",
      email: "admin@outily.dz",
      passwordHash: adminHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "confirmateur@outily.dz" },
    update: {},
    create: {
      name: "Yacine Confirmateur",
      email: "confirmateur@outily.dz",
      passwordHash: confirmHash,
      role: "CONFIRMATEUR",
      isActive: true,
    },
  });
  console.log("✅ Staff users seeded (admin@outily.dz / confirmateur@outily.dz).");

  // 4. Seed 2 Outily Products + Bundles
  const existingLampe = await prisma.product.findUnique({
    where: { slug: "lampe-frontale-zoom-pro" },
  });

  if (!existingLampe) {
    await prisma.product.create({
      data: {
        slug: "lampe-frontale-zoom-pro",
        sku: "OUT-LMP-001",
        titleFr: "Lampe Frontale LED Zoom Pro — 3000 Lumens USB-C",
        titleAr: "مصباح رأس LED زوم برو — 3000 لومن",
        category: "eclairage",
        useCases: ["randonnee", "camping", "auto", "maison"],
        descriptionFr:
          "Lampe frontale ultra-puissante étanche IPX6 avec zoom télescopique, batterie rechargeable USB-C et autonomie jusqu'à 10 heures.",
        descriptionAr:
          "مصباح رأس قوي مقاوم للماء IPX6 مع زوم تلسكوبي وبطارية قابلة للشحن USB-C.",
        priceDzd: 2900,
        compareAtDzd: 3900,
        costDzd: 1250,
        packagingCostDzd: 60,
        stock: 120,
        lowStockThreshold: 15,
        status: "ACTIVE",
        adFocusMode: true,
        imagesJson: [
          { url: "https://cdn.outily.dz/products/lampe-zoom-main.jpg", alt: "Lampe Frontale Zoom Pro", isDarkDemo: false, order: 1 },
          { url: "https://cdn.outily.dz/products/lampe-zoom-night.jpg", alt: "Test faisceau nocturne", isDarkDemo: true, order: 2 },
        ],
        specsJson: [
          { icon: "sun", label: "Puissance", value: "3000 Lumens" },
          { icon: "battery", label: "Autonomie", value: "8 à 10 heures (USB-C)" },
          { icon: "droplet", label: "Étanchéité", value: "IPX6 Pluie & Boue" },
        ],
        boxContentsJson: [
          "1x Lampe Frontale Zoom Pro",
          "1x Batterie 18650 Haute Capacité",
          "1x Câble de charge USB-C",
        ],
        faqJson: [
          {
            qFr: "Est-elle livrée avec la batterie et le chargeur ?",
            aFr: "Oui, la batterie rechargeable et le câble USB-C sont inclus dans la boîte.",
            qAr: "هل يأتي مع البطارية والشاحن؟",
            aAr: "نعم، البطارية القابلة للشحن وكابل USB-C متضمنان في العلبة.",
          },
        ],
        rating: 4.9,
        reviewCount: 142,
        bundles: {
          create: [
            {
              labelFr: "1x Lampe Frontale",
              labelAr: "قطعة واحدة",
              quantity: 1,
              priceDzd: 2900,
              freeStopDesk: false,
              freeHome: false,
              isPopular: false,
              sortOrder: 1,
            },
            {
              labelFr: "Pack x2 — Économisez 900 DA + Stop Desk Gratuit",
              labelAr: "عرض قطعتين — وفر 900 دج + توصيل مجاني للمكتب",
              quantity: 2,
              priceDzd: 4900,
              freeStopDesk: true,
              freeHome: false,
              isPopular: true,
              sortOrder: 2,
            },
            {
              labelFr: "Pack x3 Famille — Livraison Domicile Gratuite",
              labelAr: "عرض 3 قطع — توصيل مجاني للمنزل",
              quantity: 3,
              priceDzd: 6900,
              freeStopDesk: true,
              freeHome: true,
              isPopular: false,
              sortOrder: 3,
            },
          ],
        },
      },
    });
  }

  const existingKit = await prisma.product.findUnique({
    where: { slug: "kit-survie-randonnee-outily" },
  });

  if (!existingKit) {
    await prisma.product.create({
      data: {
        slug: "kit-survie-randonnee-outily",
        sku: "OUT-CMP-002",
        titleFr: "Kit Randonnée & Auto 5-en-1 Outily",
        titleAr: "طقم التخييم والسيارة 5 في 1 أوتيلي",
        category: "camping",
        useCases: ["randonnee", "camping", "auto"],
        descriptionFr:
          "Pack complet pour bivouac et urgences auto : lampe torche tactique, allume-feu magnésium, boussole, sifflet et couteau multifonction.",
        descriptionAr: "طقم متكامل للتخييم والطوارئ في السيارة.",
        priceDzd: 3400,
        compareAtDzd: 4500,
        costDzd: 1550,
        packagingCostDzd: 80,
        stock: 75,
        lowStockThreshold: 10,
        status: "ACTIVE",
        adFocusMode: true,
        imagesJson: [
          { url: "https://cdn.outily.dz/products/kit-survie-main.jpg", alt: "Kit Randonnée 5-en-1", isDarkDemo: false, order: 1 },
        ],
        specsJson: [
          { icon: "shield", label: "Boîtier", value: "Rigide Antichoc" },
          { icon: "tool", label: "Outils", value: "5 accessoires essentiels" },
        ],
        boxContentsJson: [
          "1x Torche Tactique LED",
          "1x Allume-feu magnésium",
          "1x Couteau multifonction pliable",
          "1x Boussole + Sifflet d'urgence",
          "1x Coffret étanche",
        ],
        faqJson: [],
        rating: 4.8,
        reviewCount: 68,
        bundles: {
          create: [
            {
              labelFr: "1x Kit Complet",
              labelAr: "طقم واحد",
              quantity: 1,
              priceDzd: 3400,
              freeStopDesk: false,
              freeHome: false,
              isPopular: true,
              sortOrder: 1,
            },
            {
              labelFr: "Pack Duo x2 — Économisez 1000 DA + Stop Desk Gratuit",
              labelAr: "عرض طقمين — وفر 1000 دج",
              quantity: 2,
              priceDzd: 5800,
              freeStopDesk: true,
              freeHome: false,
              isPopular: false,
              sortOrder: 2,
            },
          ],
        },
      },
    });
  }
  console.log("✅ Sample Outily products & bundles seeded.");

  // 4b. Seed Z-727 LED Emergency Lamp (AC/DC, USB-C, 20W)
  const existingZ727 = await prisma.product.findUnique({
    where: { slug: "ampoule-led-urgence-z727" },
  });

  if (existingZ727) {
    await prisma.product.update({
      where: { slug: "ampoule-led-urgence-z727" },
      data: {
        imagesJson: [
          {
            url: "/images/z727-real-studio-hook.jpg",
            alt: "Ampoule LED d'Urgence Z-727 avec crochet",
            isDarkDemo: false,
            order: 0,
          },
          {
            url: "/images/z727-real-studio-kit.jpg",
            alt: "Kit complet Z-727 avec crochet et câble USB-C",
            isDarkDemo: false,
            order: 1,
          },
          {
            url: "/images/z727-real-info-hero.jpg",
            alt: "Lampe LED de secours Z-727 20W E27",
            isDarkDemo: false,
            order: 2,
          },
          {
            url: "/images/z727-info-2-features.jpg",
            alt: "Éclairage de secours polyvalent AC/DC",
            isDarkDemo: false,
            order: 3,
          },
          {
            url: "/images/z727-info-3-modes.jpg",
            alt: "3 modes d'utilisation Z-727",
            isDarkDemo: false,
            order: 4,
          },
          {
            url: "/images/z727-info-4-details.jpg",
            alt: "Détails techniques Z-727",
            isDarkDemo: false,
            order: 5,
          },
          {
            url: "/images/z727-usage-home.jpg",
            alt: "Éclairage maison en cas de coupure",
            isDarkDemo: true,
            order: 6,
          },
          {
            url: "/images/z727-usage-camping.jpg",
            alt: "Utilisation camping sous tente",
            isDarkDemo: true,
            order: 7,
          },
        ],
      },
    });
    console.log("✅ Z-727 Emergency LED Lamp images updated.");
  } else {
    await prisma.product.create({
      data: {
        slug: "ampoule-led-urgence-z727",
        sku: "OUT-Z727-20W",
        titleFr: "Ampoule LED d'Urgence Z-727 — 20W Rechargeable USB-C (AC/DC)",
        titleAr: "مصباح طوارئ LED Z-727 — 20 واط قابل للشحن USB-C",
        category: "eclairage",
        useCases: ["maison", "camping", "randonnee", "auto"],
        descriptionFr:
          "Ampoule LED intelligente Z-727 AC/DC à double usage : vissez-la sur une douille E27 standard (85-265V) ou utilisez-la sans fil grâce à ses 2 batteries lithium intégrées et son crochet de suspension. Recharge rapide USB Type-C, autonomie d'urgence 3 à 4h, protection contre la surcharge.",
        descriptionAr:
          "مصباح طوارئ LED ذكي Z-727 يعمل بالكهرباء (E27) أو بالبطارية المدمجة القابلة للشحن عبر USB Type-C. مزود بخطاف تعليق للتخييم وانقطاع الكهرباء، مع حماية من الشحن الزائد.",
        priceDzd: 1800,
        compareAtDzd: 2400,
        costDzd: 750,
        packagingCostDzd: 50,
        stock: 999999,
        lowStockThreshold: 10,
        status: "ACTIVE",
        adFocusMode: true,
        imagesJson: [
          {
            url: "/images/z727-real-studio-hook.jpg",
            alt: "Ampoule LED d'Urgence Z-727 avec crochet",
            isDarkDemo: false,
            order: 0,
          },
          {
            url: "/images/z727-real-studio-kit.jpg",
            alt: "Kit complet Z-727 avec crochet et câble USB-C",
            isDarkDemo: false,
            order: 1,
          },
          {
            url: "/images/z727-real-info-hero.jpg",
            alt: "Lampe LED de secours Z-727 20W E27",
            isDarkDemo: false,
            order: 2,
          },
          {
            url: "/images/z727-info-2-features.jpg",
            alt: "Éclairage de secours polyvalent AC/DC",
            isDarkDemo: false,
            order: 3,
          },
          {
            url: "/images/z727-info-3-modes.jpg",
            alt: "3 modes d'utilisation Z-727",
            isDarkDemo: false,
            order: 4,
          },
          {
            url: "/images/z727-info-4-details.jpg",
            alt: "Détails techniques Z-727",
            isDarkDemo: false,
            order: 5,
          },
          {
            url: "/images/z727-usage-home.jpg",
            alt: "Éclairage maison en cas de coupure",
            isDarkDemo: true,
            order: 6,
          },
          {
            url: "/images/z727-usage-camping.jpg",
            alt: "Utilisation camping sous tente",
            isDarkDemo: true,
            order: 7,
          },
        ],
        specsJson: [
          { label: "Puissance", value: "20W (Urgence 3W)" },
          { label: "Autonomie sans fil", value: "3 à 4 heures" },
          { label: "Recharge", value: "USB Type-C (4h)" },
          { label: "Tension", value: "AC 85–265V / E27" },
          { label: "Température", value: "8500–9000K (Blanc Froid)" },
          { label: "Durée de vie", value: "~50 000 heures" },
        ],
        boxContentsJson: [
          "1x Ampoule LED d'Urgence Z-727 (2 batteries intégrées)",
          "1x Crochet de suspension métallique",
          "1x Câble de charge USB Type-C",
        ],
        faqJson: [
          {
            qFr: "Comment fonctionne-t-elle lors d'une coupure de courant ?",
            aFr: "Si elle est vissée sur une douille E27 allumée, elle bascule automatiquement sur ses batteries intégrées dès la coupure. Vous pouvez aussi l'allumer manuellement avec le bouton rouge.",
          },
          {
            qFr: "Puis-je l'utiliser en camping ou dans la voiture ?",
            aFr: "Oui ! Fixez simplement le crochet métallique fourni et rechargez-la via n'importe quel chargeur USB-C ou powerbank.",
          },
        ],
        rating: 4.9,
        reviewCount: 42,
        bundles: {
          create: [
            {
              labelFr: "Pack x2 — Économisez 400 DA",
              labelAr: "عرض قطعتين — وفر 400 دج",
              quantity: 2,
              priceDzd: 3200,
              freeStopDesk: false,
              freeHome: false,
              isPopular: true,
              sortOrder: 1,
            },
            {
              labelFr: "Pack Maison x3 + Stop Desk Gratuit",
              labelAr: "عرض المنزل x3 + توصيل مجاني للمكتب",
              quantity: 3,
              priceDzd: 4500,
              freeStopDesk: true,
              freeHome: false,
              isPopular: false,
              sortOrder: 2,
            },
          ],
        },
      },
    });
    console.log("✅ Z-727 Emergency LED Lamp seeded.");
  }

  // 5. Seed default StoreSettings
  const defaultSettings = [
    { key: "announcement_bar", value: "Livraison 58 Wilayas — Paiement à la réception (COD)" },
    { key: "whatsapp_number", value: "+213550000000" },
    { key: "meta_pixel_id", value: "" },
    { key: "default_lang", value: "fr" },
  ];

  for (const s of defaultSettings) {
    await prisma.storeSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }
  console.log("✅ Store settings seeded.");
}

main()
  .catch((err) => {
    console.error("❌ Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
