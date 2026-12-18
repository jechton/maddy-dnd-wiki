export type Infobox = {
  title: string;
  image: string;
  caption: string;
  rows: [key: string, value: string][];
};

// Reads the lines of an ```infobox block. "title", "image" and "caption" are special;
// every other "Key: value" line becomes a row. Lines without a colon or a value are skipped.
export function parseInfobox(source: string): Infobox {
  const box: Infobox = { title: "", image: "", caption: "", rows: [] };

  for (const line of source.split("\n")) {
    const at = line.indexOf(":"); // the first colon, so "Time: 10:30" keeps its value
    if (at === -1) continue;
    const key = line.slice(0, at).trim();
    const value = line.slice(at + 1).trim();
    if (!key || !value) continue;

    const special = key.toLowerCase();
    if (special === "title" || special === "image" || special === "caption") box[special] = value;
    else box.rows.push([key, value]);
  }

  return box;
}

// Only pictures uploaded to this wiki, or from an https address. Anything else
// (javascript:, data:, http:) is dropped.
export const isSafeImage = (src: string) => /^\/img\/\d+$/.test(src) || /^https:\/\/\S+$/.test(src);
