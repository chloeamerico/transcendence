import { FastifyInstance } from 'fastify';
import * as Types from '../interfaces.js';
import { prisma } from '../prisma.js';
import { Prisma } from '../../generated/prisma/client';
import {check_sessionId } from '../back.js'

export default async function courses(app:FastifyInstance) {
    app.post('/back/update_cursusId', {
        preHandler:check_sessionId
    }, async (req, rep) => {
        const xId = req.headers['x-id']
        if (xId !== 'front')
            return rep.status(400).send({ error: "Wrong Header" })
        try {
            const { sessionId, authType } = req.user as { sessionId:string, authType:string };
            if (authType === 'any')
                return rep.status(200).send({ message: "success" })
            const body = req.body as { cursusId:number }
            console.log("sessionId")
            const user = await prisma.user.findFirst({
                where: {
                    sessionId: sessionId
                }
            })
            if (!user)
                return rep.status(500).send({ error: "Internal Server Error"})
            if (user.cursusId < body.cursusId) {
                const new_cursusId = await prisma.user.updateMany({
                    where: { sessionId: sessionId },
                    data: { cursusId: body.cursusId }
                })
                if (!new_cursusId)
                    return rep.status(401).send({ error: "not found" })
                console.log("INSIDE: ", body.cursusId)
                return rep.status(201).send({ message: "success", newId: body.cursusId })
            }
            console.log("OUTSIDE: ", user.cursusId)
            return rep.status(201).send({ message: "success", newId: user.cursusId })
        } catch (e) {
            console.log("ERROR: ", e)
            return rep.status(500).send({ error: "Internal Server Error" })
        }
    })
}