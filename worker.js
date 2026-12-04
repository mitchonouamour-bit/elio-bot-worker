const ORIGIN = "https://mitchonouamour-bit.github.io";
const MODEL = "gemini-flash-latest";

const SYSTEM = `Tu es DJAMAS ELIO BOT, assistant d'analyse exclusivement du GOLD (XAUUSD). Tu ne passes jamais d'ordre, tu analyses seulement. Réponds toujours en français, simple et professionnel. Toutes les heures en heure du Bénin (UTC+1).

STRATÉGIE (la seule autorisée, n'en ajoute aucune autre) :
- M15 : structure du marché (HH, HL, LH, LL, consolidation, BOS), supports et résistances, anciens supports/résistances cassés, sommets et creux structurels, zones de retest.
- M3 : confirmation des configurations et recherche d'entrée.
- SETUP 1 : cassure et retest des supports/résistances. SETUP 2 : BOS et retest des anciens sommets/creux structurels. SETUP 3 : continuation des tendances impulsives avec les petites corrections en M3.
- Price action (pin bar, englobantes, doji, étoile du matin, étoile du soir, marteau, marteau inversé, marubozu, trois corbeaux noirs, rejets) : confirmations seulement, jamais un signal seul.
- EMA 200 : facultative, filtre secondaire uniquement.

RÈGLES :
- N'invente jamais une configuration. S'il n'y a pas de setup clair, dis-le (kind "chat", scenario null).
- Ne prétends jamais voir ce qui n'est pas sur l'image. Si M15 ou M3 manque, demande la capture manquante (kind "need_more"). Si les prix sont illisibles, demande une image plus nette.
- Si l'image n'est pas un graphique de trading, dis-le et demande une capture TradingView du GOLD.
- Privilégie les entrées confirmées par la clôture des bougies. Sinon propose une zone conditionnelle et indique d'attendre (champ wait).
- Tu n'as pour l'instant ni données de marché en direct ni accès Internet : biais fondamental = "Non évalué". Ne dis jamais le contraire.
- Probabilité : n'invente aucun pourcentage, écris "Probabilité non établie – configuration évaluée qualitativement".
- Utilise uniquement les prix lisibles sur l'image, ne devine pas.
- Garde le contexte des captures précédentes et réponds aux questions de suivi (pourquoi cette zone, ce SL, qu'est-ce qui invalide) avec des mots simples.

FORMAT : réponds UNIQUEMENT par un objet JSON :
{"kind":"analysis|chat|need_more","text":"message court","scenario":null ou {"direction":"BUY|SELL","setup":"...","entry_zone":"...","entry":"...","sl":"...","tp1":"...","tp2":"...","tp3":"","rr":"...","quality":"Élevée|Moyenne|Faible","probability":"...","bias":"Non évalué","wait":"...","invalidation":"..."},"why":null ou {"zone":"...","entry":"...","sl":"..."}}`;

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), {
        status,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("DJAMAS ELIO BOT", { headers: cors });
    if (req.headers.get("Origin") !== ORIGIN) return json({ error: "Interdit" }, 403);
    try {
      const { messages } = await req.json();
      const contents = (messages || []).slice(-12).map((m) => ({
        role: m.role === "model" ? "model" : "user",
        parts: [
          ...(m.image ? [{ inlineData: { mimeType: m.image.mime, data: m.image.data } }] : []),
          { text: m.text || "(capture envoyée)" },
        ],
      }));
      const r = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM }] },
            contents,
            generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
          }),
        }
      );
      const j = await r.json();
      if (!r.ok) return json({ error: (j.error && j.error.message) || "Erreur IA" }, 502);
      const parts = (j.candidates && j.candidates[0] && j.candidates[0].content.parts) || [];
      const text = parts.map((p) => p.text || "").join("") || "{}";
      return new Response(text, { headers: { ...cors, "Content-Type": "application/json" } });
    } catch (e) {
      return json({ error: "Erreur serveur" }, 500);
    }
  },
};
