// lib/access-tier.js
// Report tier is read from `payments`, the table the Stripe webhook writes to
// and the same one that unlocks the modules.
const TIERS = { 'self-paced': 'self_paced', founders: 'cohort' };

export async function getTierFromPayments(supabase, email) {
  if (!email) return null;
  const { data, error } = await supabase
    .from('payments')
    .select('tier')
    .eq('email', email)
    .eq('status', 'completed')
    .eq('access_type', 'adg');
  if (error || !data?.length) return null;
  const tiers = data.map(p => TIERS[p.tier || 'self-paced'] || 'blueprint');
  return ['blueprint', 'cohort', 'self_paced'].find(t => tiers.includes(t));
}
