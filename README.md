# RefundAPI

API back-end para gerenciamento de solicitações de reembolso com autenticação JWT, controle de acesso por roles (RBAC) com perfis employee e manager, validação robusta de dados e suporte para upload de comprovantes. Projeto realizado como prática após as aulas de desenvolvimento back-end do curso FullStack da RocketSeat.

## 🛠 Tecnologias

- **Express.js** - Framework web minimalista e rápido
- **TypeScript** - Type safety e melhor experiência de desenvolvimento
- **Prisma** - ORM com migrações versionadas e type-safe
- **SQLite** - Banco de dados leve e confiável com Better SQLite3
- **JWT** - Autenticação com tokens Bearer
- **Bcrypt** - Hash seguro de senhas (6 rounds)
- **Zod** - Validação de schemas em tempo de execução
- **Multer** - Upload seguro de arquivos
- **CORS** - Compartilhamento de recursos entre domínios

## 📚 O que Aprendi

- ✅ Estrutura de projetos em camadas (controllers, routes, middlewares)
- ✅ Tratamento de erros centralizado com middleware customizado
- ✅ Validação robusta de entrada com schema validation (Zod)
- ✅ Autenticação com JWT e tokens Bearer
- ✅ Autorização baseada em roles (RBAC) com employee e manager
- ✅ Database migrations e versionamento com Prisma
- ✅ RESTful API design com Express.js
- ✅ Type safety completo com TypeScript
- ✅ Upload seguro de arquivos com validação (tipo, tamanho)
- ✅ Segurança: hash de senhas, proteção de rotas, validações em camadas
- ✅ Paginação e busca de dados em listagens
- ✅ Relacionamentos entre entidades (User e Refund)
- ✅ Armazenamento de arquivos em disco local

## 🏗 Estrutura do Projeto

```
src/
├── controllers/              # Lógica de negócio dos endpoints
│   ├── users-controller.ts      # Registro de usuários
│   ├── sessions-controller.ts   # Autenticação (login)
│   ├── refunds-controller.ts    # CRUD de reembolsos
│   └── uploads-controller.ts    # Upload de comprovantes
├── routes/                   # Definição das rotas da API
│   ├── index.ts
│   ├── users-routes.ts
│   ├── sessions-routes.ts
│   ├── refunds-routes.ts
│   └── uploads-routes.ts
├── middlewares/              # Express middlewares
│   ├── error-handler.ts           # Tratamento centralizado de erros
│   ├── ensure-authenticated.ts    # Validação JWT e extração de user
│   └── verify-user-authorization.ts  # Verificação de roles (RBAC)
├── configs/
│   └── auth-config.ts        # Configuração de autenticação JWT
├── database/
│   └── prisma.ts             # Cliente Prisma singleton
├── providers/
│   └── disk-storage.ts       # Provider para armazenamento de arquivos
├── utils/
│   └── app-error.ts          # Classe de erro customizada
├── types/
│   └── express.d.ts          # Type extensions para Request
├── generated/
│   └── prisma/               # Tipos auto-gerados pelo Prisma
├── app.ts                    # Inicialização do Express
└── server.ts                 # Entrada da aplicação

prisma/
├── schema.prisma             # Schema do banco de dados
└── migrations/               # Migrações versionadas

tmp/
└── uploads/                  # Armazenamento local de arquivos

docker-compose.yml           # Configuração PostgreSQL (opcional)
```

## ⚙️ Como Rodar o Projeto

### Pré-requisitos

- Node.js 20+
- npm 10+

### Passo a Passo

#### 1. Instalar Dependências

```bash
npm install
```

Instala todas as dependências definidas no `package.json`.

#### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
DATABASE_URL="file:./dev.db"
```

#### 3. Iniciar o Banco de Dados

O banco de dados SQLite é criado automaticamente na primeira execução. Não é necessária configuração adicional.

```bash
npx prisma migrate dev
```

Executa as migrações e cria as tabelas (users, refunds) no banco de dados SQLite local.

#### 4. Iniciar Servidor em Desenvolvimento

```bash
npm run dev
```

Inicia o servidor na porta **3333** com hot reload automático via tsx watch.

**Servidor rodando em:** http://localhost:3333

#### 5. Testar o Servidor

```bash
curl http://localhost:3333/users
# ou com POST para criar usuário
curl -X POST http://localhost:3333/users \
  -H "Content-Type: application/json" \
  -d '{"name":"João Silva","email":"joao@example.com","password":"senha123"}'
