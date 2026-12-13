import { origin } from "./image-tools";
export function meta(path: string, title: string, description: string) {
  const url = origin ? new URL(path, origin).href : undefined;
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title,
      description,
      url,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: "ROVE · Free, fast, private tools",
        },
      ],
    },
  };
}
