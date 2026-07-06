#!/bin/sh

mkdir -p /etc/nginx/certs/

openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/nginx/certs/key.pem -out /etc/nginx/certs/cert.pem -subj "/C=FR/ST=Ile-de-France/L=Paris/O=42/OU=Transcendance/CN=localhost"
#                 cree une 	il va stoquer le
#                 nouvelle clef cette clef    certificat
#                 avec 2048 bit dans key.pm   saurat dans
#                 de criptage		      cert.pm

chmod 600 /etc/nginx/certs/key.pem
chmod 644 /etc/nginx/certs/cert.pem