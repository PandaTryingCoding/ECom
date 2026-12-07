const photo = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&crop=faces&w=${width}&q=80`;

export type Banner = {
  image: string;
  mobileImage: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
};

export const banners: Banner[] = [
  {
    image: photo("photo-1756483509254-3cc48a5a15b2", 2000),
    mobileImage: photo("photo-1756483509254-3cc48a5a15b2", 900),
    eyebrow: "Wedding season",
    title: "Lehengas for every celebration",
    subtitle: "Zari, mirror work and rich colours for weddings, sangeet and festive evenings.",
    cta: "Shop lehengas",
    href: "/products?category=lehengas",
  },
  {
    image: photo("photo-1741847639057-b51a25d42892", 2000),
    mobileImage: photo("photo-1741847639057-b51a25d42892", 900),
    eyebrow: "End of season sale",
    title: "Up to 30% off sets",
    subtitle: "Two-piece and three-piece suit sets, marked down for one week only.",
    cta: "Shop the sale",
    href: "/products?category=two-piece-sets",
  },
  {
    image: photo("photo-1745313452052-0e4e341f326c", 2000),
    mobileImage: photo("photo-1745313452052-0e4e341f326c", 900),
    eyebrow: "Everyday kurtis",
    title: "Soft cotton, easy fits",
    subtitle: "Chikankari, prints and solids in sizes S to 3XL.",
    cta: "Shop kurtis",
    href: "/products?category=kurtis",
  },
];

export type PriceBand = { label: string; maxPrice: number; tone: string };

export const priceBands: PriceBand[] = [
  { label: "1,499", maxPrice: 149900, tone: "bg-[#f9d9e0]" },
  { label: "2,499", maxPrice: 249900, tone: "bg-[#f3e2c7]" },
  { label: "3,999", maxPrice: 399900, tone: "bg-[#dfe8d5]" },
  { label: "9,999", maxPrice: 999900, tone: "bg-[#dde3f3]" },
];

export const sizeTiles = ["S", "M", "L", "XL", "XXL", "3XL"];

export type Review = { quote: string; name: string; city: string; rating: number };

export const reviews: Review[] = [
  {
    quote: "Finally kurtis that fit well at the shoulders and hips. The chikankari one is so soft I wear it every week.",
    name: "Sunita R.",
    city: "Bengaluru",
    rating: 5,
  },
  {
    quote: "Wore the red suit set to my niece's mehendi and got so many compliments. The dupatta is beautiful.",
    name: "Meera K.",
    city: "Pune",
    rating: 5,
  },
  {
    quote: "Exchanged for an XXL with no fuss. Comfortable, elegant and not too flashy.",
    name: "Anjali P.",
    city: "Delhi",
    rating: 4,
  },
  {
    quote: "The cotton holds its colour after many washes. Good quality for the price.",
    name: "Lakshmi S.",
    city: "Chennai",
    rating: 5,
  },
  {
    quote: "Bought the maroon lehenga for my son's wedding. Rich work and very comfortable to wear all evening.",
    name: "Rekha M.",
    city: "Mumbai",
    rating: 5,
  },
];

export const colourEdit = {
  eyebrow: "The colour edit",
  title: "Shades of red",
  blurb:
    "From festive reds to deep maroons, our richest colours run through suit sets, kurtis and lehengas, ready for every celebration this season.",
  image: photo("photo-1759840278361-f1adc75529a1", 1400),
  cta: "Shop the red edit",
  href: "/products?color=Red",
};

export type Story = { title: string; excerpt: string; image: string; href: string };

export const stories: Story[] = [
  {
    title: "Caring for chikankari and cotton",
    excerpt: "Gentle washes, shade drying and a few tricks to keep embroidery looking new.",
    image: photo("photo-1717585679395-bbe39b5fb6bc", 900),
    href: "/size-guide",
  },
  {
    title: "Five ways to style a dupatta",
    excerpt: "Pinned, draped or tossed over one shoulder. Small changes, new looks.",
    image: photo("photo-1759840278326-73f26ae8c5c7", 900),
    href: "/products?category=three-piece-sets",
  },
  {
    title: "Choosing a lehenga for the wedding season",
    excerpt: "Fabrics, weights and colours that stay comfortable through long celebrations.",
    image: photo("photo-1787295779699-e2c006307746", 900),
    href: "/products?category=lehengas",
  },
];

export const seoIntro = {
  title: "Shop ethnic wear for women online",
  body: [
    "Janaya makes ethnic wear for women who want comfort and grace in equal measure. Kurtis, suit sets and lehengas are cut for real bodies, in fabrics that breathe, from our studio in Mumbai.",
    "Browse straight and A-line kurtis, short kurtis, two-piece and three-piece suit sets, festive lehengas, tops and bottoms in sizes S to 3XL. Prices include GST, cash on delivery is available on most pin codes, and returns are free within seven days.",
  ],
};

export const faqs = [
  {
    q: "How long does delivery take?",
    a: "Most orders reach metro cities in 3 to 5 working days and other pin codes in 5 to 7 working days.",
  },
  {
    q: "Do you offer cash on delivery?",
    a: "Yes. Cash on delivery is available on most pin codes and is shown at checkout.",
  },
  {
    q: "What is your return policy?",
    a: "You can return or exchange unworn pieces with tags within 7 days of delivery.",
  },
  {
    q: "Do you have plus sizes?",
    a: "Yes. Most styles come in S to 3XL. Each product page has a size chart in inches and centimetres.",
  },
];

export const support = {
  hours: "09:00 AM to 07:00 PM, Monday to Saturday",
  phone: "+91 22 4000 1234",
  email: "care@janaya.shop",
};

export type NavGroup = { title: string; links: { label: string; href: string }[] };

export const navHighlights = [
  { label: "Sale - up to 30% off", href: "/products?sort=price-asc" },
  { label: "New in", href: "/products?sort=newest" },
];

export const navGroups: NavGroup[] = [
  {
    title: "Special offers",
    links: priceBands.map((band) => ({
      label: `Styles under ₹${band.label}`,
      href: `/products?maxPrice=${band.maxPrice}`,
    })),
  },
  {
    title: "What's new",
    links: [
      { label: "Fresh arrivals", href: "/products?sort=newest" },
      { label: "Bestsellers", href: "/products?sort=featured" },
      { label: "The red edit", href: "/products?color=Red" },
      { label: "Plus sizes (XXL to 3XL)", href: "/products?size=3XL" },
    ],
  },
];

export const utilityLinks = [
  { label: "Track your order", href: "/account/orders" },
  { label: "Returns", href: "/returns" },
  { label: "Size guide", href: "/size-guide" },
  { label: "Need help?", href: "/shipping" },
];

export const coupons = [
  { code: "SAVE100", text: "Buy for ₹2,499 & more, get flat ₹100 off" },
  { code: "SAVE300", text: "Buy for ₹4,999 & more, get flat ₹300 off" },
  { code: "PREPAID5", text: "Extra 5% off on prepaid orders" },
];

export const sizeChart = {
  sizes: ["S", "M", "L", "XL", "XXL", "3XL"],
  top: [
    { label: "Bust", values: [36, 38, 40, 42, 44, 46] },
    { label: "Waist", values: [32, 34, 36, 38, 40, 42] },
    { label: "Hip", values: [40, 42, 44, 46, 48, 50] },
    { label: "Shoulder", values: [14, 14.5, 15, 15.5, 16, 16.5] },
    { label: "Kurti length", values: [44, 44, 45, 45, 46, 46] },
  ],
  bottom: [
    { label: "Waist (relaxed)", values: [28, 30, 32, 34, 36, 38] },
    { label: "Hip", values: [40, 42, 44, 46, 48, 50] },
    { label: "Length", values: [38, 38, 39, 39, 40, 40] },
  ],
};
