import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth.js";
import { createSocialPost, isComposioConfigured, syncComposioConnections } from "@/lib/composio.js";
import { getIntegrationCatalog, getWorkspaceData } from "@/lib/db.js";

export const runtime = "nodejs";

function cleanOptional(value) {
  const clean = String(value ?? "").trim();
  return clean || undefined;
}

export async function POST(request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const providerKey = String(body.providerKey ?? "").trim();
  const content = String(body.content ?? "").trim();
  const provider = getIntegrationCatalog().find((item) => item.key === providerKey);

  if (!provider) {
    return NextResponse.json({ error: "Choose a valid platform." }, { status: 400 });
  }

  if (!content || content.length < 2) {
    return NextResponse.json({ error: "Write the post content first." }, { status: 400 });
  }

  if (content.length > 2200) {
    return NextResponse.json({ error: "Post content is too long for the universal composer." }, { status: 400 });
  }

  if (!isComposioConfigured()) {
    return NextResponse.json({ error: "Posting is not set up on this server yet." }, { status: 400 });
  }

  try {
    await syncComposioConnections(user.id);
    const integration = getWorkspaceData(user.id).integrations.find((item) => item.key === providerKey);

    if (integration?.status !== "connected") {
      return NextResponse.json({ error: `Connect ${provider.name} before posting.` }, { status: 400 });
    }

    const post = await createSocialPost(user.id, {
      providerKey,
      content,
      title: cleanOptional(body.title),
      subreddit: cleanOptional(body.subreddit),
      mediaUrl: cleanOptional(body.mediaUrl),
      url: cleanOptional(body.url),
    });

    return NextResponse.json({ post });
  } catch (error) {
    return NextResponse.json({ error: error.message ?? "Post failed." }, { status: 400 });
  }
}