```

## 📡 Endpoints

### Usuários (Sem Autenticação)

| Método | Rota     | Descrição              | Status |
| ------ | -------- | ---------------------- | ------ |
| `POST` | `/users` | Registrar novo usuário | 201    |

**POST /users - Request Body:**

```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "senha123"
}
```

**Validações:**

- `name`: Mínimo 3 caracteres, obrigatório
- `email`: Formato válido de email, deve ser único
- `password`: Mínimo 6 caracteres, obrigatório

**POST /users - Response (201):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "João Silva",
  "email": "joao@example.com",
  "role": "employee",
  "createdAt": "2026-05-15T10:00:00.000Z",
  "updatedAt": null
}
```

**Erros possíveis:**

- `400` - Validação falhou (email inválido, senha curta, etc.)
- `409` - Email já registrado

---

### Sessões - Autenticação (Sem Autenticação)

| Método | Rota        | Descrição                 | Status |
| ------ | ----------- | ------------------------- | ------ |
| `POST` | `/sessions` | Fazer login (obter token) | 200    |

**POST /sessions - Request Body:**

```json
{
  "email": "joao@example.com",
  "password": "senha123"
}
```

**POST /sessions - Response (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "João Silva",
    "email": "joao@example.com",
    "role": "employee"
  }
}
```

**Erros possíveis:**

- `400` - Email ou senha não fornecidos
- `401` - Credenciais inválidas (email não encontrado ou senha incorreta)

**Enviando o token nas requisições:**

```bash
curl -H "Authorization: Bearer SEU_TOKEN_AQUI" http://localhost:3333/refunds
```

---

### Upload de Comprovantes (JWT - Apenas Employees)

| Método | Rota       | Descrição             | Status |
| ------ | ---------- | --------------------- | ------ |
| `POST` | `/uploads` | Upload de comprovante | 200    |

**POST /uploads - Request (Form Data):**

```bash
curl -X POST http://localhost:3333/uploads \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -F "file=@/caminho/para/comprovante.jpg"
```

**Restrições de arquivo:**

- Formatos aceitos: `.png`, `.jpg`, `.jpeg`
- Tamanho máximo: 3MB
- Campo obrigatório: `file`

**POST /uploads - Response (200):**

```json
{
  "filename": "a1b2c3d4_comprovante.jpg"
}
```

**Erros possíveis:**

- `400` - Arquivo não fornecido ou formato inválido
- `401` - Não autenticado
- `403` - Usuário não é employee
- `413` - Arquivo excede 3MB

---

### Reembolsos - CRUD (JWT)

#### Criar Reembolso (Apenas Employees)

| Método | Rota       | Descrição            | Status |
| ------ | ---------- | -------------------- | ------ |
| `POST` | `/refunds` | Criar novo reembolso | 201    |

**POST /refunds - Request Body:**

```json
{
  "name": "Almoço com cliente",
  "amount": 85.5,
  "category": "food",
  "filename": "a1b2c3d4_comprovante.jpg"
}
```

**Campos obrigatórios:**

- `name`: string (descrição do reembolso)
- `amount`: número (valor em reais)
- `category`: enum - `food`, `accommodation`, `transport`, `services`, `others`
- `filename`: string (nome do arquivo retornado no upload)

**POST /refunds - Response (201):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "name": "Almoço com cliente",
  "amount": 85.5,
  "category": "food",
  "filename": "a1b2c3d4_comprovante.jpg",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2026-05-15T10:00:00.000Z",
  "updatedAt": null
}
```

**Erros possíveis:**

- `400` - Validação falhou (campos ausentes, values inválidos)
- `401` - Não autenticado
- `403` - Usuário não é employee

---

#### Listar Reembolsos (Diferentes por Role)

| Método | Rota       | Descrição                          | Status |
| ------ | ---------- | ---------------------------------- | ------ |
| `GET`  | `/refunds` | Listar reembolsos (varia por role) | 200    |

