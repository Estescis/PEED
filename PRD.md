# PRD - PEED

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

- - `/` - componente `Home`
- - `/` - componente `Layout`
- - `support` - componente `Support`
- - `about` - componente `About`
- - `notices` - componente `Notices`
- - `functions` - componente `Functions`
- - `/login` - componente `Login`
- - `/register` - componente `Register`
- - `/dashboard` - componente `Dashboard`

## 6. API REST detectada

- - `/assigned-exam/new` - POST `newAssignedExam` (AssignedExamController)
- - `/assigned-exam/update` - PUT `updateAssignedExam` (AssignedExamController)
- - `/assigned-exam/all` - GET `getAll` (AssignedExamController)
- - `/assigned-exam/candidate/{iduser}` - GET `getByCandidate` (AssignedExamController)
- - `/assigned-exam/exam/{idExam}` - GET `getByExam` (AssignedExamController)
- - `/assigned-exam/admin/{iduser}` - GET `getByAdmin` (AssignedExamController)
- - `/assigned-exam/{id}` - GET `getById` (AssignedExamController)
- - `/assigned-exam/{id}` - DELETE `deleteAssignedExam` (AssignedExamController)
- - `/city/new` - POST `newCity` (CityController)
- - `/city/show` - GET `getAll` (CityController)
- - `/city/modify/{id}` - PUT `updateCity` (CityController)
- - `/city/delete/{id}` - DELETE `deleteCity` (CityController)
- - `/department/new` - POST `newDepartment` (DepartmentController)
- - `/department/show` - GET `getAll` (DepartmentController)
- - `/department/modify/{id}` - PUT `updateDepartment` (DepartmentController)
- - `/department/delete/{id}` - DELETE `deleteDepartment` (DepartmentController)
- - `/exam-attempt/new` - POST `newAttempt` (ExamAttemptController)
- - `/exam-attempt/{id}` - GET `getById` (ExamAttemptController)
- - `/exam-attempt/candidate/{iduser}` - GET `getAttemptsByCandidate` (ExamAttemptController)
- - `/exam-attempt/all` - GET `getAllAttempts` (ExamAttemptController)
- - `/exam/new` - POST `newExam` (ExamController)
- - `/exam/update` - PUT `updateExam` (ExamController)
- - `/exam/all` - GET `getAll` (ExamController)
- - `/exam/user/{iduser}` - GET `getByUser` (ExamController)
- - `/exam/{id}` - GET `getById` (ExamController)
- - `/exam/{id}/take` - GET `getExamForCandidate` (ExamController)
- - `/exam/{id}` - DELETE `deleteExam` (ExamController)
- - `/exam-submission/submit` - POST `submitExam` (ExamSubmissionController)
- - `/question/new` - POST `newQuestion` (QuestionController)
- - `/question/update/{id}` - PUT `updateQuestion` (QuestionController)
- - `/question/all` - GET `getAll` (QuestionController)
- - `/question/user/{iduser}` - GET `getByUser` (QuestionController)
- - `/question/{id}` - GET `getById` (QuestionController)
- - `/question/{id}` - DELETE `deleteQuestion` (QuestionController)
- - `/question-option/new` - POST `newOption` (QuestionOptionController)
- - `/question-option/show` - GET `getAll` (QuestionOptionController)
- - `/question-option/{id}` - GET `getById` (QuestionOptionController)
- - `/question-option/modify/{id}` - PUT `modifyOption` (QuestionOptionController)
- - `/question-option/delete/{id}` - DELETE `deleteOption` (QuestionOptionController)
- - `/user/new` - POST `newUser` (UserController)
- - `/user/show` - GET `getAll` (UserController)
- - `/user/candidates` - GET `getCandidates` (UserController)
- - `/user/modify/{id}` - PUT `updateUser` (UserController)
- - `/user/delete/{id}` - DELETE `deleteUser` (UserController)
- - `/user/login` - POST `login` (UserController)

## 7. Arquitectura técnica

- **Frontend:** React 19, React Router y Vite.
- **Backend:** Java 21, Spring Boot, Spring Web y Spring Data JPA.
- **Persistencia:** PostgreSQL con Hibernate.
- **Seguridad:** BCrypt para codificación de contraseñas y guards de rutas en React.
- **Puertos locales:** frontend servido por Vite y backend en `8080`.
- **Comunicación:** el frontend consume endpoints HTTP del backend, actualmente con URLs locales `http://localhost:8080`.

## 8. Componentes frontend detectados

- - `App.jsx`
- - `components/About.jsx`
- - `components/admin/AssignExam.jsx`
- - `components/admin/ExamBank.jsx`
- - `components/admin/QuestionBank.jsx`
- - `components/admin/Results.jsx`
- - `components/AdminRoute.jsx`
- - `components/candidate/History.jsx`
- - `components/candidate/MyExams.jsx`
- - `components/candidate/TakeExam.jsx`
- - `components/CandidateRoute.jsx`
- - `components/dashboard/Dashboard.jsx`
- - `components/dashboard/HomeDashboard.jsx`
- - `components/dashboard/Profile.jsx`
- - `components/dashboard/Sidebar.jsx`
- - `components/Footer.jsx`
- - `components/Functions.jsx`
- - `components/Header.jsx`
- - `components/Home.jsx`
- - `components/Layout.jsx`
- - `components/Login.jsx`
- - `components/Logout.jsx`
- - `components/Nav.jsx`
- - `components/Notice.jsx`
- - `components/NoticeCard.jsx`
- - `components/Notices.jsx`
- - `components/ProtectedRoute.jsx`
- - `components/Register.jsx`
- - `components/Slider.jsx`
- - `components/Support.jsx`
- - `main.jsx`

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
