// La page est complète sans ce fichier : il ajoute seulement les données à jour et le bouton « Copier ».
const $ = (id) => document.getElementById(id);

// GitHub : date de la dernière mise à jour de chaque projet (API publique, sans compte), gardée une heure.
async function repos() {
  const KEY = 'gh-repos';
  try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old && Date.now() - old.at < 36e5) return old.dates;
  } catch {}
  const r = await fetch('https://api.github.com/users/AntoninMichelq/repos?per_page=100');
  if (!r.ok) throw new Error(r.status);
  const dates = Object.fromEntries((await r.json()).map((p) => [p.name, p.pushed_at]));
  try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), dates })); } catch {}
  return dates;
}
repos().then((dates) => {
  const f = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  document.querySelectorAll('[data-repo]').forEach((el) => {
    const d = dates[el.dataset.repo];
    if (d) el.textContent = 'Mis à jour le ' + f.format(new Date(d));
  });
}).catch(() => {});

// osu! : classement du moment, si la fonction api/osu.js a ses identifiants (voir README).
fetch('/api/osu').then((r) => (r.ok ? r.json() : null)).then((o) => {
  if (!o || !o.world || !o.country) return;
  const n = new Intl.NumberFormat('fr-FR');
  $('osu-world').textContent = n.format(o.world);
  $('osu-country').textContent = n.format(o.country);
  $('osu-date').textContent = "(classement du jour)";
}).catch(() => {});

$('copy').addEventListener('click', async () => {
  const mail = $('mail');
  try {
    await navigator.clipboard.writeText(mail.textContent);
    $('status').textContent = 'Adresse copiée.';
  } catch {
    getSelection().selectAllChildren(mail);
    $('status').textContent = 'Adresse sélectionnée, copie-la avec Ctrl + C.';
  }
});
