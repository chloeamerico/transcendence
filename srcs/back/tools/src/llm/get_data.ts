import { FastifyInstance } from 'fastify';
import * as Types from '../interfaces.js';
import { prisma } from '../prisma.js';
import { Prisma } from '../../generated/prisma/client';
import {check_sessionId } from '../back.js'

export async function get_data(app:FastifyInstance) {
  app.get('/back/get_llm_data', {
      preHandler: check_sessionId
    }, async (req, reply) => {
      const xId = req.headers['x-id']
        if (xId !== 'front')
          return reply.status(400).send({ error: "Wrong Header" })
      try {
        const { sessionId, authType } = req.user as { sessionId:string, authType: string }
        if (authType === 'any') {
          console.log("ANY")
          const random_chat = await prisma.llm_chats.findMany({
				  	where: {
				  		type_id: sessionId
				  	},
            include: {
              messages: true
            }
				  })
          if (random_chat.length === 0)
            return reply.status(401).send({ error: "No chat yet"});
          const formatted = random_chat.map((chat) => ({
            id: chat.id,
            title: chat.title,
            messages: chat.messages.map((m) => m.message)
          }))
          return reply.status(200).send({ message: "success",  conv: formatted, type: authType})
        }
        const user = await prisma.user.findFirst({
          where: {
            sessionId: sessionId
          }
        })
        if (!user)
          return reply.status(401).send({ error: "user not found" })
        const data = await prisma.llm_chats.findMany({
          where: {
            userId: user.id
          },
          include: {
            messages: true
          }
        })
        if (!data)
          return reply.status(404).send({ error: "No chats for this user" });
        const formatted = data.map((chat) => ({
          id: chat.id,
          title: chat.title,
          messages: chat.messages.map((m) => m.message),
        }));
        return reply.status(200).send({ message: "success", conv: formatted, type: authType })
      } catch(e) {
        console.log("ERROR: ", e);
        return reply.status(500).send({ error: "Internal Server Error" });
      }
    })
}