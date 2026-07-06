import { FastifyInstance } from 'fastify';
import * as Types from '../interfaces.js';
import { prisma } from '../prisma.js';
import { Prisma } from '../../generated/prisma/client';
import { v4 as uuidv4 } from 'uuid'; 
import { send, title } from 'node:process';
import { connect } from 'node:http2';
import { readFile } from 'node:fs';
import { chatgpt_call } from './api_call.js';
import { time } from 'node:console';
import { check_sessionId } from '../back.js';
import { chatgpt_call_stream } from './api_call.js'

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function chats_manager(app: FastifyInstance, VData: Types.VaultData) {
	//la route pour quand je veut creer un nouveau chat et pour quand j ecris un messages et que aucun chant est selected
	app.post('/back/create_llm_chat', {
		preHandler: check_sessionId
	}, async (req, rep) => {
		const xId = req.headers["x-id"];
		if (xId !== 'front')
			return rep.status(400).send({ error: "Wrong Header" })
		try {
			const { sessionId, authType } = req.user as { sessionId:string, authType:string };
			//dans le cas ou l utilisateur n est pas connecte
			if (authType === 'any') {
				console.log("Anonymous chat request received");
				const chats = await prisma.llm_chats.findMany({
					where: {
						type_id: sessionId
					}
				})
				console.log("Anonymous chat count checked");
				if (chats.length !== 0)
    				return rep.status(401).send({ error: "unauthorized to create many chats" })
				const random_chat = await prisma.llm_chats.create({
					data: {
						title:"New Conversation",
						type_id: sessionId
					}
				})
				return rep.status(200).send({ message: "success", title:"New Conversation", convId:random_chat.id})
			}
			const user = await prisma.user.findFirst({
				where: {
					sessionId: sessionId
				}
			})
			if (!user)
				return rep.status(404).send({ error: "user not found" })

			const title:string = "New Conversation"

			const chat = await prisma.llm_chats.create({
				data: {
					title: title,
					user: {
						connect: {
							id: user.id
						}
					}
				}
			})
			return rep.status(200).send({ message: "success", title: title, convId: chat.id })
		} catch (e) {
			console.log("ERROR: ", e);
			return rep.status(500).send({ error: "Internal Server Error"})
		}
	})

	//la route pour quand j ecris un message sur un chat deja selected
	// app.post('/back/update_llm_chats', {
	// 	preHandler: check_sessionId
	// }, async (req, rep) => {
	// 	const xId = req.headers["x-id"];
	// 	if (xId !== 'front')
	// 		return rep.status(400).send({ error: "Wrong Header" })
	// 	try {
	// 		const body = req.body as { message:string, convId:number }
	// 		const { sessionId, authType } = req.user as { sessionId:string, authType:string }
	// 		//dans le cas ou l utilisateur n est pas connecte
	// 		if (authType === 'any') {
	// 			const random_chat = await prisma.llm_chats.findFirst({
	// 				where: {
	// 					id: body.convId,
	// 				},
	// 				include: {
	// 					messages: true
	// 				}
	// 			})
	// 			if (!random_chat)
	// 				return rep.status(404).send({ error: "chat not found" })
	// 			const formatted = random_chat.messages.map((m) => ({
    //     			role: m.role,
    //     			content: m.message,
    //   			}))
	// 			const d = await chatgpt_call(VData, formatted, {role:"user", content: body.message})
    //     		if (d.error)
    //     		  throw new Error(d.error.message);
	// 			const response = d.choices[0].message.content
	// 			// const response = "comment je peux vous aider"
	// 			// await sleep(3000);
	// 			await prisma.message.create({
	// 				data: {
	// 					message: body.message,
	// 					role: "user",
	// 					chatId: random_chat.id,
	// 				},
	// 			});

	// 			await prisma.message.create({
	// 				data: {
	// 					message: response,
	// 					role: "system",
	// 					chatId: random_chat.id,
	// 				},
	// 			});
	// 			return rep.status(200).send({ message: "success", response: response })
	// 		}
	// 		const chat = await prisma.llm_chats.findFirst({
	// 			where: {
	// 				id: body.convId,
	// 				user: {
	// 					sessionId: sessionId
	// 				}
	// 			},
	// 			include: {
	// 				messages: true
	// 			}
	// 		})
	// 		if (!chat)
	// 			return rep.status(404).send({ error: "chat not found" })
    //   		const formatted = chat.messages.map((m) => ({
    //     		role: m.role,
    //     		content: m.message,
    //   		}))
	// 		const d = await chatgpt_call(VData, formatted, {role:"user", content: body.message})
    //     	if (d.error)
    //     	  throw new Error(d.error.message);
	// 		const response = d.choices[0].message.content
	// 		// const response = "comment je peut vous aider"
	// 		// await sleep(3000)
	// 		await prisma.message.create({
	// 			data: {
	// 				message: body.message,
	// 				role: "user",
	// 				chatId: chat.id,
	// 			},
	// 		});

	// 		await prisma.message.create({
	// 			data: {
	// 				message: response,
	// 				role: "system",
	// 				chatId: chat.id,
	// 			},
	// 		});
	// 		// return rep.status(400).send({ message: "success", response: response, title: title, convId: chat.id })
	// 		return rep.status(200).send({ message: "success", response: response })
	// 	} catch (e) {
	// 		console.log("ERROR: ", e)
	// 		return rep.status(500).send({ error: "Internal Server Error" })
	// 	}
	// })
	app.post('/back/update_llm_chats', {
    	preHandler: check_sessionId
	}, async (req, rep) => {
		const xId = req.headers["x-id"];
		if (xId !== 'front')
			return rep.status(400).send({ error: "Wrong Header" });

		try {
			const body = req.body as { message: string, convId: number };
			const { sessionId, authType } = req.user as { sessionId: string, authType: string };

			// --- Fetch chat from DB (same logic, just extracted) ---
			let chat;
			if (authType === 'any') {
				chat = await prisma.llm_chats.findFirst({
					where: { id: body.convId },
					include: { messages: true }
				});
			} else {
				chat = await prisma.llm_chats.findFirst({
					where: { id: body.convId, user: { sessionId } },
					include: { messages: true }
				});
			}
			if (!chat)
				return rep.status(404).send({ error: "chat not found" });

			const formatted = chat.messages.map((m) => ({
				role: m.role,
				content: m.message,
			}));

			// --- Get upstream stream ---
			const upstreamStream = await chatgpt_call_stream(VData, formatted, {
				role: "user",
				content: body.message
			});

			// --- Set SSE headers ---
			rep.raw.writeHead(200, {
				'Content-Type': 'text/event-stream',
				'Cache-Control': 'no-cache',
				'Connection': 'keep-alive',
				'X-Accel-Buffering': 'no',
			});

			// --- Stream to client, accumulate full response ---
			const reader = upstreamStream.getReader();
			const decoder = new TextDecoder();
			let fullResponse = '';

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;

				const chunk = decoder.decode(value, { stream: true });

				// Forward raw SSE chunk to client immediately
				rep.raw.write(chunk);

				// Accumulate the actual text tokens for DB save
				for (const line of chunk.split('\n')) {
					if (!line.startsWith('data: ')) continue;
					const data = line.slice(6).trim();
					if (data === '[DONE]') continue;
					try {
						const json = JSON.parse(data);
						const token = json.choices?.[0]?.delta?.content;
						if (token) fullResponse += token;
					} catch {}
				}
			}

			// --- Save to DB after stream completes ---
			await prisma.message.create({
				data: { message: body.message, role: "user", chatId: chat.id }
			});
			await prisma.message.create({
				data: { message: fullResponse, role: "system", chatId: chat.id }
			});

			rep.raw.end();

		} catch (e) {
			console.log("ERROR: ", e);
			// If headers not sent yet, send JSON error — otherwise close stream
			if (!rep.raw.headersSent) {
				return rep.status(500).send({ error: "Internal Server Error" });
			}
			rep.raw.write(`data: [ERROR]\n\n`);
			rep.raw.end();
		}
	});
}   
