// Menggantikan fitur Claude di artifact dengan server Anda sendiri (/api/chat).
(function(){
  if (window.claude) return;
  const API = (window.NAKANO_API || "").replace(/\/$/, "");
  async function sample(input, o) {
    o = o || {};
    const prompt = typeof input === "string" ? input : input.map(m => m.role + ": " + m.content).join("\n");
    const r = await fetch(API + "/api/chat", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({prompt})});
    if (!r.ok) { const e = await r.json().catch(() => ({})); throw {code: r.status === 429 ? "rate_limited" : "error", message: e.error || "Gagal"}; }
    const j = await r.json();
    if (o.onText) o.onText({text: j.text, delta: j.text});
    return {text: j.text, truncated: false};
  }
  sample.limits = async () => ({images: false});
  const dl = {save: async ({filename, data}) => {
    const b = data instanceof Blob ? data : new Blob([data]);
    const u = URL.createObjectURL(b), a = document.createElement("a");
    a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
  }};
  window.claude = {use: async n => n === "sample" ? sample : n === "downloads" ? dl : null};
})();
