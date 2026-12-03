import webpush from "npm:web-push@3.6.7";
webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT")!, Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);
Deno.serve(async (req) => {
  if (req.headers.get("x-telos-secret") !== Deno.env.get("CRON_SECRET")) return new Response("no", { status: 401 });
  const items = await req.json();
  await Promise.allSettled(items.map((i: any) => webpush.sendNotification(i.sub,
    JSON.stringify({ title: i.title, body: `Time for your ${i.title}.`, habit: i.habit }), { urgency: "high", TTL: 3600 })));
  return new Response("ok");
});
