import { FastifyInstance } from 'fastify';
import * as Types from '../interfaces.js';
import { nanoid } from 'nanoid';
import { prisma } from '../prisma.js';
import { Prisma } from '../../generated/prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { check_sessionId } from '../back.js';
import { hashPassword } from './password.js'

export async function userManager(app: FastifyInstance) {
  app.get('/back/getUsersData/', async (request, reply) => {
    const xId = request.headers['x-id'];
    if (xId != 'front')
        return reply.status(400).send({ error: 'Wrong Header'})
    try {
      const data = await prisma.user.findMany();
      console.log("User data requested");
      return reply.code(200).send(data);
    }
    catch (err) {
      console.log("Error: ", err);
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        console.log("Error: ", err);
      }
      return reply.code(500).send({message: "Internal Server Error"});
    }
  });

  app.post('/back/addUser/', async (request, reply) => {
    const xId = request.headers['x-id'];
    if (xId != 'front')
        return reply.status(400).send({ error: 'Wrong Header'})
    const data = request.body as Types.UserData;
    if (!data || !data.type)
      return reply.status(400).send({ error: 'Données manquantes'})
    else if (data.type === 'form'){
      if (!data.email || !data.password || !data.firstname || !data.lastname) {
        return reply.status(400).send({ error: 'Données manquantes' })
      }
      if (data.firstname.length > 15)
    return reply.status(400).send({ error: 'Firstname too long' })

      if (data.lastname.length > 15)
        return reply.status(400).send({ error: 'Lastname too long' })
    
      if (data.email.length > 40)
        return reply.status(400).send({ error: 'Email too long' })
      try {
        const sessionId = uuidv4();
        console.log("Signup request received");
        const sub = nanoid();
        const hash = hashPassword(data.password)
        const user = await prisma.user.create({
          data: {
            first_name: data.firstname,
            last_name: data.lastname,
            email:    data.email,
            password: hash,
            type:     data.type,
            sub:      sub,
            sessionId: sessionId
          }
        })
        const token = app.jwt.sign({ sessionId: sessionId, authType: 'form' })
        reply.setCookie('sessionId', token, {
            path: '/',
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 60 * 60 * 24
        })
        return reply.status(200).send({ message: "success", profile: user })
      }
      catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError) {
          if (err.code === 'P2002') {
            const driver = err.meta?.driverAdapterError as any;
            const message = driver?.cause?.constraint?.index as string;
            if (message.includes('email'))
              return reply.status(409).send({ error: "email already exist" })
            // if (message.includes('username'))
            //   return reply.status(409).send({ error: "username already exist" })
          }
        }
        return reply.status(500).send({ error: 'internal server error' })
      }
    }
  })
  app.get('/back/isConnected', {
    preHandler: check_sessionId
  }, async (req, rep) => {
    const xId = req.headers['x-id'];
      if (xId !== 'front')
        return rep.status(400).send({ error: 'Wrong Header'});
      try {
        const { sessionId } = req.user as { sessionId:string }
        const user = await prisma.user.findFirst({
            where: { sessionId: sessionId }
        })
        const { authType } = req.user as { authType: string }
        if (!user) 
          return rep.status(401).send({ error: "unauthorized" })
        console.log("Authenticated user loaded")
        return rep.status(200).send({ message: "success", profile: user })
      } catch (e) {
        console.log("ERROR: ", e);
        return rep.status(500).send({ error: "Internal Server Error" })
      }
  })
  app.get('/back/profile', {
    preHandler: check_sessionId
    }, async (req, rep) => {
      const xId = req.headers['x-id'];
      if (xId !== 'front')
          return rep.status(400).send({ error: 'Wrong Header'});
      try {
          const { sessionId } = req.user as { sessionId:string }
          const user = await prisma.user.findFirst({
              where: { sessionId: sessionId },
              include: {
                apis: true
              }
          })
          const { authType } = req.user as { authType: string }
          if (!user) {
              rep.clearCookie('sessionId', {
                path: '/',
                httpOnly: true,
                secure: true,
                sameSite: authType === 'form' ? 'strict' : 'lax'
              });
              return rep.status(401).send({ error: "unauthorized" })
          }
          console.log("Authenticated user loaded");
          const formatted = {
            ...user,
            apis: user.apis.map(a => a.apikey)
          }
          return rep.status(200).send({ message: "success", profile: user })
      } catch (e) {
          console.log("ERROR: ", e);
          return rep.status(500).send({ error: "Internal Server Error" })
      }
    })
  app.get('/back/random_sessionId', async (req, rep) => {
    const xId = req.headers['x-id'];
    if (xId !== 'front')
      return rep.status(400).send({ error: 'Wrong Header'});
    try {
      const sessionId = uuidv4()
      const token = app.jwt.sign({ sessionId: sessionId, authType: 'any' })
      rep.setCookie('sessionId', token, {
          path: '/',
          httpOnly: true,
          secure: true,
          sameSite: 'strict',
          maxAge: 60 * 60 * 24
      })
      return rep.status(200).send({ message: "success" })
    }
    catch(e) {
      console.log("ERROR: ", e)
      return rep.status(500).send({ error: "Internal Server Error" })
    }
  })
  app.post('/back/update_user', {
    preHandler: check_sessionId
  }, async (req, rep) => {
    const xId = req.headers["x-id"]
    if (xId !== 'front')
      return rep.status(400).send({ error: 'Wrong Header'});
    const { sessionId } = req.user as { sessionId: string }
    const body = req.body as { email:string, first_name:string, last_name:string, password:string}
    try {
      console.log("User update request received")
      const user = await prisma.user.findFirst({
        where: {sessionId:sessionId}
      });
      if (!user)
        return rep.status(404).send({ error: "User not found" })
      let newUser;
      if (!body.password) {
        newUser = await prisma.user.update({
          where: { id:user.id },
          data: {email: body.email, first_name: body.first_name, last_name:body.last_name}
        })
      }
      else {
        const newpswd = hashPassword(body.password)
        newUser = await prisma.user.update({
          where: { id:user.id },
          data: {email: body.email, first_name: body.first_name, last_name:body.last_name, password:newpswd }
        })
      }
      if (!user)
        return rep.status(404).send({ error: "no user found" })
      return rep.status(201).send({ message: "success" })
    } catch(e) {
      console.log("ERROR: ", e)
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        const driver = e.meta?.driverAdapterError as any;
        const message = driver?.cause?.constraint?.index as string;
        if (message.includes('email')) {
          console.log("EMAIL ALREADY EXIST")
          return rep.status(409).send({ error: "email already exist" })
        }
      }
      return rep.status(500).send({ error: "Internal Server Error" })
    }
  }
  )
  app.post('/back/update_langID', {
    preHandler: check_sessionId
  }, async (req, rep) => {
    const xId = req.headers["x-id"]
    if (xId !== 'front')
      return rep.status(400).send({ error: 'Wrong Header'});
    try {
      const body = req.body as { langId:number }
      const { sessionId } = req.user as { sessionId:string }
      const user = await prisma.user.findFirst({
          where: { sessionId: sessionId }
      })
      if (!user)
        return rep.status(404).send({ error: "User not found"})
      await prisma.user.updateMany({
        where: { sessionId: sessionId},
          data: { langId: body.langId}
      })
      console.log("LANG UPDATED TO: ", body.langId)
      return rep.status(201).send({ message:"success" })
    } catch(e) {
      console.log("ERROR: ", e);
      return rep.status(500).send({ error: "Internal Server Error"} )
    }
  })
  app.post('/back/delete_user', {
    preHandler: check_sessionId
  }, async (req, rep) => {
    const xId = req.headers["x-id"]
    if (xId !== 'front')
      return rep.status(400).send({ error: 'Wrong Header'});
    try {
      const { sessionId } = req.user as { sessionId:string }
      const user = await prisma.user.findFirst({
        where: {sessionId:sessionId}
      })
      if (!user)
        return rep.status(404).send({ error: "User not found" })
      await prisma.llm_chats.deleteMany({
        where: {userId: user.id}
      })
      await prisma.api.deleteMany({
        where: {userId: user.id}
      })
      await prisma.userApiTool.deleteMany({
        where: {userId: user.id}
      })
      await prisma.gdprRequest.deleteMany({
        where: {userId: user.id}
      })
      await prisma.user.deleteMany({
        where: {sessionId:sessionId}
      })
      return rep.status(200).send({ message: "success" })
    } catch (e) {
      console.log("ERROR: ", e);
      return rep.status(500).send({ error: "Internal Server Error" })
    }
  })
}
