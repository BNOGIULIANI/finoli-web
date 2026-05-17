# 🐚 FINOLI · Sitio web

Sitio web oficial de **FINOLI**, tienda vintage en Buenos Aires.
Av. Santa Fe 2729, Local 28, Galería Patio del Liceo · CABA

---

## 📁 Estructura del proyecto

```
finoli-web/
├── index.html              ← Página principal (catálogo)
├── admin.html              ← Panel admin (agregar/editar productos)
├── vercel.json             ← Configuración de Vercel
├── README.md               ← Este archivo
├── .gitignore              ← Archivos que no van a Git
│
├── data/
│   ├── products.json       ← ⭐ PRODUCTOS (acá se editan)
│   └── store.json          ← Info del local + config Mercado Pago
│
└── assets/
    ├── css/
    │   └── styles.css      ← Estilos visuales
    ├── js/
    │   ├── app.js          ← Lógica de la página principal
    │   ├── store.js        ← Carga de datos
    │   ├── cart.js         ← Carrito de compras
    │   └── admin.js        ← Lógica del panel admin
    └── img/
        └── favicon.svg     ← Logo del navegador
```

---

## 🚀 Cómo subir el sitio (Deploy en Vercel)

### Primera vez:

1. Crear cuenta en **GitHub** (https://github.com)
2. Crear repositorio nuevo `finoli-web`
3. Subir todos estos archivos al repo (con Git o por la web)
4. Crear cuenta en **Vercel** (https://vercel.com) conectando con GitHub
5. En Vercel: "New Project" → seleccionar `finoli-web` → Deploy
6. Vercel detecta automáticamente el sitio estático
7. Listo. URL pública: `finoli-web.vercel.app`

Cada cambio que pushees a GitHub → Vercel redeploya automáticamente.

---

## ✏️ Cómo agregar/editar productos

### Opción 1: Panel Admin (recomendado)

1. Ir a `tu-sitio.vercel.app/admin`
2. Contraseña: **`finoli2025`** (cambiar en `assets/js/admin.js` línea 7)
3. Agregar/editar desde el formulario
4. Clic en **"Exportar JSON"**
5. Subir el JSON descargado al repo en `data/products.json`
6. Vercel actualiza solo

### Opción 2: Editar JSON directamente

Abrir `data/products.json` y modificar/agregar productos.

**Categorías válidas** (copiar exactamente):
- `Camisas`
- `Remeras`
- `Tapados y abrigos`
- `Camperas`
- `Pantalones`
- `Accesorios`
- `Otros`

**Estructura de un producto:**
```json
{
  "id": "campera-001",
  "name": "Campera de cuero vintage",
  "category": "Camperas",
  "price": 48000,
  "sizes": ["M", "L"],
  "colors": ["Negro"],
  "material": "Cuero genuino",
  "condition": "Impecable",
  "description": "Descripción detallada...",
  "images": ["https://res.cloudinary.com/finoli/.../foto.jpg"],
  "available": true,
  "stock": 1,
  "dateAdded": "2025-05-16",
  "paymentMethods": ["whatsapp", "mercadoPago"]
}
```

---

## 📸 Cómo subir fotos (Cloudinary)

1. Crear cuenta gratuita en https://cloudinary.com
2. Dashboard → **Media Library** → arrastrar fotos
3. Para cada foto, copiar la **Delivery URL**
4. Pegar la URL en el campo `images` del producto

**Tip**: Agregá `?w=800&q=80` al final para optimizar tamaño.

---

## 💳 Activar Mercado Pago (próxima fase)

Estructura ya preparada. Para activar:

1. Crear cuenta vendedor en https://www.mercadopago.com.ar
2. **Tu negocio → Credenciales** → copiar Public Key
3. Editar `data/store.json`:
   ```json
   "mercadoPago": {
     "enabled": true,
     "publicKey": "APP_USR-TU-PUBLIC-KEY"
   }
   ```
4. Necesitará un endpoint serverless para procesar pagos (próxima iteración)

> ⚠️ La **Access Token** NUNCA va en este archivo (queda público). Usar variables de entorno en Vercel.

---

## 🔧 Personalización rápida

**Cambiar contraseña admin:**
- `assets/js/admin.js` línea 7

**Cambiar info de contacto:**
- `data/store.json`

**Cambiar colores:**
- `assets/css/styles.css` líneas 7-17 (variables CSS al inicio)

---

## 🆘 Problemas frecuentes

**"Los productos no se cargan"**
→ Validar JSON en https://jsonlint.com

**"El WhatsApp no abre"**
→ Verificar número en `data/store.json` (formato `+541167192383`, sin guiones)

**"Las fotos no se ven"**
→ NO usar URLs de Instagram (las bloquean). Usar Cloudinary.

---

**FINOLI** · Hecho con ❤️ en Buenos Aires · 2025