**GET /refunds - Comportamento por Role:**

- **Employee:** Vê apenas seus próprios reembolsos
- **Manager:** Vê todos os reembolsos de todos os employees

**Query Parameters (Todos Opcionais):**

- `page`: Número da página (padrão: 1)
- `perPage`: Registros por página (padrão: 10)
- `name`: Buscar por nome/descrição do reembolso (busca parcial)
- `category`: Filtrar por categoria

**Exemplos de requisição:**

```bash
# Sem filtros
curl -H "Authorization: Bearer TOKEN" http://localhost:3333/refunds

# Com paginação
curl -H "Authorization: Bearer TOKEN" http://localhost:3333/refunds?page=2&perPage=20

# Com busca por nome
curl -H "Authorization: Bearer TOKEN" "http://localhost:3333/refunds?name=almoço"

# Com filtro de categoria
curl -H "Authorization: Bearer TOKEN" "http://localhost:3333/refunds?category=transport"
```

**GET /refunds - Response (200):**

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "name": "Almoço com cliente",
      "amount": 85.5,
      "category": "food",
      "filename": "a1b2c3d4_comprovante.jpg",
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "João Silva",
        "email": "joao@example.com",
        "role": "employee",
        "createdAt": "2026-05-15T10:00:00.000Z"
      },
      "createdAt": "2026-05-15T10:00:00.000Z",
      "updatedAt": null
    }
  ],
  "page": 1,
  "perPage": 10,
  "totalRecords": 1,
  "totalPages": 1
}
```

**Erros possíveis:**

- `401` - Não autenticado

---

#### Obter Reembolso Específico

| Método | Rota           | Descrição                   | Status |
| ------ | -------------- | --------------------------- | ------ |
| `GET`  | `/refunds/:id` | Obter detalhes de reembolso | 200    |

**GET /refunds/:id - Response (200):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "name": "Almoço com cliente",
  "amount": 85.5,
  "category": "food",
  "filename": "a1b2c3d4_comprovante.jpg",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "João Silva",
    "email": "joao@example.com",
    "role": "employee",
    "createdAt": "2026-05-15T10:00:00.000Z"
  },
  "createdAt": "2026-05-15T10:00:00.000Z",
  "updatedAt": null
}
```

**Controle de Acesso:**

- **Employee:** Pode acessar apenas seus próprios reembolsos
- **Manager:** Pode acessar reembolsos de qualquer employee

**Erros possíveis:**

- `401` - Não autenticado
- `403` - Acesso negado (employee tentando ver reembolso de outro)
- `404` - Reembolso não encontrado

---

#### Atualizar Reembolso

| Método | Rota           | Descrição           | Status |
| ------ | -------------- | ------------------- | ------ |
| `PUT`  | `/refunds/:id` | Atualizar reembolso | 200    |

**PUT /refunds/:id - Request Body:**

```json
{
  "name": "Almoço com cliente (atualizado)",
  "amount": 95.0,
  "category": "food",
  "filename": "a1b2c3d4_comprovante_novo.jpg"
}
```

**PUT /refunds/:id - Response (200):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "name": "Almoço com cliente (atualizado)",
  "amount": 95.0,
  "category": "food",
  "filename": "a1b2c3d4_comprovante_novo.jpg",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2026-05-15T10:00:00.000Z",
  "updatedAt": "2026-05-15T11:00:00.000Z"
}
```

**Controle de Acesso:**

- **Employee:** Pode editar apenas seus próprios reembolsos
- **Manager:** Pode editar reembolsos de qualquer employee

**Erros possíveis:**

- `400` - Validação falhou
- `401` - Não autenticado
- `403` - Acesso negado
- `404` - Reembolso não encontrado

---

#### Deletar Reembolso

| Método   | Rota           | Descrição         | Status |
| -------- | -------------- | ----------------- | ------ |
| `DELETE` | `/refunds/:id` | Deletar reembolso | 204    |

**Controle de Acesso:**

- **Employee:** Pode deletar apenas seus próprios reembolsos
- **Manager:** Pode deletar reembolsos de qualquer employee

**DELETE /refunds/:id - Response (204):**

Sem corpo de resposta.

**Erros possíveis:**

- `401` - Não autenticado
- `403` - Acesso negado
- `404` - Reembolso não encontrado

---

## 🛡 Boas Práticas

### 1. Validação em Schema com Zod

Todos os inputs são validados com Zod antes de processar:

```typescript
import z from "zod"

const bodySchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório"),
  email: z.string().email("Email inválido"),
  password: z.string().trim().min(6, "Senha deve ter no mínimo 6 caracteres"),
})

const { name, email, password } = bodySchema.parse(request.body)
```

### 2. Tratamento de Erros Centralizado

- `AppError` para erros da aplicação com status codes customizados
- `ZodError` para erros de validação capturados automaticamente
- Middleware `errorHandler` captura todos os erros e retorna resposta padronizada

```typescript
// Lançar erro customizado
throw new AppError("User not found", 404)
throw new AppError("Invalid credentials", 401)
throw new AppError("Unauthorized access", 403)
throw new AppError("Email already in use", 409)
```

**Exemplo de resposta de erro:**

```json
{
  "error": {
    "message": "Invalid credentials",
    "statusCode": 401
  }
}
```

### 3. Verificações de Existência

Sempre validar recursos antes de usar:

```typescript
const refund = await prisma.refund.findUnique({
  where: { id: refund_id },
  include: { user: true },
})

if (!refund) {
  throw new AppError("Refund not found", 404)
}
```

### 4. Hash Seguro de Senhas

Senhas são hasheadas com bcrypt (6 rounds) antes de salvar:

```typescript
import { hash, compare } from "bcrypt"

// Ao criar usuário
const passwordHash = await hash(password, 6)
await prisma.user.create({
  data: {
    email,
    password: passwordHash,
    name,
  },
})

// Ao validar login
const passwordMatches = await compare(password, user.password)
if (!passwordMatches) {
  throw new AppError("Invalid credentials", 401)
}
```

### 5. Autorização por Role (RBAC)

Middleware protege rotas por role (employee ou manager):

```typescript
// No arquivo de rotas
refundsRoutes.post(
  "/",
  ensureAuthenticated,
  verifyUserAuthorization(["employee"]),
  refundsController.create,
)

// Middleware
export function verifyUserAuthorization(allowedRoles: string[]) {
  return (request: Request, response: Response, next: NextFunction) => {
    const { role } = request.user

    if (!allowedRoles.includes(role)) {
      throw new AppError("User does not have permission", 403)
    }

    return next()
  }
}
```

### 6. JWT com Bearer Token

Autenticação baseada em tokens JWT:

```typescript
// Middleware de validação
const authHeader = request.headers.authorization

if (!authHeader) {
  throw new AppError("JWT token not provided", 401)
}

const [, token] = authHeader.split(" ") // Remove "Bearer "
const { role, sub: user_id } = jwt.verify(token, secret)

request.user = { user_id, role }
```

**Token válido por:** 24 horas

### 7. Upload Seguro de Arquivos

Validação em múltiplas camadas:

```typescript
// Multer middleware valida tipo e tamanho
const upload = multer({
  limits: { fileSize: 3 * 1024 * 1024 }, // 3MB
  fileFilter: (req, file, callback) => {
    const allowedMimes = ["image/png", "image/jpeg"]

    if (!allowedMimes.includes(file.mimetype)) {
      callback(new Error("Invalid file type"))
    } else {
      callback(null, true)
    }
  },
})

// Arquivo é armazenado com hash prefixado ao nome original
const filename = `${randomHash}_${originalname}`
```

### 8. Paginação

Listagens suportam paginação para melhor performance:

```typescript
const page = z.coerce.number().default(1).positive().parse(request.query.page)
const perPage = z.coerce
  .number()
  .default(10)
  .positive()
  .parse(request.query.perPage)

const offset = (page - 1) * perPage

const [data, totalRecords] = await Promise.all([
  prisma.refund.findMany({
    skip: offset,
    take: perPage,
    include: { user: true },
  }),
  prisma.refund.count(),
])

const totalPages = Math.ceil(totalRecords / perPage)
```

---

**Autor:** Matheus Alves | RocketSeat Full-Stack
