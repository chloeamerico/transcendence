import { FastifyInstance } from 'fastify';
import { Prisma } from '../../generated/prisma/client';
import { prisma } from '../prisma.js';
import { getApiFromRequest } from './apiAuth.js';
import { AiTool, ExportQuery, ImportToolsBody } from './apiTypes.js';
import { validateCreateToolBody } from './apiValidation.js';

function escapeCsv(value: unknown): string {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function toolsToCsv(tools: AiTool[]): string {
  const headers = [
    "slug",
    "name",
    "provider",
    "shortDescription",
    "categories"
  ];

  const rows = tools.map((tool) => [
    tool.slug,
    tool.name,
    tool.provider,
    tool.shortDescription,
    tool.categories?.join("|") ?? ""
  ]);

  return [
    headers.join(","),
    ...rows.map((row) => row.map(escapeCsv).join(","))
  ].join("\n");
}

function escapeXml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toolsToXml(tools: AiTool[]): string {
  const items = tools.map((tool) => {
    const categories = (tool.categories ?? [])
      .map((category) => `      <category>${escapeXml(category)}</category>`)
      .join("\n");

    return `  <tool>
    <slug>${escapeXml(tool.slug)}</slug>
    <name>${escapeXml(tool.name)}</name>
    <provider>${escapeXml(tool.provider)}</provider>
    <shortDescription>${escapeXml(tool.shortDescription)}</shortDescription>
    <categories>
${categories}
    </categories>
  </tool>`;
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<tools>
${items}
</tools>`;
}

export function registerApiExportImport(app: FastifyInstance) {
  app.get('/api/ai/tools/export', async (req, rep) => {
    try {
      const api = await getApiFromRequest(req, rep)
      if (!api)
        return;

      const query = req.query as ExportQuery
      const format = String(query.format ?? "json").toLowerCase()

      const userTools = await prisma.userApiTool.findMany({
        where: {
          userId: api.userId,
          deleted: false
        }
      })

      const tools = userTools.map((tool) => tool.metadata as AiTool)

      if (format === "json") {
        return rep.status(200).send({
          message: "success",
          format: "json",
          count: tools.length,
          data: tools
        })
      }

      if (format === "csv") {
        return rep
          .type("text/csv")
          .status(200)
          .send(toolsToCsv(tools))
      }

      if (format === "xml") {
        return rep
          .type("application/xml")
          .status(200)
          .send(toolsToXml(tools))
      }

      return rep.status(400).send({ error: "Unsupported export format" })
    }
    catch (e) {
      console.log("ERROR: ", e)
      return rep.status(500).send({ error: "Internal server error" })
    }
  })

  app.post('/api/ai/tools/import', async (req, rep) => {
    try {
      const api = await getApiFromRequest(req, rep)
      if (!api)
        return;

      const body = req.body as ImportToolsBody
      if (!body || !Array.isArray(body.tools))
        return rep.status(400).send({ error: "Invalid import body" })

      if (body.tools.length === 0)
        return rep.status(400).send({ error: "Import list is empty" })

      if (body.tools.length > 100)
        return rep.status(400).send({ error: "Import limit is 100 tools" })

      const result = {
        created: 0,
        skipped: 0,
        errors: [] as { index: number; slug?: string; error: string }[]
      }

      for (let i = 0; i < body.tools.length; i++) {
        const tool = body.tools[i]
        const validationError = validateCreateToolBody(tool)

        if (validationError) {
          result.errors.push({
            index: i,
            slug: tool?.slug,
            error: validationError
          })
          continue;
        }

        try {
          await prisma.userApiTool.create({
            data: {
              userId: api.userId,
              slug: tool.slug,
              metadata: tool
            }
          })

          result.created += 1
        }
        catch (e) {
          if (
            e instanceof Prisma.PrismaClientKnownRequestError
            && e.code === 'P2002'
          ) {
            result.skipped += 1
            result.errors.push({
              index: i,
              slug: tool.slug,
              error: "Tool already exists"
            })
            continue;
          }

          throw e;
        }
      }
      return rep.status(200).send({
        message: result.created > 0 && result.errors.length > 0
          ? "partial_success"
          : result.errors.length > 0
            ? "failed"
            : "success",
        ...result
      })
    }
    catch (e) {
      console.log("ERROR: ", e)
      return rep.status(500).send({ error: "Internal server error" })
    }
  })
}
