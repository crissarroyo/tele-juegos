# Juegos en la tele

Una sola pantalla para transmitir, con los tres juegos: [100 mexicanos dijeron](https://github.com/crissarroyo/100-mexicanos-dijeron), [Atínale al precio](https://github.com/crissarroyo/atinale-al-precio) y [¿Vas o no vas?](https://github.com/crissarroyo/vas-o-no-vas). Se transmite una vez y el juego se cambia desde el celular.

- **Computadora:** https://crissarroyo.github.io/tele-juegos/ — «Transmitir a la tele» y listo. La pestaña se queda abierta.
- **Celular:** escanear el código que sale en la computadora. Abre `control.html#CÓDIGO`.

## Cómo está hecho

| Archivo | Para qué |
| --- | --- |
| `index.html`, `pc.js` | La página de la computadora: transmite y también sirve de control |
| `pantalla.html` | Lo que se ve en la tele |
| `escenario.js` | Abre un juego a la vez en un marco, con un telón entre uno y otro |
| `control.html`, `control.js` | El control del celular |
| `base.js`, `config.js` | Conexión a la base y lista de juegos |
| `database.rules.json` | Reglas de la base (proyecto de Firebase `tele-juegos`) |

Los juegos no se modifican: se abre su misma `tele.html`. Por eso las cuatro páginas tienen que estar en el mismo dominio.

Cada pantalla tiene un código de 6 letras. En `tele/CÓDIGO` se guarda `g` (qué juego va), `r` (recargar), `j` (la partida de cada juego, para regresar a ella) y `est` (cómo va la tele).

Para agregar otro juego: ponerlo en `JUEGOS` (`base.js`), en las expresiones `vas|cien|precio` de las reglas y volver a publicarlas.

Al cambiar un archivo hay que subir el número de `?v=` en los tres HTML.
