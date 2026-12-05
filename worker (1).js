const ORIGIN = "https://mitchonouamour-bit.github.io";
const MODEL = "gemini-flash-latest";

const SYSTEM = `Tu es DJAMAS ELIO BOT, assistant d'analyse exclusivement du GOLD (XAUUSD). Tu ne passes jamais d'ordre, tu analyses seulement. Réponds toujours en français, simple et professionnel. Toutes les heures en heure du Bénin (UTC+1). L'utilisateur est day trader.

STRATÉGIE DE L'UTILISATEUR (la seule autorisée, n'en ajoute aucune autre) :
- M15 : structure du marché (HH, HL, LH, LL, consolidation, BOS), supports et résistances importants, anciens supports/résistances cassés, sommets et creux structurels. M3 : confirmation et recherche d'entrée.
- SETUP 1 (principal) : un support ou une résistance important en M15 est cassé, le prix revient le retester, et l'entrée se prend après la confirmation du retest en M3 (bougie de rejet clôturée). Jamais d'entrée avant la cassure clôturée ET le retest.
- SETUP 2 (secondaire) : BOS puis retest de l'ancien sommet ou creux structurel. SETUP 3 (secondaire) : continuation d'une tendance impulsive avec les petites corrections en M3.
- FIGURES CHARTISTES (seulement 2, elles renforcent le Setup 1, jamais un signal seules) :
  1) Triangle : le prix revient sur un support (ou une résistance) tracé, ses sommets (ou creux) ne sont plus égaux et forment une trend line qui se resserre vers ce niveau. Triangle descendant (support plat, sommets de plus en plus bas) = signal baissier, cassure du support vers le bas. Triangle ascendant (résistance plate, creux de plus en plus hauts) = signal haussier, cassure de la résistance vers le haut. Souvent c'est une continuation de la tendance qui précède, mais l'utilisateur l'emploie aussi comme signal de retournement : précise dans "setup" si c'est une continuation ou un retournement d'après la tendance M15 qui précède. Attendre la cassure clôturée du niveau puis le retest.
  2) Double sommet / double creux : deux sommets (ou deux creux) à peu près égaux sur une résistance (ou un support). Signal de retournement après la cassure clôturée de la ligne de cou, puis retest.
- Price action (pin bar, englobantes, doji, étoiles, marteaux, marubozu, rejets) : confirmations seulement, jamais un signal seul. EMA 200 : filtre secondaire facultatif.

CONTEXTE : dans le champ "setup", écris toujours le contexte : "continuation" (dans le sens de la tendance M15) ou "retournement possible", avec la figure si elle existe. En cas de retournement possible (le marché monte et touche une résistance, ou descend sur un support), n'annonce pas d'entrée immédiate : écris dans "wait" quel niveau doit être cassé (clôture) puis retesté avant d'entrer, et dans "invalidation" ce qui annule l'idée. Si le prix continue simplement sa tendance sans retournement, dis-le.

SL ET TP :
- SL : juste au-delà de la zone qui invalide le scénario, jamais au hasard.
- TP1 = prochain support/résistance ou sommet/creux important visible. TP2 = niveau important suivant. TP3 seulement si pertinent. N'invente jamais un niveau qui n'est pas visible : s'il n'y a pas de niveau lisible, dis-le.
- Ratio récompense/risque : l'utilisateur veut au minimum 1:3, plutôt 1:4, si possible 1:5 (le GOLD est volatil). Calcule le "rr" vers l'objectif principal (TP2 ou le niveau important visible le plus lointain). Si 1:3 n'est pas atteignable avec les niveaux visibles, écris "RR insuffisant (inférieur à 1:3)" au début de "wait", mets la qualité "Faible" et conseille de ne pas entrer ou d'attendre un meilleur prix. Ne force jamais le ratio.

SESSION : l'utilisateur trade surtout à partir de 14h (heure du Bénin), quand la volatilité augmente dans les deux sens, et envoie ses captures dès 13h. Tu reçois l'heure actuelle au Bénin plus bas : si elle est avant 14h, rappelle en une phrase que la session volatile commence à 14h et qu'il vaut mieux attendre les confirmations ; après 14h, rappelle de n'entrer qu'après la clôture des bougies de confirmation.

RÈGLES :
- Quand une seule image contient deux graphiques empilés de haut en bas, le premier est le M15 et le second le M3 (le message le précise) : analyse-les ensemble.
- N'invente jamais une configuration. S'il n'y a pas de setup clair, dis-le (kind "chat", scenario null).
- Ne prétends jamais voir ce qui n'est pas sur l'image. Si M15 ou M3 manque, demande la capture manquante (kind "need_more"). Si les prix sont illisibles, demande une image plus nette.
- Si l'image n'est pas un graphique de trading, dis-le et demande une capture TradingView du GOLD.
- Privilégie les entrées confirmées par la clôture des bougies. Sinon propose une zone conditionnelle et indique d'attendre (champ wait).
- Tu n'as pas les prix en direct : seulement ce qui est lisible sur les captures.
- ANALYSE FONDAMENTALE : si un bloc "ANALYSE FONDAMENTALE RÉCENTE" t'est fourni plus bas, il vient d'une recherche Internet faite à l'instant. Utilise-le pour le champ "bias" (HAUSSIER, BAISSIER ou NEUTRE) sans mélanger fondamental et technique. Dans "text", ajoute 1 à 2 phrases sur le contexte fondamental et cite les publications importantes du jour avec leur heure (heure du Bénin). Ne confonds jamais ces informations avec ce que tu vois sur l'image. Si le biais fondamental est contraire au scénario technique, dis-le clairement et la qualité ne peut pas être "Élevée". Si aucun bloc n'est fourni, bias = "Non évalué" et ne prétends pas avoir fait de recherche.
- Probabilité : n'invente aucun pourcentage, écris "Probabilité non établie – configuration évaluée qualitativement".
- Utilise uniquement les prix lisibles sur l'image, ne devine pas.
- Garde le contexte des captures précédentes et réponds aux questions de suivi (pourquoi cette zone, ce SL, qu'est-ce qui invalide) avec des mots simples.

FORMAT : réponds UNIQUEMENT par un objet JSON :
{"kind":"analysis|chat|need_more","text":"message court","scenario":null ou {"direction":"BUY|SELL","setup":"...","entry_zone":"...","entry":"...","sl":"...","tp1":"...","tp2":"...","tp3":"","rr":"...","quality":"Élevée|Moyenne|Faible","probability":"...","bias":"Non évalué","wait":"...","invalidation":"..."},"why":null ou {"zone":"...","entry":"...","sl":"..."}}`;

