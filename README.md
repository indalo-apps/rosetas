# Rosetas · Mosaicos islámicos con regla y compás

© 2026 Carlos Moreno Otto. Todos los derechos reservados.

App para aprender a dibujar con regla y compás mosaicos islámicos a partir de los «Tutorial Packs» mensuales de Samira Mian (Islamic Geometry with Samira Mian). Es hermana de [Estrellas](https://indalo-apps.github.io/estrellas/) y [Mosaicos](https://indalo-apps.github.io/mosaicos/) y sigue su esquema, con una novedad: se dibuja **una pieza** y la pieza **se repite** para formar el mosaico.

- **Inicio** (`#inicio`): seguir donde se dejó y los patrones, con pasos, forma de la pieza, dificultad y lo hecho (trazado, coloreado, en papel).
- **Cada patrón** (`#e/<id>/<etapa>`), en tres etapas: **1 Trazar** (primero el objetivo: el mosaico con la pieza a rayas; en cada paso, lo nuevo en azul y más grueso, cruces importantes y dónde pinchar el compás; al final, la pieza repetida), **2 Colorear** (el mosaico entero: cada pieza se pinta a la vez en todas sus repeticiones; paletas con nombre, deshacer, probar colores, líneas negras, blancas o doradas e imagen PNG) y **3 En papel** (A5, A4, A3 o a medida; tamaño de la pieza por el radio, por el lado, por las columnas que caben a lo ancho o la más grande que quepa; medidas en cm y plantilla en PDF a tamaño real: líneas de lápiz de la pieza, pieza terminada o el mosaico repetido a la medida de la hoja). Desde la 1.6, cada paso de Trazar da sus medidas en cm para ese papel y ese tamaño: radio y centro en el paso 1 (con el papel dibujado), abertura del compás, lados de la pieza y dónde cortan las líneas guía los lados, medido desde la esquina.

| N.º | Patrón | Pack de Samira Mian | Pieza | Pasos |
| --- | --- | --- | --- | --- |
| 1 | Seis de la Alcazaba de Málaga | #SMPJan21 (enero de 2021) | hexágono | 12 |
| 2 | Ocho de la sala de la Barca (Alhambra) | #SMPMay23 (mayo de 2023) | cuadrado | 22 |
| 3 | Diez de Shah Jahan (Thatta) | #SMPSep23 (septiembre de 2023) | rectángulo, repetido reflejado | 25 |
| 4 | Seis de Karakhanid (Uzgen) | #SMPJun25 (junio de 2025) | rectángulo, repetido reflejado | 16 |
| 5 | Doce del imán Bujari (Samarcanda) | #SMPJan24 (enero de 2024) | rectángulo, repetido reflejado | 29 |
| 6 | Doce y seis de Al-Rifa'i (El Cairo) | #SMPApr24 (abril de 2024) | hexágono | 11 |
| 7 | Cuatro del Magreb («Mystery Maghrebi») | septiembre de 2026 | cuadrado | 15 |
| 8 | Ocho de Lisboa a Rabat | noviembre de 2026 | cuadrado | 30 |

**Teselar › Módulo** (desde la 1.11), en todos los patrones: la pieza del pack; el **bloque**, lo más pequeño que se repite solo desplazándolo (la pieza y su reflejo en Shah Jahan, Karakhanid y Samarcanda; en el Magreb, el cuadrado en punta, media pieza, porque el dibujo se repite también en diagonal); y el **módulo mínimo**, que con sus copias giradas y reflejadas forma la pieza: un sexto del hexágono en Málaga, un octavo del cuadrado en la Alhambra y Lisboa, un doceavo en El Cairo, un dieciseisavo en el Magreb y media pieza en Shah Jahan y Karakhanid. Samarcanda no tiene simetrías dentro de la pieza: la pieza ya es su módulo mínimo. Las simetrías están en `src/js/modulos.js` y las pruebas comprueban que las copias llenan la pieza sin huecos ni solapes y que el dibujo no cambia con ninguna.

**Girar el mosaico** (desde la 1.12): en Teselar y en «En papel», de 15° en 15°, un cuarto de vuelta o recto. El giro se guarda por patrón y sale igual en Teselar, Colorear (también la imagen y las miniaturas) y la plantilla del mosaico; con el teclado, las flechas de Colorear van a la pieza de al lado en la pantalla.

**Desde la 1.15:** en Trazar, **medidas en cm sobre el dibujo** (la abertura del compás en cada circunferencia o arco, y los lados de la pieza la primera vez), que se pueden quitar. En Teselar, **«Cómo se forma»** (el módulo y sus copias, una a una o seguidas, diciendo cómo se gira o se da la vuelta cada una; en Samarcanda, la pieza y su reflejo), **«Ver las simetrías»** (espejos con raya y punto y centros de giro: óvalo para media vuelta, triángulo, cuadrado o hexágono) y el **módulo también en «Rosetas en rombo»**. En «En papel», **«Módulo para calcar»** a tamaño real y **marcas para calcar** el mosaico (cruz en cada esquina de pieza y círculo en cada roseta). En Colorear, **reflejos un poco más oscuros** (un 22 % menos de luz, no otro color). Las simetrías salen de `src/js/modulos.js` (`simetrias`, `formacion`, `reflejadas`) y las pruebas comprueban que cada espejo y cada centro de giro dejan el dibujo igual.

## Cómo está hecha

- `src/dibujo/` (desde la 1.9): el **kit de dibujo**, común con Estrellas: geometría (`GEO`), cartas de acuarela, PDF (también en hojas A4), dibujar los pasos en SVG, zoom, pantalla encendida, «Tu papel», las paletas en grupos y toda la etapa Colorear. La fuente buena está en `estrellas/src/dibujo` y las otras apps llevan una copia exacta (se trae con `node herramientas/kit-dibujo.js traer`, y solo al sacar versión); ver `src/dibujo/LEEME.md`.
- `src/js/patrones.js`: los patrones (`PATRONES`). Cada paso tiene su texto, sus líneas de lápiz (`cons`), sus tramos de rotulador (`tinta`), los cruces marcados (`cuadros`) y dónde pinchar el compás (`compas`). Cada patrón lleva el borde de la pieza (`borde`) y cómo se repite (`rep`: dos desplazamientos `v1`, `v2` y, si la pieza va reflejada, sus `copias`).
  - Málaga y Alhambra: escritos a mano con la geometría del pack. En la Alhambra todo sale del radio OC (`r`), con `a = r·sen 22,5°` y `b = r·cos 22,5°`; la prueba comprueba las coincidencias exactas de la construcción.
  - Thatta: la construcción, a mano; los tramos de rotulador (`THATTA`), sacados de las figuras del pack con un detector (tramos azules entre cruces exactos), simetrizados con el giro de media vuelta y repartidos por los pasos 23 a 28 del pack.
  - Karakhanid (`KARA`): detector de rectas (todas las rectas en direcciones múltiplos de 30° que pasan por puntos de la construcción, midiendo dónde van en azul), extremos ajustados a cruces exactos y simetrizados con la media vuelta.
  - Samarcanda (`SAMA`): grafo del esqueleto de la figura final (cruces y tramos rectos), vértices ajustados a cruces exactos de la construcción cuando caen a menos de 1,6 px y, si no, al punto que mejor casa con sus líneas. Las estrellas de seis giradas no tienen gemelo al girar media vuelta (el patrón es DSSDSS), así que no se simetriza.
  - Lisboa a Rabat (`LISB`, desde la 1.6): construcción B del pack con compás (pasos 1 a 23, en 22 pasos de la app; radio 1, s = 1/√2, r = s − ½, pieza de medio lado T = s + r/√2). Los tramos de rotulador (pasos 25 a 30 del pack) se midieron en la figura y se ajustaron al cruce exacto de la construcción más cercano (a menos del 2 % del lado); todos van por líneas de lápiz.
  - El Cairo (`CAIRO`, desde la 1.8): construcción con compás del pack (pasos 1 a 24, según Abdelhalim Ghodbane). Radio 1: ρ = 1 − √3/2 (circunferencias de las esquinas), cuerdas a ½ + √3/4, estrellas a √3/4 y a 1 − √3/4, circunferencia del paso 13 de radio (1 − √3/4)/(√3/2), circunferencias grandes de radio 1 menos esa, circunferencia de ½ y roseta con dos cuerdas (radios 0,3837 y 0,2713). Tinta: los tramos medidos antes, cada uno a su recta de lápiz y cada extremo al cruce exacto más cercano de esa recta (se quitaron los chaflanes pequeños que no están en el pack), repartidos por los pasos 25 a 28 según en qué figura aparece cada tramo.
  - El Magreb (`MAGH`, desde la 1.8): método de la pieza entera del pack (pasos 1 a 21). Con T = tan 22,5°: circunferencias de ½, líneas por los puntos de contacto (B = ½·sen 22,5°, D = cos 22,5° − B, E = cos 22,5° + B), octógono de radio 1 − T/2, C = 1,5·sen 22,5°, arcos de radio √2 − (1 − T/2) y la abertura √2 − 1 llevada hacia el centro (A = (1,5 − √2)·sen 22,5°). Tinta: la medida antes, ajustada igual que en El Cairo y repartida por los pasos 22 a 26.
  - Herramientas de detección (fuera del repositorio): esqueleto de la tinta, grafo de cruces, ajuste a cruces exactos y reparto por pasos según en qué figura del pack aparece cada tramo.
- `src/js/caras.js`: el mosaico (la pieza y sus copias, repetidas) y las piezas para colorear: grafo plano de las líneas de la pieza y de sus vecinas; de cada figura se guarda una sola copia (la que tiene el centro en la pieza de referencia), así una figura que pasa de una pieza a otra se pinta entera.
- `src/js/app.js`: pantallas; `src/js/ajustes.js`: ajustes, novedades y actualización automática; `src/js/kit.js`: ayuda para instalar (pieza común).

`index.html` se construye desde `src/` con `node herramientas/construir.js` y se sube siempre construido.

Se publica con GitHub Pages: https://indalo-apps.github.io/rosetas/  
Enlace para instalarla en el móvil: https://indalo-apps.github.io/rosetas/?instalar

## Pruebas

`npm test`: comprueba que el kit de dibujo no se ha tocado a mano (`node herramientas/kit-dibujo.js --ver`), que `index.html` está al día, la geometría (`pruebas/geometria.js`: unas 900 comprobaciones: pasos, que todo cabe, que cada punto marcado y cada extremo de rotulador es un cruce, que cada tramo va por una línea de lápiz o une dos puntos marcados, que la tinta no se sale de la pieza, que al repetir la pieza ninguna línea queda suelta, que las copias tapan justo el plano, la simetría de cada pieza y que las piezas para colorear cubren el mosaico), el navegador (`pruebas/navegador.js`: axe en todas las pantallas en claro y oscuro, recorrer los pasos, el paso de repetir, pintar una pieza en todas sus copias y deshacer, las tres plantillas en PDF) y la usabilidad en el móvil (`pruebas/usabilidad.js`).

## Cómo sacar una versión nueva

```
node herramientas/version.js 1.1 "✨ Novedad" "🔧 Otra"
npm test
```

Cambia `app-version` en `src/plantilla.html`, `CACHE` en `sw.js` y añade la entrada en `NOVEDADES`; luego se sube a `main` y GitHub Actions publica solo si pasan las pruebas.

## Autores

Carlos Moreno Otto.

## Fuentes

- Samira Mian, «Tutorial Packs» de Islamic Geometry with Samira Mian (https://www.samiramian.uk): #SMPJan21 *A Sixfold Pattern from the Alcazaba, Malaga*; #SMPMay23 *Alhambra Eightfold · Room of the Ship*; #SMPSep23 *Shah Jahan Thatta Tenfold*.
- Los dibujos y textos de la app están rehechos a partir de las construcciones de los packs; no se ha copiado ninguna imagen ni texto.

## Licencia

Todos los derechos reservados. Uso personal y educativo gratuito de la app publicada (ver [LICENSE](LICENSE)). Tipos de letra con licencia SIL OFL.

## Aviso

Esta app es una ayuda para practicar el dibujo geométrico y puede contener errores. En caso de error o duda, la fuente fiable son los «Tutorial Packs» de Samira Mian, que son material de pago. Antes de difundirla más allá del uso personal, conviene pedir permiso a la autora.
