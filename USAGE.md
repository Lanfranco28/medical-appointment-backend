# 🚀 Guía Simple para Usar la API

## 1. INICIAR EL SERVIDOR LOCAL

```bash
npx serverless offline start --stage dev
```

El servidor estará disponible en: `http://localhost:3000`

## 2. PROBAR LA API

### Crear una cita para Perú:
```bash
curl -X POST http://localhost:3000/dev/appointment \
# 🚀 Guía Simple para Usar la API

## 1. INICIAR EL SERVIDOR LOCAL

```bash
npx serverless offline start --stage dev
```

El servidor estará disponible en: `http://localhost:3000`

## 2. PROBAR LA API

### Crear una cita para Perú:
```bash
curl -X POST http://localhost:3000/dev/appointment \
-H "Content-Type: application/json" \
-d '{
  "insuredId": "12345",
  "scheduleId": 100,
  "countryISO": "PE"
}'
```

### Crear una cita para Chile:
```bash
curl -X POST http://localhost:3000/dev/appointment \
-H "Content-Type: application/json" \
-d '{
  "insuredId": "67890",
  "scheduleId": 200,
  "countryISO": "CL"
}'
```

### Obtener citas de un asegurado:
```bash
curl http://localhost:3000/dev/appointment/12345
```

## 3. DESPLEGAR A AWS

### Desarrollo:
```bash
# Asegúrate de tener configuradas tus credenciales AWS
aws configure

# Desplegar en desarrollo
npx serverless deploy --stage dev
```

### Producción:
```bash
# ✅ Comando para desplegar
npx serverless deploy --stage prod

# Resultado esperado:
# ✅ URL: https://api-id.execute-api.us-east-1.amazonaws.com/prod
# ✅ Endpoints:
#   POST https://api-id.execute-api.us-east-1.amazonaws.com/prod/appointment
#   GET  https://api-id.execute-api.us-east-1.amazonaws.com/prod/appointment/{insuredId}
```

## 4. CONFIGURAR GIT

```bash
# ✅ Proyecto listo para Git
git init
git add .
git commit -m "feat: Medical Appointment Backend implementation"
git remote add origin https://github.com/USER/medical-appointment-backend.git
git push -u origin main
```

## 5. PROBAR EN PRODUCCIÓN

Después del deploy, obtendrás una URL como:
`https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/prod`

Usa esa URL en lugar de `http://localhost:3000/dev`

## 6. LOGS

Para ver logs en AWS:
```bash
npx serverless logs -f appointment --stage dev --tail
```

## 🎯 ENDPOINTS DISPONIBLES

- **POST** `/appointment` - Crear nueva cita
- **GET** `/appointment/{insuredId}` - Obtener citas por asegurado

## 📊 SWAGGER UI

Puedes ver la documentación completa en:
- Local: http://localhost:3000/dev/docs (si tienes Swagger UI configurado)
- Archivo: `docs/openapi.yaml`
-d '{
  "insuredId": "12345",
  "scheduleId": 100,
  "countryISO": "PE"
}'
```

### Crear una cita para Chile:
```bash
curl -X POST http://localhost:3000/dev/appointment \
-H "Content-Type: application/json" \
-d '{
  "insuredId": "67890",
  "scheduleId": 200,
  "countryISO": "CL"
}'
```

### Obtener citas de un asegurado:
```bash
curl http://localhost:3000/dev/appointment/12345
```

## 3. DESPLEGAR A AWS

```bash
# Asegúrate de tener configuradas tus credenciales AWS
aws configure

# Desplegar
npx serverless deploy --stage dev
```

## 4. PROBAR EN PRODUCCIÓN

Después del deploy, obtendrás una URL como:
`https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/dev`

Usa esa URL en lugar de `http://localhost:3000/dev`

## 5. LOGS

Para ver logs en AWS:
```bash
npx serverless logs -f appointment --stage dev --tail
```

## 🎯 ENDPOINTS DISPONIBLES

- **POST** `/appointment` - Crear nueva cita
- **GET** `/appointment/{insuredId}` - Obtener citas por asegurado

## 📊 SWAGGER UI

Puedes ver la documentación completa en:
- Local: http://localhost:3000/dev/docs (si tienes Swagger UI configurado)
- Archivo: `docs/openapi.yaml`
