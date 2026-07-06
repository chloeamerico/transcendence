FROM docker.io/hashicorp/vault:latest

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=10 \
    CMD [ "curl", "-fk", "https://localhost:8200/v1/sys/health" ]

USER root

RUN apk add --no-cache curl openssl
RUN mkdir -p /vault1/data

COPY ./tools/vault1.hcl /vault1/config/config.hcl

COPY ./tools/generate_cert.sh /generate_cert.sh
RUN chmod +x generate_cert.sh

COPY ./tools/entrypoint.sh /entrypoint.sh
RUN chmod +x entrypoint.sh

# CMD ["tail", "-f"]
ENTRYPOINT ["sh", "entrypoint.sh"]