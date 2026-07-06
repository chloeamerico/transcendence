mkdir -p /var/vault/tls

openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /var/vault/tls/key.pem -out /var/vault/tls/cert.pem -subj "/C=FR/ST=Ile-de-France/L=Paris/O=42/OU=Transcendance/CN=vault" -addext "subjectAltName=DNS:vault,DNS:localhost,IP:127.0.0.1"
#                 cree une 	il va stoquer le
#                 nouvelle clef cette clef    certificat
#                 avec 2048 bit dans key.pm   saurat dans
#                 de criptage		      cert.pm

chmod 600 /var/vault/tls/key.pem
chmod 644 /var/vault/tls/cert.pem
echo ✅ ssl cert generated