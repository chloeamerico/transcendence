import { FastifyInstance } from 'fastify';
import * as Types from '../interfaces.js';
import { prisma } from '../prisma.js';
import { Prisma } from '../../generated/prisma/client';
import { v4 as uuidv4 } from 'uuid'; 
import { send, title } from 'node:process';
import { connect } from 'node:http2';
import { chats_manager } from './manage_chats.js';
import { get_data } from './get_data.js';
import { check_sessionId } from '../back.js';

export async function llm(app: FastifyInstance, VData: Types.VaultData) {
  
  chats_manager(app, VData);
  get_data(app);

  app.post('/back/remove_chat', {
    preHandler: check_sessionId
  }, async (req, rep) => {
    const xId = req.headers["x-id"];
		if (xId !== 'front')
			return rep.status(400).send({ error: "Wrong Header" })
    try {
      const { authType } = req.user as { authType: string }
      if (authType === 'any')
        return rep.status(401).send({ error: "unauthorized" })
      console.log("removing chat")
      const body = req.body as { chatId:number; }
      const deletedChat = await prisma.llm_chats.delete({
        where: {
          id: body.chatId
        }
      })
      return rep.status(200).send({ message: "success" })
    } catch (e) {
      console.log("ERROR: ", e);
      return rep.status(500).send({ error: "Internal Server Error" })
    }
  })

  app.post('/back/change_chat_title', {
    preHandler: check_sessionId
  }, async (req, rep) => {
    const xId = req.headers["x-id"];
		if (xId !== 'front')
			return rep.status(400).send({ error: "Wrong Header" })
    try {
      const body = req.body as { chatId:number; newTitle:string; }
      const { authType, sessionId } = req.user as { authType: string, sessionId:string }
      if (authType === 'any') {
        const chat = await prisma.llm_chats.updateMany({
          where: {
            type_id: sessionId
          },
          data: {
            title: body.newTitle
          }
        })
        if (!chat)
          return rep.status(500).send({ error: "Internal Server Error" })
        return rep.status(200).send({ message: "success" })
      }
      console.log("changing title chat")
      const changedTitle = await prisma.llm_chats.update({
        where: { id: body.chatId },
        data: { title: body.newTitle }
      })
      return rep.status(200).send({ message: "success" })
    } catch (e) {
      console.log("ERROR: ", e);
      return rep.status(500).send({ error: "Internal Server Error" })
    }
  })
}