(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const value = () => (($("urlSmall")?.textContent || "").trim());
  async function copyInvite() {
    const text = value();
    if (!text || text.includes("แสดงที่นี่")) return;
    try {
      await navigator.clipboard.writeText(text);
      const node = $("copyInviteBtn");
      if (node) { const old = node.textContent; node.textContent = "✓ คัดลอกแล้ว"; setTimeout(() => node.textContent = old, 1800); }
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents($("urlSmall"));
      const selection = window.getSelection();
      selection.removeAllRanges(); selection.addRange(range);
    }
  }
  $("copyInvite")?.addEventListener("click", copyInvite);
  $("copyInviteBtn")?.addEventListener("click", copyInvite);
  $("topCopy")?.addEventListener("click", copyInvite);
  $("shareInvite")?.addEventListener("click", async () => {
    const url = value();
    if (!url || !navigator.share) { await copyInvite(); return; }
    try { await navigator.share({ title: "WaterMusic Party", text: "มาร่วมปาร์ตี้เพลงด้วยกัน", url }); } catch (_) {}
  });
  $("topFull")?.addEventListener("click", () => $("cFull")?.click());
  $("topSettings")?.addEventListener("click", () => $("cSongLimit")?.click());
  $("cQueueClear")?.addEventListener("click", () => $("cClear")?.click());
  const syncRoom = () => {
    const key = ($("keySmall")?.textContent || $("pwKey")?.value || "").trim();
    if (key && $("keyTop")) $("keyTop").textContent = key;
  };
  new MutationObserver(syncRoom).observe($("keySmall") || document.body, { childList: true, subtree: true, characterData: true });
  $("gateForm")?.addEventListener("submit", () => setTimeout(syncRoom, 500));
  $("guestGateForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const room = ($("guestRoomKey")?.value || "").trim();
    if (!room) { $("guestRoomKey")?.focus(); return; }
    location.href = "/r/" + encodeURIComponent(room);
  });
  syncRoom();
})();