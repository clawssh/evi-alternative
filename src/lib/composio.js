import { addActivity, getIntegrationCatalog, setIntegrationStatus } from "@/lib/db.js";

export function isComposioConfigured() {
  return Boolean(process.env.COMPOSIO_API_KEY);
}

export function composioUserId(userId) {
  return `evi_${userId}`;
}

async function getComposio() {
  if (!isComposioConfigured()) {
    throw new Error("App connections are not configured yet.");
  }

  const { Composio } = await import("@composio/core");
  return new Composio({ apiKey: process.env.COMPOSIO_API_KEY });
}

const socialPostTools = {
  x: ["TWITTER_CREATE_TWEET", "TWITTER_POST_TWEET", "TWITTER_CREATION_OF_A_POST"],
  instagram: ["INSTAGRAM_CREATE_MEDIA", "INSTAGRAM_CREATE_POST", "INSTAGRAM_POST_PHOTO", "INSTAGRAM_PUBLISH_MEDIA"],
  reddit: ["REDDIT_CREATE_POST", "REDDIT_SUBMIT_POST", "REDDIT_CREATE_SUBREDDIT_POST"],
  linkedin: ["LINKEDIN_CREATE_POST", "LINKEDIN_POST_CREATE", "LINKEDIN_CREATE_TEXT_POST"],
  facebook: ["FACEBOOK_CREATE_POST", "FACEBOOK_POST_TO_PAGE", "FACEBOOK_CREATE_PAGE_POST"],
  tiktok: ["TIKTOK_CREATE_POST", "TIKTOK_UPLOAD_VIDEO", "TIKTOK_POST_VIDEO"],
  pinterest: ["PINTEREST_CREATE_PIN", "PINTEREST_CREATE_BOARD_PIN"],
};

const socialProviderKeys = new Set(Object.keys(socialPostTools));

function textFromTool(tool) {
  return `${tool.slug ?? ""} ${tool.name ?? ""} ${tool.description ?? ""}`.toLowerCase();
}

