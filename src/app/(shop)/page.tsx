import { BannerCarousel } from "@/components/home/banner-carousel";
import { CategoryTiles } from "@/components/home/category-tiles";
import { ColourEdit } from "@/components/home/colour-edit";
import { PriceBands } from "@/components/home/price-bands";
import { ProductRail } from "@/components/home/product-rail";
import { ReviewsCarousel } from "@/components/home/reviews-carousel";
import { SeoFaq } from "@/components/home/seo-faq";
import { SizeTiles } from "@/components/home/size-tiles";
import { StoryCards } from "@/components/home/story-cards";
import {
  banners,
  colourEdit,
  faqs,
  priceBands,
  reviews,
  seoIntro,
  sizeTiles,
  stories,
  type Banner,
} from "@/content/home";
import { homeCollections } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export default async function HomePage() {
  const [settings, collections] = await Promise.all([getSettings(), homeCollections()]);
  const heroBanner: Banner = {
    image: settings.heroImage,
    mobileImage: settings.heroImage,
    eyebrow: settings.heroEyebrow,
    title: settings.heroTitle,
    subtitle: settings.heroSubtitle,
    cta: settings.heroCta,
    href: settings.heroCtaHref,
  };

  return (
    <div>
      <BannerCarousel banners={[heroBanner, ...banners]} />
      <CategoryTiles categories={collections.categories} />
      <PriceBands bands={priceBands} />
      <ProductRail
        title="Bestsellers"
        subtitle="The pieces everyone keeps coming back for"
        href="/products?sort=featured"
        products={collections.featured}
      />
      <SizeTiles sizes={sizeTiles} />
      <ColourEdit edit={colourEdit} />
      <ProductRail
        title="New arrivals"
        subtitle="Fresh from the studio this week"
        href="/products?sort=newest"
        products={collections.newest}
      />
      <ReviewsCarousel reviews={reviews} />
      <StoryCards stories={stories} />
      <SeoFaq intro={seoIntro} faqs={faqs} />
    </div>
  );
}
