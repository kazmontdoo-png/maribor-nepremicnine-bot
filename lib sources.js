const FEEDS = (process.env.RSS_FEEDS || "")
  .split(",")
  .map(x => x.trim())
  .filter(Boolean);

const KEYWORDS = [
  "Maribor", "Kungota", "Pesnica", "Šentilj",
  "Lenart", "Duplek", "Miklavž", "Hoče",
  "Slivnica", "Ruše", "Slovenska Bistrica",
  "prodaja", "stanovanje", "hiša", "zemljišče",
  "parcela", "posest", "najem"
];

export async function getListings() {
  const results = [];

  for (const feed of FEEDS) {
    try {
      const response = await fetch(feed);
      if (!response.ok) continue;

      const xml = await response.text();
      const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];

      for (const item of items) {
        const get = tag => {
          const match = item.match(
            new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i")
          );
          return match ? match[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim() : "";
        };

        const title = get("title");
        const url = get("link");

        if (!title || !url) continue;

        if (!KEYWORDS.some(word =>
          title.toLowerCase().includes(word.toLowerCase())
        )) continue;

        results.push({
          title,
          url,
          created_at: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error("RSS error:", error);
    }
  }

  return results;
}
