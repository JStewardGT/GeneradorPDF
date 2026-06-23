# PDFForge

PDFForge es una aplicación web que te permite convertir páginas web en archivos PDF de manera rápida y sencilla. Simplemente ingresa la URL del sitio web que deseas convertir, y PDFForge generará un archivo PDF con el contenido completo de la página.

## Características

- **Conversión de HTML a PDF**: Transforma cualquier página web en un archivo PDF descargable.
- **Personalización**: Ajusta el formato, los márgenes y otras opciones antes de generar el PDF.

## Requisitos

- Node.js
- npm (Node Package Manager)

Puppeteer descarga su propia versión de Chromium durante la instalación, por lo que funciona en Windows, macOS y Linux sin configuración adicional.

## Instalación

1. Clona este repositorio:

    ```bash
    git clone https://ivolucion.visualstudio.com/GeneradorPDF/_git/GeneradorPDF
    cd pdfforge
    ```

2. Instala las dependencias:

    ```bash
    npm install
    ```

## Configuración

El servicio se puede ajustar mediante variables de entorno:

- `PORT`: puerto en el que escucha el servidor (por defecto `3000`).
- `PUPPETEER_EXECUTABLE_PATH`: ruta a un binario de Chrome/Chromium específico. Si no se define, se usa el Chromium que incluye Puppeteer. Útil en hosts donde prefieras usar el Chrome del sistema (por ejemplo, en Windows/IIS: `C:\Program Files\Google\Chrome\Application\chrome.exe`).

> **Nota CORS:** solo se aceptan solicitudes desde los orígenes incluidos en la lista `allowedOrigins` de `index.js`. Para habilitar un nuevo sitio consumidor, añádelo a ese arreglo.

## Uso

1. Inicia el servidor:

    ```bash
    npm start
    # o bien
    node index.js
    ```

2. Envía una solicitud POST a `http://localhost:3000/generate-pdf` con el siguiente formato:

    ```json
    {
      "url": "http://ejemplo.com"
    }
    ```

    La respuesta será un archivo PDF con el contenido de la página web especificada.

## Archivos

### `index.js`

Este archivo configura el servidor Express y define la ruta para generar los archivos PDF.

### `pdf/generate-pdf.js`

Este archivo utiliza Puppeteer para convertir la página web en un archivo PDF.

## Licencia

Este proyecto está bajo la Licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más detalles.