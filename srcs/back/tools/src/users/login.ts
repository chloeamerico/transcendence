import { FastifyInstance } from 'fastify';
import * as Types from '../interfaces.js';
import { prisma } from '../prisma.js';
import { Prisma } from '../../generated/prisma/client';
import cookie from '@fastify/cookie'
import { v4 as uuidv4 } from 'uuid';
import { check_sessionId } from '../back.js'
import { checkPassword } from './password.js'

export async function login(app: FastifyInstance) {
    app.post('/back/login', async (request, reply) => {
        const xId = request.headers['x-id'];
        if (xId !== 'front')
            return reply.status(400).send({ error: 'Wrong Header'});
        const data = request.body as Types.UserData;
        console.log("Login request received");
        if (!data || !data.email || !data.password)
            return reply.status(400).send({ error: 'Données manquantes' })
        try {
            const sessionId = uuidv4();
            const user = await prisma.user.findUnique({
                where: {
                    email: data.email
                }
            })
            if (!user)
                return reply.status(401).send({ error: "email doesn't exist" })
            if (!checkPassword(data.password, user.password ?? ""))
                return reply.status(401).send({ error: "wrong password" })
            const token = app.jwt.sign({ sessionId: sessionId, authType: 'form' })
            reply.setCookie('sessionId', token, {
                path: '/',
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                maxAge: 60 * 60 * 24
            })
            await prisma.user.update({
                where: { email: data.email },
                data: { sessionId: sessionId }
            })
            return reply.status(200).send({ message: "success", profile: user })
        }
        catch (err) {
            console.log("Error: ", err);
            return reply.status(500).send({ error: "Internal server error"})
        }
    })
    app.get('/back/logout', {
        preHandler:check_sessionId
    }, async (req, reply) => {
        const xId = req.headers['x-id'];
        console.log("")
        if (xId !== 'front')
            return reply.status(400).send({ error: 'Wrong Header'});
        const { authType } = req.user as { authType: string }
        reply.clearCookie('sessionId', {
            path: '/',
            httpOnly: true,
            secure: true,
            sameSite: authType === 'form' ? 'strict' : 'lax'
        });
        return reply.status(200).send({ message: "success" })
    })
}
