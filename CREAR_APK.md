# Crear el APK

## Opción A: en GitHub (no necesitas computadora potente)
1. Crea una cuenta en github.com y un repositorio nuevo (puede ser privado).
2. Sube el CONTENIDO de esta carpeta (package.json debe quedar en la raíz).
3. Comprueba que existe `.github/workflows/apk.yml`. Si la carpeta oculta no se subió:
   "Add file" > "Create new file", escribe esa ruta como nombre y pega el contenido del archivo.
4. Entra en "Actions" > "Crear APK" > "Run workflow".
5. Al terminar en verde, descarga "el-reparto-apk" (un .zip con app-debug.apk).
6. Instálalo en el teléfono permitiendo "instalar apps desconocidas".

Si falla en rojo, o "Revisar errores de tipos" muestra errores, copia ese texto.

## Opción B: en tu computadora (Node 22, Java 21 y Android Studio)
    npm install
    npm run apk:preparar
    cd android
    ./gradlew assembleDebug        (en Windows: gradlew.bat assembleDebug)

Después de cambiar el juego: `npm run apk:actualizar` y vuelve a compilar.

## Notas
- Este APK es de prueba (debug). Para publicarlo en una tienda hay que firmarlo con una clave propia.
- El juego guarda la partida en el teléfono. Sin internet usa letras del sistema.
