(() => {
  "use strict";
  // 베일 캡슐 케이스 — §CASE … § / §CAPSULE … § 태그를 카드로 그린다. 원문 텍스트는 보존하고 화면만 바꾼다.
  const ME = {};
  window.__vcapActive = ME;
  const isMe = () => window.__vcapActive === ME;
  const SELECTOR = ".mari-message-content, .translation-text";
  const TAG = /§\s*(CASE|CAPSULE)\s*[|｜]([^§\r\n]*)§/giu;
  const QUICK = /§\s*(CASE|CAPSULE)/iu;
  const COLORS = ["#6a2632", "#3e4c6d", "#4a3d63", "#2f4b57", "#5a5f6e", "#2c3a52", "#553040", "#3b3f4a"];
  const REWARDS = [[2, "체크아웃 2시간 연장"], [4, "룸서비스 · 청동 도장"], [6, "다음 예약 할인 쿠폰"], [8, "1박 무료 · 금빛 도장"]];
  const RULES = ["체크아웃 전까지, 가면 아래는 누구에게도 허락되지 않습니다.", "욕실은 한 분씩, 객실마다 따로 준비되어 있습니다."];
  const records = new Map(); // 텍스트 노드 → { original, written, inserted[] }
  let ownWrite = false;

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const split = (body) => body.split(/[|｜]/).map((s) => s.trim());
  const numbers = (s) => new Set((String(s || "").match(/\d+/g) || []).map(Number).filter((n) => n >= 1 && n <= 8));
  const vMark = () => el("div", "vcap-v", "V");

  function renderCase(body) {
    const fields = split(body);
    const room = (fields[0] || "").replace(/호$/, "") || "000";
    let done = new Set(), skip = new Set();
    for (const f of fields.slice(1)) {
      if (/^(완료|클리어|clear(ed)?|done)/i.test(f)) done = numbers(f.replace(/^\S+/, ""));
      else if (/^(넘김|넘기기|스킵|skip(ped)?)/i.test(f)) skip = numbers(f.replace(/^\S+/, ""));
    }
    for (const n of done) skip.delete(n);
    const box = el("div", "vcap vcap-case");
    const inner = el("div", "vcap-in");
    const head = el("div", "vcap-head");
    const titles = el("div");
    titles.append(el("div", "vcap-room", `호텔 베일 · ${room}호`), el("div", "vcap-title", "캡슐 케이스"));
    head.append(vMark(), titles);
    const rules = el("div", "vcap-rules");
    for (const r of RULES) rules.append(el("div", "", `· ${r}`));
    const pills = el("div", "vcap-pills");
    const row = el("div");
    for (let n = 1; n <= 8; n++) {
      let p;
      if (done.has(n)) p = el("span", "vcap-pill is-done", "✓");
      else if (skip.has(n)) p = el("span", "vcap-pill is-skip", String(n));
      else {
        p = el("span", "vcap-pill is-sealed", String(n));
        p.style.backgroundImage = `linear-gradient(90deg,${COLORS[n - 1]} 50%,transparent 50%)`;
      }
      p.setAttribute("aria-label", `${n}번 ${done.has(n) ? "완료" : skip.has(n) ? "넘김" : "미개봉"}`);
      row.append(p);
    }
    pills.append(row);
    const count = el("div", "vcap-count");
    const b = el("b", "", String(done.size));
    b.append(" ", el("small", "", "/ 8"));
    count.append(el("span", "", "완료한 캡슐"), b);
    const rw = el("div", "vcap-rewards");
    for (const [tier, text] of REWARDS) {
      const t = el("div", `vcap-rw${done.size >= tier ? " is-on" : ""}`);
      t.append(el("b", "", `${tier}개`), el("div", "", text));
      rw.append(t);
    }
    inner.append(head, rules, pills, count, rw);
    box.append(inner);
    return box;
  }

  function renderCapsule(body) {
    const fields = split(body);
    const n = Math.min(8, Math.max(1, parseInt(fields[0], 10) || 1));
    const category = fields[1] || "";
    const mission = fields.slice(2).join(" · ");
    const box = el("div", "vcap vcap-card");
    const inner = el("div", "vcap-in");
    const no = el("div", "vcap-no");
    no.style.backgroundColor = COLORS[n - 1];
    no.append(el("small", "", "No."), el("b", "", String(n)));
    const bodyBox = el("div", "vcap-body");
    const cat = el("div", "vcap-cat");
    cat.append(el("span", "", category), vMark());
    const acts = el("div", "vcap-acts");
    acts.setAttribute("aria-hidden", "true");
    for (const a of ["완료", "넘기기", "다시 뽑기"]) acts.append(el("span", "", a));
    bodyBox.append(cat, el("div", "vcap-mission", mission), acts);
    inner.append(no, bodyBox);
    box.append(inner);
    return box;
  }

  function undo(node) {
    const rec = records.get(node);
    if (!rec) return;
    ownWrite = true;
    for (const n of rec.inserted) n.remove();
    if (node.isConnected && node.data === rec.written) node.data = rec.original;
    ownWrite = false;
    records.delete(node);
  }

  function processNode(node) {
    const text = node.data;
    TAG.lastIndex = 0;
    if (!TAG.test(text)) return;
    TAG.lastIndex = 0;
    const parts = [];
    let last = 0, m;
    while ((m = TAG.exec(text))) {
      parts.push(text.slice(last, m.index));
      const wrap = el("span", "vcap-wrap");
      wrap.dataset.vcapSrc = m[0];
      wrap.append(m[1].toUpperCase() === "CASE" ? renderCase(m[2]) : renderCapsule(m[2]));
      parts.push(wrap);
      last = m.index + m[0].length;
    }
    parts.push(text.slice(last));
    const first = parts.shift();
    const inserted = [];
    ownWrite = true;
    let anchor = node;
    for (const part of parts) {
      const n = typeof part === "string" ? document.createTextNode(part) : part;
      anchor.after(n);
      anchor = n;
      inserted.push(n);
    }
    node.data = first;
    ownWrite = false;
    records.set(node, { original: text, written: first, inserted });
  }

  function scan(root) {
    if (!root || !QUICK.test(root.textContent || "")) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement?.closest(".vcap-wrap") || records.has(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = [];
    while (walker.nextNode()) if (QUICK.test(walker.currentNode.data)) nodes.push(walker.currentNode);
    nodes.forEach(processNode);
  }

  const pending = new Set();
  let frame = 0;
  const flush = () => {
    frame = 0;
    for (const [node] of records) if (!node.isConnected) records.delete(node);
    for (const host of pending) if (host.isConnected) scan(host);
    pending.clear();
  };
  const watcher = new MutationObserver((mutations) => {
    if (!isMe()) { watcher.disconnect(); return; }
    if (ownWrite) return;
    for (const mu of mutations) {
      const t = mu.target;
      if (mu.type === "characterData" && records.has(t)) {
        const rec = records.get(t);
        if (t.data !== rec.written) { // 마리나라가 글을 다시 씀(스트리밍 등) → 덧붙인 카드 걷고 다시 그림
          ownWrite = true;
          for (const n of rec.inserted) n.remove();
          ownWrite = false;
          records.delete(t);
        }
      }
      const elx = t.nodeType === 1 ? t : t.parentElement;
      if (elx?.closest?.(".vcap-wrap")) continue;
      const host = elx?.closest?.(SELECTOR);
      if (host) pending.add(host);
      else if (mu.type === "childList") for (const n of mu.addedNodes) if (n.nodeType === 1) {
        if (n.matches?.(SELECTOR)) pending.add(n);
        n.querySelectorAll?.(SELECTOR).forEach((h) => pending.add(h));
      }
    }
    if (pending.size && !frame) frame = requestAnimationFrame(flush);
  });
  watcher.observe(document.body || document.documentElement, { subtree: true, childList: true, characterData: true });
  document.querySelectorAll(SELECTOR).forEach(scan);

  const cleanup = () => {
    watcher.disconnect();
    cancelAnimationFrame(frame);
    for (const node of [...records.keys()]) undo(node);
  };
  if (window.marinara?.onCleanup) window.marinara.onCleanup(cleanup);
  else if (typeof marinara !== "undefined" && marinara?.onCleanup) marinara.onCleanup(cleanup);
})();
