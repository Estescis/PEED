import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { toast } from "react-toastify";
import '../css/register.css';

const Register = () => {
    const navigate = useNavigate();

    // =====================================================
    // ESTADOS DEL COMPONENTE
    // =====================================================
    const [step, setStep] = useState(1);
    const [rol, setRol] = useState("");
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        names: "",
        lastnames: "",
        gender: "",
        type_identification: "",
        identification: "",
        birthdate: "",
        age: "",
        department: "",
        id_city: "",
        phone: "",
        email: "",
        password: "",
        business_name: "",
        nit: "",
        dept_company: "",
        id_company_city: ""
    });

    const [errors, setErrors] = useState({});

    // =====================================================
    // ESTADOS PARA DEPARTAMENTOS Y CIUDADES
    // =====================================================
    const [departments, setDepartments] = useState([]);
    const [cities, setCities] = useState([]);

    // Estados para la ubicación de la empresa
    const [companyCities, setCompanyCities] = useState([]);

    // =====================================================
    // ESTADOS PARA LA SEGURIDAD DE LA CONTRASEÑA
    // =====================================================
    const [mostrarPassword, setMostrarPassword] = useState(false);

    // Requisitos que debe cumplir la contraseña
    const requisitosPassword = [
        {
            texto: "Mínimo 5 caracteres",
            cumplido: formData.password.length >= 5
        },
        {
            texto: "Al menos una letra minúscula",
            cumplido: /[a-z]/.test(formData.password)
        },
        {
            texto: "Al menos una letra mayúscula",
            cumplido: /[A-Z]/.test(formData.password)
        },
        {
            texto: "Al menos un número",
            cumplido: /[0-9]/.test(formData.password)
        },
        {
            texto: "Al menos un carácter especial",
            cumplido: /[^a-zA-Z0-9]/.test(formData.password)
        }
    ];

    // Calcular nivel de seguridad
    const cantidadRequisitos = requisitosPassword.filter(
        requisito => requisito.cumplido
    ).length;

    const nivelPassword = [
        { texto: "Muy débil", color: "#DC5555" },
        { texto: "Débil", color: "#E58A45" },
        { texto: "Media", color: "#E5B93D" },
        { texto: "Fuerte", color: "#83B85A" },
        { texto: "Muy fuerte", color: "#299B70" }
    ][cantidadRequisitos === 0 ? 0 : cantidadRequisitos - 1];

    // =====================================================
    // RECUPERAR DATOS DEL LOCALSTORAGE
    // =====================================================
    useEffect(() => {
        const savedData = localStorage.getItem("formRegistro");

        if (savedData) {
            try {
                const { rol: savedRole, ...datosFormulario } = JSON.parse(savedData);

                setFormData(prev => ({
                    ...prev,
                    ...datosFormulario
                }));

                if (savedRole) {
                    setRol(savedRole);
                }
            } catch (error) {
                console.error("No fue posible recuperar el formulario:", error);
                localStorage.removeItem("formRegistro");
            }
        }
    }, []);

    // =====================================================
    // GUARDAR LOS CAMBIOS EN LOCALSTORAGE
    // =====================================================
    useEffect(() => {
        localStorage.setItem(
            "formRegistro",
            JSON.stringify({
                ...formData,
                rol
            })
        );
    }, [formData, rol]);

    // =====================================================
    // CALCULAR LA EDAD AUTOMÁTICAMENTE
    // =====================================================
    useEffect(() => {
        if (!formData.birthdate) {
            setFormData(prev => ({
                ...prev,
                age: ""
            }));
            return;
        }

        const fechaNacimiento = new Date(
            `${formData.birthdate}T00:00:00`
        );

        const fechaActual = new Date();

        // Validar que la fecha sea válida
        if (isNaN(fechaNacimiento.getTime())) {
            setFormData(prev => ({
                ...prev,
                age: ""
            }));
            return;
        }

        // No calcular edades con fechas futuras
        if (fechaNacimiento > fechaActual) {
            setFormData(prev => ({
                ...prev,
                age: ""
            }));
            return;
        }

        let edad =
            fechaActual.getFullYear() -
            fechaNacimiento.getFullYear();

        const diferenciaMes =
            fechaActual.getMonth() -
            fechaNacimiento.getMonth();

        // Comprobar si ya cumplió años este año
        if (
            diferenciaMes < 0 ||
            (
                diferenciaMes === 0 &&
                fechaActual.getDate() < fechaNacimiento.getDate()
            )
        ) {
            edad--;
        }

        setFormData(prev => ({
            ...prev,
            age: edad
        }));

    }, [formData.birthdate]);

    // =====================================================
    // CARGAR DEPARTAMENTOS DESDE EL BACKEND
    // =====================================================
    useEffect(() => {
        const cargarDepartamentos = async () => {
            try {
                const respuesta = await fetch(
                    "http://localhost:8080/department/show"
                );

                if (!respuesta.ok) {
                    throw new Error("No fue posible cargar los departamentos.");
                }

                const datos = await respuesta.json();
                setDepartments(datos);

            } catch (error) {
                console.error("Error al cargar los departamentos:", error);
                toast.error("No fue posible cargar los departamentos.");
            }
        };

        cargarDepartamentos();
    }, []);

    // =====================================================
    // CARGAR CIUDADES SEGÚN EL DEPARTAMENTO SELECCIONADO
    // =====================================================
    useEffect(() => {
        const cargarCiudades = async () => {
            // Si no hay departamento seleccionado, limpiar ciudades
            if (!formData.department) {
                setCities([]);
                return;
            }

            try {
                const respuesta = await fetch(
                    "http://localhost:8080/city/show"
                );

                if (!respuesta.ok) {
                    throw new Error("No fue posible cargar las ciudades.");
                }

                const datos = await respuesta.json();

                // Filtrar ciudades por el departamento seleccionado
                const ciudadesFiltradas = datos.filter(
                    ciudad =>
                        String(ciudad.department.iddepartment) ===
                        String(formData.department)
                );

                setCities(ciudadesFiltradas);

            } catch (error) {
                console.error("Error al cargar las ciudades:", error);
                setCities([]);
                toast.error("No fue posible cargar las ciudades.");
            }
        };

        cargarCiudades();

    }, [formData.department]);

    // =====================================================
    // CARGAR CIUDADES SEGÚN EL DEPARTAMENTO DE LA EMPRESA
    // =====================================================
    useEffect(() => {
        const cargarCiudadesEmpresa = async () => {
            // Si no hay departamento seleccionado, limpiar ciudades
            if (!formData.dept_company) {
                setCompanyCities([]);
                return;
            }

            try {
                const respuesta = await fetch(
                    "http://localhost:8080/city/show"
                );

                if (!respuesta.ok) {
                    throw new Error("No fue posible cargar las ciudades de la empresa.");
                }

                const datos = await respuesta.json();

                // Filtrar ciudades por el departamento de la empresa
                const ciudadesFiltradas = datos.filter(
                    city =>
                        String(city.department.iddepartment) ===
                        String(formData.dept_company)
                );

                setCompanyCities(ciudadesFiltradas);

            } catch (error) {
                console.error("Error al cargar las ciudades de la empresa:", error);
                setCompanyCities([]);
                toast.error("No fue posible cargar las ciudades de la empresa.");
            }
        };

        cargarCiudadesEmpresa();

    }, [formData.dept_company]);

    // =====================================================
    // ACTUALIZAR LOS CAMPOS DEL FORMULARIO
    // =====================================================
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Solo permitir números en la identificación
        if (name === "identification" && !/^\d*$/.test(value)) {
            return;
        }

        // Limitar la identificación a 20 dígitos
        if (name === "identification" && value.length > 20) {
            return;
        }

        setFormData((prev) => ({
            ...prev,
            [name]: value,

            // Limpiar ciudad de residencia al cambiar departamento
            ...(name === "department" && {
                id_city: ""
            }),

            // Limpiar ciudad de empresa al cambiar departamento
            ...(name === "dept_company" && {
                id_company_city: ""
            })
        }));

        // Limpiar el error del campo modificado
        setErrors((prev) => ({
            ...prev,
            [name]: "",

            // Limpiar también el error de la ciudad correspondiente
            ...(name === "department" && {
                id_city: ""
            }),

            ...(name === "dept_company" && {
                id_company_city: ""
            })
        }));
    };

    // =====================================================
    // SELECCIONAR EL ROL DEL USUARIO
    // =====================================================
    const seleccionarRol = (tipo) => {
        const rolFormateado =
            tipo.charAt(0).toUpperCase() +
            tipo.slice(1);

        setRol(rolFormateado);
        setErrors({});
        setStep(2);
    };

    // =====================================================
    // VALIDAR LOS CAMPOS OBLIGATORIOS
    // =====================================================
    const validarPaso = () => {
        const camposPorPaso = {
            2: [
                "names",
                "lastnames",
                "gender",
                "type_identification",
                "identification",
                "birthdate"
            ],
            3: [
                "department",
                "id_city",
                "phone",
                "email",
                "password"
            ],
            4: [
                "business_name",
                "nit",
                "dept_company",
                "id_company_city"
            ]
        };

        const campos = camposPorPaso[step] || [];
        const nuevosErrores = {};

        campos.forEach(campo => {
            if (!String(formData[campo] ?? "").trim()) {
                nuevosErrores[campo] = "Este campo es obligatorio.";
            }
        });

        // Validar los requisitos de seguridad de la contraseña
        if (step === 3 && formData.password) {
            const password = formData.password;

            if (password.length < 5) {
                nuevosErrores.password = "La contraseña debe tener mínimo 5 caracteres.";
            } else if (!/[a-z]/.test(password)) {
                nuevosErrores.password = "Falta al menos una letra minúscula.";
            } else if (!/[A-Z]/.test(password)) {
                nuevosErrores.password = "Falta al menos una letra mayúscula.";
            } else if (!/[0-9]/.test(password)) {
                nuevosErrores.password = "Falta al menos un número.";
            } else if (!/[^a-zA-Z0-9]/.test(password)) {
                nuevosErrores.password = "Falta al menos un carácter especial.";
            }
        }

        // Validar el formato del correo electrónico
        if (step === 3 && formData.email.trim()) {
            const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(
                formData.email.trim()
            );

            if (!emailValido) {
                nuevosErrores.email = "Ingresa un correo electrónico válido. Verifica que tenga un formato como usuario@correo.com.";
            }
        }

        setErrors(prev => ({
            ...prev,
            ...nuevosErrores
        }));

        return Object.keys(nuevosErrores).length === 0;
    };

    // =====================================================
    // MOSTRAR MENSAJE DE VALIDACIÓN
    // =====================================================
    const mostrarError = (campo) => {
        if (!errors[campo]) return null;

        return (
            <span className="mensaje-error-campo" role="alert">
                <span className="material-symbols-outlined">
                    info
                </span>
                {errors[campo]}
            </span>
        );
    };

    // =====================================================
    // AVANZAR AL SIGUIENTE PASO
    // =====================================================
    const siguientePaso = async () => {

        // Validar los campos del paso actual
        if (!validarPaso()) return;

        // Comprobar identificación antes de avanzar del paso 2
        if (step === 2) {

            try {

                const response = await fetch(
                    `http://localhost:8080/user/check-identification/${encodeURIComponent(formData.identification)}`
                );

                if (!response.ok) {
                    throw new Error("No fue posible verificar la identificación.");
                }

                const identificacionExiste = await response.json();

                // Si la identificación ya está registrada
                if (identificacionExiste) {

                    toast.error(
                        "El número de identificación ya se encuentra registrado."
                    );

                    return;
                }

            } catch (error) {

                console.error("Error al verificar identificación:", error);

                toast.error(
                    "No fue posible verificar la identificación. Inténtalo nuevamente."
                );

                return;
            }
        }

        // Comprobar correo electrónico antes de finalizar o avanzar del paso 3
        if (step === 3) {
            try {
                const response = await fetch(
                    `http://localhost:8080/user/check-email?email=${encodeURIComponent(formData.email.trim())}`
                );

                if (!response.ok) {
                    throw new Error("No fue posible verificar el correo electrónico.");
                }

                const emailExiste = await response.json();

                if (emailExiste) {
                    toast.error("El correo electrónico ya se encuentra registrado.");
                    return;
                }

            } catch (error) {
                console.error("Error al verificar el correo electrónico:", error);
                toast.error(
                    "No fue posible verificar el correo electrónico. Inténtalo nuevamente."
                );
                return;
            }
        }

        // Continuar con el flujo normal del registro
        if (step === 3 && rol === "Candidato") {

            finalizarRegistro();

        } else {

            setStep(prev => prev + 1);
        }
    };

    // =====================================================
    // REGRESAR AL PASO ANTERIOR
    // =====================================================
    const atrasPaso = () => {
        setErrors({});
        setStep(prev => Math.max(1, prev - 1));
    };

    // =====================================================
    // REGISTRAR EL USUARIO
    // =====================================================
    const finalizarRegistro = async (e) => {
        if (e) {
            e.preventDefault();
        }

        if (loading || !validarPaso()) return;

        setLoading(true);

        // =================================================
        // CREAR EL OBJETO SEGÚN EL TIPO DE USUARIO
        // =================================================
        let nuevoUsuario;

        if (rol === "Candidato") {
            nuevoUsuario = {
                names: formData.names,
                lastnames: formData.lastnames,
                gender: formData.gender,
                typeIdentification: formData.type_identification,
                identification: formData.identification,
                birthdate: formData.birthdate,
                department: formData.department,
                city: {
                    idcity: Number(formData.id_city)
                },
                phone: formData.phone,
                email: formData.email,
                password: formData.password,
                userType: rol
            };
        } else {
            nuevoUsuario = {
                names: formData.names,
                lastnames: formData.lastnames,
                gender: formData.gender,
                typeIdentification: formData.type_identification,
                identification: formData.identification,
                birthdate: formData.birthdate,
                department: formData.department,
                city: {
                    idcity: Number(formData.id_city)
                },
                phone: formData.phone,
                email: formData.email,
                password: formData.password,

                business_name: formData.business_name,
                nit: formData.nit,
                dept_company: formData.dept_company,
                id_company_city: formData.id_company_city,
                userType: rol
            };
        }

        try {
            console.log("Usuario que se enviará:");
            console.log(nuevoUsuario);

            const respuesta = await fetch(
                "http://localhost:8080/user/new",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(nuevoUsuario)
                }
            );

            if (!respuesta.ok) {
                const errorData = await respuesta.json().catch(() => ({}));
                // =========================================
                // VALIDAR NIT DUPLICADO
                // =========================================
                if (
                    respuesta.status === 409 &&
                    errorData.message?.toLowerCase().includes("nit")
                ) {
                    toast.error(
                        "El NIT que has ingresado ya se encuentra registrado."
                    );

                    return;
                }

                throw new Error(
                    "No fue posible completar el registro. Verifica los datos e inténtalo nuevamente."
                );
            }

            const usuario = await respuesta.json();

            console.log("Usuario registrado:");
            console.log(usuario);

            localStorage.removeItem("formRegistro");

            await Swal.fire({
                icon: "success",
                title: "¡Registro exitoso!",
                text: "Tu cuenta ha sido creada correctamente. Ahora puedes iniciar sesión en PEED.",
                confirmButtonText: "Aceptar",
                confirmButtonColor: "#7AB5B1",
                customClass: {
                    confirmButton: "peed-swal-button"
                }
            });

            navigate("/login");

        } catch (error) {
            console.error("Error durante el registro:", error);

            Swal.fire({
                icon: "error",
                title: "No fue posible registrar la cuenta",
                text: error.message || "Ocurrió un error inesperado. Inténtalo nuevamente.",
                confirmButtonText: "Entendido",
                confirmButtonColor: "#7AB5B1"
            });

        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // COMPONENTE PARA EL ASTERISCO
    // =====================================================
    const Asterisk = ({ field }) => (
        !String(formData[field] ?? "").trim() && (
            <span className="asterisk">*</span>
        )
    );

    return (
        <div className="layout">

            {/* IMAGEN LATERAL */}
            <div className="lado-imagen">
                <img
                    src="/fondo_register.png"
                    alt="Registro en PEED"
                />
            </div>

            {/* FORMULARIO */}
            <div className="lado-formulario">

                <Link to="/" className="btn-volver">
                    <span className="material-symbols-outlined">
                        arrow_back
                    </span>
                    Inicio
                </Link>

                <div className="contenedor">

                    <form
                        id="formRegistroJava"
                        onSubmit={(e) => e.preventDefault()}
                        noValidate
                    >

                        {/* =====================================================
                            PASO 1: TIPO DE CUENTA
                        ====================================================== */}
                        <div className={`paso ${step === 1 ? "activo" : ""}`}>

                            <h2>Tipo de cuenta</h2>

                            <p className="descripcion-paso">
                                Selecciona el tipo de cuenta que deseas crear.
                            </p>

                            <div className="opciones-rol">
                                <button
                                    type="button"
                                    className="boton-rol"
                                    onClick={() => seleccionarRol("candidato")}
                                    disabled={loading}
                                >
                                    <span className="material-symbols-outlined">
                                        person
                                    </span>
                                    Candidato
                                </button>

                                <button
                                    type="button"
                                    className="boton-rol"
                                    onClick={() => seleccionarRol("administrador")}
                                    disabled={loading}
                                >
                                    <span className="material-symbols-outlined">
                                        business_center
                                    </span>
                                    Administrador
                                </button>
                            </div>

                        </div>

                        {/* =====================================================
                            PASO 2: DATOS PERSONALES
                        ====================================================== */}
                        <div className={`paso ${step === 2 ? "activo" : ""}`}>

                            <h2>Datos personales</h2>

                            <p className="descripcion-paso">
                                Ingresa tu información personal.
                            </p>

                            <label htmlFor="names">
                                Nombres <Asterisk field="names" />
                            </label>
                            <input
                                type="text"
                                id="names"
                                name="names"
                                value={formData.names}
                                onChange={handleChange}
                                placeholder="Ingrese sus nombres"
                                className={errors.names ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.names)}
                                required
                            />
                            {mostrarError("names")}

                            <label htmlFor="lastnames">
                                Apellidos <Asterisk field="lastnames" />
                            </label>
                            <input
                                type="text"
                                id="lastnames"
                                name="lastnames"
                                value={formData.lastnames}
                                onChange={handleChange}
                                placeholder="Ingrese sus apellidos"
                                className={errors.lastnames ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.lastnames)}
                                required
                            />
                            {mostrarError("lastnames")}

                            <label htmlFor="gender">
                                Género <Asterisk field="gender" />
                            </label>
                            <select
                                id="gender"
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className={errors.gender ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.gender)}
                                required
                            >
                                <option value="">Seleccione Género</option>
                                <option value="Masculino">Masculino</option>
                                <option value="Femenino">Femenino</option>
                            </select>
                            {mostrarError("gender")}

                            <label htmlFor="type_identification">
                                Tipo de Identificación <Asterisk field="type_identification" />
                            </label>
                            <select
                                id="type_identification"
                                name="type_identification"
                                value={formData.type_identification}
                                onChange={handleChange}
                                className={errors.type_identification ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.type_identification)}
                                required
                            >
                                <option value="">Seleccione Tipo</option>
                                <option value="CC">Cédula de Ciudadanía (CC)</option>
                                <option value="TI">Tarjeta de Identidad (TI)</option>
                                <option value="CE">Cédula de Extranjería (CE)</option>
                                <option value="PPT">Permiso de Protección Temporal (PPT)</option>
                            </select>
                            {mostrarError("type_identification")}

                            <label htmlFor="identification">
                                Número de Identificación <Asterisk field="identification" />
                            </label>
                            <input
                                type="text"
                                id="identification"
                                name="identification"
                                value={formData.identification}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={20}
                                onChange={handleChange}
                                placeholder="Ingrese su identificación"
                                className={errors.identification ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.identification)}
                                required
                            />
                            {mostrarError("identification")}

                            <label htmlFor="birthdate">
                                Fecha de Nacimiento <Asterisk field="birthdate" />
                            </label>
                            <input
                                type="date"
                                id="birthdate"
                                name="birthdate"
                                value={formData.birthdate}
                                onChange={handleChange}
                                max={new Date().toISOString().split("T")[0]}
                                className={errors.birthdate ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.birthdate)}
                                required
                            />
                            {mostrarError("birthdate")}

                            <label htmlFor="age">
                                Edad
                            </label>
                            <input
                                type="text"
                                id="age"
                                name="age"
                                value={formData.age}
                                readOnly
                                className="campo-calculado"
                            />

                            <div className="botones">
                                <button
                                    type="button"
                                    className="boton-secundario"
                                    onClick={atrasPaso}
                                    disabled={loading}
                                >
                                    <span className="material-symbols-outlined">
                                        arrow_back
                                    </span>
                                    Atrás
                                </button>

                                <button
                                    type="button"
                                    onClick={siguientePaso}
                                    disabled={loading}
                                >
                                    Siguiente
                                    <span className="material-symbols-outlined">
                                        arrow_forward
                                    </span>
                                </button>
                            </div>

                        </div>

                        {/* =====================================================
                            PASO 3: UBICACIÓN Y CUENTA
                        ====================================================== */}
                        <div className={`paso ${step === 3 ? "activo" : ""}`}>

                            <h2>Ubicación y cuenta</h2>

                            <p className="descripcion-paso">
                                Completa tus datos de contacto y acceso.
                            </p>

                            <label htmlFor="department">
                                Departamento <Asterisk field="department" />
                            </label>
                            <select
                                id="department"
                                name="department"
                                value={formData.department}
                                onChange={handleChange}
                                className={errors.department ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.department)}
                                required
                            >
                                <option value="">Selecciona Departamento</option>
                                {departments.map(department => (
                                    <option
                                        key={department.iddepartment}
                                        value={department.iddepartment}
                                    >
                                        {department.name}
                                    </option>
                                ))}
                            </select>
                            {mostrarError("department")}

                            <label htmlFor="id_city">
                                Ciudad <Asterisk field="id_city" />
                            </label>
                            <select
                                id="id_city"
                                name="id_city"
                                value={formData.id_city}
                                onChange={handleChange}
                                className={errors.id_city ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.id_city)}
                                disabled={!formData.department}
                                required
                            >
                                <option value="">Selecciona Ciudad</option>
                                {cities.map(city => (
                                    <option
                                        key={city.idcity}
                                        value={city.idcity}
                                    >
                                        {city.name}
                                    </option>
                                ))}
                            </select>
                            {mostrarError("id_city")}

                            <label htmlFor="phone">
                                Teléfono <Asterisk field="phone" />
                            </label>
                            <input
                                type="text"
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Ingrese su teléfono"
                                className={errors.phone ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.phone)}
                                required
                            />
                            {mostrarError("phone")}

                            <label htmlFor="email">
                                Correo Electrónico <Asterisk field="email" />
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="ejemplo@correo.com"
                                className={errors.email ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.email)}
                                required
                            />
                            {mostrarError("email")}

                            <label htmlFor="password">
                                Contraseña <Asterisk field="password" />
                            </label>

                            {/* Campo de contraseña con botón para mostrar u ocultar */}
                            <div className="password-container">
                                <input
                                    type={mostrarPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Ingrese una contraseña"
                                    className={errors.password ? "campo-error" : ""}
                                    aria-invalid={Boolean(errors.password)}
                                    autoComplete="new-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setMostrarPassword(prev => !prev)}
                                    aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                    title={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                >
                                    <span className="material-symbols-outlined">
                                        {mostrarPassword ? "visibility_off" : "visibility"}
                                    </span>
                                </button>
                            </div>

                            {/* Mensaje de campo obligatorio */}
                            {!formData.password && mostrarError("password")}

                            {/* Barra de seguridad */}
                            {formData.password && (
                                <div className="password-strength">
                                    <div className="password-strength-info">
                                        <span>Seguridad de la contraseña</span>
                                        <span style={{ color: nivelPassword.color }}>
                                            {nivelPassword.texto}
                                        </span>
                                    </div>

                                    <div className="password-strength-bar">
                                        {requisitosPassword.map((requisito, index) => (
                                            <div
                                                key={index}
                                                className="password-strength-segment"
                                                style={{
                                                    backgroundColor:
                                                        index < cantidadRequisitos
                                                            ? nivelPassword.color
                                                            : "#D9DDE2"
                                                }}
                                            />
                                        ))}
                                    </div>

                                    {/* Requisitos pendientes */}
                                    <div className="password-requirements">
                                        {requisitosPassword
                                            .filter(requisito => !requisito.cumplido)
                                            .map((requisito, index) => (
                                                <div className="password-requirement" key={index}>
                                                    <span className="material-symbols-outlined">
                                                        cancel
                                                    </span>
                                                    {requisito.texto}
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}

                            <div className="botones">
                                <button
                                    type="button"
                                    className="boton-secundario"
                                    onClick={atrasPaso}
                                    disabled={loading}
                                >
                                    <span className="material-symbols-outlined">
                                        arrow_back
                                    </span>
                                    Atrás
                                </button>

                                <button
                                    type="button"
                                    onClick={siguientePaso}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="registro-spinner"></span>
                                            Registrando...
                                        </>
                                    ) : (
                                        <>
                                            {rol === "Candidato" ? "Finalizar" : "Siguiente"}
                                            <span className="material-symbols-outlined">
                                                arrow_forward
                                            </span>
                                        </>
                                    )}
                                </button>
                            </div>

                        </div>

                        {/* =====================================================
                            PASO 4: DATOS DE EMPRESA
                            SOLO PARA ADMINISTRADORES
                        ====================================================== */}
                        <div className={`paso ${step === 4 ? "activo" : ""}`}>

                            <h2>Datos de empresa</h2>

                            <p className="descripcion-paso">
                                Ingresa la información de tu empresa.
                            </p>

                            <label htmlFor="business_name">
                                Razón Social <Asterisk field="business_name" />
                            </label>
                            <input
                                type="text"
                                id="business_name"
                                name="business_name"
                                value={formData.business_name}
                                onChange={handleChange}
                                placeholder="Ingrese la razón social"
                                className={errors.business_name ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.business_name)}
                                required
                            />
                            {mostrarError("business_name")}

                            <label htmlFor="nit">
                                NIT <Asterisk field="nit" />
                            </label>
                            <input
                                type="text"
                                id="nit"
                                name="nit"
                                value={formData.nit}
                                onChange={handleChange}
                                placeholder="Ingrese el NIT"
                                className={errors.nit ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.nit)}
                                required
                            />
                            {mostrarError("nit")}

                            <label htmlFor="dept_company">
                                Departamento Empresa <Asterisk field="dept_company" />
                            </label>
                            <select
                                id="dept_company"
                                name="dept_company"
                                value={formData.dept_company}
                                onChange={handleChange}
                                className={errors.dept_company ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.dept_company)}
                                required
                            >
                                <option value="">Seleccione Departamento</option>
                                {departments.map(department => (
                                    <option
                                        key={department.iddepartment}
                                        value={department.iddepartment}
                                    >
                                        {department.name}
                                    </option>
                                ))}
                            </select>
                            {mostrarError("dept_company")}

                            <label htmlFor="id_company_city">
                                Ciudad Empresa <Asterisk field="id_company_city" />
                            </label>
                            <select
                                id="id_company_city"
                                name="id_company_city"
                                value={formData.id_company_city}
                                onChange={handleChange}
                                className={errors.id_company_city ? "campo-error" : ""}
                                aria-invalid={Boolean(errors.id_company_city)}
                                disabled={!formData.dept_company}
                                required
                            >
                                <option value="">Seleccione Ciudad</option>
                                {companyCities.map(city => (
                                    <option
                                        key={city.idcity}
                                        value={city.idcity}
                                    >
                                        {city.name}
                                    </option>
                                ))}
                            </select>
                            {mostrarError("id_company_city")}

                            <div className="botones">
                                <button
                                    type="button"
                                    className="boton-secundario"
                                    onClick={atrasPaso}
                                    disabled={loading}
                                >
                                    <span className="material-symbols-outlined">
                                        arrow_back
                                    </span>
                                    Atrás
                                </button>

                                <button
                                    type="button"
                                    onClick={finalizarRegistro}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="registro-spinner"></span>
                                            Registrando...
                                        </>
                                    ) : (
                                        "Finalizar"
                                    )}
                                </button>
                            </div>

                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;