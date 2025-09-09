#!/bin/bash

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🏥 Medical Appointment Backend - Setup Script${NC}"
echo "================================================="

# Verificar Node.js
echo -e "\n${YELLOW}Verificando Node.js...${NC}"
if command -v node &> /dev/null; then
    echo -e "${GREEN}✓ Node.js $(node --version) encontrado${NC}"
else
    echo -e "${RED}✗ Node.js no encontrado. Por favor instálalo primero.${NC}"
    exit 1
fi

# Verificar npm
echo -e "\n${YELLOW}Verificando npm...${NC}"
if command -v npm &> /dev/null; then
    echo -e "${GREEN}✓ npm $(npm --version) encontrado${NC}"
else
    echo -e "${RED}✗ npm no encontrado.${NC}"
    exit 1
fi

# Instalar dependencias
echo -e "\n${YELLOW}Instalando dependencias...${NC}"
npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Dependencias instaladas correctamente${NC}"
else
    echo -e "${RED}✗ Error instalando dependencias${NC}"
    exit 1
fi

# Compilar TypeScript
echo -e "\n${YELLOW}Compilando TypeScript...${NC}"
npx tsc --noEmit

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ TypeScript compilado correctamente${NC}"
else
    echo -e "${RED}✗ Error compilando TypeScript${NC}"
    exit 1
fi

# Ejecutar tests
echo -e "\n${YELLOW}Ejecutando tests...${NC}"
npm test

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Tests ejecutados correctamente${NC}"
else
    echo -e "${RED}✗ Error ejecutando tests${NC}"
    exit 1
fi

# Verificar archivo .env
echo -e "\n${YELLOW}Verificando configuración...${NC}"
if [ -f ".env" ]; then
    echo -e "${GREEN}✓ Archivo .env encontrado${NC}"
else
    echo -e "${YELLOW}⚠ Archivo .env no encontrado. Copiando desde .env.example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${GREEN}✓ Archivo .env creado${NC}"
    else
        echo -e "${RED}✗ Archivo .env.example no encontrado${NC}"
    fi
fi

echo -e "\n${GREEN}🎉 Setup completado exitosamente!${NC}"
echo -e "\n${YELLOW}Próximos pasos:${NC}"
echo "1. Configura tus variables de entorno en el archivo .env"
echo "2. Configura AWS CLI: aws configure"
echo "3. Despliega el proyecto: npm run deploy"
echo "4. Para desarrollo local: npm run dev"

echo -e "\n${YELLOW}Comandos útiles:${NC}"
echo "• npm run dev      - Ejecutar en modo desarrollo"
echo "• npm test         - Ejecutar tests"
echo "• npm run build    - Compilar TypeScript"
echo "• npm run deploy   - Desplegar a AWS"
echo "• npm run remove   - Remover stack de AWS"
