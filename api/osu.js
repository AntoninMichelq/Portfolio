// Fonction Vercel : classement osu! du jour. Identifiants dans OSU_CLIENT_ID et OSU_CLIENT_SECRET (jamais dans le code).
const USER = 23559628;

module.exports = async (req, res) => {
  const { OSU_CLIENT_ID: id, OSU_CLIENT_SECRET: secret } = process.env;
  if (!id || !secret) return res.status(404).json({ error: 'non configuré' });
  try {
    const t = await fetch('https://osu.ppy.sh/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: Number(id), client_secret: secret, grant_type: 'client_credentials', scope: 'public' }),
    });
    if (!t.ok) throw new Error('jeton ' + t.status);
    const { access_token } = await t.json();
    const r = await fetch(`https://osu.ppy.sh/api/v2/users/${USER}/osu`, { headers: { Authorization: `Bearer ${access_token}`, Accept: 'application/json' } });
    if (!r.ok) throw new Error('profil ' + r.status);
    const s = (await r.json()).statistics || {};
    res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json({ world: s.global_rank, country: s.country_rank });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: 'osu! indisponible' });
  }
};
