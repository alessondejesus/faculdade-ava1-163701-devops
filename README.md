# faculdade-ava1-163701-devops

## Executando com Docker

```bash
docker build -t faculdade-ava1-api .
docker run -p 3000:3000 faculdade-ava1-api
```

A API fica disponível em http://localhost:3000/products.

## Segurança (SAST)

Análise estática com Semgrep (também roda na pipeline, job `sast`):

```bash
docker run --rm -v "$PWD:/src" semgrep/semgrep semgrep scan --config p/javascript --config p/typescript --error
```

Detalhes em [docs/sast.md](docs/sast.md).

## Segurança (DAST)

Análise dinâmica com OWASP ZAP (também roda na pipeline, job `dast`):

```bash
docker build -t faculdade-ava1-api .
docker network create dast
docker run -d --name api --network dast faculdade-ava1-api
docker run --rm --network dast -v "$PWD/.zap:/zap/wrk:rw" ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py -t http://api:3000/products -c rules.tsv -r relatorio-zap.html
```

O relatório fica em `.zap/relatorio-zap.html`. Para limpar: `docker rm -f api && docker network rm dast`.

Detalhes em [docs/dast.md](docs/dast.md).

## Infraestrutura

Detalhes em [docs/infraestrutura.md](docs/infraestrutura.md).

### 1. Ansible (gera a imagem)

```bash
ansible-playbook infrastructure/ansible/playbook.yml
```

O Ansible só gera a imagem, não sobe servidor.

### 2. Terraform (sobe o container)

```bash
cd infrastructure/terraform
terraform init
terraform apply
```

Acesse http://localhost:3000/products.

Para remover o container: `terraform destroy`.

### 3. Kubernetes (Rolling Update)

```bash
docker build --build-arg APP_VERSION=v1 -t faculdade-ava1-api:latest -t faculdade-ava1-api:v1 .
kubectl apply -f infrastructure/kubernetes/
kubectl rollout status deployment/api
```

Acesse http://localhost:30080/products e http://localhost:30080/version.

Nova versão sem indisponibilidade:

```bash
docker build --build-arg APP_VERSION=v2 -t faculdade-ava1-api:v2 .
kubectl set image deployment/api api=faculdade-ava1-api:v2
kubectl rollout status deployment/api
```

Detalhes em [docs/deploy.md](docs/deploy.md).
