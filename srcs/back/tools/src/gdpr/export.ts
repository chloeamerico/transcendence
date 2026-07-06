import { prisma } from '../prisma.js';

export async function getExportUser(userId: number) {
    return prisma.user.findUnique({
        where: {
            id: userId
        },
        include: {
            apis: true,
            apiTools: true,
            llm_chats: {
                include: {
                    messages: true
                }
            }
        }
    });
}

export function buildExportData(user: any) {
    return {
        exportedAt: new Date().toISOString(),
        user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            type: user.type,
            sub: user.sub,
            clientId: user.clientId,
            gamesXP: user.gamesXP,
            langId: user.langId,
            cursusId: user.cursusId,
            createdAt: user.createdAt
        },
        apiKeys: (user.apis ?? []).map((api: any) => ({
            id: api.id,
            apiKey: api.apikey
        })),
        personalTools: (user.apiTools ?? []).map((tool: any) => ({
            id: tool.id,
            slug: tool.slug,
            metadata: tool.metadata,
            deleted: tool.deleted
        })),
        chats: (user.llm_chats ?? []).map((chat: any) => ({
            id: chat.id,
            title: chat.title,
            createdAt: chat.createdAt,
            type_id: chat.type_id,
            messages: (chat.messages ?? []).map((message: any) => ({
                id: message.id,
                role: message.role,
                message: message.message
            }))
        }))
    };
}