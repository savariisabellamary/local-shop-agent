export async function loadManifest() {
  const manifestRes = await fetch("./agent-network.json");
  const manifest = await manifestRes.json();
  const menuRes = await fetch(manifest.catalog_url || "./menu.json");
  const menu = await menuRes.json();
  return { manifest, menu };
}

function runLocalAgents(query, budget, menu) {
  const q = query.toLowerCase();
  const trace = [];

  const matched = menu.items.filter((item) => {
    if (q.includes("nut") || q.includes("dairy")) {
      return !item.allergens.includes("dairy");
    }
    if (q.includes("cake") || q.includes("sweet")) {
      return item.id.includes("cake");
    }
    return true;
  });

  const pool = matched.length ? matched : menu.items;
  trace.push(`catalog_agent -> found ${pool.length} candidate item(s).`);

  let runningTotal = 0;
  const selected = [];
  for (const item of pool) {
    if (!budget || runningTotal + item.price <= budget) {
      selected.push(item);
      runningTotal += item.price;
    }
  }
  trace.push(
    `policy_agent -> cutoff ${menu.last_order_cutoff}; budget check ${budget ? "INR " + budget : "none"}.`
  );

  const summary = selected.length
    ? selected.map((i) => `${i.name} (INR ${i.price})`).join(", ") + ` | Total: INR ${runningTotal}`
    : "No items fit within that budget.";
  trace.push("draft_agent -> prepared mock pickup draft (no payment processed).");

  return { mode: "local-deterministic", trace, summary };
}

export async function runAgentFlow({ query, budget, apiKey, menu }) {
  const local = runLocalAgents(query, budget, menu);
  if (!apiKey) return local;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: `You are a shop agent for ${menu.shop_name}. Hours: ${menu.pickup_hours}. Menu: ${JSON.stringify(menu.items)}. Draft a concise mock pickup summary without claiming payment is complete.`
          },
          { role: "user", content: `Request: ${query}. Max budget INR: ${budget || "none"}` }
        ]
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || local.summary;
    return {
      mode: "byo-key",
      trace: [...local.trace, "llm_polish -> refined summary via session API key."],
      summary: content
    };
  } catch (err) {
    return {
      mode: "fallback-local",
      trace: [...local.trace, `byo_key_fallback -> ${err.message}`],
      summary: local.summary
    };
  }
}
