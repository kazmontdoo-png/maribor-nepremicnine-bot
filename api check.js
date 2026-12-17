import { createClient } from "@supabase/supabase-js";
import { getListings } from "../lib/sources.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).send("Unauthorized");
  }

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const listings = await getListings();
  let sent = 0;

  for (const item of listings) {
    const { data: existing } = await supabase
      .from("listings")
      .select("url")
      .eq("url", item.url)
      .maybeSingle();

    if (existing) continue;

    const { error } = await supabase.from("listings").insert(item);
    if (error) continue;

    const message = `🏠 Nova nepremičnina\n\n${item.title}\n${item.url}`;

    await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: process.env.TELEGRAM_CHAT_ID,
        text: message
      })
    });

    sent++;
  }

  return res.status(200).json({
    success: true,
    found: listings.length,
    sent
  });
}
