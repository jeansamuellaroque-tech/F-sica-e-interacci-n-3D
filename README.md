# 🎮 War FPS - Three.js Game

Juego tipo FPS (First Person Shooter) desarrollado con **Three.js**, donde el jugador puede moverse en un entorno 3D, disparar enemigos y explorar una ciudad generada proceduralmente.

---

## 🚀 Características

- 🏙️ Ciudad 3D generada proceduralmente
- 🪖 Enemigos con IA básica (persecución del jugador)
- 🔫 Sistema de disparo con raycasting
- 🎯 Crosshair central
- 🎧 Sonido de disparo
- 🧱 Colisiones con Octree
- 🪜 Escaleras y edificios multinivel
- 🚗 Vehículos y objetos decorativos
- 🌫️ Niebla y iluminación realista

---
# 🎮 FPS Game con Three.js (Sandbox Guerra)

Juego tipo FPS desarrollado con **Three.js**, con mundo abierto, edificios, enemigos y exploración libre.

---

## 🚀 Características

- 🏃 FPS (primera persona)
- 🌍 Mundo abierto grande tipo sandbox
- 🏠 Casas sin puertas (entrada libre)
- 🏢 Edificios con varios pisos
- 🪜 Escaleras funcionales con salida al segundo piso
- 👾 Enemigos distribuidos por todo el mapa
- 🚗 Coches decorativos
- 💡 Iluminación dinámica (día)
- 🧱 Colisiones básicas con jugador
- 🎯 Cámara tipo shooter

---


## 📁 Estructura del proyecto

Física e interacción 3D/
│
├── index.html
├── README.md
│
├── assets/
│
│   ├── build/
│   │   └── three.module.js
│
│   ├── jsm/
│   │   ├── controls/
│   │   ├── loaders/
│   │   ├── math/
│   │   ├── helpers/
│   │   └── libs/
│
│   ├── css/
│   │   └── main.css
│
│   ├── js/
│   │   └── main.js
│
│   ├── models/
│   │   ├── weapons/
│   │   │   └── rifle.glb
│   │   │
│   │   └── enemies/
│   │       └── soldier.glb
│   │
│   ├── textures/
│   │   ├── ground.jpg
│   │   ├── wall.jpg
│   │   ├── metal.jpg
│   │   └── camouflage.jpg
│   │
│   ├── sounds/
│   │   └── gunshot.mp3
│   │
│   └── img/
│       └── favicon.png
│
└── README.md

---


## 🕹️ Controles

| Acción | Tecla |
|-------|------|
| Mover adelante | W |
| Mover atrás | S |
| Mover izquierda | A |
| Mover derecha | D |
| Saltar | SPACE |
| Mirar | Mouse |
| Disparar | Click izquierdo |

---

## 📦 Instalación

### 1. Clonar o descargar proyecto
```bash
git clone https://tu-repo.git
## 🎮 Controles

| Tecla | Acción |
|------|--------|
| W | Avanzar |
| S | Retroceder |
| A | Izquierda |
| D | Derecha |
| SPACE | Saltar |
| Mouse | Mirar alrededor |
| Click | Disparar |

---

## 🧠 Tecnologías usadas

- Three.js
- GLTFLoader
- Octree Collision System
- Capsule Physics
- JavaScript ES Modules
- HTML5 + CSS3

---

## 🔫 Sistema de juego

- Los enemigos aparecen aleatoriamente en el mapa
- Te persiguen automáticamente
- Puedes eliminarlos con el rifle
- El juego usa raycasting para detectar impactos

---

## 🪜 Sistema de escaleras

El proyecto incluye escaleras multinivel dentro de edificios para permitir acceso entre pisos.

---

## ⚙️ Instalación

1. Clona el repositorio o descarga el proyecto
2. Abre `index.html` en un servidor local (IMPORTANTE)

### 🔥 Recomendado:
Usar Live Server en VS Code

---

## ❗ Problemas comunes

### ❌ No aparecen enemigos o arma
- Verifica rutas: