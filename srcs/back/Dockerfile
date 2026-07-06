FROM docker.io/library/node:latest

RUN apt-get update && apt-get install -y vim
RUN curl -fsSL https://releases.hashicorp.com/vault/1.15.0/vault_1.15.0_linux_amd64.zip -o vault.zip \
    && apt-get install -y unzip \
    && unzip -o vault.zip -d /usr/local/bin/ \
    && rm vault.zip

WORKDIR /app

COPY ./tools/prisma.config.ts ./
COPY ./tools/data ./data
COPY ./tools/prisma ./prisma
COPY ./tools/tsconfig.json ./
COPY ./tools/package*.json ./
RUN npm install --include=dev

COPY ./tools/src/ ./src/

COPY ./tools/generate_cert.sh ./generate_cert.sh
RUN chmod +x ./generate_cert.sh

COPY ./tools/script.sh ./entrypoint.sh
RUN chmod +x ./entrypoint.sh

ENTRYPOINT ["./entrypoint.sh"]
# ENTRYPOINT ["tail", "-f"]