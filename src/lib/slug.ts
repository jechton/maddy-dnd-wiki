export const slugify = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Page files and folders in src/pages can't be wiki slugs
const files = Object.keys(
  import.meta.glob(["/src/pages/*.{astro,md,ts}", "/src/pages/*/**/*.{astro,md,ts}"]),
);

const reserved = new Set(
  files.map((file) =>
    file
      .slice("/src/pages/".length)
      .split("/")[0]
      .replace(/\.(astro|md)$/, ""),
  ),
);

export function isUsableSlug(slug: string) {
  return slug !== "" && !reserved.has(slug);
}
