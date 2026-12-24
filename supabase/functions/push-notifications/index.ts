import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const ALLOWED_ORIGIN = "https://momo-12-10.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-mfit-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

function getAdmin() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("Supabase-Serverkonfiguration unvollständig.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

// The server only talks to the push services of the browsers, never to an address somebody made up.
const PUSH_HOST = /^(fcm\.googleapis\.com|android\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
const MAX_SUBSCRIPTIONS = 5000;
function isPushEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 1000) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && !url.username && PUSH_HOST.test(url.hostname);
  } catch { return false; }
}
const isKey = (value: unknown) => typeof value === "string" && /^[A-Za-z0-9+\/_=-]{10,200}$/.test(value);

// Texts live here, the device only sends times. The app on the phone changes the text if the thing is already done.
const KINDS = ["breakfast", "lunch", "snack", "dinner", "water", "log", "train", "sleep"];
const TEXTS: Record<string, Record<string, [string, string]>> = {
  de: {
    breakfast: ["Guten Morgen ☀️", "Zeit fürs Frühstück. Trag es danach kurz ein."],
    lunch: ["Mittagspause 🍝", "Iss etwas Gutes und trag es in MFit ein."],
    snack: ["Kleine Stärkung? 🍎", "Ein Snack gibt dir Energie für den Rest des Tages."],
    dinner: ["Zeit fürs Abendessen 🥗", "Lass es dir schmecken und trag es kurz ein."],
    water: ["Kurz trinken 💧", "Ein Glas Wasser tut jetzt gut."],
    log: ["Alles eingetragen? 📝", "Schau kurz, ob in deinem Tagebuch noch etwas fehlt."],
    train: ["Bereit fürs Training? 💪", "Keine Zeit? Zehn Minuten reichen auch."],
    sleep: ["Zeit fürs Bett 🌙", "Leg das Handy weg und schlaf gut."],
  },
  en: {
    breakfast: ["Good morning ☀️", "Time for breakfast. Add it afterwards."],
    lunch: ["Lunch break 🍝", "Eat something good and add it in MFit."],
    snack: ["A little boost? 🍎", "A snack gives you energy for the rest of the day."],
    dinner: ["Time for dinner 🥗", "Enjoy your meal and add it quickly."],
    water: ["Have a drink 💧", "A glass of water would do you good now."],
    log: ["Everything logged? 📝", "Take a quick look if something is missing in your diary."],
    train: ["Ready to train? 💪", "No time? Ten minutes are enough too."],
    sleep: ["Time for bed 🌙", "Put your phone away and sleep well."],
  },
  ru: {
    breakfast: ["Доброе утро ☀️", "Время завтрака. Потом быстро запиши его."],
    lunch: ["Обед 🍝", "Поешь вкусно и запиши это в MFit."],
    snack: ["Небольшой перекус? 🍎", "Перекус даст энергию на остаток дня."],
    dinner: ["Время ужина 🥗", "Приятного аппетита! И быстро запиши."],
    water: ["Попей воды 💧", "Стакан воды сейчас будет кстати."],
    log: ["Всё записано? 📝", "Проверь, не забыто ли что-то в дневнике."],
    train: ["Готов к тренировке? 💪", "Нет времени? Хватит и десяти минут."],
    sleep: ["Пора спать 🌙", "Отложи телефон. Спокойной ночи."],
  },
};
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;
function cleanList(value: unknown) {
  if (!Array.isArray(value)) return null;
  const seen = new Set<string>();
  return value.filter((x) => x && KINDS.includes(x.k) && typeof x.t === "string" && CLOCK.test(x.t))
    .map((x) => ({ k: x.k as string, t: x.t as string }))
    .filter((x) => !seen.has(x.k + x.t) && seen.add(x.k + x.t)).slice(0, 12);
}

function configurePush() {
  const publicKey = Deno.env.get("VAPID_PUBLIC_KEY");
  const privateKey = Deno.env.get("VAPID_PRIVATE_KEY");
  const subject = Deno.env.get("VAPID_SUBJECT");
  if (!publicKey || !privateKey || !subject || !subject.startsWith("mailto:")) throw new Error("VAPID-Secrets fehlen oder VAPID_SUBJECT ist ungültig.");
  webpush.setVapidDetails(subject, publicKey, privateKey);
  return publicKey;
}

