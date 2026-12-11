/* Design sample data and a tiny in-page store, so all surfaces of a concept stay in step. */
const S = {
  open: true, draft: "", clock: "14:31",
  talk: "What my coding agent got wrong about Convex", speaker: "Nikema", code: "K7QF", closes: "14:45",
  site: "asktheroom.example",
  qs: [
    { id: 1, votes: 47, text: "When the agent and the docs disagree, how do you decide which one to believe?" },
    { id: 2, votes: 38, text: "Did you ever let the agent edit its own log entries, or was that off limits?" },
    { id: 3, votes: 31, voted: true, text: "We have a shared backend module that three teams copied instead of installing. If we package it as a component the way you did, what happens to the data each team already has, and is there a way to move it without downtime or a lost weekend?" },
    { id: 4, votes: 12, text: "Was the time spent logging every snag worth it?" },
    { id: 5, votes: 9, mine: true, text: "Which model did you use, and would a different one have hit the same snags?" },
    { id: 6, votes: 4, text: "Is the log public?" },
    { id: 7, votes: 52, at: "14:22", text: "How much of this did you write by hand?" },
    { id: 8, votes: 23, at: "14:27", text: "Do we need an account to vote?" },
  ],
};
const CAUSES = [ // label, entries, reviewed
  ["Agent missed docs", 5, 2], ["Outdated docs", 4, 2], ["Unclear docs", 3, 2], ["Tools & environment", 3, 0],
  ["Docs gap", 2, 1], ["The prompt", 2, 1], ["Product bug", 1, 0], ["Missing feature", 1, 0], ["Other", 0, 0],
];
const TOTAL = 21, REVIEWED = 8;
const LOG = [
  { title: "Explicit table IDs", phase: "Functions", when: "10 Dec, 17:13", cause: "Agent missed docs", docs: "Partly", reviewed: false, open: true,
    task: "Implement entry review and cause counters.",
    tried: "Used db.patch(id, update), a familiar older calling convention, also shown in the installed component skill.",
    error: "Database patch call should include an explicit table name as the first argument.",
    fix: "Added explicit table names to all three patch calls. Lint and backend deployment passed.",
    suggest: "Align component skill examples with the current explicit-table-ids lint rule." },
  { title: "Component pagination guidance", phase: "Setup", when: "10 Dec, 17:13", cause: "Outdated docs", docs: "Yes", reviewed: false,
    task: "Choose pagination for the reusable build-log component." },
  { title: "Vote counter", phase: "Schema", when: "10 Dec, 16:40", cause: "The prompt", docs: "Did not look", reviewed: true,
    task: "Keep each question’s vote count in step with its votes." },
];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const live = () => S.qs.filter((q) => !q.at && !q.hidden).sort((a, b) => b.votes - a.votes);
const done = () => S.qs.filter((q) => q.at && !q.hidden).sort((a, b) => (a.at < b.at ? -1 : 1));
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const act = (a, id) => `data-act="${a}"${id ? ` data-id="${id}"` : ""} data-f="${a}${id || ""}"`;
const askBox = (o = {}) => `<form data-form="ask"><label for="ask">${o.label || "Your question"}</label>
  <textarea id="ask" data-f="ask" maxlength="280" rows="${o.rows || 3}" placeholder="${o.ph || "Ask " + S.speaker + " something"}">${esc(S.draft)}</textarea>
  <div class="askfoot"><span class="count" aria-live="off">${280 - S.draft.length} characters left</span><button type="submit">Send question</button></div></form>`;
const voteAttrs = (q) => `${act("vote", q.id)} aria-pressed="${!!q.voted}" aria-label="${q.voted ? "Remove your upvote" : "Upvote"}. ${plural(q.votes, "vote")}"`;

function paint(animate) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const [sel, view] of Object.entries(VIEWS)) {
    const el = document.querySelector(sel);
    const old = {};
    el.querySelectorAll("[data-k]").forEach((n) => (old[n.dataset.k] = n.getBoundingClientRect().top));
    const f = el.contains(document.activeElement) && document.activeElement.dataset.f;
    el.innerHTML = view();
    if (f) el.querySelector(`[data-f="${f}"]`)?.focus({ preventScroll: true });
    if (animate && !calm) {
      const z = Number(el.style.zoom) || 1;
      el.querySelectorAll("[data-k]").forEach((n) => {
        const d = old[n.dataset.k] - n.getBoundingClientRect().top;
        if (d) n.animate([{ transform: `translateY(${d / z}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" });
      });
    }
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const q = S.qs.find((x) => x.id == b.dataset.id);
  const a = b.dataset.act;
  if (a === "vote") { q.voted = !q.voted; q.votes += q.voted ? 1 : -1; }
  if (a === "answer") q.at = S.clock;
  if (a === "reopen") delete q.at;
  if (a === "hide") q.hidden = true;
  if (a === "intake") S.open = !S.open;
  paint(a !== "intake");
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "ask") return;
  S.draft = e.target.value;
  e.target.form.querySelector(".count").textContent = `${280 - S.draft.length} characters left`;
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.dataset.form !== "ask" || !S.draft.trim()) return;
  S.qs.push({ id: S.qs.length + 1, votes: 0, mine: true, text: S.draft.trim() });
  S.draft = "";
  paint(false);
});
function size() {
  document.querySelectorAll(".fit").forEach((f) => {
    const s = f.firstElementChild, w = Number(f.dataset.w);
    s.style.width = w + "px";
    s.style.zoom = Math.max(Number(f.dataset.min) || 0.5, f.clientWidth / w).toFixed(4);
  });
}
addEventListener("resize", size);
addEventListener("DOMContentLoaded", () => { size(); paint(false); document.fonts.ready.then(size); });
