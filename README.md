# Marcio Soares Seminovos e Usados

Site completo para uma revenda independente de veículos seminovos e usados em Salvador (BA): vitrine pública com catálogo e página de cada carro, painel para o vendedor cadastrar o estoque e um assistente de vendas em modo demonstração, sem custo de API e preparado para receber uma IA real.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-13+-4169E1?logo=postgresql&logoColor=white)

## Funcionalidades

### Site público

- **Página inicial** com entrada animada (duas portas que abrem com zoom, uma vez por visita e desligada para quem prefere menos movimento), hero, atalhos de busca por orçamento e por tipo gerados a partir do estoque real, carrossel de veículos em destaque (troca automática, setas, deslizar no celular e botão de pausa), seções de vantagens, como funciona, sobre, perguntas frequentes e contato.
- **Catálogo** em `/veiculos` com busca por texto (marca, modelo, versão e cor), filtros de marca, preço, ano, quilometragem, câmbio, combustível, categoria e disponibilidade, ordenação, contador de resultados, filtros removíveis, gaveta de filtros no celular e esqueletos de carregamento.
- **Página do veículo** com galeria e visualizador em tela cheia (zoom, deslizar e teclado), ficha técnica, opcionais, mensagem de WhatsApp específica do carro, link para o anúncio na OLX, contato por e-mail e barra de contato fixa no celular. Veículos vendidos e reservados têm aviso próprio.
- **Botão flutuante de WhatsApp** e páginas legais (privacidade, termos de uso, cookies e reembolso).

### Painel do vendedor (`/admin`)

- Login seguro com senha criptografada, sessão guardada no banco e cookie `httpOnly`.
- Lista de veículos com contadores, busca, filtros e ordenação, e ações rápidas (publicar, despublicar e mudar disponibilidade).
- Cadastro no padrão de anúncios da OLX: marca, modelo, versão, anos de fabricação e do modelo, preço, quilometragem, câmbio, combustível, categoria, cor, portas, motor, direção, final da placa, aceita troca, opcionais, descrição e link da OLX.
- Fotos: envio de várias de uma vez (JPG, PNG ou WebP, até 10 MB cada e 20 por veículo), escolha da capa, ordem e remoção.
- Situação (rascunho, publicado, arquivado), disponibilidade (disponível, reservado, vendido) e destaque. O carro publicado aparece no site na hora.

### Assistente de vendas (modo demonstração)

- Funciona sem API paga: motor determinístico que entende o que a pessoa escreve do jeito que ela escreve, com erros de digitação, gírias e abreviações ("vc", "qto", "automatik"), valores em vários formatos ("60k", "sessenta mil", "até uns 50"), cores, pedidos como "o mais barato" e continuações como "mostra mais" ou "o segundo".
- Consulta o banco de dados e só recomenda veículos publicados. Quando nada atende a todos os critérios, mostra o que mais se aproxima e avisa o que foi flexibilizado.
- Encaminha para o WhatsApp do vendedor com um resumo do que o cliente procura.
- Não inventa estoque, preço, garantia, desconto, financiamento nem reserva, e se identifica como assistente automático em modo demonstração.
- Preparado para IA real: o motor é escolhido por `AI_MODE`, e o ponto de conexão com um provedor fica em `src/lib/assistant/provider.ts`. Se o provedor falhar ou não existir, o modo demonstração responde.

### Segurança

- Consultas SQL parametrizadas, validação no servidor e limite de tentativas no login e no assistente.
- Tipo real das imagens conferido pelo conteúdo do arquivo, fotos guardadas fora da pasta pública e fotos de rascunho visíveis só para quem está logado.
- Verificação de origem nas rotas de envio, área do vendedor fora dos buscadores e nenhuma chave no código do navegador.

### Acessibilidade, privacidade e conformidade

- Link para pular ao conteúdo, foco visível, navegação por teclado, texto alternativo nas imagens, contraste de cor conferido e respeito a `prefers-reduced-motion`.
- Páginas de política de privacidade (LGPD), termos de uso, política de cookies e política de reembolso e desistência. O site não usa analytics nem rastreadores.
- Dados da empresa (razão social, CNPJ ou CPF, endereço e horário) em `src/lib/legal.ts`: cada campo preenchido aparece sozinho no rodapé e nas páginas legais.
- Os textos legais são um ponto de partida e devem ser revisados por um advogado antes da publicação.

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Linguagem | TypeScript em modo estrito |
| Estilo | Tailwind CSS 4 e animações em CSS puro |
| Backend | Node.js com Route Handlers e Server Actions |
| Banco de dados | PostgreSQL com `pg` e SQL escrito à mão |
| Autenticação | scrypt, sessões no banco e cookie `httpOnly` |

O projeto não usa biblioteca de componentes nem de animação.

## Rotas

