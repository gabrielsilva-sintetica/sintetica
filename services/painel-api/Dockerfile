# Contexto de build: raiz do repositório
#   docker build -f services/painel-api/Dockerfile -t painel-api .
FROM rust:1-slim AS build
WORKDIR /src
COPY Cargo.toml Cargo.lock* ./
COPY painel/contratos ./painel/contratos
COPY crates ./crates
COPY services/painel-api ./services/painel-api
RUN cargo build --release -p painel-api --bins

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/* \
  && useradd --system --uid 10001 painel
COPY --from=build /src/target/release/painel-api /usr/local/bin/painel-api
COPY --from=build /src/target/release/criar-usuario /usr/local/bin/criar-usuario
USER painel
WORKDIR /app
EXPOSE 8080
ENV PORT=8080 HOST=0.0.0.0
CMD ["painel-api"]
