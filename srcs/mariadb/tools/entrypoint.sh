#!/bin/bash
set -e

export VAULT_SKIP_VERIFY=true

for ((i=0; i<20; i++)) do
  if [ -f /volume/approle/access.env ]; then
    break
  fi
  echo "Whaiting for file..."
  sleep 2
done

if [ $i -eq 20 ]; then
  echo "approle file introuvable"
  exit 1
fi

ROLE_ID=$(grep VAULT_ROLE_ID /volume/approle/access.env | cut -d= -f2)
SECRET_ID=$(grep VAULT_SECRET_ID /volume/approle/access.env | cut -d= -f2)
export VAULT_TOKEN=$(vault write -field=token auth/approle/login \
  role_id="$ROLE_ID" \
  secret_id="$SECRET_ID")


export MARIADB_ROOT_PASSWORD=$(vault kv get -field=db_root_password secret/trans)
export MARIADB_USER=$(vault kv get -field=db_user secret/trans)
export MARIADB_PASSWORD=$(vault kv get -field=db_password secret/trans)
export MARIADB_DATABASE_SITE=$(vault kv get -field=db_database_site secret/trans)

exec /usr/local/bin/docker-entrypoint.sh mariadbd
# tail -f