| Rota | Descrição |
|---|---|
| `/` | Página inicial |
| `/veiculos` | Catálogo com busca, filtros e ordenação |
| `/veiculos/[slug]` | Página do veículo |
| `/sobre`, `/como-funciona` | Páginas institucionais |
| `/privacidade`, `/termos-de-uso`, `/politica-de-cookies`, `/politica-de-reembolso` | Páginas legais |
| `/admin`, `/admin/login` | Painel do vendedor |
| `/admin/veiculos/novo`, `/admin/veiculos/[id]` | Cadastro e edição de veículos |
| `/api/assistant` | Assistente de vendas |
| `/api/admin/vehicles/[id]/images` | Envio de fotos (exige login) |
| `/media/[vehicleId]/[fileName]` | Entrega das fotos |

## Como rodar localmente

### Pré-requisitos

- Node.js 20 ou superior
- PostgreSQL 13 ou superior

### Passo a passo

```bash
git clone https://github.com/gabrielfreazacosta-arch/Marciosoares-Seminovos_E_Usados.git
cd <seu-repositorio>
npm install
```

Crie um banco vazio:

```sql
CREATE DATABASE marcio_cars;
```

Crie o arquivo `.env.local` na raiz:

```env
DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5432/marcio_cars
ADMIN_NAME=Seu Nome
ADMIN_EMAIL=seu-email@exemplo.com
ADMIN_PASSWORD=uma-senha-forte-com-10-ou-mais-caracteres
ADMIN_ROLE=inventory_manager
AI_MODE=demo
ASSISTANT_ENABLED=true
```

Crie as tabelas, o usuário do painel e inicie o servidor:

```bash
npm run db:setup
npm run admin:create
npm run dev
```

Abra `http://localhost:3000` e entre no painel em `http://localhost:3000/admin`. Depois de criar o usuário, apague a linha `ADMIN_PASSWORD` do `.env.local`: a senha já está guardada criptografada no banco.

### Produção

```bash
npm run build
npm run start
```

As fotos ficam na pasta `storage/`, que precisa de disco persistente na hospedagem. Para produção em escala, o ideal é migrar para um armazenamento de arquivos na nuvem.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | Sim | Conexão com o PostgreSQL |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Só ao criar o usuário | Dados do usuário do painel |
| `ADMIN_ROLE` | Não | `inventory_manager` (padrão) ou `technical_admin` |
| `AI_MODE` | Não | `demo` (padrão) ou `provider` |
| `ASSISTANT_ENABLED` | Não | `false` remove o assistente do site |

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Servidor de produção |
| `npm run lint` | Verificação de código |
| `npm run db:setup` | Cria as tabelas (pode rodar mais de uma vez) |
| `npm run admin:create` | Cria ou atualiza o usuário do painel |

## Estrutura do projeto

```text
db/
  schema.sql              Tabelas e índices
scripts/
  setup-db.mjs            Cria as tabelas
  create-admin.mjs        Cria o usuário do painel
src/
  app/                    Páginas, rotas de API e ações do servidor
    admin/                Painel do vendedor
    api/                  Assistente e envio de fotos
    media/                Entrega das fotos
    veiculos/             Catálogo e página do veículo
  components/             Componentes de interface
    admin/                Formulários e telas do painel
    assistant/            Chat do assistente
    sections/             Seções da página inicial
  lib/
    assistant/            Motor do assistente de vendas
    auth.ts               Senhas e sessões
    vehicles.ts           Consultas ao banco
    legal.ts              Dados da empresa e links legais
storage/                  Fotos enviadas (fora do Git)
```

## Decisões técnicas

- **SQL direto com `pg`, sem ORM:** consultas visíveis, previsíveis e sem dependência de versão de um ORM.
- **Fotos em disco, fora de `public/`:** permite proteger fotos de rascunho e só liberar o que está publicado.
- **Sessões no banco:** o token guardado no banco é um hash, então um vazamento da tabela não entrega sessões válidas.
- **Assistente determinístico:** custo zero, resposta rápida e comportamento previsível, com a mesma interface que uma IA real usará.
- **Animações só com `transform` e `opacity`:** leves em celulares simples.

## Roadmap

- [x] Site público, catálogo, página do veículo e galeria
- [x] Painel do vendedor com cadastro completo e fotos
- [x] Assistente de vendas em modo demonstração
- [x] Páginas legais e ajustes de acessibilidade
- [ ] Formulário de contato com caixa de consultas no painel (com consentimento LGPD)
- [ ] Conexão com um provedor de IA real
- [ ] Armazenamento de fotos na nuvem, hospedagem, domínio e backup do banco
- [ ] Preenchimento dos dados da empresa para publicação
- [ ] Versões em espanhol e inglês
- [ ] Testes automatizados, sitemap e dados estruturados para buscadores

## Autor

Desenvolvido por Gabriel Vidal.

## Licença

Projeto proprietário, desenvolvido sob encomenda. Todos os direitos reservados.