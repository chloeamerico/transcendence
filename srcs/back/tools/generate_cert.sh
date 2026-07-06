#!/bin/bash

mkdir -p /etc/fastify/tls

openssl req -x509 -nodes -days 365 \
  -newkey rsa:2048 \
  -keyout /etc/fastify/tls/key.pem \
  -out    /etc/fastify/tls/cert.pem \
  -subj "/C=FR/ST=Ile-de-France/L=Paris/O=42/OU=Transcendance/CN=fastify" \
  -addext "subjectAltName=DNS:fastify,DNS:localhost,IP:127.0.0.1"

chmod 600 /etc/fastify/tls/key.pem
chmod 644 /etc/fastify/tls/cert.pem
echo ✅ ssl cert generated