import { getStore, visible } from "@/lib/store";
import { siteUrl } from "@/lib/site";
export const revalidate = 3600;
export default async function sitemap() {
  const s = await getStore(); const u = siteUrl(); const now = new Date();
  return [
    { url: u, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...s.categories.map((c) => ({ url: `${u}/categoria/${c.id}`, lastModified: now, changeFrequency: "weekly", priority: 0.8 })),
    ...visible(s).map((p) => ({ url: `${u}/producto/${p.id}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 })),
  ];
}
