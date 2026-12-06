import { APP } from "@constants/main";
import NextHead from "next/head";
import { generateNextSeo } from "next-seo/pages";
import { useRouter } from "next/router";

interface Props {
  title?: string;
  subtitle?: string;
  description?: string;
  keywords?: string[];
  thumbnailUrl?: string;
  noIndex?: boolean;
  noFollow?: boolean;
}

const Head: React.FC<Props> = ({
  title,
  subtitle,
  description,
  keywords,
  thumbnailUrl,
  noIndex,
  noFollow,
}: Props) => {
  const { locales, asPath } = useRouter();

  const finalTitle = title
    ? `${subtitle ? `${subtitle} - ` : ""}${title} | ${APP.NAME}`
    : APP.NAME;

  const finalThumbnailUrl =
    thumbnailUrl || "/static/images/open-graph-image.jpg";

  const languageAlternates = locales
    ? locales.map((locale) => ({
        hrefLang: locale,
        href: `${APP.URL}/${locale}${asPath}`,
      }))
    : [];

  return (
    <NextHead>
      {generateNextSeo({
        title: finalTitle,
        description: description,
        openGraph: {
          title: finalTitle,
          description: description,
          site_name: APP.NAME,
          images: [
            {
              url: finalThumbnailUrl,
              alt: finalTitle,
              type: "image/jpeg",
            },
          ],
        },
        twitter: {
          cardType: "summary_large_image",
        },
        languageAlternates: [
          ...languageAlternates,
          {
            hrefLang: "x-default",
            href: `${APP.URL}${asPath}`,
          },
        ],
        additionalMetaTags: [
          {
            property: "keywords",
            content: [
              "crm",
              "prospects",
              "quotes",
              "invoices",
              ...(keywords ?? []),
            ]
              .join(", ")
              .toLowerCase(),
          },
          {
            name: "viewport",
            content:
              "width=device-width, initial-scale=1, maximum-scale=5, user-scalable=0",
          },
        ],
        noindex: noIndex,
        nofollow: noFollow,
      })}
    </NextHead>
  );
};

export default Head;