async function hashDeviceToken(token: string) {
  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function localClock(timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return { date: values.year + "-" + values.month + "-" + values.day, time: values.hour + ":" + values.minute };
}

// deno-lint-ignore no-explicit-any
async function deliver(admin: any, row: any, payload: Record<string, string>) {
  try {
    await webpush.sendNotification(row.subscription, JSON.stringify(payload), { TTL: 1800, urgency: "normal" });
    return true;
  } catch (error) {
    const statusCode = (error as { statusCode?: number }).statusCode;
    if (statusCode === 404 || statusCode === 410) await admin.from("push_subscriptions").delete().eq("endpoint", row.endpoint);
    else console.error("Push delivery failed:", statusCode || error);
    return false;
  }
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (origin && origin !== ALLOWED_ORIGIN) return reply({ error: "Origin not allowed." }, 403);
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  try {
    const body = await req.json();
    const action = body?.action;
    if (action !== "dispatch" && origin !== ALLOWED_ORIGIN) return reply({ error: "Origin not allowed." }, 403);

    if (action === "public-key") return reply({ publicKey: configurePush() });

    if (action === "subscribe") {
      configurePush();
      const raw = body.subscription;
      if (!raw || !isPushEndpoint(raw.endpoint) || !isKey(raw.keys?.p256dh) || !isKey(raw.keys?.auth)) {
        return reply({ error: "Ungültiges Push-Abonnement." }, 400);
      }
      const sub = { endpoint: raw.endpoint, keys: { p256dh: raw.keys.p256dh, auth: raw.keys.auth } };
      const deviceToken = body.deviceToken;
      if (typeof deviceToken !== "string" || !/^[a-f0-9]{64}$/.test(deviceToken)) {
        return reply({ error: "Geräteberechtigung fehlt oder ist ungültig." }, 400);
      }
      const tokenHash = await hashDeviceToken(deviceToken);
      const settings = body.settings && typeof body.settings === "object" ? body.settings : {};
      const timezone = typeof body.timezone === "string" && body.timezone.length <= 80 ? body.timezone : "Europe/Vienna";
      try { new Intl.DateTimeFormat("en", { timeZone: timezone }); } catch { return reply({ error: "Ungültige Zeitzone." }, 400); }
      const admin = getAdmin();
      const record = {
        subscription: sub,
        settings: {
          waterEnabled: settings.waterEnabled !== false,
          waterTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(settings.waterTime || "") ? settings.waterTime : "12:30",
          waterMin: Math.max(100, Math.min(5000, Number(settings.waterMin) || 750)),
          mealEnabled: settings.mealEnabled !== false,
          mealTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(settings.mealTime || "") ? settings.mealTime : "14:00",
          mealName: ["Frühstück", "Mittagessen", "Abendessen"].includes(settings.mealName) ? settings.mealName : "Mittagessen",
          ...(Array.isArray(settings.list) ? { list: cleanList(settings.list), lang: ["de", "en", "ru"].includes(settings.lang) ? settings.lang : "de" } : {}),
        },
        timezone,
        device_token_hash: tokenHash,
        updated_at: new Date().toISOString(),
      };
      const { data: existing, error: lookupError } = await admin
        .from("push_subscriptions").select("device_token_hash,subscription").eq("endpoint", sub.endpoint).maybeSingle();
      if (lookupError) throw lookupError;
      if (existing) {
        if (!existing.device_token_hash && (
          existing.subscription?.keys?.p256dh !== sub.keys.p256dh ||
          existing.subscription?.keys?.auth !== sub.keys.auth
        )) {
          return reply({ error: "Dieses ältere Push-Abo konnte diesem Browserprofil nicht sicher zugeordnet werden. Bitte Push einmal ausschalten und danach erneut aktivieren." }, 403);
        }
        if (existing.device_token_hash && existing.device_token_hash !== tokenHash) {
          return reply({ error: "Dieses Push-Abo gehört bereits zu einem anderen Gerät oder Browserprofil." }, 403);
        }
        let update = admin.from("push_subscriptions").update(record).eq("endpoint", sub.endpoint);
        update = existing.device_token_hash ? update.eq("device_token_hash", tokenHash) : update.is("device_token_hash", null);
        const { data: updated, error } = await update.select("endpoint");
        if (error) throw error;
        if (!updated?.length) return reply({ error: "Push-Abo wurde gleichzeitig geändert. Bitte erneut versuchen." }, 409);
      } else {
        const { count, error: countError } = await admin.from("push_subscriptions").select("endpoint", { count: "exact", head: true });
        if (countError) throw countError;
        if ((count || 0) >= MAX_SUBSCRIPTIONS) return reply({ error: "Zurzeit sind keine weiteren Erinnerungen möglich." }, 503);
        const { error } = await admin.from("push_subscriptions").insert({ endpoint: sub.endpoint, ...record });
        if (error) throw error;
      }
      return reply({ saved: true });
    }

    if (action === "test") {
      const deviceToken = body.deviceToken;
      if (!isPushEndpoint(body.endpoint) || typeof deviceToken !== "string" || !/^[a-f0-9]{64}$/.test(deviceToken)) return reply({ error: "Geräteberechtigung fehlt oder ist ungültig." }, 400);
      configurePush();
      const admin = getAdmin();
      const { data: row, error } = await admin.from("push_subscriptions").select("endpoint,subscription,settings")
        .eq("endpoint", body.endpoint).eq("device_token_hash", await hashDeviceToken(deviceToken)).maybeSingle();
      if (error) throw error;
      if (!row) return reply({ error: "Dieses Gerät ist nicht angemeldet." }, 404);
      const now = localClock("UTC");
      const { data: mine, error: claimError } = await admin.rpc("mfit_push_claim", { p_endpoint: row.endpoint, p_key: "test@" + now.time, p_date: now.date });
      if (claimError) throw claimError;
      if (mine !== true) return reply({ error: "Bitte warte eine Minute." }, 429);
      const lang = row.settings?.lang;
      const ok = await deliver(admin, row, { title: "MFit 💪", body: lang === "en" ? "Notifications work!" : lang === "ru" ? "Уведомления работают!" : "Benachrichtigungen funktionieren!", tag: "mfit-test", kind: "test" });
      return reply({ sent: ok }, ok ? 200 : 502);
    }

    if (action === "unsubscribe") {
      if (typeof body.endpoint !== "string" || !body.endpoint.startsWith("https://")) return reply({ error: "Ungültiger Endpunkt." }, 400);
      const deviceToken = body.deviceToken;
      if (typeof deviceToken !== "string" || !/^[a-f0-9]{64}$/.test(deviceToken)) {
        return reply({ error: "Geräteberechtigung fehlt oder ist ungültig." }, 400);
      }
      const tokenHash = await hashDeviceToken(deviceToken);
      const admin = getAdmin();
      const { data: existing, error: lookupError } = await admin
        .from("push_subscriptions").select("device_token_hash").eq("endpoint", body.endpoint).maybeSingle();
      if (lookupError) throw lookupError;
      if (!existing) return reply({ removed: true });
      if (!existing.device_token_hash || existing.device_token_hash !== tokenHash) {
        return reply({ error: "Dieses Push-Abo darf von diesem Gerät nicht entfernt werden." }, 403);
      }
      const { error } = await admin.from("push_subscriptions")
        .delete().eq("endpoint", body.endpoint).eq("device_token_hash", tokenHash);
      if (error) throw error;
      return reply({ removed: true });
    }

    if (action === "dispatch") {
      const expected = Deno.env.get("PUSH_CRON_SECRET");
      if (!expected || req.headers.get("x-mfit-cron-secret") !== expected) return reply({ error: "Unauthorized." }, 401);
      configurePush();
      const admin = getAdmin();
      const { data: rows, error } = await admin.from("push_subscriptions").select("endpoint,subscription,settings,timezone,last_water_date,last_meal_date");
      if (error) throw error;
      let sent = 0, removed = 0;
      for (const row of rows || []) {
        if (!isPushEndpoint(row.endpoint)) continue;
        const clock = localClock(row.timezone || "Europe/Vienna");
        const settings = row.settings || {};
        if (Array.isArray(settings.list)) {
          for (const item of settings.list) {
            if (item.t !== clock.time) continue;
            const text = (TEXTS[settings.lang] || TEXTS.de)[item.k];
            if (!text) continue;
            const { data: mine, error: claimError } = await admin.rpc("mfit_push_claim", { p_endpoint: row.endpoint, p_key: item.k + "@" + item.t, p_date: clock.date });
            if (claimError) { console.error("claim failed:", claimError.message); continue; }
            if (mine !== true) continue;
            if (await deliver(admin, row, { title: text[0], body: text[1], tag: "mfit-" + item.k, kind: item.k })) sent++; else removed++;
          }
          continue;
        }
        const jobs = [];
        if (settings.waterEnabled !== false && settings.waterTime === clock.time && row.last_water_date !== clock.date) {
          jobs.push({ kind: "water", title: "Zeit für eine Trinkpause 💧", body: "Denk daran, etwas zu trinken und deinen Wassereintrag in MFit zu aktualisieren.", field: "last_water_date" });
        }
        if (settings.mealEnabled !== false && settings.mealTime === clock.time && row.last_meal_date !== clock.date) {
          jobs.push({ kind: "meal", title: "Mahlzeit-Erinnerung 🍽️", body: "Denk an deine " + (settings.mealName || "Mahlzeit") + " und trage sie bei Bedarf in MFit ein.", field: "last_meal_date" });
        }
        for (const job of jobs) {
          const { data: claimed, error: markError } = await admin.from("push_subscriptions")
            .update({ [job.field]: clock.date })
            .eq("endpoint", row.endpoint)
            .or(job.field + ".is.null," + job.field + ".neq." + clock.date)
            .select("endpoint");
          if (markError) throw markError;
          if (!claimed?.length) continue;
          try {
            await webpush.sendNotification(row.subscription, JSON.stringify({ title: job.title, body: job.body, tag: "mfit-" + job.kind }), { TTL: 180, urgency: "normal" });
            sent++;
          } catch (error) {
            const statusCode = (error as { statusCode?: number }).statusCode;
            if (statusCode === 404 || statusCode === 410) {
              await admin.from("push_subscriptions").delete().eq("endpoint", row.endpoint);
              removed++;
            } else console.error("Push delivery failed:", statusCode || error);
          }
        }
      }
      return reply({ checked: rows?.length || 0, sent, removed });
    }

    return reply({ error: "Unbekannte Aktion." }, 400);
  } catch (error) {
    const detail = error instanceof Error
      ? error.message
      : error && typeof error === "object" && "message" in error
        ? String((error as { message: unknown }).message)
        : String(error);
    console.error("push-notifications error:", detail);
    return reply({ error: "Interner Fehler" }, 500);
  }
});
