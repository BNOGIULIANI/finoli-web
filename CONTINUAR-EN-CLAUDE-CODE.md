# 🚀 Continuar en Claude Code · Paso a paso

Esta guía te lleva desde "tengo el ZIP descargado" hasta "el sitio está en vivo en Internet".

---

## 📍 Punto de partida

Tenés:
- ✅ El ZIP con todo el proyecto FINOLI
- ✅ Claude Code instalado en tu PC (Windows)
- ✅ Cuenta GitHub (o vas a crearla)
- ✅ Cuenta Vercel (o vas a crearla)

---

## PASO 1 · Preparar el proyecto en tu PC

### 1.1 — Descomprimir el ZIP

1. Descargar `finoli-web.zip` (te lo dejo abajo)
2. Crear la carpeta donde vivirá el proyecto. Te sugiero:
   ```
   C:\Users\Bruno\proyectos\finoli-web
   ```
3. Descomprimir el ZIP dentro de esa carpeta

Debería quedarte así:
```
C:\Users\Bruno\proyectos\finoli-web\
├── index.html
├── admin.html
├── README.md
├── vercel.json
├── .gitignore
├── data\
└── assets\
```

### 1.2 — Verificar que funciona localmente

Antes de tocar nada, probemos que el sitio funciona:

1. Abrir el archivo `index.html` directamente en el navegador → ⚠️ **NO va a funcionar bien** (los `fetch()` de JSON requieren un servidor)
2. **Solución**: abrir el proyecto en Claude Code y levantar un servidor local

---

## PASO 2 · Abrir en Claude Code

### 2.1 — Lanzar Claude Code

Abrir terminal (PowerShell o cmd) y ejecutar:

```bash
cd C:\Users\Bruno\proyectos\finoli-web
claude
```

Claude Code se abre y reconoce la carpeta.

### 2.2 — Primera instrucción a Claude Code

Copiá y pegá este prompt como primer mensaje:

```
Hola. Soy Bruno. Continuamos un proyecto que armé con Claude en chat.

CONTEXTO:
- Es un sitio web vintage llamado FINOLI para mi amiga.
- HTML + CSS + JS vanilla (sin React, sin build step).
- Tiene catálogo de productos, carrito, checkout por WhatsApp, panel admin.
- Estructura para Mercado Pago lista pero no activada.
- Los productos están en data/products.json.
- La info del local en data/store.json.
- Panel admin en /admin.html (contraseña: finoli2025).

ESTÁNDARES QUE QUIERO MANTENER:
- Mobile-first, responsive.
- Paleta: cremas (#F4ECD8) + azul FINOLI (#1E47B5).
- Tipografía: Fraunces (display) + DM Sans (body).
- Editorial vintage feel, NO genérico AI-slop.
- Comentarios en español en el código.

PRIMER PASO:
Quiero levantar un servidor local para probar el sitio.
Por favor, sugerime cómo y arrancalo.
```

Claude Code va a sugerirte algo como:

```bash
# Con Python (si tenés Python instalado):
python -m http.server 8000

# O con Node (si tenés):
npx serve .
```

Andá a `http://localhost:8000` y deberías ver FINOLI funcionando.

---

## PASO 3 · Subir a GitHub

### 3.1 — Crear repositorio en GitHub

1. Ir a https://github.com → **New repository**
2. Nombre: `finoli-web`
3. Descripción: "Sitio web de FINOLI · Vintage shop Buenos Aires"
4. Visibilidad: **Public** (Vercel funciona mejor con repos públicos en plan gratis)
5. NO marcar "Add README" (ya tenés uno)
6. **Create repository**

### 3.2 — Conectar tu carpeta local al repo

GitHub te muestra instrucciones después de crear el repo. Pedile a Claude Code:

```
Inicializa Git en este proyecto y conectalo al repo:
https://github.com/[TU-USUARIO]/finoli-web.git

Hacé el primer commit con mensaje "Initial commit: FINOLI website v1"
y pusheá a main.
```

Claude Code va a correr algo así:

```bash
git init
git add .
git commit -m "Initial commit: FINOLI website v1"
git branch -M main
git remote add origin https://github.com/[TU-USUARIO]/finoli-web.git
git push -u origin main
```

⚠️ La primera vez Git te va a pedir autenticación con GitHub. Si no tenés Git configurado:
- **Username**: tu username de GitHub
- **Password**: NO tu contraseña real. Tenés que generar un **Personal Access Token**:
  - GitHub → Settings → Developer settings → Personal access tokens → Generate
  - Permisos: `repo` (todos)
  - Copiar el token y pegarlo como password

---

## PASO 4 · Deploy en Vercel

### 4.1 — Crear cuenta en Vercel

1. Ir a https://vercel.com
2. **Sign Up** → "Continue with GitHub" (lo más simple)
3. Autorizar Vercel para acceder a tus repos

### 4.2 — Importar el repo

