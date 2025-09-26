#!/bin/bash

echo "🚀 Iniciando Semeador Mobile - Ambiente Local"
echo "============================================"

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar se Docker está instalado
if ! command -v docker &> /dev/null; then
    echo -e "${YELLOW}⚠️  Docker não encontrado. Instalando via script alternativo...${NC}"

    # Opção 1: Usar PostgreSQL local se disponível
    if command -v psql &> /dev/null; then
        echo -e "${GREEN}✅ PostgreSQL encontrado localmente${NC}"
        echo "Configurando banco de dados local..."

        # Criar banco de dados
        createdb semeador_development 2>/dev/null || true

        # Configurar backend sem Docker
        echo -e "${BLUE}📦 Instalando dependências do backend...${NC}"
        cd backend
        bundle install || {
            echo -e "${YELLOW}Bundle não encontrado. Instale Ruby e Bundler primeiro.${NC}"
            exit 1
        }

        # Configurar banco
        rails db:create 2>/dev/null || true
        rails db:migrate

        # Iniciar backend
        echo -e "${GREEN}🚀 Iniciando backend na porta 3001...${NC}"
        rails s -p 3001 &
        BACKEND_PID=$!

        cd ..
    else
        echo -e "${YELLOW}PostgreSQL não encontrado. Use Docker ou instale PostgreSQL.${NC}"
    fi
else
    # Usar Docker Compose
    echo -e "${BLUE}🐳 Usando Docker Compose...${NC}"
    docker-compose up -d

    echo -e "${GREEN}✅ Backend rodando em http://localhost:3001${NC}"
fi

# Configurar Mobile
echo -e "${BLUE}📱 Configurando aplicativo mobile...${NC}"
cd mobile

# Instalar dependências se necessário
if [ ! -d "node_modules" ]; then
    echo "Instalando dependências do React Native..."
    npm install
fi

# Criar pasta assets se não existir
mkdir -p assets

# Criar ícones placeholder se não existirem
if [ ! -f "assets/icon.png" ]; then
    echo -e "${YELLOW}Criando assets placeholder...${NC}"
    # Criar um arquivo PNG básico (1x1 pixel)
    printf '\x89\x50\x4e\x47\x0d\x0a\x1a\x0a\x00\x00\x00\x0d\x49\x48\x44\x52\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90\x77\x53\xde\x00\x00\x00\x0c\x49\x44\x41\x54\x08\x99\x63\xf8\x0f\x00\x00\x01\x01\x00\x00\x50\xcc\x7b\x6e\x00\x00\x00\x00\x49\x45\x4e\x44\xae\x42\x60\x82' > assets/icon.png
    cp assets/icon.png assets/splash.png
    cp assets/icon.png assets/adaptive-icon.png
    cp assets/icon.png assets/favicon.png
fi

echo ""
echo "============================================"
echo -e "${GREEN}✅ Ambiente configurado com sucesso!${NC}"
echo ""
echo "📱 Para iniciar o app mobile, execute:"
echo -e "${BLUE}   cd mobile && npx expo start${NC}"
echo ""
echo "🌐 Endpoints da API disponíveis em:"
echo "   http://localhost:3001/api/v1"
echo ""
echo "📲 Para testar no celular:"
echo "   1. Instale o app Expo Go"
echo "   2. Escaneie o QR Code que aparecerá"
echo ""
echo -e "${YELLOW}💡 Dica: Use 'npm run android' ou 'npm run ios' para emuladores${NC}"
echo "============================================"

# Iniciar Expo
echo -e "${GREEN}🚀 Iniciando Expo...${NC}"
npx expo start

# Cleanup ao sair
trap "echo 'Encerrando serviços...'; kill $BACKEND_PID 2>/dev/null; docker-compose down 2>/dev/null" EXIT