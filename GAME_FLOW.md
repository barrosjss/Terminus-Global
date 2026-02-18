# Flujo de la Historia - Terminus

## Resumen

Terminus es un juego de aventura de fantasía disfrazado de emulador de terminal Linux. El jugador navega por un mundo mágico usando comandos reales de Linux para resolver puzzles y progresar.

---

## Objetivo del Juego

Navegar por el mundo de fantasía de Terminus, desbloquear la Cueva Oscura, recuperar la llave de un cofre cerrado y completar la aventura.

---

## Ubicaciones

### 1. Hogar (Home) - Punto de Inicio
- **Descripción**: "Estás en la comodidad de tu propia casa."
- **Items**: Carta de Bienvenida
- **Rol**: Área tutorial para aprender navegación básica
- **Conexiones**: Bosque del Oeste, Pueblo Terminus

### 2. Bosque del Oeste (Western Forest) - Nivel 1
- **Descripción**: "Entras y viajas profundamente dentro del Místico Bosque del Oeste. Los árboles aquí son antiguos y altos, sus ramas forman un dosel que bloquea la mayor parte de la luz solar."
- **Items**: Roca (bloquea la entrada a la cueva)
- **Rol**: Primera área de exploración con un puzzle
- **Conexiones**: Academia de Hechicería, Cueva Oscura

### 3. Academia de Hechicería (Spell Casting Academy) - Nivel 1 Opcional
- **Descripción**: "Has llegado a la Academia de Hechicería, la Escuela Élite de Magia. Las grandes torres se elevan hacia el cielo, brillando con energía mágica."
- **Items**: Letrero (información de la academia)
- **Rol**: Texto de ambientación y contexto de la historia

### 4. Cueva Oscura (Dark Cave) - Nivel 2
- **Descripción**: "Estás parado en la entrada de una cueva oscura. Una brisa fría emana desde el interior, llevando el aroma de tierra húmeda y misterio."
- **Items**: Cofre (cerrado), Llave (oculta)
- **Rol**: Ubicación final con el tesoro
- **Estado**: Bloqueada hasta mover la roca

### 5. Pueblo Terminus (Terminus Town) - Camino Alternativo
- **Descripción**: "Bienvenido al Pueblo Terminus, un bullicioso centro de aventureros y comerciantes. Las calles de adoquines están bordeadas de tiendas y tabernas."
- **Rol**: Área de exploración alternativa

---

## Puzzles y Desafíos

### Puzzle 1: La Roca Bloquea la Cueva
- **Ubicación**: Bosque del Oeste
- **Desafío**: Una roca masiva bloquea el camino a la Cueva Oscura
- **Descripción**: "Una roca masiva bloquea el camino. Parece que podría moverse con suficiente esfuerzo."
- **Solución**: Usar el comando `mv` (mover)
- **Comando**: `mv Roca Cueva Oscura`
- **Resultado**: La roca se mueve, la Cueva Oscura se desbloquea
- **Mensaje**: "La roca se aparta, revelando la entrada de la cueva oscura. ¿Qué secretos yacen dentro?"

### Puzzle 2: El Cofre Cerrado
- **Ubicación**: Cueva Oscura
- **Desafío**: Un cofre de madera resistente con bandas de hierro está cerrado
- **Descripción**: "Un cofre de madera resistente con bandas de hierro. Parece estar cerrado."
- **Solución**: Usar el comando `rm` (eliminar/abrir)
- **Comando**: `rm Cofre`
- **Resultado**: El cofre se abre, revelando la llave oculta
- **Mensaje**: "¡Encontraste una pequeña llave de latón! Podría ser útil en algún lugar."

### Puzzle 3: Descubrir la Llave Oculta
- **Ubicación**: Cueva Oscura (dentro del cofre)
- **Desafío**: La llave está inicialmente invisible/oculta
- **Descripción**: "Una pequeña llave de latón, cálida al tacto. Parece que podría abrir algo importante."
- **Cómo revelarla**: Eliminar el cofre primero
- **Significado**: La llave es tanto la solución del puzzle como el tesoro

---

## Items del Juego

