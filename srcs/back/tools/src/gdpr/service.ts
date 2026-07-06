import crypto from 'crypto';
import { prisma } from '../prisma.js';
import { sendGdprConfirmationMail } from './mail.js';
import { buildExportData, getExportUser } from './export.js';

const TOKEN_TTL_MS = 15 * 60 * 1000;
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || 'https://localhost:8083';

type GdprType = 'export' | 'delete';

function createToken(): string {
    return crypto.randomBytes(32).toString('hex');
}

function getExpiryDate(): Date {
    return new Date(Date.now() + TOKEN_TTL_MS);
}

function buildUrl(token: string): string {
    const baseUrl = PUBLIC_BASE_URL.replace(/\/+$/, '');
    return `${baseUrl}/back/gdpr/confirm?token=${encodeURIComponent(token)}`;
}

function isExpired(expiresAt: Date): boolean {
    return expiresAt.getTime() < Date.now();
}

function isGdprType(type: string): type is GdprType {
    return type === 'export' || type === 'delete';
}

export async function requestGdprOperation(req: any, rep: any, type: GdprType) {
    try {
        const user = await getCurrentUser(req, rep);
        if (!user)
            return;

        const gdprRequest = await createGdprRequest(user, type);
        const confirmUrl = buildUrl(gdprRequest.token);

        const actionLabel = type === 'export'
            ? 'Export your personal data'
            : 'Delete your account and personal data';

        await sendGdprConfirmationMail(
            user.email,
            `Confirm GDPR ${type}`,
            actionLabel,
            confirmUrl
        );

        return rep.status(202).send({
            message: 'confirmation email sent',
            expiresAt: gdprRequest.expiresAt
        });
    } catch (e) {
        console.log('ERROR: ', e);
        return rep.status(500).send({ error: 'Internal Server Error' });
    }
}

async function confirmExportRequest(gdprRequest: any, rep: any) {
    const user = await getExportUser(gdprRequest.userId);

    if (!user)
        return rep.status(404).send({ error: 'user not found' });

    await prisma.gdprRequest.delete({
        where: {
            id: gdprRequest.id
        }
    });

    return rep
        .header('Content-Type', 'application/json')
        .status(200)
        .send(buildExportData(user));
}

async function confirmDeleteRequest(gdprRequest: any, rep: any) {
    await deleteData(gdprRequest.userId);

    return rep.status(200).send({
        message: 'account deleted'
    });
}

export async function confirmGdprRequest(token: string, rep: any) {
    const gdprRequest = await prisma.gdprRequest.findUnique({
        where: {
            token: token
        }
    });

    if (!gdprRequest)
        return rep.status(404).send({ error: 'request not found' });

    if (!isGdprType(gdprRequest.type))
        return rep.status(400).send({ error: 'invalid request type' });

    if (isExpired(gdprRequest.expiresAt)) {
        await prisma.gdprRequest.delete({
            where: {
                id: gdprRequest.id
            }
        });

        return rep.status(410).send({ error: 'token expired' });
    }

    if (gdprRequest.type === 'export')
        return confirmExportRequest(gdprRequest, rep);

    return confirmDeleteRequest(gdprRequest, rep);
}

async function deleteData(userId: number) {
    await prisma.$transaction(async (tx: any) => {
        const chats = await tx.llm_chats.findMany({
            where: {
                userId: userId
             },
             select: {
                id: true
             }
        });

        const chatIds = chats.map((chat: any) => chat.id);

        if (chatIds.length > 0) {
            await tx.message.deleteMany({
                where: {
                    chatId: {
                        in: chatIds
                    }
                }
            });
        }

        await tx.llm_chats.deleteMany({
            where: {
                userId: userId
            }
        });

        await tx.api.deleteMany({
            where: {
                userId: userId
            }
        });

        await tx.userApiTool.deleteMany({
            where: {
                userId: userId
            }
        });

        await tx.gdprRequest.deleteMany({
            where: {
                userId: userId
            }
        });

        await tx.user.delete({
            where: {
                id: userId
            }
        });
    });
}

async function getCurrentUser(req: any, rep: any) {
    const xId = req.headers['x-id'];
    if (xId !== 'front') {
        rep.status(400).send({ error: 'Wrong Header'});
        return null;
    }
    const { sessionId } = req.user as { sessionId: string };

    const user = await prisma.user.findFirst({
        where: {
            sessionId: sessionId
        }
    });

    if (!user) {
        rep.status(401).send({ error: 'unauthorized' });
        return null;
    }

    return user;
}

async function createGdprRequest(user: any, type: GdprType) {
    await prisma.gdprRequest.deleteMany({
        where: {
            userId: user.id,
            type: type
        }
    });

    const token = createToken();

    const gdprRequest = await prisma.gdprRequest.create({
        data: {
            token: token,
            type: type,
            userId: user.id,
            expiresAt: getExpiryDate()
        }
    });

    return gdprRequest;
}