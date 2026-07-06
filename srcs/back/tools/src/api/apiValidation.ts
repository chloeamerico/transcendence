import { AiTool } from './apiTypes.js';

function isValidSlug(value: unknown): value is string {
  return typeof value === "string"
    && value.length > 0
    && /^[a-z0-9-]+$/.test(value);
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === "string";
}

function isOptionalStringArray(value: unknown): boolean {
  return value === undefined
    || (Array.isArray(value)
    && value.every((item) => typeof item === "string")
  );
}

export function validateCreateToolBody(body: unknown): string | null {
  if (!body || typeof body !== "object")
    return "Invalid body";

  const tool = body as AiTool;

  if (!isValidSlug(tool.slug))
    return "Invalid slug";

  if (!isOptionalString(tool.name))
    return "Invalid name";

  if (!isOptionalString(tool.provider))
    return "Invalid provider";

  if (!isOptionalString(tool.shortDescription))
    return "Invalid shortDescription";

  if (!isOptionalStringArray(tool.categories))
    return "Invalid categories";

  return null;
}

export function validateUpdateToolBody(body: unknown): string | null {
  if (!body || typeof body !== "object")
    return "Invalid body";

  const tool = body as AiTool;

  if (tool.slug !== undefined)
    return "Slug cannot be updated";

  if (!isOptionalString(tool.name))
    return "Invalid name";

  if (!isOptionalString(tool.provider))
    return "Invalid provider";

  if (!isOptionalString(tool.shortDescription))
    return "Invalid shortDescription";

  if (!isOptionalStringArray(tool.categories))
    return "Invalid categories";

  return null;
}