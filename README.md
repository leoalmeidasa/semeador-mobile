# Semeador Mobile - Controle Financeiro Cristão

Aplicativo mobile para controle financeiro baseado em princípios bíblicos.

## Estrutura do Projeto

```
semeador-mobile/
├── backend/          # Rails API
│   ├── app/
│   ├── config/
│   └── db/
└── mobile/           # React Native App
    ├── src/
    ├── components/
    └── screens/
```

## Funcionalidades

- Sistema de Dízimos e Ofertas
- Categorias Cristãs de Gastos
- Versículos Diários sobre Finanças
- Dashboard com Métricas Bíblicas
- Lembretes Espirituais
- Conselheiro Financeiro Cristão

## Stack Tecnológica

### Backend
- Ruby on Rails 7.x (API mode)
- PostgreSQL
- JWT Authentication
- CORS configurado

### Mobile
- React Native
- Expo
- React Navigation
- Axios para API
- AsyncStorage

## Instalação

### Backend

```bash
cd backend
bundle install
rails db:create db:migrate db:seed
rails s -p 3001
```

### Mobile

```bash
cd mobile
npm install
npx expo start
```

## API Endpoints

### Autenticação
- POST /api/v1/auth/login
- POST /api/v1/auth/register
- POST /api/v1/auth/logout

### Transações
- GET /api/v1/transactions
- POST /api/v1/transactions
- PUT /api/v1/transactions/:id
- DELETE /api/v1/transactions/:id

### Dízimos e Ofertas
- GET /api/v1/tithes
- POST /api/v1/tithes
- GET /api/v1/tithes/analytics

### Versículos
- GET /api/v1/verses/daily
- GET /api/v1/verses/topic/:topic

### Dashboard
- GET /api/v1/dashboard
- GET /api/v1/dashboard/monthly-report

## Licença

MIT