function pickPostingTool(providerKey, tools) {
  const preferred = socialPostTools[providerKey] ?? [];
  const exact = preferred.map((slug) => tools.find((tool) => tool.slug?.toUpperCase() === slug)).find(Boolean);

  if (exact) {
    return exact;
  }

  const scored = tools
    .map((tool) => {
      const text = textFromTool(tool);
      let score = 0;

      if (/(create|publish|post|submit|tweet|pin|upload)/.test(text)) score += 4;
      if (/(comment|reply|delete|remove|like|timeline|search|lookup|profile|analytics|insights)/.test(text)) score -= 3;
      if (providerKey === "reddit" && /subreddit/.test(text)) score += 2;
      if (providerKey === "instagram" && /(media|photo|caption)/.test(text)) score += 2;
      if (providerKey === "pinterest" && /pin/.test(text)) score += 2;
      if (providerKey === "x" && /tweet/.test(text)) score += 2;

      return { tool, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored[0]?.tool ?? null;
}

function valueForField(fieldName, post) {
  const name = fieldName.toLowerCase();

  if (/^(content|text|message|body|status|tweet|post|caption|description)$/.test(name)) {
    return post.content;
  }

  if (name.includes("caption")) return post.content;
  if (name.includes("tweet")) return post.content;
  if (name.includes("status")) return post.content;
  if (name.includes("message")) return post.content;
  if (name === "title" || name.includes("title")) return post.title || post.content.slice(0, 90);
  if (name.includes("subreddit") || name.includes("community")) return post.subreddit;
  if (name.includes("media_url") || name.includes("image_url") || name.includes("video_url") || name.includes("photo_url")) return post.mediaUrl;
  if (name === "url" || name.includes("link")) return post.url || post.mediaUrl;

  return undefined;
}

function buildToolArguments(tool, post) {
  const schema = tool.inputParameters ?? tool.input_parameters ?? {};
  const properties = schema.properties ?? {};
  const required = new Set(Array.isArray(schema.required) ? schema.required : []);
  const args = {};
  const missing = [];

  for (const [fieldName, fieldSchema] of Object.entries(properties)) {
    const value = valueForField(fieldName, post);

    if (value !== undefined && value !== null && String(value).trim()) {
      args[fieldName] = value;
      continue;
    }

    if (fieldSchema?.default !== undefined) {
      args[fieldName] = fieldSchema.default;
      continue;
    }

    if (required.has(fieldName)) {
      missing.push(fieldName);
    }
  }

  return { args, missing };
}

export function getSocialPostProviders() {
  return getIntegrationCatalog().filter((item) => socialProviderKeys.has(item.key));
}

export async function createSocialPost(userId, post) {
  const provider = getIntegrationCatalog().find((item) => item.key === post.providerKey);

  if (!provider || !socialProviderKeys.has(provider.key) || !provider.composioToolkit) {
    throw new Error("This provider is not configured for social posting.");
  }

  const composio = await getComposio();
  const tools = await composio.tools.getRawComposioTools({
    toolkits: [provider.composioToolkit],
    limit: 100,
  });
  const toolItems = Array.isArray(tools?.items) ? tools.items : Array.isArray(tools?.data) ? tools.data : [];
  const tool = pickPostingTool(provider.key, toolItems);

  if (!tool?.slug) {
    throw new Error(`No posting tool is available for ${provider.name} yet.`);
  }

  const { args, missing } = buildToolArguments(tool, post);

  if (missing.length) {
    throw new Error(`The ${tool.slug} tool needs more fields before posting: ${missing.join(", ")}.`);
  }

  const session = await composio.create(composioUserId(userId), {
    toolkits: [provider.composioToolkit],
    sandbox: { enable: false },
  });
  const result = await session.execute(tool.slug, args);

  if (result?.error) {
    throw new Error(typeof result.error === "string" ? result.error : JSON.stringify(result.error));
  }

  addActivity(userId, "actions", `Posted to ${provider.name}`, post.content.slice(0, 120), provider.name);

  return {
    provider: provider.name,
    toolSlug: tool.slug,
    arguments: args,
    result: result?.data ?? result,
  };
}

export async function createComposioConnectLink({ userId, providerKey, callbackUrl }) {
  const provider = getIntegrationCatalog().find((item) => item.key === providerKey);

  if (!provider?.composioToolkit) {
    throw new Error("This integration is not available yet.");
  }

  const composio = await getComposio();
  const session = await composio.create(composioUserId(userId));
  const request = await session.authorize(provider.composioToolkit, {
    callbackUrl,
    alias: providerKey,
  });

  setIntegrationStatus(userId, providerKey, "pending");

  return {
    id: request.id,
    redirectUrl: request.redirectUrl,
  };
}

export async function syncComposioConnections(userId) {
  if (!isComposioConfigured()) {
    return [];
  }

  const composio = await getComposio();
  const accounts = await composio.connectedAccounts.list({
    userIds: [composioUserId(userId)],
  });
  const items = Array.isArray(accounts?.items) ? accounts.items : Array.isArray(accounts?.data) ? accounts.data : [];
  const catalog = getIntegrationCatalog();
  const updates = [];

  for (const account of items) {
    const toolkitSlug = account?.toolkit?.slug ?? account?.toolkitSlug ?? account?.toolkit_slug;
    const status = String(account?.status ?? "").toUpperCase();
    const provider = catalog.find((item) => item.composioToolkit === toolkitSlug);

    if (provider && (status === "ACTIVE" || status === "CONNECTED")) {
      updates.push(setIntegrationStatus(userId, provider.key, "connected"));
    }
  }

  return updates;
}
export async function disconnectComposioAccount(userId, providerKey) {
  const provider = getIntegrationCatalog().find((item) => item.key === providerKey);

  if (!provider?.composioToolkit || !isComposioConfigured()) {
    return false;
  }

  const composio = await getComposio();
  const accounts = await composio.connectedAccounts.list({
    userIds: [composioUserId(userId)],
  });
  const items = Array.isArray(accounts?.items) ? accounts.items : Array.isArray(accounts?.data) ? accounts.data : [];
  let removed = false;

  for (const account of items) {
    const toolkitSlug = account?.toolkit?.slug ?? account?.toolkitSlug ?? account?.toolkit_slug;

    if (toolkitSlug !== provider.composioToolkit || !account?.id) {
      continue;
    }

    try {
      await composio.connectedAccounts.delete(account.id);
      removed = true;
    } catch (error) {
      try {
        await composio.connectedAccounts.disable(account.id);
        removed = true;
      } catch (innerError) {
        throw new Error(`Could not disconnect ${provider.name}. Please try again.`);
      }
    }
  }

  return removed;
}
