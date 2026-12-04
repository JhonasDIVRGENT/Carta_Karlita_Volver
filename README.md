# Carta_Karlita_Volver ♥

La carta que Karla le escribió a mano a Jonas, convertida en web para que nunca desaparezca.

- Un sobre con sello de cera que se abre al tocarlo (y empieza a sonar la canción).
- Las dos hojas de cuaderno tal cual: renglones, bordes rasgados, perforaciones, pliegues y los corazoncitos que ella dibujó, que ahora laten.
- Efecto 3D: las hojas siguen el mouse en la compu y el giroscopio en el celular.
- Un mensaje oculto: hay un corazón que guarda la respuesta de Jonas.
- Las fotos de la carta original, al final.

Lo único que no se puede replicar es el aroma de la carta.

## Estructura

```
index.html      la página
styles.css      papel, sobre y animaciones
script.js       sobre, 3D, corazones, música y mensaje oculto
assets/         canción y fotos de la carta original
netlify.toml    configuración de Netlify (sitio estático, sin build)
```

## Probar en local

```
python -m http.server 8000
```
y abrir http://localhost:8000

## Publicar en Netlify

Add new site → Import an existing project → GitHub → `Carta_Karlita_Volver`.
No necesita comando de build; la carpeta a publicar es la raíz (`.`).

---
4 de diciembre de 2026
