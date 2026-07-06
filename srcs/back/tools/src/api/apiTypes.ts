// Types used to describe the public API inputs and AI tool data.
export type ToolQuery = {
  search?: string;
  category?: string;
  limit?: string;
  offset?: string;
}

export type ExportQuery = {
  format?: string;
}

export type AiTool = {
  id?: string;
  name?: string;
  slug?: string;
  provider?: string;
  shortDescription?: string;
  categories?: string[];
}

export type CreateToolBody = AiTool & {
  slug: string;
}

export type ImportToolsBody = {
  tools?: CreateToolBody[];
}

export type ToolParams = {
  slug: string;
}