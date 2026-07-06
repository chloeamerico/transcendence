# vault/config/vault.hcl

ui = true
disable_mlock = true   # laisser false en prod

storage "raft" {
  path    = "/vault/data"
  node_id = "node-1"
}

listener "tcp" {
  address       = "0.0.0.0:8200"
  tls_disable   = false
  tls_cert_file = "/var/vault/tls/cert.pem"
  tls_key_file  = "/var/vault/tls/key.pem"
}

api_addr     = "https://node-1:8200"
cluster_addr = "https://node-1:8201"

default_lease_ttl = "168h"
max_lease_ttl     = "720h"