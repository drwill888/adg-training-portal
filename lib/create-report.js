// lib/create-report.js
// The server checks eligibility and returns any existing report, so this is
// safe to call whenever a report page finds nothing saved.
export async function createReport(kind, userId, email) {
  try {
    const res = await fetch(`/api/${kind}/generate-report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, email }),
    });
    if (!res.ok) return null;
    return (await res.json()).report || null;
  } catch {
    return null;
  }
}
