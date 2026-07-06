storage "raft" {
  path    = "/vault1/data"
  node_id = "node-1"
}

listener "tcp" {
  address       = "0.0.0.0:8200"
  tls_cert_file = "/var/vault/tls/cert.pem"
  tls_key_file  = "/var/vault/tls/key.pem"
}

api_addr     = "https://node-1:8200"
cluster_addr = "https://node-1:8201"

disable_mlock = true

ui = true