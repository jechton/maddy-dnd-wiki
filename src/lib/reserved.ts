// Page files and folders in src/pages can't be wiki slugs
const files = Object.keys(
  import.meta.glob(["/src/pages/*.{astro,md}", "/src/pages/*/**/*.{astro,md}"]),
);

export const reserved = new Set(
  files.map((file) =>
    file
      .slice("/src/pages/".length)
      .split("/")[0]
      .replace(/\.(astro|md)$/, ""),
  ),
);
