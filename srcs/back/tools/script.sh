#!/bin/bash

mkdir -p /volume/prisma
export INIT_DB=false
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

export VAULT_SKIP_VERIFY=true

ROLE_ID=$(grep VAULT_ROLE_ID /volume/approle/access.env | cut -d= -f2)
SECRET_ID=$(grep VAULT_SECRET_ID /volume/approle/access.env | cut -d= -f2)
export VAULT_TOKEN=$(vault write -field=token auth/approle/login \
  role_id="$ROLE_ID" \
  secret_id="$SECRET_ID")


export DATABASE_USER=$(vault kv get -field=db_user secret/trans)
export DATABASE_PASSWORD=$(vault kv get -field=db_password secret/trans)
export DATABASE_NAME=$(vault kv get -field=db_database_site secret/trans)
export DATABASE_HOST="mariadb"
export DATABASE_PORT=3306
export DATABASE_URL="mysql://$DATABASE_USER:$DATABASE_PASSWORD@$DATABASE_HOST:$DATABASE_PORT/$DATABASE_NAME"


if [ -d /volume/prisma/migrations ]; then #cette il faut la mettre au dessus ca doit s appliquer dans tout les cas
    cp -r /volume/prisma/migrations/. /app/prisma/migrations
    echo "ajout des migrations"
else
  INIT_DB=true
fi
# npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script #for debug
npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script --exit-code > /dev/null 2>&1
DIFF_EXIT=$?

echo "number $DIFF_EXIT"

date=$(date | tr ' ' '_')

if [ $DIFF_EXIT -eq 2 ]; then
    echo 🪺​ creating migration
    npx prisma migrate dev --name $date
    cp -r /app/prisma/migrations/. /volume/prisma/migrations
elif [ $DIFF_EXIT -eq 0 ]; then
    echo 🕊️​ deploy migration
    npx prisma migrate deploy
else
    echo "​🐓​ Erreur migrate diff (exit $DIFF_EXIT)"
    exit 1
fi

npx prisma generate
echo 🐣​​ everithing generated lets start the program

sh generate_cert.sh


exec npm start