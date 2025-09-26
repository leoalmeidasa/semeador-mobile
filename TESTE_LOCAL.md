# 🚀 Como Testar o Semeador Mobile Localmente

## Opção 1: Script Automático (Recomendado)

Execute o script que configura tudo automaticamente:

```bash
cd /home/dev/Documentos/semeador-mobile
./start-local.sh
```

## Opção 2: Configuração Manual

### 1. Backend (Rails API)

#### Com Docker:
```bash
# Iniciar serviços
docker-compose up -d

# Verificar logs
docker-compose logs -f backend
```

#### Sem Docker (PostgreSQL local):
```bash
cd backend

# Instalar dependências
bundle install

# Criar banco de dados
createdb semeador_development

# Rodar migrações
rails db:create
rails db:migrate

# Iniciar servidor
rails s -p 3001
```

### 2. Frontend Mobile (React Native)

```bash
cd mobile

# Instalar dependências
npm install

# Iniciar Expo
npx expo start
```

## 📱 Testando no Celular

1. **Instale o Expo Go** no seu dispositivo:
   - [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [iOS](https://apps.apple.com/app/expo-go/id982107779)

2. **Conecte na mesma rede Wi-Fi** que seu computador

3. **Escaneie o QR Code** que aparece no terminal

## 💻 Testando no Emulador

### Android:
```bash
npm run android
```

### iOS (apenas Mac):
```bash
npm run ios
```

### Web:
```bash
npm run web
```

## 🔧 Configurações de API

Se estiver testando no celular físico, você precisa usar o IP da sua máquina:

1. Descubra seu IP local:
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

2. Edite o arquivo `mobile/App.js`:
```javascript
const API_URL = 'http://SEU_IP_LOCAL:3001/api/v1';
```

## 📊 Funcionalidades Disponíveis para Teste

### No App Mobile:
- ✅ Dashboard com saldo e versículo do dia
- ✅ Adicionar transações (receitas/despesas)
- ✅ Marcar transações como dízimo/oferta
- ✅ Visualizar porcentagem de dízimo
- ✅ Lista de transações recentes

### Dados de Teste:
O app já vem com dados mockados para facilitar os testes:
- Saldo inicial: R$ 1.250,00
- Transações de exemplo
- Versículo do dia

## 🐛 Troubleshooting

### Erro: "Metro bundler not found"
```bash
npx expo start --clear
```

### Erro: "Cannot connect to API"
- Verifique se o backend está rodando: `curl http://localhost:3001/api/v1`
- Use o IP correto se estiver no celular

### Erro: "PostgreSQL connection failed"
```bash
# Verificar se PostgreSQL está rodando
pg_isready

# Ou usar Docker
docker-compose up postgres
```

### Limpar cache do Expo:
```bash
npx expo start -c
```

## 📝 Credenciais Padrão

- **Database**: semeador / semeador123
- **JWT Secret**: configurado no docker-compose.yml

## 🎯 Próximos Passos

Após testar localmente, você pode:

1. **Implementar autenticação real** no backend
2. **Conectar o app com a API real** ao invés de dados mockados
3. **Adicionar mais telas** (login, perfil, relatórios)
4. **Configurar push notifications**
5. **Preparar para produção** (builds para App Store/Play Store)

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs: `docker-compose logs`
2. Reinicie os serviços: `docker-compose restart`
3. Limpe e reinstale: `rm -rf node_modules && npm install`