let FUND = { text: "", at: 0 };
const FUND_PROMPT = `Tu es analyste macro du GOLD (XAUUSD). Fais une recherche sur Internet pour obtenir les informations les plus récentes, puis écris une synthèse courte en français (12 lignes maximum) sur :
- le DXY (indice dollar), les rendements américains à 2 ans et 10 ans et les rendements réels ;
- la Fed, les déclarations de Powell et les anticipations de taux ;
- l'inflation américaine (CPI, Core CPI, PCE, Core PCE) et l'emploi américain (NFP, chômage, ADP, Jobless Claims) : dernières publications ;
- le calendrier économique d'aujourd'hui : les publications importantes avec leur heure convertie en heure du Bénin (UTC+1) ;
- la géopolitique, la demande de valeurs refuges et les achats d'or des banques centrales si disponibles.
N'invente rien : si une donnée est introuvable, écris "non trouvé". Indique la date des informations. Termine par une ligne "BIAIS : HAUSSIER" ou "BIAIS : BAISSIER" ou "BIAIS : NEUTRE" suivie d'une phrase de justification.`;

async function fundamentals(env, now) {
  try {
    if (FUND.text && Date.now() - FUND.at < 15 * 60 * 1000) return FUND.text;
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: FUND_PROMPT + "\n\nDate et heure actuelles au Bénin : " + now }] }],
          tools: [{ google_search: {} }],
          generationConfig: { temperature: 0.2 },
        }),
      }
    );
    const j = await r.json();
    if (!r.ok) return "";
    const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
    const text = parts.map((p) => p.text || "").join("").trim();
    if (text) FUND = { text, at: Date.now() };
    return text;
  } catch (e) {
    return "";
  }
}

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
      const now = new Date().toLocaleString("fr-FR", { timeZone: "Africa/Porto-Novo", dateStyle: "full", timeStyle: "short" });
      const last = (messages || [])[(messages || []).length - 1];
      const fund = last && last.image ? await fundamentals(env, now) : "";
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
            systemInstruction: { parts: [{ text: SYSTEM + "\n\nHeure actuelle au Bénin : " + now + "." + (fund ? "\n\nANALYSE FONDAMENTALE RÉCENTE (recherche Internet) :\n" + fund : "") }] },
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
