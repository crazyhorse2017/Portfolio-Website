import { useEffect } from "react";
import { settings, siteUrl } from "../content";

type SEOProps = {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  structuredData?: Record<string, unknown>;
};

export default function SEO({
  title,
  description = settings.seoDescription,
  path = "",
  image = settings.ogImage,
  structuredData,
}: SEOProps) {
  useEffect(() => {
    document.title = title;
    setMeta("description", description);
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:type", "website", "property");
    if (image) setMeta("og:image", image, "property");

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (siteUrl) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.append(canonical);
      }
      canonical.href = `${siteUrl}${path || window.location.pathname}`;
    } else {
      canonical?.remove();
    }

    let dataScript = document.querySelector<HTMLScriptElement>("#page-structured-data");
    if (structuredData) {
      if (!dataScript) {
        dataScript = document.createElement("script");
        dataScript.id = "page-structured-data";
        dataScript.type = "application/ld+json";
        document.head.append(dataScript);
      }
      dataScript.textContent = JSON.stringify(structuredData);
    } else {
      dataScript?.remove();
    }
  }, [description, image, path, structuredData, title]);

  return null;
}

function setMeta(name: string, content: string, attribute = "name") {
  let element = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.append(element);
  }
  element.content = content;
}
