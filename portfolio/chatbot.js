(() => {
  const API = "https://portfolio-chat.alele.workers.dev";
  const PROJECTS = ["General", "ContinuE Sensing", "Orthon", "AccuSense Cath", "VisionX", "TMS Neuromodulation Cap", "SmoothOperator", "SoleSense", "SpeedShifter"];

  const css = `
  #cb-btn{position:fixed;bottom:24px;right:24px;height:60px;padding:0 28px;border-radius:30px;background:var(--green,#3ddc84);color:#0a0a0a;border:0;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;z-index:9999;box-shadow:0 8px 28px rgba(61,220,132,.35);font:700 16px 'JetBrains Mono',monospace;letter-spacing:.06em;white-space:nowrap;animation:cb-pulse 2.4s ease-in-out infinite;transition:transform .15s}
  #cb-btn:hover{transform:translateY(-2px) scale(1.03);animation:none}
  @keyframes cb-pulse{0%,100%{box-shadow:0 8px 28px rgba(61,220,132,.35),0 0 0 0 rgba(61,220,132,.45)}50%{box-shadow:0 8px 28px rgba(61,220,132,.35),0 0 0 12px rgba(61,220,132,0)}}
  #cb-box{display:none;position:fixed;bottom:98px;right:24px;width:360px;max-width:calc(100vw - 32px);height:500px;max-height:calc(100vh - 120px);background:#111;color:#eee;border:1px solid #333;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.45);flex-direction:column;z-index:9999;font:14px/1.5 'Sora',sans-serif;overflow:hidden}
  #cb-head{padding:12px 14px;border-bottom:1px solid #2a2a2a;font:600 12px 'JetBrains Mono',monospace;letter-spacing:.04em;color:#aaa;display:flex;justify-content:space-between}
  #cb-x{cursor:pointer;color:#888}
  #cb-log{flex:1;overflow-y:auto;padding:12px}
  .cb-m{margin:6px 0;padding:9px 11px;border-radius:8px;max-width:85%;white-space:pre-wrap;word-wrap:break-word}
  .cb-u{background:#eee;color:#111;margin-left:auto}
  .cb-a{background:#1d1d1d;color:#eee;border:1px solid #2a2a2a}
  .cb-a a{color:#7ee2a8}
  .cb-tag{display:block;font:600 10px 'JetBrains Mono',monospace;letter-spacing:.04em;opacity:.55;margin-bottom:2px}
  #cb-proj{display:flex;align-items:center;gap:8px;padding:8px 14px;border-top:1px solid #2a2a2a;font:600 11px 'JetBrains Mono',monospace;color:#888}
  #cb-sel{flex:1;background:#1d1d1d;color:#eee;border:1px solid #333;border-radius:6px;padding:6px 8px;font:13px 'Sora',sans-serif;outline:none;cursor:pointer}
  #cb-form{display:flex;border-top:1px solid #2a2a2a}
  #cb-in{flex:1;border:0;padding:12px 14px;outline:none;background:#111;color:#eee;font:14px 'Sora',sans-serif}
  #cb-send{border:0;background:#eee;color:#111;padding:0 16px;cursor:pointer;font:600 12px 'JetBrains Mono',monospace}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

  const opts = PROJECTS.map(p => `<option value="${p}">${p}</option>`).join("");
  document.body.insertAdjacentHTML("beforeend", `
    <div id="cb-btn" title="Ask about my work">💬 ASK ABHISHEK</div>
    <div id="cb-box">
      <div id="cb-head"><span>// ASK ABHISHEK</span><span id="cb-x">✕</span></div>
      <div id="cb-log"></div>
      <div id="cb-proj"><span>PROJECT</span><select id="cb-sel">${opts}</select></div>
      <form id="cb-form"><input id="cb-in" placeholder="Ask a question..." autocomplete="off"><button id="cb-send">SEND</button></form>
    </div>`);

  const $ = id => document.getElementById(id);
  const box = $("cb-box"), log = $("cb-log"), input = $("cb-in"), sel = $("cb-sel");
  const history = [];
  const esc = t => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const linkify = t => esc(t).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');

  const add = (who, text, tag) => {
    const d = document.createElement("div");
    d.className = "cb-m " + (who === "user" ? "cb-u" : "cb-a");
    d.innerHTML = (tag ? `<span class="cb-tag">${esc(tag.toUpperCase())}</span>` : "") + (who === "user" ? esc(text) : linkify(text));
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  };

  const toggle = () => {
    const open = box.style.display !== "flex";
    box.style.display = open ? "flex" : "none";
    if (open && !log.children.length) add("assistant", "Hi! Pick a project below (or General), then ask your question.");
    if (open) input.focus();
  };
  $("cb-btn").onclick = toggle; $("cb-x").onclick = toggle;

  $("cb-form").onsubmit = async e => {
    e.preventDefault();
    const q = input.value.trim(); if (!q) return;
    const proj = sel.value;
    input.value = "";
    const qEl = add("user", q, proj !== "General" ? proj : null);
    const content = proj === "General" ? q : `[Question about the ${proj} project] ${q}`;
    history.push({ role: "user", content });
    const t = add("assistant", "...");
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history }) });
      const { reply } = await r.json();
      t.innerHTML = linkify(reply); history.push({ role: "assistant", content: reply });
    } catch { t.textContent = "Connection error. Email alele@ucsd.edu instead."; history.pop(); }
    log.scrollTop = qEl.offsetTop - log.offsetTop - 8;
  };
})();
