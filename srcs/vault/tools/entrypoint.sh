#!/bin/bash
set -e

mkdir -p /volume/approle/

sh generate_cert.sh
# Démarrer Vault
vault server -config=/vault1/config/config.hcl &
VAULT_PID=$!
TIMEOUT=0
until curl -sk https://127.0.0.1:8200/v1/sys/health > /dev/null 2>&1; do
  echo "⏳ Attente de Vault..."
  sleep 1
  TIMEOUT=$((TIMEOUT + 1))
  if [ $TIMEOUT -eq 20 ]; then
      echo "failed to start vault"
      exit 1
  fi
done

echo "TIMEOUT $TIMEOUT"

echo "✅ Vault démarré"

# Premier démarrage Vault pas encore initialisé
if curl -sk https://127.0.0.1:8200/v1/sys/init | grep -q '"initialized":false'; then
  echo "🔑 Premier démarrage — initialisation..."
  
  vault operator init > /vault1/data/init.txt
  
  # Extraire les clés et le token
  export UNSEAL_KEY_1=$(grep "Unseal Key 1" /vault1/data/init.txt | awk '{print $NF}')
  export UNSEAL_KEY_2=$(grep "Unseal Key 2" /vault1/data/init.txt | awk '{print $NF}')
  export UNSEAL_KEY_3=$(grep "Unseal Key 3" /vault1/data/init.txt | awk '{print $NF}')
  export ROOT_TOKEN=$(grep "Initial Root Token" /vault1/data/init.txt | awk '{print $NF}')

  vault operator unseal "$UNSEAL_KEY_1"
  vault operator unseal "$UNSEAL_KEY_2"
  vault operator unseal "$UNSEAL_KEY_3"

  export VAULT_TOKEN="$ROOT_TOKEN"

  vault secrets enable -path=secret kv-v2

  echo "🔐 secret insertion..."
  vault kv put secret/trans \
    db_user="$DB_USER" \
    db_password="$DB_PASSWORD" \
    db_database_site="$DB_DATABASE_SITE" \
    db_root_password="$DB_ROOT_PASSWORD" \
    apikey_openai="$APIKEY_OPENAI" \
    google_clientsecret=$GOOGLE_CLIENTSECRET \
    google_userid="$GOOGLE_USERID" \
    github_clientid="$GITHUB_CLIENTID" \
    github_clientsecret="$GITHUB_CLIENTSECRET" \
    fourty2_clientid="$FOURTY2_CLIENTID" \
    fourty2_clientsecret="$FOURTY2_CLIENTSECRET" \
    jwt_secret="$JWT_SECRET" \
    smtp_host="$SMTP_HOST" \
    smtp_port="$SMTP_PORT" \
    smtp_user="$SMTP_USER" \
    smtp_pass="$SMTP_PASS" \
    smtp_from="$SMTP_FROM"
  echo "✅ Secrets injectés"

  #donner les droits au autres container
  vault auth enable approle 2>/dev/null || true

  vault policy write fastify-policy - << EOF
  path "secret/data/trans" {
    capabilities = ["read"]
  }
EOF

  vault write auth/approle/role/fastify \
    token_ttl=1h \
    token_max_ttl=4h \
    policies="fastify-policy"

  ROLE_ID=$(vault read -field=role_id auth/approle/role/fastify/role-id)
  SECRET_ID=$(vault write -field=secret_id -f auth/approle/role/fastify/secret-id)

  echo "VAULT_ROLE_ID=$ROLE_ID" > /volume/approle/access.env
  echo "VAULT_SECRET_ID=$SECRET_ID" >> /volume/approle/access.env
  echo "✅ Approle configure"

else
  echo "⏳ Vault déjà initialisé — unseal automatique..."
  UNSEAL_KEY_1=$(grep "Unseal Key 1" /vault1/data/init.txt | awk '{print $NF}')
  UNSEAL_KEY_2=$(grep "Unseal Key 2" /vault1/data/init.txt | awk '{print $NF}')
  UNSEAL_KEY_3=$(grep "Unseal Key 3" /vault1/data/init.txt | awk '{print $NF}')
  ROOT_TOKEN=$(grep "Initial Root Token" /vault1/data/init.txt | awk '{print $NF}')
  export VAULT_TOKEN="$ROOT_TOKEN"

  # Unseal automatique
  vault operator unseal "$UNSEAL_KEY_1"
  vault operator unseal "$UNSEAL_KEY_2"
  vault operator unseal "$UNSEAL_KEY_3"
  echo "✅ Vault unsealed !"
fi

graceful_shutdown() {
  echo "arrêt de Vault..."
  kill -SIGTERM "$VAULT_PID"
  wait "$VAULT_PID"
  echo "Vault arrêté proprement"
  exit 0
}

trap graceful_shutdown SIGTERM SIGINT

wait "$VAULT_PID"