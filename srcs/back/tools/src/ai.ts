import { FastifyInstance } from 'fastify';
import { prisma } from './prisma';
import { AITool } from './interfaces';

interface AiData {
    id: number;
    type: string;
    metadata: AITool;
}

export async function manage_ai_data(app:FastifyInstance) {
    app.get('/back/ai_tool', async (req, rep) => {
        const xId = req.headers['x-id'];
        if (xId !== 'front')
            return rep.status(400).send({ error: 'Wrong Header'});
        const dataType = req.headers['data-type']
        try {
            const data = await prisma.data.findMany({
                where: {
                    type: {startsWith: "ai.dataset"}
                },
                orderBy: {
                  id: 'asc'
                }
            })
            if (!data)
                return rep.status(401).send({ error: "invalid data_type" })
            const ais = data as AiData[];
            const formatted:AITool[][] = ais.map((prev) => {
                return prev.metadata as AITool[]
            })
            return rep.status(200).send({ message: "success", data: formatted})
        }
        catch (e) {
            console.error("ERROR: ", e);
            return rep.status(500).send({ error: "Internal server error" })
        }
    })
    app.get('/back/ai_domain', async (req, rep) => {
        const xId = req.headers['x-id'];
        if (xId !== 'front')
            return rep.status(400).send({ error: 'Wrong Header'});
        const data_type = req.headers['data-type']
        const slug = req.headers['slug']
        if (data_type === 'ai.domain') {
            try {
                const data = await prisma.data.findUnique({
                    where: {
                        type: data_type
                    }
                })
                if (!data)
                    return rep.status(401).send({ error: 'invalib data_type' })
                const url = data.metadata?.[slug as string]
                return rep.status(200).send({ message: "success", url: url })
            }
            catch(e) {
                console.error("ERROR: ", e);
                return rep.status(500).send({ error: "Internal server error" })
            }
        }
        //faire la connexion avec la db pour choper les donnes des domain
    })
}