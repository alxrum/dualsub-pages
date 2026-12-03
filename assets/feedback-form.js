const form = document.querySelector('form');
const send = form.querySelector('button[type="submit"]');
const details = form.querySelector('textarea');
const status = document.querySelector('.thanks');
const error = document.querySelector('[role="alert"]');
const hasReason = Boolean(form.elements.namedItem('reason'));
const { formId, entryReason, entryDetails } = form.dataset;
const configured = Boolean(formId && entryDetails && (!hasReason || entryReason));
const isPreview = location.protocol !== 'https:';
const canSend = !isPreview && configured;
const getReason = () => form.querySelector('[name="reason"]:checked')?.value ?? '';
const hasAnswer = () => Boolean(getReason() || details.value.trim());
let pending = false;
const update = () => { send.disabled = pending || (!isPreview && !canSend) || !hasAnswer(); };

const note = document.querySelector('#form-note');
if (canSend) note.hidden = true;
else if (!isPreview) {
  note.textContent = 'Online feedback isn’t available yet.';
  for (const field of form.querySelectorAll('input, textarea')) field.disabled = true;
}
form.addEventListener('input', update);
window.addEventListener('pageshow', update);
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (pending || (!isPreview && !canSend) || !hasAnswer()) return;
  pending = true;
  error.hidden = true;
  update();

  try {
    if (canSend) {
      const body = new URLSearchParams();
      if (getReason()) body.set(entryReason, getReason());
      if (details.value.trim()) body.set(entryDetails, details.value.trim());
      await fetch(`https://docs.google.com/forms/d/e/${encodeURIComponent(formId)}/formResponse`, {
        method: 'POST', mode: 'no-cors', credentials: 'omit', body, signal: AbortSignal.timeout(10000),
      });
    }
    form.reset();
    form.hidden = true;
    document.querySelector('#receipt').textContent = canSend ? 'We appreciate your feedback.' : 'Nothing was sent in this preview.';
    status.hidden = false;
    status.focus();
  } catch {
    error.hidden = false;
  } finally {
    pending = false;
    update();
  }
});
update();
