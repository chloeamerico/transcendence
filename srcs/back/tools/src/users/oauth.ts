import { FastifyInstance } from 'fastify';
import * as Types from '../interfaces.js';
import { prisma } from '../prisma.js';
import { v4 as uuidv4 } from 'uuid'
import { Prisma } from '../../generated/prisma/client';
import cookie from '@fastify/cookie';
import { getDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';

export async function oauthManager (app: FastifyInstance, VData: Types.VaultData) {
    app.get('/back/google_userid', async (request, reply) => {
        const xId = request.headers['x-id'];
        if (xId !== 'front')
            return reply.status(400).send({ error: 'Wrong Header'})
        return reply.status(200).send({ message: 'success', google_userid: VData.google_userid, google_redirect: "https://localhost:8083/back/oauth/google/callback"});
    })
    app.get('/back/github_userid', async(request, reply) => {
        const xId = request.headers['x-id'];
        if (xId !== 'front')
            return reply.status(400).send({error:'Wrong Header'})
        return reply.status(200).send({message: 'success', github_userid:VData.github_clientid, github_redirecturi: 'https://localhost:8083/back/oauth/github/callback'});
    })
    app.get('/back/42_userid', async(request, reply) => {
        const xId = request.headers['x-id'];
        if (xId !== 'front')
            return reply.status(400).send({error:'Wrong Header'})
        return reply.status(200).send({message: 'success', fourty2_userid: VData.fourty2_clientid, fourty2_redirect: 'https://localhost:8083/back/oauth/42/callback'})
    })

    app.get('/back/oauth/google/callback', async (request, reply) => {
        const {code} = request.query as {code:string}
        try {
            const params = new URLSearchParams({
                code: code,
                client_id: VData.google_userid,
                client_secret: VData.google_clientsecret,
                redirect_uri: "https://localhost:8083/back/oauth/google/callback",
                grant_type: "authorization_code"
            });
            const res = await fetch("https://oauth2.googleapis.com/token", {
                method: "POST",
                body: params
            })
            if (!res.ok) throw new Error(`HTTP Error ${res.status}`)
            const {access_token} = await res.json() as {access_token:string};
            const res1 = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${access_token}`
                }
            })
            if (!res1.ok) throw new Error(`HTTP Error ${res1.status}`)
            const {sub, email, given_name, family_name} = await res1.json() as {sub:string, email:string, given_name?: string, family_name?: string};
            console.log("Google Oauth profile received");
            const sessionId = uuidv4();
            const user = await prisma.user.findUnique({
                where: {
                    email: email
                }
            })
            if (!user) {
                await prisma.user.create({
                    data: {
                        email: email,
                        sub: sub,
                        type: 'google',
                        first_name: given_name,
                        last_name: family_name,
                        sessionId: sessionId
                    }
                })
            }
            else {
                await prisma.user.update({
                    where: { email: email },
                    data: { sessionId: sessionId },
                })
            }
            if (user && user.type !== 'google')
                return reply.redirect('https://localhost:8083/?google=failure')
            const token = app.jwt.sign({ sessionId: sessionId, authType: 'google' })
            reply.setCookie('sessionId', token, {
                path: '/',
                httpOnly: true,
                secure: true,
                sameSite: 'lax',
                maxAge: 60 * 60 * 24
            })
            return reply.redirect("https://localhost:8083/?google=success")
        } catch (err) {
            console.log("Error: ", err);
            return reply.redirect('https://localhost:8083/?google=failure')
        }
    })

    app.get('/back/oauth/github/callback', async (request, reply) => {
        const {code} = request.query as {code:string}
        try {
            const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
                method: 'POST',
                headers: {'Accept': 'application/json', 'Content-Type':'application/json'},
                body: JSON.stringify({
                    client_id: VData.github_clientid,
                    client_secret: VData.github_clientsecret,
                    code,
                }),
            })
            const tokenData = await tokenRes.json() as { access_token: string };
            const userRes = await fetch('https://api.github.com/user', {
              headers: { Authorization: `Bearer ${tokenData.access_token}` },
            });
            const userData = await userRes.json() as { id: number; login: string; name?:string };
            console.log("Github OAuth profile received");

            const emailRes = await fetch('https://api.github.com/user/emails', {
              headers: { Authorization: `Bearer ${tokenData.access_token}` },
            });
            const emails = await emailRes.json() as { email: string; primary: boolean }[];
            const primaryEmail = emails.find(e => e.primary)?.email;
            if (!userData.id || !primaryEmail)
                return reply.redirect('https://localhost:8083/?github=failure');
            const sessionId = uuidv4();
            const user = await prisma.user.findUnique({
                where: {
                    email: primaryEmail
                }
            })
            if (!user) {
                await prisma.user.create({
                    data: {
                        first_name: userData.login,
                        email: primaryEmail,
                        sub: String(userData.id),
                        type: "github",
                        sessionId: sessionId
                    }
                })
            }
            else {
                await prisma.user.update({
                    where: { email: primaryEmail },
                    data: { sessionId: sessionId },
                })
            }
            if (user && user.type !== 'github')
                return reply.redirect('https://localhost:8083/?github=failure')
            const token = app.jwt.sign({ sessionId: sessionId, authType: 'github' })
            reply.setCookie('sessionId', token, {
                path: '/',
                httpOnly: true,
                secure: true,
                sameSite: 'lax',
                maxAge: 60 * 60 * 24
            })
            return reply.redirect("https://localhost:8083/?github=success")
        } catch (err) {
            console.log("ERROR: ")
            console.log(err);
            return reply.redirect('https://localhost:8083/?github=failure');
        }
    })
    app.get('/back/oauth/42/callback', async (request, reply) => {
        const { code } = request.query as {code:string};
        try {
            console.log("42 OAuth callback received")
            const param = new URLSearchParams();
            param.append("grant_type", "authorization_code");
            param.append("client_id", VData.fourty2_clientid);
            param.append("client_secret", VData.fourty2_clientsecret);
            param.append("code", code);
            param.append("redirect_uri", "https://localhost:8083/back/oauth/42/callback");
            const res = await fetch("https://api.intra.42.fr/oauth/token",{
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: param
            })
            if (!res.ok){
                const body = await res.text();
                console.log("42 OAuth token request failed");
                throw new Error(`HTTP Error ${res.status}`);
            }
            const {access_token} = await res.json() as {access_token:string};
            const res1 = await fetch("https://api.intra.42.fr/v2/me", {
                headers: {
                    Authorization: `Bearer ${access_token}`
                }
            });
            if (!res1.ok) throw new Error(`HTTP Error1 ${res1.status}`)
            const {email, id, login, first_name, last_name} = await res1.json() as {email:string, id:number, login:string, first_name?: string, last_name?: string};
            if (!email || !id || !first_name || !last_name)
                return reply.redirect("https://localhost:8083/?42=failure")
            console.log("42 OAuth profile received");
            const sessionId = uuidv4();
            const user = await prisma.user.findUnique({
                where: {
                    email: email
                }
            })
            if (!user) {
                await prisma.user.create({
                    data: {
                        first_name: login,
                        email: email,
                        sub: String(id),
                        type: '42',
                        sessionId: sessionId
                    }
                })
            }
            else {
                await prisma.user.update({
                    where: { email: email },
                    data: { sessionId: sessionId },
                })
            }
            console.log("42 OAuth user checked");
            if (user && user.type !== '42')
                return reply.redirect('https://localhost:8083/?42=failure')
            console.log("42 OAuth session created");
            const token = app.jwt.sign({ sessionId: sessionId, authType: '42' })
            reply.setCookie('sessionId', token, {
                path: '/',
                httpOnly: true,
                secure: true,
                sameSite: 'lax',
                maxAge: 60 * 60 * 24
            })
            return reply.redirect('https://localhost:8083/?42=success');
        } catch(err) {
            console.log("ERREURE ")
            console.log(err);
            return reply.redirect('https://localhost:8083/?42=failure');
        }
    })
}
