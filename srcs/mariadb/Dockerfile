FROM docker.io/library/mariadb:latest

HEALTHCHECK --interval=10s --timeout=5s --start-period=5s --retries=10 \
    CMD [ "healthcheck.sh", "--connect", "--innodb_initialized" ]

COPY ./tools/init.sh /docker-entrypoint-initdb.d/init.sh
RUN chmod +x /docker-entrypoint-initdb.d/init.sh
COPY ./tools/entrypoint.sh ./entrypoint.sh
RUN chmod +x ./entrypoint.sh
RUN apt-get update && apt-get install -y curl unzip

RUN curl -fsSL https://releases.hashicorp.com/vault/1.15.0/vault_1.15.0_linux_amd64.zip -o vault.zip \
    && apt-get install -y unzip \
    && unzip -o vault.zip -d /usr/local/bin/ \
    && rm vault.zip

ENTRYPOINT ["./entrypoint.sh"]