(() => {
  const API = "https://portfolio-chat.alele.workers.dev";
  const css = `
  #cb-btn{position:fixed;bottom:22px;right:22px;width:54px;height:54px;border-radius:50%;background:#111;color:#fff;border:1px solid #333;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:9999;box-shadow:0 6px 20px rgba(0,0,0,.35);font:600 13px 'JetBrains Mono',monospace}
  #cb-box{display:none;position:fixed;bottom:88px;right:22px;width:360px;max-width:calc(100vw - 32px);height:480px;max-height:calc(100vh - 120px);background:#111;color:#eee;border:1px solid #333;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.45);flex-direction:column;z-index:9999;font:14px/1.5 'Sora',sans-serif;overflow:hidden}
  #cb-head{padding:12px 14px;border-bottom:1px solid #2a2a2a;font:600 12px 'JetBrains Mono',monospace;letter-spacing:.04em;color:#aaa;display:flex;justify-content:space-between}
  #cb-x{cursor:pointer;color:#888}
  #cb-log{flex:1;overflow-y:auto;padding:12px}
  .cb-m{margin:6px 0;padding:9px 11px;border-radius:8px;max-width:85%;white-space:pre-wrap;word-wrap:break-word}
  .cb-u{background:#eee;color:#111;margin-left:auto}
  .cb-a{background:#1d1d1d;color:#eee;border:1px solid #2a2a2a}
  .cb-a a{color:#7ee2a8}
  #cb-form{display:flex;border-top:1px solid #2a2a2a}
  #cb-in{flex:1;border:0;padding:12px 14px;outline:none;background:#111;color:#eee;font:14px 'Sora',sans-serif}
  #cb-send{border:0;background:#eee;color:#111;padding:0 16px;cursor:pointer;font:600 12px 'JetBrains Mono',monospace}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

  document.body.insertAdjacentHTML("beforeend", `
    <div id="cb-btn" title="Ask about my work">ASK</div>
    <div id="cb-box">
      <div id="cb-head"><span>// ASK ABOUT ABHI'S WORK</span><span id="cb-x">✕</span></div>
      <div id="cb-log"></div>
      <form id="cb-form"><input id="cb-in" placeholder="e.g. How does AccuSense sense force?" autocomplete="off"><button id="cb-send">SEND</button></form>
    </div>`);

  const $ = id => document.getElementById(id);
  const box = $("cb-box"), log = $("cb-log"), input = $("cb-in");
  const history = [];
  const esc = t => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const linkify = t => esc(t).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  const add = (who, text) => {
    const d = document.createElement("div");
    d.className = "cb-m " + (who === "user" ? "cb-u" : "cb-a");
    d.innerHTML = who === "user" ? esc(text) : linkify(text);
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  };
  const toggle = () => {
    const open = box.style.display !== "flex";
    box.style.display = open ? "flex" : "none";
    if (open && !log.children.length) add("assistant", "Hi! Ask me about any of Abhi's projects, skills or experience.");
    if (open) input.focus();
  };
  $("cb-btn").onclick = toggle; $("cb-x").onclick = toggle;

  $("cb-form").onsubmit = async e => {
    e.preventDefault();
    const q = input.value.trim(); if (!q) return;
    input.value = ""; add("user", q); history.push({ role: "user", content: q });
    const t = add("assistant", "...");
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history }) });
      const { reply } = await r.json();
      t.innerHTML = linkify(reply); history.push({ role: "assistant", content: reply });
    } catch { t.textContent = "Connection error. Email alele@ucsd.edu instead."; history.pop(); }
    log.scrollTop = log.scrollHeight;
  };
})();
