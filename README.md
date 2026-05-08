# Feed Personal

Tu feed privado de imágenes y vídeos. Una alternativa tranquila al scroll infinito de redes sociales — solo con el contenido que tú eliges.

**Todo se guarda localmente en tu dispositivo. Sin servidores, sin cuentas, sin tracking.**

---

## ✨ Funcionalidades

- 📱 Feed vertical tipo Reels/TikTok con mezcla aleatoria inteligente (nunca repite el mismo consecutivo)
- 🖼 Sube imágenes y vídeos desde tu galería
- 🏷 Organiza por categorías y etiquetas
- ⭐ Marca favoritos
- 🔍 Búsqueda en la biblioteca
- 📦 100% local con IndexedDB
- 📲 Instalable como PWA en móvil

---

## 🚀 Cómo ejecutar en local

### Requisitos

- [Node.js](https://nodejs.org/) versión 18 o superior
- npm (viene incluido con Node.js)

### Pasos

```bash
# 1. Clona el repositorio
git clone https://github.com/TU_USUARIO/feed-personal.git
cd feed-personal

# 2. Instala dependencias
npm install

# 3. Lanza el servidor de desarrollo
npm run dev
```

Abre `http://localhost:5173/feed-personal/` en tu navegador.

### Probar en móvil (red local)

Con el servidor de desarrollo activo:

1. Encuentra la IP de tu ordenador (ej. `192.168.1.50`):
   - **Mac/Linux:** `ipconfig getifaddr en0` o `hostname -I`
   - **Windows:** `ipconfig` → busca "Dirección IPv4"

2. En `vite.config.js`, el servidor ya acepta conexiones externas. Lanza con:

```bash
npm run dev -- --host
```

3. En tu móvil (en la misma red Wi-Fi), abre: `http://192.168.1.50:5173/feed-personal/`

---

## 🌐 Desplegar en GitHub Pages

### Paso 1 — Crea el repositorio

1. Ve a [github.com/new](https://github.com/new)
2. Nombre del repositorio: `feed-personal`
3. Déjalo **público** (GitHub Pages gratuito requiere repositorio público)
4. **No** inicialices con README (ya tienes uno)
5. Clic en "Create repository"

### Paso 2 — Sube el código

```bash
# Dentro de la carpeta del proyecto
git init
git add .
git commit -m "feat: Feed Personal inicial"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/feed-personal.git
git push -u origin main
```

Reemplaza `TU_USUARIO` con tu nombre de usuario de GitHub.

### Paso 3 — Instala gh-pages y despliega

```bash
# Instala la herramienta de deploy (ya está en devDependencies)
npm install

# Construye y publica en GitHub Pages
npm run deploy
```

Esto hará dos cosas automáticamente:
1. Compilará el proyecto en la carpeta `dist/`
2. Subirá el contenido a la rama `gh-pages` de tu repositorio

### Paso 4 — Configura GitHub Pages

1. Ve a tu repositorio en GitHub
2. Clic en **Settings** → **Pages** (menú lateral izquierdo)
3. En "Source", selecciona **"Deploy from a branch"**
4. Branch: `gh-pages` / Folder: `/ (root)`
5. Clic en **Save**

Espera 1-2 minutos. Tu app estará disponible en:
```
https://TU_USUARIO.github.io/feed-personal/
```

### Despliegues futuros

Cada vez que quieras actualizar la app:

```bash
git add .
git commit -m "descripción de los cambios"
git push

npm run deploy
```

---

## 📲 Instalar como app en el móvil

### iOS (Safari)
1. Abre la URL en Safari
2. Toca el icono de compartir (cuadrado con flecha)
3. Selecciona "Añadir a pantalla de inicio"
4. Toca "Añadir"

### Android (Chrome)
1. Abre la URL en Chrome
2. Toca el menú (⋮) → "Añadir a pantalla de inicio"
3. O espera a que aparezca el banner de instalación automáticamente

---

## 🛠 Stack técnico

| Tecnología | Uso |
|---|---|
| React 18 | UI |
| Vite 5 | Bundler y dev server |
| vite-plugin-pwa | Service Worker y manifest |
| idb | Wrapper para IndexedDB |
| IndexedDB | Almacenamiento local de blobs |
| GitHub Pages | Hosting gratuito |

---

## ⚠️ Notas importantes

- **Los datos son locales**: Si borras los datos del navegador, se pierden. Haz backups exportando los metadatos desde Ajustes.
- **Espacio en disco**: Los vídeos grandes consumen mucho espacio de IndexedDB. Algunos navegadores tienen límites (normalmente 50-80% del espacio libre en disco).
- **iOS Safari**: El soporte de IndexedDB en modo privado está limitado. Usa el modo normal.
- **Base del repositorio**: El nombre `feed-personal` en `vite.config.js` debe coincidir exactamente con el nombre de tu repositorio en GitHub.

---

## 🎨 Personalización

Si quieres cambiar el nombre del repositorio (ej. `mi-feed`):

1. En `vite.config.js`, cambia `base: '/feed-personal/'` por `base: '/mi-feed/'`
2. En `index.html`, actualiza las referencias `/feed-personal/` por `/mi-feed/`
3. En `package.json`, ajusta el script `deploy` si es necesario
4. Crea el repositorio en GitHub con ese nombre

---

## 📄 Licencia

MIT — úsalo libremente para tu uso personal.
