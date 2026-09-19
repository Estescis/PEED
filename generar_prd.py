from pathlib import Path
import re


ROOT = Path(__file__).resolve().parent
BACKEND = ROOT / "backend" / "src" / "main" / "java"
FRONTEND = ROOT / "frontend" / "src"
OUTPUT = ROOT / "PRD.md"


def read_text(path):
    return path.read_text(encoding="utf-8")


def title_from_class(path):
    return path.stem.replace("Controller", "").replace("Exam", " Examen").strip()


def collect_backend_endpoints():
    endpoints = []
    for path in sorted((BACKEND / "com" / "PEED" / "backend" / "controller").glob("*.java")):
        content = read_text(path)
        base_match = re.search(
            r"@RequestMapping\(\s*(?:value\s*=\s*)?[\"']([^\"']+)",
            content,
        )
        base_path = base_match.group(1) if base_match else ""
        class_name = path.stem

        method_pattern = re.compile(
            r"@(GetMapping|PostMapping|PutMapping|PatchMapping|DeleteMapping)"
            r"(?:\(\s*(?:value\s*=\s*)?[\"']([^\"']*)[\"']\s*\))?"
            r"[\s\S]{0,500}?\b(?:public|protected|private)\s+[^\s(]+\s+(\w+)\s*\("
        )
        methods = list(method_pattern.finditer(content))
        if not methods:
            endpoints.append((class_name, "", "Métodos definidos en el controlador"))
            continue

        for match in methods:
            verb = match.group(1).replace("Mapping", "").upper()
            child_path = match.group(2) or ""
            endpoint = (base_path.rstrip("/") + "/" + child_path.lstrip("/")).replace("//", "/")
            endpoints.append((class_name, endpoint or "/", f"{verb} `{match.group(3)}`"))
    return endpoints


def collect_frontend_routes():
    app_path = FRONTEND / "App.jsx"
    if not app_path.exists():
        return []
    content = read_text(app_path)
    routes = []
    pattern = re.compile(r'<Route\s+path=["\']([^"\']+)["\']\s+element=\{(?:<[^>]+>\s*)?<([A-Za-z0-9_]+)')
    for match in pattern.finditer(content):
        routes.append((match.group(1), match.group(2)))

    index_match = re.search(r'<Route\s+index\s+element=\{<([A-Za-z0-9_]+)', content)
    if index_match:
        routes.insert(0, ("/", index_match.group(1)))
    return routes


def collect_components():
    components = []
    for path in sorted(FRONTEND.rglob("*.jsx")):
        relative = path.relative_to(FRONTEND).as_posix()
        components.append((relative, path.stem))
    return components


def bullet_lines(items, empty_message):
    if not items:
        return f"- {empty_message}"
    return "\n".join(f"- {item}" for item in items)