1. Dashboard de Vercel → **Add New** → **Project**
2. Te muestra la lista de tus repos de GitHub
3. Buscar `finoli-web` → **Import**
4. Configuración:
   - **Framework Preset**: Other (es HTML estático)
   - **Build Command**: dejar vacío
   - **Output Directory**: dejar vacío
5. **Deploy**

En ~30 segundos tenés URL como `finoli-web-bruno.vercel.app` 🎉

### 4.3 — Verificar que todo funciona

Probar:
- ✅ Página principal carga
- ✅ Productos aparecen
- ✅ Filtros funcionan
- ✅ Agregar al carrito funciona
- ✅ Botón WhatsApp abre con mensaje correcto
- ✅ `/admin` pide contraseña (`finoli2025`)
- ✅ Responsive en celular

---

## PASO 5 · Workflow continuo con Claude Code

Una vez que está deployado, este es el ciclo de trabajo:

### Para cualquier cambio (texto, color, agregar feature):

1. En Claude Code, decile lo que querés cambiar:
   ```
   Cambiá el color azul del logo a #2A4FB8 y verificá que se vea bien en mobile.
   ```
2. Claude Code edita los archivos
3. Vos revisás en local (`localhost:8000`)
4. Cuando te gusta:
   ```
   Hacé commit con mensaje "Ajuste color azul logo" y pusheá a main.
   ```
5. Vercel redeploya en 30 segundos automáticamente

### Para agregar productos (lo que tu amiga va a hacer):

**Opción A — Via panel admin (lo más fácil):**
1. Tu amiga entra a `finoli-web.vercel.app/admin`
2. Agrega productos
3. Clic "Exportar JSON"
4. Te pasa el archivo descargado
5. Vos lo reemplazás en `data/products.json` y hacés push

**Opción B — Edición directa en GitHub:**
1. Tu amiga (o vos) va al repo en GitHub
2. Abre `data/products.json` → clic en ✏️ (lápiz)
3. Edita en el navegador → "Commit changes"
4. Vercel redeploya solo

---

## PASO 6 · Próximos pasos sugeridos

Una vez que está todo funcionando, podés decirle a Claude Code:

### 6.1 — Reemplazar fotos de placeholder por fotos reales

```
Las fotos actuales son de Unsplash (placeholder). Necesito subir las fotos
reales del Instagram de FINOLI a Cloudinary. Guiame paso a paso para:
1. Crear cuenta Cloudinary
2. Subir un lote de fotos
3. Reemplazar las URLs en products.json
```

### 6.2 — Activar dominio propio

```
Tengo el dominio finoli.com.ar (o el que sea). Guiame para conectarlo a Vercel.
```

### 6.3 — Activar Mercado Pago

```
Mi amiga abrió cuenta de Mercado Pago como vendedora. Tiene la Public Key.
Hay que crear un endpoint serverless en Vercel para procesar pagos.
Guiame paso a paso.
```

### 6.4 — Analytics (saber cuántos visitan)

```
Quiero agregar Vercel Analytics (gratis) para saber cuántas visitas tiene
el sitio. Es solo un script. Guiame.
```

---

## 🆘 Si algo se rompe

### "El sitio no carga en Vercel"
- Verificar en Vercel → tu proyecto → Deployments → último deploy → ver logs
- Pedirle a Claude Code: "Hay un error en Vercel: [pegar el log]. Arreglalo."

### "Hice push y no se ve el cambio"
- Vercel a veces tarda 1 min. Refrescar con Ctrl+F5 (limpia cache)
- Verificar en Vercel que el deploy fue exitoso

### "products.json se corrompió"
- Validar el JSON en https://jsonlint.com
- Si rompiste algo, en GitHub podés revertir al commit anterior

### "Quiero deshacer un cambio"
```
En Claude Code: "Reverti el último commit"
```

---

## 📋 Checklist de salida

Antes de pasarle el sitio a tu amiga, verificá:

- [ ] Sitio deployado en Vercel
- [ ] URL custom configurada (opcional)
- [ ] Contraseña admin cambiada (no dejar `finoli2025`)
- [ ] Fotos reales subidas a Cloudinary
- [ ] Productos reales cargados (no los de demo)
- [ ] Probado checkout WhatsApp con número real
- [ ] Probado en celular (Android + iOS si podés)
- [ ] Tu amiga tiene:
   - URL del sitio
   - Acceso al panel admin (URL + contraseña nueva)
   - Acceso a la cuenta GitHub (o solo al panel admin)
   - Acceso a Cloudinary (para subir fotos)
   - README.md leído

---

## 💡 Tips para trabajar con Claude Code

- **Hablá en español**, te entiende perfecto y mantiene los comentarios en español
- **Pediles diffs antes de aplicar**: "Mostrame qué vas a cambiar antes de aplicarlo"
- **Hacé commits pequeños**: un cambio = un commit, hace todo más manejable
- **Cuando algo no funciona, copiá el error completo**: "Me sale este error: [pegar]. Arreglalo."
- **Usá Git como red de seguridad**: si rompiste algo, `git reset --hard HEAD~1` te salva

---

¡Suerte con FINOLI! 🐚✨
