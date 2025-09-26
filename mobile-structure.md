# Estrutura Mobile React Native

## Arquitetura do App

```
mobile/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Loading.tsx
│   │   ├── charts/
│   │   │   ├── TitheChart.tsx
│   │   │   └── ExpenseChart.tsx
│   │   └── cards/
│   │       ├── VerseCard.tsx
│   │       ├── TitheCard.tsx
│   │       └── TransactionCard.tsx
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── RegisterScreen.tsx
│   │   │   └── SplashScreen.tsx
│   │   ├── main/
│   │   │   ├── DashboardScreen.tsx
│   │   │   ├── TransactionsScreen.tsx
│   │   │   ├── TitheScreen.tsx
│   │   │   └── ProfileScreen.tsx
│   │   └── modals/
│   │       ├── AddTransactionModal.tsx
│   │       ├── AddTitheModal.tsx
│   │       └── VerseDetailModal.tsx
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   └── MainNavigator.tsx
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.service.ts
│   │   ├── transaction.service.ts
│   │   └── verse.service.ts
│   ├── store/
│   │   ├── auth.store.ts
│   │   ├── transaction.store.ts
│   │   └── app.store.ts
│   ├── utils/
│   │   ├── constants.ts
│   │   ├── helpers.ts
│   │   └── validators.ts
│   └── types/
│       ├── models.ts
│       └── navigation.ts
├── assets/
│   ├── images/
│   └── fonts/
├── App.tsx
└── app.json
```

## Telas Principais

### 1. Dashboard
- Saldo atual
- Dízimo do mês
- Versículo do dia
- Gráfico de gastos
- Lembretes espirituais

### 2. Transações
- Lista de transações
- Filtros por categoria
- Adicionar receita/despesa
- Marcar como dízimo/oferta

### 3. Dízimos e Ofertas
- Histórico de contribuições
- Análise de fidelidade
- Sugestão de dízimo
- Tipos de ofertas

### 4. Versículos
- Versículo diário
- Busca por tópico
- Favoritos
- Compartilhamento

### 5. Perfil
- Configurações da conta
- Preferências de lembretes
- Igreja/denominação
- Metas financeiras

## Componentes Chave

### VerseCard
```tsx
interface VerseCardProps {
  reference: string;
  text: string;
  topic: string;
  onShare?: () => void;
}
```

### TitheAnalytics
```tsx
interface TitheAnalyticsProps {
  monthlyIncome: number;
  titheGiven: number;
  percentage: number;
  faithfulnessLevel: string;
}
```

### TransactionForm
```tsx
interface TransactionFormProps {
  type: 'income' | 'expense';
  categories: Category[];
  onSubmit: (data: TransactionData) => void;
  isTithe?: boolean;
}
```

## Tema e Estilo

### Cores
```typescript
const colors = {
  primary: '#4A148C', // Roxo (realeza)
  secondary: '#FFD700', // Dourado
  accent: '#00897B', // Verde água
  background: '#F5F5F5',
  surface: '#FFFFFF',
  text: '#212121',
  textSecondary: '#757575',
  tithe: '#4CAF50',
  offering: '#FF9800',
  expense: '#F44336',
  income: '#2196F3'
};
```

### Fontes
- Heading: 'Montserrat-Bold'
- Body: 'OpenSans-Regular'
- Verse: 'Merriweather-Italic'

## Navegação

### Tab Navigator
- Dashboard (Home)
- Transações (Wallet)
- Dízimos (Heart)
- Versículos (Book)
- Perfil (User)

### Stack Navigator
- Auth Stack (Login/Register)
- Main Stack (App principal)
- Modal Stack (Formulários)