| Item | Ubicación | Tipo | Comandos Válidos | Rol en el Puzzle |
|------|-----------|------|------------------|------------------|
| **CartaDeBienvenida** | Hogar | Documento | less, grep | Tutorial/Introducción |
| **Letrero** | Academia de Hechicería | Monumento | less, grep | Ambientación/Historia |
| **Roca** | Bosque del Oeste | Obstáculo | less, mv | **PUZZLE CLAVE** |
| **Cofre** | Cueva Oscura | Contenedor | less, rm | **PUZZLE PRINCIPAL** |
| **Llave** | Cueva Oscura (oculta en cofre) | Objeto | less | **TESORO/OBJETIVO** |

---

## Guía Paso a Paso para Completar

### Paso 1: Inicio en Casa
```bash
ls                          # Ver items y ubicaciones disponibles
less CartaDeBienvenida      # Leer instrucciones del tutorial
```

### Paso 2: Primera Exploración
```bash
cd Bosque del Oeste         # Ir al Bosque del Oeste
ls                          # Ver la roca bloqueando la cueva
less Roca                   # Leer descripción del obstáculo
```

### Paso 3: Visitar Academia (Opcional)
```bash
cd Academia de Hechicería   # Entrar a la academia
less Letrero                # Leer información de la academia
cd ..                       # Volver al bosque
```

### Paso 4: Explorar Camino Alternativo (Opcional)
```bash
cd ..                       # Volver a casa
cd Pueblo Terminus          # Visitar el pueblo
# Explorar el centro comercial
```

### Paso 5: Resolver Puzzle 1 - Mover la Roca
```bash
cd Bosque del Oeste         # Volver al bosque
mv Roca Cueva Oscura        # Mover roca a la ubicación de la cueva
```
**Resultado**: ¡La cueva se desbloquea!

### Paso 6: Acceder a la Cueva Oscura
```bash
cd Cueva Oscura             # Entrar a la cueva (ahora accesible)
ls                          # Ver cofre y items ocultos
less Cofre                  # Examinar el cofre cerrado
```

### Paso 7: Resolver Puzzle Final - Abrir Cofre
```bash
rm Cofre                    # Eliminar/abrir el cofre cerrado
```
**Resultado**: ¡El cofre se abre, la llave aparece!

### Paso 8: Obtener la Llave
```bash
less Llave                  # Examinar la llave
```
**Victoria**: ¡La llave se agrega automáticamente a tu inventario!

---

## Comandos Esenciales para Progresar

| Comando | Uso en el Juego |
|---------|-----------------|
| `ls` | Listar alrededores (rooms e items) |
| `cd` | Cambiar ubicación entre rooms |
| `less` | Examinar items para leer descripciones |
| `mv` | Mover items (requerido para resolver puzzle de la roca) |
| `rm` | Eliminar/abrir items (requerido para abrir cofre) |
| `pwd` | Mostrar ruta de ubicación actual |

---

## Estructura del Mundo

```
Hogar
├── Bosque del Oeste
│   ├── Academia de Hechicería
│   └── Cueva Oscura (bloqueada inicialmente)
└── Pueblo Terminus
```

---

## Resumen de Progresión

| Fase | Descripción |
|------|-------------|
| **Inicio** | Tutorial y exploración (Hogar → Bosque) |
| **Medio** | Primer puzzle que requiere resolver (Desafío de la Roca) |
| **Final** | Puzzle complejo combinando múltiples mecánicas (Cofre en cueva) |
| **Objetivo** | Recuperar exitosamente la llave de la Cueva Oscura |

---

## Mecánica de Comandos Linux

El juego usa metáforas de terminal para representar el mundo físico:

- **Estructura de directorios** = Ubicaciones físicas
- **Operaciones con archivos** = Interacciones con items
- `cd` = Caminar entre lugares
- `mv` = Mover objetos físicos
- `rm` = Abrir/eliminar objetos
- `less` = Examinar objetos de cerca

---

## Notas

- El juego guarda automáticamente el progreso en localStorage
- La llave es el objetivo final del juego actual
- Se pueden expandir más niveles y puzzles usando la misma estructura
