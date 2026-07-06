import { FastifyInstance } from 'fastify';
import { prisma } from '../prisma.js';
import { Prisma } from '../../generated/prisma/client';
import crypto from 'crypto';
import { check_sessionId } from '../back.js';
import {
  AiTool,
  CreateToolBody,
  ToolParams,
  ToolQuery
} from './apiTypes.js';
import {
  validateCreateToolBody,
  validateUpdateToolBody
} from './apiValidation.js';
import { getApiFromRequest, hashApiKey } from './apiAuth.js';
import { registerApiDocs } from './apiDocs.js';
import { registerApiExportImport } from './apiExportImport.js';

export function api_manager(app: FastifyInstance) {
  registerApiDocs(app);
  registerApiExportImport(app);

  // Generate a public API key for the currently logged-in user.
  app.post('/back/api-key', {
    preHandler: check_sessionId
  }, async (req, rep) => {
    const xId = req.headers['x-id']
    if (xId !== 'front')
      return rep.status(403).send({ error: "wrong header" })
    const { sessionId } = req.user as { sessionId: string }

    const user = await prisma.user.findFirst({
      where: {
        sessionId: sessionId
      }
    })
    if (!user)
      return rep.status(404).send({ error: "user not found"})

    const key = crypto.randomBytes(32).toString("hex")
    const hashedApiKey = hashApiKey(key)

    await prisma.$transaction(async (tx) => {
        await tx.api.deleteMany({
            where: {
                userId: user.id
            }
        })

        await tx.api.create({
            data: {
                apikey: hashedApiKey,
                userId: user.id
            }
        })
    })

    return rep.status(201).send({
      message: "success",
      apikey: key
    })
  })

  // List official AI tools and the current user's personal tools,
  // with filters and pagination.
  app.get('/api/ai/tools', async (req, rep) => {
    try {
      const api = await getApiFromRequest(req, rep)
      if (!api)
        return;

      const userTools = await prisma.userApiTool.findMany({
        where: {
          userId: api.userId,
          deleted: false
        }
      })

      const query = req.query as ToolQuery;

      const data = await prisma.data.findUnique({
        where: {
          type: "ai.dataset.ang"
        }
      })

      if (!data)
        return rep.status(404).send({ error: "AI data not found" })

      const tools = data.metadata as AiTool[]
      const personalTools = userTools.map((tool) => tool.metadata as AiTool)
      const allTools = [...tools, ...personalTools]
      const category = query.category?.toLowerCase()
      const limit = Number(query.limit ?? 50)
      const offset = Number(query.offset ?? 0)

      if (!Number.isInteger(limit) || limit < 1)
        return rep.status(400).send({ error: "Invalid limit" })

      if (limit > 100)
        return rep.status(400).send({ error: "Limit too high" })

      if (!Number.isInteger(offset) || offset < 0)
        return rep.status(400).send({ error: "Invalid offset" })

      const filteredTools = allTools.filter((tool) => {
        if (
          category
          && !tool.categories?.some((item) => item.toLowerCase() === category)
        )
          return false;

        if (query.search) {
          const search = query.search.toLowerCase()

          return String(tool.slug ?? "").toLowerCase().includes(search)
            || String(tool.name ?? "").toLowerCase().includes(search)
            || String(tool.provider ?? "").toLowerCase().includes(search)
            || String(tool.shortDescription ?? "")
              .toLowerCase()
              .includes(search);
        }

        return true;
      })
      const paginatedTools = filteredTools.slice(offset, offset + limit)

      return rep.status(200).send({
        message: "success",
        data: paginatedTools,
        pagination: {
          total: filteredTools.length,
          limit,
          offset
        }
      })
    }
    catch (e) {
      console.log("ERROR: ", e)
      return rep.status(500).send({ error: "Internal server error" })
    }
  })

  // Get one official or personal AI tool by slug.
  app.get('/api/ai/tools/:slug', async (req, rep) => {
    try {
      const api = await getApiFromRequest(req, rep)
      if (!api)
        return;

      const params = req.params as ToolParams

      const personalTool = await prisma.userApiTool.findFirst({
        where: {
          userId: api.userId,
          slug: params.slug,
          deleted: false
        }
      })

      if (personalTool) {
        return rep.status(200).send({
          message: "success",
          data: personalTool.metadata
        })
      }

      const data = await prisma.data.findUnique({
        where: {
          type: "ai.dataset.ang"
        }
      })
      if (!data)
        return rep.status(404).send({ error: "AI data not found" })

      const tools = data.metadata as AiTool[]
      const tool = tools.find((item) => item.slug === params.slug)

      if (!tool)
        return rep.status(404).send({ error: "Tool not found" })

      return rep.status(200).send({
        message: "success",
        data: tool
      })
    }
    catch (e) {
      console.log("ERROR: ", e)
      return rep.status(500).send({ error: "Internal server error" })
    }
  })

  // Create a personal AI tool linked to the owner of the API key.
  app.post('/api/ai/tools', async (req, rep) => {
    try {
      const api = await getApiFromRequest(req, rep)
      if (!api)
        return;

      const body = req.body as CreateToolBody
      const validationError = validateCreateToolBody(body)
      if (validationError)
        return rep.status(400).send({ error: validationError })

      const createdTool = await prisma.userApiTool.create({
        data: {
          userId: api.userId,
          slug: body.slug,
          metadata: body
        }
      })
      return rep.status(201).send({
        message: "success",
        data: createdTool.metadata
      })
    }
    catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError
        && e.code === 'P2002'
      )
        return rep.status(409).send({ error: "Tool already exists" })
      console.log("ERROR: ", e)
      return rep.status(500).send({ error: "Internal server error"})
    }
  })

  // Update only a personal AI tool owned by the API key user.
  app.put('/api/ai/tools/:slug', async (req, rep) => {
    try {
      const api = await getApiFromRequest(req, rep)
      if (!api)
        return;

      const params = req.params as ToolParams
      const body = req.body as AiTool
      const validationError = validateUpdateToolBody(body)
      if (validationError)
        return rep.status(400).send({ error: validationError })

      const existingTool = await prisma.userApiTool.findFirst({
        where: {
          userId: api.userId,
          slug: params.slug,
          deleted: false
        }
      })
      if (!existingTool)
        return rep.status(404).send({ error: "Tool not found"})

      const updatedMetadata = {
        ...(existingTool.metadata as AiTool),
        ...body,
        slug: params.slug
      }

      const updatedTool = await prisma.userApiTool.update({
        where: {
          id: existingTool.id
        },
        data: {
          metadata: updatedMetadata
        }
      })
      return rep.status(200).send({
        message: "success",
        data: updatedTool.metadata
      })
    }
    catch (e) {
      console.log("ERROR: ", e)
      return rep.status(500).send({ error: "Internal server error" })
    }
  })

  // Soft delete a personal AI tool so official site data is never modified.
  app.delete('/api/ai/tools/:slug', async (req, rep) => {
    try {
      const api = await getApiFromRequest(req, rep)
      if (!api)
        return;

      const params = req.params as ToolParams

      const existingTool = await prisma.userApiTool.findFirst({
        where: {
          userId: api.userId,
          slug: params.slug,
          deleted: false
        }
      })
      if (!existingTool)
        return rep.status(404).send({ error: "Tool not found" })

      await prisma.userApiTool.update({
        where: {
          id: existingTool.id
        },
        data: {
          deleted: true
        }
      })
      return rep.status(200).send({
        message: "success",
        deleted: params.slug
      })
    }
    catch (e) {
      console.log("ERROR: ", e)
      return rep.status(500).send({ error: "Internal server error" })
    }
  })
}
