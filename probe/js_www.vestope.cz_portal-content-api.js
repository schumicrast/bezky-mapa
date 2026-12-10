/* Public, read-only access to approved portal content in Supabase. */
(() => {
  const endpoint = 'https://wlxrqqtvpqumvbbdfpuv.supabase.co';
  const publishableKey = 'sb_publishable_aXH1aT3OZN2p0mMzfWLt0w_YGFBFaQl';

  async function rows(table, query = {}) {
    if (!/^[a-z][a-z0-9_]{0,62}$/.test(table)) throw new Error('Invalid public content table');
    const params = new URLSearchParams(query);
    const response = await fetch(`${endpoint}/rest/v1/${table}?${params}`, {
      headers: { apikey: publishableKey, Accept: 'application/json' },
      credentials: 'omit',
    });
    if (!response.ok) throw new Error(`Public content request failed (${response.status})`);
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  }

  window.VeStopeContentApi = Object.freeze({ rows });
})();
