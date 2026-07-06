import Fastify from 'fastify';
import cors from '@fastify/cors'
import { promises as fs, readFile, readFileSync } from 'fs';
import Vault from 'node-vault';
import https from 'https';
import * as Types from './interfaces.js';
import {userManager} from './users/userReq.js';
import {login} from './users/login.js';
// import {llm} from './llm.js';
import {llm} from './llm/llm.js'
import {oauthManager} from './users/oauth.js'
import {api_manager} from './api/api.js'
import { prisma } from './prisma.js';
import { exit } from 'process';
import { manage_ai_data } from './ai.js'
import jwt from '@fastify/jwt'
import { v4 as uuidv4 } from 'uuid'
import cookie from '@fastify/cookie'
import { gamesManager } from './games';
import { gdprManager } from './gdpr/gdpr.js';
import courses from './courses/courses.js';
import { manageGames } from './games_thomas'

const app = Fastify({
  logger: true,
  https: {
    key: readFileSync("/etc/fastify/tls/key.pem"),
    cert: readFileSync("/etc/fastify/tls/cert.pem")
  }
});

app.register(cookie)

async function waitForFile(path:string, retries:number = 30) : Promise<string> {
  for (let i = 0; i < retries; i++) {
    try {
      await fs.access(path);
      const content = await fs.readFile(path, 'utf-8')
      return content;
    } catch (err : unknown) {
      const error = err as NodeJS.ErrnoException; // cast à l'intérieur
      if (error.code === 'ENOENT') console.log('Fichier introuvable');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  throw new Error(`Fichier introuvable après ${retries} tentatives`);
}
export async function connectVault() {
  const fileContent:string = await waitForFile('/volume/approle/access.env');
  const lines = fileContent.split('\n');
  const roleId = lines[0].slice(lines[0].indexOf('=') + 1).trim();
  const secretId = lines[1].slice(lines[1].indexOf('=') + 1).trim();

  const vault: Vault.client = Vault({ 
    endpoint: process.env.VAULT_ADDR,
    requestOptions: {
      httpsAgent: new https.Agent({
        rejectUnauthorized: false  // ← forcé au niveau Node.js directement
      })
    }
  });

  const auth = await vault.approleLogin({
    role_id: roleId,
    secret_id: secretId,
  });

  vault.token = auth.auth.client_token;

  const result = await vault.read('secret/data/trans');
  return result.data.data;
}

const VData:Types.VaultData = await connectVault();
process.env.SMTP_HOST = VData.smtp_host;
process.env.SMTP_PORT = VData.smtp_port;
process.env.SMTP_USER = VData.smtp_user;
process.env.SMTP_PASS = VData.smtp_pass;
process.env.SMTP_FROM = VData.smtp_from;
const JWTsecret = VData.jwt_secret

app.register(jwt, {
  secret: JWTsecret,
  cookie: {
    cookieName: 'sessionId',
    signed: false
  }
})

await app.register(cors); //WARNING a gerer parce que ca sert a dire j acepte des roquettes de nimporte qui 


export async function check_sessionId(req, rep) {
  try {
    await req.jwtVerify();
  } catch (e) {
    console.log("ERROR: ", e);
    return rep.status(401).send({ error: "unauthorized" })
  }
}

manageGames(app);
userManager(app);
login(app);
courses(app);
llm(app, VData);
oauthManager(app, VData);
api_manager(app);
manage_ai_data(app);
gamesManager(app);
gdprManager(app);

// const migrations = await prisma.$queryRaw`SELECT * FROM _prisma_migrations;`;
if (process.env.INIT_DB === "true") {
  try {
    const ai_domain = JSON.parse(
      readFileSync("./data/ai.domain.data.json", "utf-8")
    );

    await prisma.data.create({
      data: {
        type: "ai.domain",
        metadata: ai_domain
      }
    });

    const ai_dataset_fr = JSON.parse(
      readFileSync("./data/ai.dataset.v2.fr.json", "utf-8")
    );

    await prisma.data.create({
      data: {
        type: "ai.dataset.fr",
        metadata: ai_dataset_fr
      }
    });

    const ai_dataset_eng = JSON.parse(
      readFileSync("./data/ai.dataset.v2.ang.json", "utf-8")
    );

    await prisma.data.create({
      data: {
        type: "ai.dataset.ang",
        metadata: ai_dataset_eng
      }
    });

    const ai_dataset_it = JSON.parse(
      readFileSync("./data/ai.dataset.v2.it.json", "utf-8")
    );

    await prisma.data.create({
      data: {
        type: "ai.dataset.it",
        metadata: ai_dataset_it
      }
    });

    console.log("default data is set");
  }
  catch (e) {
    console.log("ERROR: ", e);
    exit(1);
  }
}
else
  console.log("all data here");

app.listen({ port: 3000, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
  app.log.info(`Server listening at ${address}`);
});