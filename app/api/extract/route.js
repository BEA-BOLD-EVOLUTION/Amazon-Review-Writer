import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(request) {
  try {
    const { imageData, mimeType } = await request.json();

    const base64 = imageData.includes(",") ? imageData.split(",")[1] : imageData;

    const response = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mimeType, data: base64 },
            },
            {
              type: "text",
              text: 'Extract every product name from this Amazon purchase screenshot. Include the full product name as shown, even if truncated with "...". Return ONLY valid JSON: {"products":["Product Name 1","Product Name 2"]}. If no products are visible, return {"products":[]}.',
            },
          ],
        },
      ],
    });

    const raw = response.content?.find((b) => b.type === "text")?.text || "{}";
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());

    if (!parsed.products) {
      return Response.json({ products: [] });
    }

    return Response.json(parsed);
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Failed to extract products" }, { status: 500 });
  }
}
