-- A checagem do Fly usa o GraphQL em https://api.fly.io (a migration 20261028210000 já nasce certa em bancos novos; aqui corrige o banco que a aplicou antes do ajuste).
update painel.connections set base_url = 'https://api.fly.io' where slug = 'fly';
