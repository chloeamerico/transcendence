import { FastifyInstance } from 'fastify';
import { check_sessionId } from '../back.js';
import { confirmGdprRequest, requestGdprOperation } from './service.js';

type ConfirmQuery = {
    token?: string;
};

export function gdprManager(app: FastifyInstance) {
    app.post('/back/gdpr/export-request', {
        preHandler: check_sessionId
    }, async (req, rep) => {
        return requestGdprOperation(req, rep, 'export');
    });

    app.post('/back/gdpr/delete-request', {
        preHandler: check_sessionId
    }, async (req, rep) => {
        const xId = req.headers['x-id']
        if (xId !== 'front') 
            return rep.status(403).send({ error: "Unautorized"})
        return requestGdprOperation(req, rep, 'delete');
    });

    app.get('/back/gdpr/confirm', async (req, rep) => {
        const query = req.query as ConfirmQuery;

        if (!query.token)
            return rep.status(400).send({ error: 'missing token' });

        try {
            return await confirmGdprRequest(query.token, rep);
        } catch (e) {
            console.log('ERROR: ', e);
            return rep.status(500).send({ error: 'Internal Server Error' });
        }
    });
}
