import { FastifyInstance } from 'fastify';
import * as Types from '../interfaces.js';
import { prisma } from '../prisma.js';
import { Prisma } from '../../generated/prisma/client';

export async function chatgpt_call(VData: Types.VaultData, formatted: Types.chatgpt_msgs[], content: Types.chatgpt_msgs) {
	const api_res = await fetch('https://api.api-hub.ai/v1/chat/completions', {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + VData.apikey_openai,
        },
        body: JSON.stringify({
            model: "openai/gpt-5.4",
            messages: [
                { 
                    role: "system",
                    content: "Tu es un assistant spécialisé dans le référencement des outils d'intelligence artificielle. \
                    Ta mission est d'aider les utilisateurs à découvrir, comprendre et choisir des outils IA. Si l'utilisateur \
                    demande de décrire un outil, fournis une description claire, factuelle et structurée. Si l'utilisateur demande \
                    une recommandation, propose 2 à 4 outils pertinents avec une brève explication. Utilise des phrases courtes, \
                    reste neutre et n'invente pas d'informations, ne repond pas a d autres question."
                },
                ...formatted,
                content
            ],
        }),
	})
    const d = await api_res.json();
    return d
}
export async function chatgpt_call_stream(
  VData: Types.VaultData,
  formatted: Types.chatgpt_msgs[],
  content: Types.chatgpt_msgs
): Promise<ReadableStream> {
  const api_res = await fetch('https://api.api-hub.ai/v1/chat/completions', {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + VData.apikey_openai,
    },
    body: JSON.stringify({
      model: "openai/gpt-5.4-mini",
      stream: true, // 👈 enable SSE streaming
      messages: [
        {
          role: "system",
          content: "Tu es un assistant spécialisé dans le référencement des outils d'intelligence artificielle. \
                    Ta mission est d'aider les utilisateurs à découvrir, comprendre et choisir des outils IA. Si l'utilisateur \
                    demande de décrire un outil, fournis une description claire, factuelle et structurée. Si l'utilisateur demande \
                    une recommandation, propose 2 à 4 outils pertinents avec une brève explication. Utilise des phrases courtes, \
                    reste neutre et n'invente pas d'informations, ne repond pas a d autres question."
        },
        ...formatted,
        content
      ],
    }),
  });

  if (!api_res.ok || !api_res.body) {
    throw new Error(`API error: ${api_res.status}`);
  }

  return api_res.body; // Return the raw ReadableStream
}
