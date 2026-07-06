import { FastifyInstance } from 'fastify';
import { check_sessionId } from './back.js'
import { Prisma } from '../generated/prisma/client';
import { prisma } from './prisma';
import * as Types from './interfaces';

export async function manageGames(app:FastifyInstance) {
    app.get('/back/get_gameXP', {   
        preHandler:check_sessionId
    }, async (req, rep) => {
        const xId = req.headers['x-id']
        if (xId !== 'front')
          return rep.status(401).send({ error: "Wrong Header" })
        try {
            const { sessionId, authType } = req.user as { sessionId:string, authType: string }
            if (authType === 'any')
                return (rep.status(403).send({ error: "forbidden" }))
            const user = await prisma.user.findMany({
                where: { sessionId:sessionId }
            })
            if (!user) {
                return rep.status(404).send({ error: "not found" })
            }
            return rep.status(200).send({ message:"success" })
        } catch (e) {
            return rep.status(500).send({ error: "Internal Server Error" })
        } 
    })
    app.post('/back/update_gameXP', {
        preHandler: check_sessionId
    }, async (req, rep) => {
        const xId = req.headers['x-id']
        if (xId !== 'front')
          return rep.status(401).send({ error: "Wrong Header" })
        const body = req.body as { earnXP:number }
        try {
            const { sessionId, authType } = req.user as { sessionId:string, authType: string }
            if (authType === 'any')
                return (rep.status(403).send({ error: "forbidden" }))
            const user = await prisma.user.findFirst({
                where: { sessionId:sessionId }
            })
            if (!user) {
                return rep.status(404).send({ error: "not found" })
            }
            const actualXP:number = user.gamesXP
            console.log("user gameXP: ", user.gamesXP, " ", actualXP)
            const newXP = user.gamesXP + body.earnXP
            if (newXP >= 0) {
                await prisma.user.updateMany({
                    where: { sessionId: sessionId },
                    data: { gamesXP:newXP }
                })
            }
            return rep.status(201).send({ message:"success" })
        } catch (e) {
            return rep.status(500).send({ error: "Internal Server Error" })
        } 
    })
}