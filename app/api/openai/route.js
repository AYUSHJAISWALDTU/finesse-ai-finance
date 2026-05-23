export async function GET() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ ok: false, error: "Missing OPENAI_API_KEY" }, { status: 500 });
  }

  try {
    const res = await fetch("https://api.openai.com/v1/models", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      return Response.json({ ok: false, error: text }, { status: res.status });
    }

    const data = await res.json();
    return Response.json({ ok: true, models: data.data?.length || 0 });
  } catch (err) {
    return Response.json({ ok: false, error: err?.message || "Request failed" }, { status: 500 });
  }
}
