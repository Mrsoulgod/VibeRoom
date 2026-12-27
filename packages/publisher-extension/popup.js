const $ = (id) => document.getElementById(id);

let pendingScrubbedDom = '';
let lastDomHash = '';

chrome.storage.local.get(['apiUrl', 'sessionId', 'token'], (res) => {
  if (res.apiUrl) $('apiUrl').value = res.apiUrl;
  if (res.sessionId) $('sessionId').value = res.sessionId;
  if (res.token) $('token').value = res.token;
});

function saveSettings() {
  chrome.storage.local.set({
    apiUrl: $('apiUrl').value.trim(),
    sessionId: $('sessionId').value.trim(),
    token: $('token').value.trim(),
  });
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

$('captureDomBtn').addEventListener('click', async () => {
  saveSettings();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const clone = document.body.cloneNode(true);
      clone.querySelectorAll('script, noscript, input[type="password"]').forEach((el) => el.remove());
      return { html: clone.innerHTML.slice(0, 120000), url: location.href };
    },
  });

  const hash = await sha256Hex(result.html);
  if (hash === lastDomHash) {
    $('status').textContent = 'No meaningful DOM change since last capture.';
    return;
  }
  lastDomHash = hash;

  const apiUrl = $('apiUrl').value.trim().replace(/\/$/, '');
  const previewRes = await fetch(`${apiUrl}/api/scrub/preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: result.html, kind: 'dom' }),
  });
  const preview = await previewRes.json();
  pendingScrubbedDom = preview.redactedText;
  $('findingCount').textContent = String(preview.findings?.length ?? 0);
  $('previewText').textContent = pendingScrubbedDom.slice(0, 800);
  $('previewBox').style.display = 'block';
  $('status').textContent = 'Review redaction preview before publishing.';
});

$('confirmDomBtn').addEventListener('click', async () => {
  const apiUrl = $('apiUrl').value.trim().replace(/\/$/, '');
  const res = await fetch(`${apiUrl}/api/publish/snapshot`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-VibeRoom-Token': $('token').value.trim(),
    },
    body: JSON.stringify({
      session_id: $('sessionId').value.trim(),
      kind: 'dom',
      dom_html: pendingScrubbedDom,
      note: $('note').value.trim() || 'Browser DOM capture',
    }),
  });
  $('status').textContent = res.ok ? 'Published scrubbed DOM snapshot!' : `Error: ${res.status}`;
  $('previewBox').style.display = 'none';
});

$('captureImgBtn').addEventListener('click', async () => {
  saveSettings();
  const dataUrl = await chrome.tabs.captureVisibleTab(null, { format: 'png' });
  const blob = await (await fetch(dataUrl)).blob();
  const form = new FormData();
  form.set('session_id', $('sessionId').value.trim());
  form.set('note', $('note').value.trim() || 'Browser screenshot');
  form.set('image', blob, 'tab.png');

  const apiUrl = $('apiUrl').value.trim().replace(/\/$/, '');
  const res = await fetch(`${apiUrl}/api/publish/snapshot`, {
    method: 'POST',
    headers: { 'X-VibeRoom-Token': $('token').value.trim() },
    body: form,
  });
  $('status').textContent = res.ok ? 'Published EXIF-stripped screenshot!' : `Error: ${res.status}`;
});
