import {
  OrderStatus,
  PaymentMethod,
  PrismaClient,
} from "@prisma/client";
import { quoteOrder } from "../src/lib/pricing";

const prisma = new PrismaClient();

const photo = (id: string, width = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&crop=faces&w=${width}&q=80`;

const sizes = ["S", "M", "L", "XL", "XXL", "3XL"];

type Color = { name: string; hex: string };

function variantsFor(
  prefix: string,
  price: number,
  compareAt: number | null,
  colors: Color[],
  stockFor: (color: string, size: string) => number,
) {
  return colors.flatMap((color) =>
    sizes.map((size) => ({
      sku: `${prefix}-${color.name.slice(0, 3).toUpperCase()}-${size}`,
      size,
      color: color.name,
      colorHex: color.hex,
      price,
      compareAtPrice: compareAt,
      stock: stockFor(color.name, size),
    })),
  );
}

// Apparel GST: 5% up to Rs. 2,500 per piece, 18% above.
const gstFor = (price: number) => (price <= 250000 ? 5 : 18);

type Item = {
  name: string;
  slug: string;
  category: string;
  description: string;
  details: string;
  hsn: string;
  featured: boolean;
  isNew: boolean;
  images: [string, string][];
  prefix: string;
  price: number;
  compareAt: number | null;
  colors: Color[];
  stock?: (color: string, size: string) => number;
};

const items: Item[] = [
  {
    name: "Ivory Chikankari Straight Kurti",
    slug: "ivory-chikankari-straight-kurti",
    category: "kurtis",
    description:
      "A calf-length straight kurti in soft cotton with hand-done chikankari across the yoke. Easy through the waist and hip, with three-quarter sleeves.",
    details: "100% cotton. Hand chikankari. Side slits. Gentle hand wash, dry in shade.",
    hsn: "6204",
    featured: true,
    isNew: true,
    images: [
      [photo("photo-1745313452052-0e4e341f326c"), "Ivory chikankari kurti"],
      [photo("photo-1667665970124-2273c6ef3489"), "Kurti worn with dupatta"],
    ],
    prefix: "KCH",
    price: 189900,
    compareAt: 249900,
    colors: [
      { name: "Ivory", hex: "#f3efe6" },
      { name: "Powder Blue", hex: "#b9cfe0" },
    ],
  },
  {
    name: "Maroon Cotton A-line Kurti",
    slug: "maroon-cotton-a-line-kurti",
    category: "kurtis",
    description:
      "A flared A-line kurti in breathable cotton with a round neck and subtle gota detailing. Falls below the knee for an elegant, comfortable fit.",
    details: "100% cotton. Gota trim at the neck. Machine wash cold, inside out.",
    hsn: "6204",
    featured: true,
    isNew: false,
    images: [
      [photo("photo-1708534246055-d7b149acb731"), "Maroon A-line kurti"],
      [photo("photo-1708534246051-7f47b279e94b"), "Kurti in plum"],
    ],
    prefix: "KAL",
    price: 159900,
    compareAt: 199900,
    colors: [
      { name: "Maroon", hex: "#6b1e2e" },
      { name: "Plum", hex: "#5d3a5e" },
    ],
  },
  {
    name: "Pink Floral Short Kurti",
    slug: "pink-floral-short-kurti",
    category: "short-kurtis",
    description:
      "A hip-length kurti in a soft floral print with a tie-up neck. Pairs easily with palazzos, straight pants or jeans.",
    details: "Rayon blend. Tie-up neck with tassels. Hand wash cold.",
    hsn: "6206",
    featured: true,
    isNew: true,
    images: [
      [photo("photo-1762777777819-4d9aa5529368"), "Pink floral short kurti"],
      [photo("photo-1768033976371-0e4ef195dfa2"), "Short kurti styled with a bag"],
    ],
    prefix: "SKP",
    price: 109900,
    compareAt: 149900,
    colors: [
      { name: "Pink", hex: "#e8a5b8" },
      { name: "Mint", hex: "#bfe0cf" },
    ],
  },
  {
    name: "Yellow Tiered Short Kurti",
    slug: "yellow-tiered-short-kurti",
    category: "short-kurtis",
    description:
      "A cheerful tiered short kurti with an embroidered neckline and gathered panels that move as you walk.",
    details: "Cotton voile. Thread embroidery at the neckline. Hand wash separately.",
    hsn: "6206",
    featured: false,
    isNew: true,
    images: [
      [photo("photo-1760287363878-1a09af715b80"), "Yellow tiered short kurti"],
      [photo("photo-1764928947261-f5687e0faa4a"), "Short kurti in a floral print"],
    ],
    prefix: "SKY",
    price: 129900,
    compareAt: null,
    colors: [
      { name: "Mustard", hex: "#d9a72b" },
      { name: "White", hex: "#f7f7f5" },
    ],
  },
  {
    name: "Rose Floral Kurta and Pant Set",
    slug: "rose-floral-kurta-pant-set",
    category: "two-piece-sets",
    description:
      "A two-piece set with a straight floral kurta and matching straight pants with an elasticated waist. Ready for work or a family lunch.",
    details: "Cotton blend kurta and pants. Elasticated waist with drawstring. Machine wash cold.",
    hsn: "6204",
    featured: true,
    isNew: false,
    images: [
      [photo("photo-1741847639057-b51a25d42892"), "Pink floral kurta and pant set"],
      [photo("photo-1765529374927-052599af9c82"), "Kurta set in a patterned print"],
    ],
    prefix: "TPR",
    price: 249900,
    compareAt: 329900,
    colors: [
      { name: "Rose", hex: "#e3a3ad" },
      { name: "Sage", hex: "#a9b89a" },
    ],
  },
  {
    name: "Indigo Paisley Kurta Set",
    slug: "indigo-paisley-kurta-set",
    category: "two-piece-sets",
    description:
      "A deep indigo kurta with a classic paisley print and a button placket, paired with matching pants.",
    details: "Pure cotton. Hand block-inspired print. Wash separately in cold water.",
    hsn: "6204",
    featured: false,
    isNew: false,
    images: [
      [photo("photo-1760287364219-160c234ded00"), "Indigo paisley kurta"],
      [photo("photo-1760287363750-1c888c75578f"), "Kurta button placket detail"],
    ],
    prefix: "TPI",
    price: 219900,
    compareAt: null,
    colors: [
      { name: "Indigo", hex: "#2c3e6b" },
      { name: "Ivory", hex: "#f3efe6" },
    ],
  },
  {
    name: "Red Embroidered Suit Set with Dupatta",
    slug: "red-embroidered-suit-set-dupatta",
    category: "three-piece-sets",
    description:
      "A three-piece suit with an embroidered straight kurta, straight pants and a printed dupatta. Festive enough for celebrations, comfortable all day.",
    details: "Chanderi silk blend kurta, cotton pants, chiffon dupatta. Dry clean recommended.",
    hsn: "6204",
    featured: true,
    isNew: true,
    images: [
      [photo("photo-1759840278381-bf7d5e332050"), "Red embroidered suit set with dupatta"],
      [photo("photo-1759840279499-f9de9764b2cf"), "Suit set worn with patterned dupatta"],
    ],
    prefix: "THR",
    price: 389900,
    compareAt: 499900,
    colors: [
      { name: "Red", hex: "#b3202c" },
      { name: "Teal", hex: "#1f6f73" },
    ],
  },
  {
    name: "Blue Embroidered Suit Set with Dupatta",
    slug: "blue-embroidered-suit-set-dupatta",
    category: "three-piece-sets",
    description:
      "A soft blue three-piece suit with thread embroidery on the yoke, matching pants and a beige dupatta.",
    details: "Cotton silk kurta, cotton pants, organza dupatta. Dry clean recommended.",
    hsn: "6204",
    featured: true,
    isNew: true,
    images: [
      [photo("photo-1773439878514-65d4aeb43046"), "Blue embroidered suit set"],
      [photo("photo-1780247585190-343fbb738c67"), "Blue suit set outdoors"],
    ],
    prefix: "THB",
    price: 349900,
    compareAt: null,
    colors: [
      { name: "Blue", hex: "#5b7fb5" },
      { name: "Red", hex: "#b3202c" },
    ],
  },
  {
    name: "Maroon Zari Lehenga Set",
    slug: "maroon-zari-lehenga-set",
    category: "lehengas",
    description:
      "A rich maroon lehenga with zari work, a matching blouse and a sheer dupatta. Made for weddings, sangeet and festive evenings.",
    details: "Silk blend lehenga with can-can lining. Semi-stitched blouse. Dry clean only.",
    hsn: "6204",
    featured: true,
    isNew: true,
    images: [
      [photo("photo-1756483488645-5973a1a92e33"), "Maroon zari lehenga"],
      [photo("photo-1724856605022-106d6dd6e842"), "Lehenga zari detail"],
    ],
    prefix: "LHM",
    price: 1299900,
    compareAt: 1599900,
    colors: [
      { name: "Maroon", hex: "#6b1e2e" },
      { name: "Red", hex: "#b3202c" },
    ],
    stock: () => 4,
  },
  {
    name: "Yellow and Maroon Festive Lehenga",
    slug: "yellow-maroon-festive-lehenga",
    category: "lehengas",
    description:
      "A festive lehenga in turmeric yellow with a maroon border, finished with mirror and thread work. Light enough to dance in.",
    details: "Georgette lehenga. Mirror and thread work. Dry clean only.",
    hsn: "6204",
    featured: true,
    isNew: false,
    images: [
      [photo("photo-1767955694884-d4bf352c23c2"), "Yellow and maroon festive lehenga"],
      [photo("photo-1746372283841-dbb3838f9935"), "Festive lehenga worn in a doorway"],
    ],
    prefix: "LHY",
    price: 899900,
    compareAt: null,
    colors: [
      { name: "Yellow", hex: "#e3b23c" },
      { name: "Green", hex: "#3f7a4b" },
    ],
    stock: () => 5,
  },
  {
    name: "Floral Print Tunic Top",
    slug: "floral-print-tunic-top",
    category: "tops",
    description:
      "A relaxed tunic top in a bright floral print with a mandarin collar. Wear it over pants or leggings.",
    details: "Viscose rayon. Mandarin collar. Machine wash cold, gentle cycle.",
    hsn: "6206",
    featured: false,
    isNew: true,
    images: [
      [photo("photo-1767785829347-cc13bd969514"), "Floral print tunic top"],
      [photo("photo-1777888766898-084641327f1a"), "Tunic top in a floral print"],
    ],
    prefix: "TOF",
    price: 99900,
    compareAt: 129900,
    colors: [
      { name: "Multi", hex: "#d97a8a" },
      { name: "White", hex: "#f7f7f5" },
    ],
  },
  {
    name: "Green Printed Ethnic Top",
    slug: "green-printed-ethnic-top",
    category: "tops",
    description:
      "A comfortable printed top with a gentle A-line flare and a notched neck. An easy everyday piece.",
    details: "100% cotton. Notched neck. Machine wash cold.",
    hsn: "6206",
    featured: false,
    isNew: false,
    images: [
      [photo("photo-1610048869310-d889ff25c374"), "Green printed ethnic top"],
      [photo("photo-1597983073750-16f5ded1321f"), "Printed top worn outdoors"],
    ],
    prefix: "TOG",
    price: 119900,
    compareAt: null,
    colors: [
      { name: "Green", hex: "#3f7a4b" },
      { name: "Blue", hex: "#5b7fb5" },
    ],
  },
  {
    name: "Yellow Flared Ethnic Skirt",
    slug: "yellow-flared-ethnic-skirt",
    category: "bottoms",
    description:
      "An ankle-length flared skirt with an elasticated waist. Pair it with a short kurti or a crop top for festive days.",
    details: "Cotton with lining. Elasticated waist. Hand wash cold.",
    hsn: "6204",
    featured: false,
    isNew: true,
    images: [
      [photo("photo-1574847872646-abff244bbd87"), "Yellow flared ethnic skirt"],
      [photo("photo-1583391734039-1c611b6d9bd0"), "Flared skirt styled with white"],
    ],
    prefix: "BTS",
    price: 129900,
    compareAt: 159900,
    colors: [
      { name: "Yellow", hex: "#e3b23c" },
      { name: "White", hex: "#f7f7f5" },
    ],
  },
  {
    name: "Cotton Straight Pants",
    slug: "cotton-straight-pants",
    category: "bottoms",
    description:
      "Straight-fit cotton pants with an elasticated waist and side pockets. The everyday pair under any kurti.",
    details: "100% cotton. Elasticated waist with drawstring. Side pockets. Machine wash cold.",
    hsn: "6204",
    featured: false,
    isNew: false,
    images: [
      [photo("photo-1583391733981-8b530b760347"), "Cotton straight pants"],
      [photo("photo-1708534419572-6e6614a53ca1"), "Straight pants worn with a kurti"],
    ],
    prefix: "BTP",
    price: 89900,
    compareAt: null,
    colors: [
      { name: "Grey", hex: "#9a9a96" },
      { name: "White", hex: "#f7f7f5" },
    ],
  },
];

const catalog = items.map((item) => ({
  name: item.name,
  slug: item.slug,
  category: item.category,
  description: item.description,
  details: item.details,
  hsn: item.hsn,
  gstRate: gstFor(item.price),
  featured: item.featured,
  isNew: item.isNew,
  images: item.images,
  variants: variantsFor(
    item.prefix,
    item.price,
    item.compareAt,
    item.colors,
    item.stock ?? ((_color, size) => (size === "3XL" ? 4 : 10)),
  ),
}));

async function main() {
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.storeSettings.deleteMany();

  const categories = await Promise.all(
    [
      ["Kurtis", "kurtis", 1],
      ["Short Kurtis", "short-kurtis", 2],
      ["Two-Piece Sets", "two-piece-sets", 3],
      ["Three-Piece Sets", "three-piece-sets", 4],
      ["Lehengas", "lehengas", 5],
      ["Tops", "tops", 6],
      ["Bottoms", "bottoms", 7],
    ].map(([name, slug, sort]) =>
      prisma.category.create({
        data: { name: String(name), slug: String(slug), sort: Number(sort) },
      }),
    ),
  );
  const categoryId = Object.fromEntries(categories.map((category) => [category.slug, category.id]));

  for (const product of catalog) {
    await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        details: product.details,
        hsn: product.hsn,
        gstRate: product.gstRate,
        featured: product.featured,
        isNew: product.isNew,
        published: true,
        categoryId: categoryId[product.category],
        images: {
          create: product.images.map(([url, alt], index) => ({
            url,
            alt,
            sort: index,
          })),
        },
        variants: { create: product.variants },
      },
    });
  }

  const settings = await prisma.storeSettings.create({
    data: {
      id: "default",
      shopName: "Janaya",
      shopState: "Maharashtra",
      announcement: "Free shipping on orders over Rs. 2,999 | Easy 7-day returns",
      announcementEnabled: true,
      heroEyebrow: "The festive edit",
      heroTitle: "Grace in every drape",
      heroSubtitle: "Kurtis, suit sets and lehengas, made for the women who carry every occasion.",
      heroImage: photo("photo-1759840278276-fe8d58873dc3", 1800),
      heroCta: "Shop the edit",
      heroCtaHref: "/products",
      codEnabled: true,
      freeShippingThreshold: 299900,
      shippingFee: 9900,
      maintenanceMode: false,
      supportEmail: "hello@janaya.shop",
    },
  });

  const customer = await prisma.user.create({
    data: {
      clerkId: "demo_customer",
      email: "priya@janaya.shop",
      name: "Priya Shah",
      phone: "9876543210",
      role: "customer",
    },
  });
  await prisma.user.create({
    data: {
      clerkId: "demo_admin",
      email: "owner@janaya.shop",
      name: "Janaya Owner",
      phone: "9876500000",
      role: "admin",
    },
  });
  await prisma.address.create({
    data: {
      userId: customer.id,
      fullName: "Priya Shah",
      phone: "9876543210",
      line1: "14, Turner Road",
      line2: "Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
      isDefault: true,
    },
  });

  const variants = await prisma.productVariant.findMany({
    include: { product: true },
  });
  const bySku = Object.fromEntries(variants.map((variant) => [variant.sku, variant]));

  const history: {
    sku: string;
    quantity: number;
    status: OrderStatus;
    method: PaymentMethod;
    daysAgo: number;
    state: string;
    city: string;
  }[] = [
    { sku: "KCH-IVO-L", quantity: 1, status: "delivered", method: "razorpay", daysAgo: 26, state: "Maharashtra", city: "Mumbai" },
    { sku: "SKP-PIN-XL", quantity: 2, status: "delivered", method: "cod", daysAgo: 21, state: "Maharashtra", city: "Pune" },
    { sku: "THR-RED-L", quantity: 1, status: "delivered", method: "razorpay", daysAgo: 18, state: "Karnataka", city: "Bengaluru" },
    { sku: "TPR-ROS-XL", quantity: 1, status: "shipped", method: "razorpay", daysAgo: 12, state: "Maharashtra", city: "Mumbai" },
    { sku: "KAL-MAR-XXL", quantity: 1, status: "shipped", method: "cod", daysAgo: 8, state: "Delhi", city: "New Delhi" },
    { sku: "LHM-MAR-L", quantity: 1, status: "packed", method: "razorpay", daysAgo: 5, state: "Maharashtra", city: "Mumbai" },
    { sku: "TPI-IND-M", quantity: 1, status: "confirmed", method: "cod", daysAgo: 3, state: "Maharashtra", city: "Mumbai" },
    { sku: "THB-BLU-XL", quantity: 1, status: "paid", method: "razorpay", daysAgo: 2, state: "Tamil Nadu", city: "Chennai" },
    { sku: "KCH-POW-M", quantity: 1, status: "delivered", method: "razorpay", daysAgo: 29, state: "Maharashtra", city: "Mumbai" },
    { sku: "TOF-MUL-L", quantity: 1, status: "cancelled", method: "cod", daysAgo: 14, state: "Maharashtra", city: "Mumbai" },
    { sku: "BTP-GRE-XL", quantity: 2, status: "delivered", method: "razorpay", daysAgo: 1, state: "Maharashtra", city: "Mumbai" },
    { sku: "LHY-YEL-XXL", quantity: 1, status: "refunded", method: "razorpay", daysAgo: 9, state: "Gujarat", city: "Ahmedabad" },
  ];

  for (const entry of history) {
    const variant = bySku[entry.sku];
    if (!variant) continue;
    const quote = quoteOrder({
      lines: [
        {
          unitPrice: variant.price,
          quantity: entry.quantity,
          gstRate: variant.product.gstRate,
        },
      ],
      shippingState: entry.state,
      shopState: settings.shopState,
      shippingFee: settings.shippingFee,
      freeShippingThreshold: settings.freeShippingThreshold,
    });
    const createdAt = new Date(Date.now() - entry.daysAgo * 24 * 60 * 60 * 1000);
    const paymentStatus =
      entry.status === "cancelled"
        ? "failed"
        : entry.status === "refunded"
          ? "refunded"
          : entry.method === "cod" && entry.status !== "delivered"
            ? "pending"
            : "captured";

    await prisma.order.create({
      data: {
        number: `JN-SEED-${entry.sku}-${entry.daysAgo}`,
        userId: customer.id,
        status: entry.status,
        email: customer.email,
        phone: "9876543210",
        shippingName: "Priya Shah",
        shippingLine1: "14, Turner Road",
        shippingLine2: "Bandra West",
        shippingCity: entry.city,
        shippingState: entry.state,
        shippingPincode: entry.state === "Maharashtra" ? "400050" : "560001",
        subtotal: quote.subtotal,
        shippingFee: quote.shippingFee,
        taxableValue: quote.taxableValue,
        cgst: quote.cgst,
        sgst: quote.sgst,
        igst: quote.igst,
        total: quote.total,
        createdAt,
        items: {
          create: {
            variantId: variant.id,
            productName: variant.product.name,
            size: variant.size,
            color: variant.color,
            sku: variant.sku,
            quantity: entry.quantity,
            unitPrice: variant.price,
            gstRate: variant.product.gstRate,
            lineTotal: variant.price * entry.quantity,
          },
        },
        payment: {
          create: {
            method: entry.method,
            status: paymentStatus,
            amount: quote.total,
            razorpayOrderId:
              entry.method === "razorpay" ? `order_seed_${entry.sku}_${entry.daysAgo}` : null,
            razorpayPaymentId:
              paymentStatus === "captured" ? `pay_seed_${entry.sku}` : null,
          },
        },
      },
    });
  }

  console.log("Seeded Janaya with ethnic wear, demo users, and order history.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