def build_prd():
    endpoints = collect_backend_endpoints()
    routes = collect_frontend_routes()
    components = collect_components()

    endpoint_lines = []
    for controller, endpoint, operation in endpoints:
        endpoint_lines.append(f"- `{endpoint or 'ruta no detectada'}` - {operation} ({controller})")

    route_lines = [f"- `{path}` - componente `{component}`" for path, component in routes]
    component_lines = [f"- `{path}`" for path, _ in components]

    return f'''# PRD - PEED

## 1. Resumen del producto

PEED (Plataforma Evaluadora de Exámenes Digitales) es una aplicación web para crear, administrar y presentar evaluaciones digitales. La plataforma conecta a administradores, empresas y candidatos mediante un frontend React y una API REST desarrollada con Spring Boot.

Este documento se genera desde el código fuente. Las listas técnicas se actualizan automáticamente al ejecutar `python generar_prd.py`.

## 2. Objetivo

Centralizar el ciclo de evaluación digital: registro de usuarios, creación de exámenes y preguntas, asignación de evaluaciones a candidatos, presentación del examen y consulta de resultados.

## 3. Usuarios y permisos

- **Administrador:** gestiona el banco de preguntas, exámenes, asignaciones y resultados desde el dashboard.
- **Candidato:** consulta sus exámenes asignados, responde evaluaciones y revisa su historial.
- **Visitante:** puede navegar por la página de inicio, funciones, noticias, información institucional y soporte.

La interfaz redirige a los usuarios autenticados al dashboard y aplica rutas protegidas según el tipo de usuario.

## 4. Flujos funcionales principales

### 4.1 Registro e inicio de sesión

1. El visitante accede a `/register` y completa sus datos personales y, cuando aplica, información de empresa.
2. El frontend envía el registro a la API mediante `POST /user/new`.
3. El usuario inicia sesión en `/login` con identificación y contraseña.
4. El sistema valida las credenciales y habilita el dashboard según el rol.
5. Las contraseñas se preparan para almacenamiento seguro mediante BCrypt en el backend.

### 4.2 Administración de evaluaciones

1. El administrador crea y mantiene exámenes.
2. Agrega preguntas y opciones de respuesta.
3. Asigna exámenes a candidatos.
4. Consulta los intentos, envíos y resultados.

### 4.3 Presentación de un examen

1. El candidato entra a sus exámenes asignados.
2. Abre una evaluación disponible y responde sus preguntas.
3. Envía sus respuestas al backend.
4. El sistema registra el intento y permite consultar el resultado o historial.

### 4.4 Contenido público

- **Inicio:** presentación general de PEED.
- **Funciones:** catálogo filtrable por evaluación, gestión y seguridad, con detalle de cada función.
- **Noticias:** listado y detalle mediante el parámetro `?id=`.
- **Sobre nosotros:** misión, visión, valores, historia y equipo.
- **Soporte:** formulario de contacto con opción de adjuntar imágenes.

## 5. Rutas de frontend detectadas

{bullet_lines(route_lines, 'No se detectaron rutas automáticamente.')}

## 6. API REST detectada

{bullet_lines(endpoint_lines, 'No se detectaron endpoints automáticamente. Revisa las anotaciones de los controladores.')}

## 7. Arquitectura técnica

- **Frontend:** React 19, React Router y Vite.
- **Backend:** Java 21, Spring Boot, Spring Web y Spring Data JPA.
- **Persistencia:** PostgreSQL con Hibernate.
- **Seguridad:** BCrypt para codificación de contraseñas y guards de rutas en React.
- **Puertos locales:** frontend servido por Vite y backend en `8080`.
- **Comunicación:** el frontend consume endpoints HTTP del backend, actualmente con URLs locales `http://localhost:8080`.

## 8. Componentes frontend detectados

{bullet_lines(component_lines, 'No se detectaron componentes JSX.')}

## 9. Modelo funcional esperado

Las entidades principales del dominio son usuarios, departamentos, ciudades, exámenes, preguntas, opciones, asignaciones, intentos y envíos. La implementación concreta y sus relaciones deben mantenerse alineadas con las clases de `model` y los repositorios JPA.

## 10. Requisitos no funcionales

- La aplicación debe funcionar en escritorio y dispositivos móviles.
- La API debe validar entradas y devolver errores HTTP comprensibles.
- Las credenciales no deben exponerse en el repositorio ni en el frontend.
- Las rutas de dashboard deben exigir autenticación y respetar el rol del usuario.
- Las operaciones de evaluación deben conservar la integridad de respuestas, intentos y resultados.

## 11. Criterios de aceptación

- Un visitante puede registrarse, iniciar sesión y llegar al dashboard correspondiente.
- Un administrador puede gestionar preguntas, exámenes, asignaciones y resultados.
- Un candidato puede ver y resolver sus exámenes asignados.
- Las rutas protegidas bloquean usuarios no autenticados o con rol incorrecto.
- El contenido público se puede navegar sin autenticación.
- El frontend puede comunicarse con el backend configurado en el entorno local.

## 12. Riesgos y pendientes técnicos

- Configurar las URLs del backend mediante variables de entorno en lugar de valores hardcodeados.
- Mantener las credenciales de PostgreSQL fuera de `application.properties` versionado.
- Completar pruebas de autenticación, autorización y flujos de examen.
- Documentar formalmente el contrato de cada endpoint y los códigos de error.
- Confirmar que los formularios de soporte y noticias tengan persistencia si dejan de ser demostrativos.

## 13. Cómo regenerar este documento

Desde la raíz del proyecto ejecuta:

```bash
python generar_prd.py
```

El archivo generado será `PRD.md`.
'''


if __name__ == "__main__":
    # Asegura que la ruta del directorio de salida exista
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    
    # Escribe el archivo PRD.md con codificación UTF-8
    OUTPUT.write_text(build_prd(), encoding="utf-8")
    print(f"PRD generado correctamente en: {OUTPUT.resolve()}")
