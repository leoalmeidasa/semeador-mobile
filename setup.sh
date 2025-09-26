#!/bin/bash

echo "Configurando Semeador Mobile..."

# Criar estrutura de diretórios
mkdir -p backend
mkdir -p mobile

# Configurar Backend Rails API
echo "Configurando Backend Rails API..."
cd backend

# Criar Gemfile
cat > Gemfile << 'EOF'
source "https://rubygems.org"

ruby "3.2.0"

gem "rails", "~> 7.2.2"
gem "pg", "~> 1.1"
gem "puma", ">= 5.0"
gem "bootsnap", require: false
gem "tzinfo-data", platforms: %i[ windows jruby ]

# API
gem "rack-cors"
gem "jsonapi-serializer"

# Authentication
gem "bcrypt", "~> 3.1.7"
gem "jwt"

# Background jobs
gem "redis", ">= 4.0.1"
gem "sidekiq"

group :development, :test do
  gem "debug", platforms: %i[ mri windows ], require: "debug/prelude"
  gem "brakeman", require: false
  gem "rubocop-rails-omakase", require: false
end

group :development do
  gem "spring"
end
EOF

# Inicializar Rails API
bundle install
rails new . --api --database=postgresql --skip-git --skip-test --skip-bundle --force

cd ..

# Configurar Mobile React Native
echo "Configurando React Native com Expo..."
cd mobile

# Criar package.json
cat > package.json << 'EOF'
{
  "name": "semeador-mobile",
  "version": "1.0.0",
  "main": "node_modules/expo/AppEntry.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "expo": "~51.0.0",
    "expo-status-bar": "~1.12.0",
    "react": "18.3.1",
    "react-native": "0.75.0",
    "@react-navigation/native": "^6.1.0",
    "@react-navigation/native-stack": "^6.9.0",
    "@react-navigation/bottom-tabs": "^6.5.0",
    "react-native-screens": "~3.32.0",
    "react-native-safe-area-context": "4.10.0",
    "axios": "^1.7.0",
    "@react-native-async-storage/async-storage": "~1.23.0",
    "react-native-paper": "^5.12.0",
    "react-native-vector-icons": "^10.0.0",
    "react-native-chart-kit": "^6.12.0",
    "react-native-svg": "15.2.0",
    "expo-linear-gradient": "~13.0.0",
    "react-native-gesture-handler": "~2.16.0"
  },
  "devDependencies": {
    "@babel/core": "^7.20.0",
    "@types/react": "~18.3.0",
    "@types/react-native": "~0.73.0",
    "typescript": "~5.5.0"
  },
  "private": true
}
EOF

# Instalar dependências
npm install

cd ..

echo "Estrutura básica criada!"
echo "Execute os seguintes comandos para continuar:"
echo "1. cd backend && rails db:create db:migrate"
echo "2. cd mobile && npx expo start"