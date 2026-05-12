import { Helmet } from "react-helmet-async";

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
}

const defaultSEO = {
  title: "GowraVi Facio-Dental Clinic",
  description:
    "GowraVi Facio-Dental Clinic in Davanagere provides complete dental care, from routine checkups and teeth cleaning to implants, braces, and smile design.",
  keywords:
    "GowraVi Facio-Dental Clinic, dentist in Davanagere, dental clinic, teeth whitening, root canal, braces, aligners, dental implants, family dentist",
  image: "/og-image.jpg",
  url: "https://aradhyanextgenlabs.space",
};

export function SEOHead({
  title,
  description = defaultSEO.description,
  keywords = defaultSEO.keywords,
  image = defaultSEO.image,
  url = defaultSEO.url,
  type = "website",
}: SEOHeadProps) {
  const fullTitle = title ? `${title} | GowraVi Facio-Dental Clinic` : defaultSEO.title;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="GowraVi Facio-Dental Clinic" />
      <meta name="robots" content="index, follow" />
      <meta name="googlebot" content="index, follow" />
      <meta name="geo.region" content="IN-KA" />
      <meta name="geo.placename" content="Davanagere" />

      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="GowraVi Facio-Dental Clinic" />
      <meta property="og:locale" content="en_IN" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      <link rel="canonical" href={url} />

      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Dentist",
          name: "GowraVi Facio-Dental Clinic",
          image,
          url,
          telephone: "+91-98765-43210",
          email: "info@aradhyanextgenlabs.space",
          address: {
            "@type": "PostalAddress",
            streetAddress: "2nd Main 3rd Cross Rd, MCC B Block, Kuvempu Nagar",
            addressLocality: "Davanagere",
            addressRegion: "Karnataka",
            postalCode: "577004",
            addressCountry: "IN",
          },
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
              opens: "09:00",
              closes: "20:00",
            },
          ],
          priceRange: "₹₹",
        })}
      </script>
    </Helmet>
  );
}
