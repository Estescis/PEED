import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import '../css/login.css';

const Login = () => {
    const navigate = useNavigate();

    // Datos del formulario
    const [formData, setFormData] = useState({
        identification: "",
        password: ""
    });

    // Estados adicionales
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Errores de validación por campo
    const [errors, setErrors] = useState({
        identification: "",
        password: ""
    });

    // Actualizar los campos
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Solo permitir números en la identificación
        if (name === "identification" && !/^\d*$/.test(value)) {
            setErrors(prev => ({
                ...prev,
                identification: "Ingresa únicamente números en tu identificación."
            }));
            return;
        }

        // Limitar la identificación a 20 dígitos
        if (name === "identification" && value.length > 20) {
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Limpiar el error cuando el usuario escribe correctamente
        setErrors(prev => ({
            ...prev,
            [name]: ""
        }));
    };

    // Validar formulario
    const validateForm = () => {
        const newErrors = {
            identification: "",
            password: ""
        };

        if (formData.identification.trim() === "") {
            newErrors.identification = "Ingrese su número de documento.";
        }

        if (formData.password.trim() === "") {
            newErrors.password = "Ingrese su contraseña.";
        }

        setErrors(newErrors);

        return !newErrors.identification && !newErrors.password;
    };

    // Autenticar usuario
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Evitar envíos repetidos
        if (loading) return;

        // Validar campos antes de enviar
        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const respuesta = await fetch(
                "http://localhost:8080/user/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        identification: formData.identification.trim(),
                        password: formData.password
                    })
                }
            );

            // Leer respuesta del servidor
            const textoRespuesta = await respuesta.text();

            // Comprobar estado HTTP
            if (!respuesta.ok) {
                if (
                    respuesta.status === 401 ||
                    respuesta.status === 403
                ) {
                    toast.error(
                        "El número de identificación o la contraseña son incorrectos.",
                        { toastId: "login-error" }
                    );
                } else {
                    toast.error(
                        "No fue posible iniciar sesión. Inténtalo nuevamente.",
                        { toastId: "login-error" }
                    );
                }

                return;
            }

            // Interpretar respuesta exitosa
            let usuarioEncontrado = null;

            if (textoRespuesta) {
                try {
                    usuarioEncontrado = JSON.parse(textoRespuesta);
                } catch {
                    throw new Error("RESPUESTA_INVALIDA");
                }
            }

            // Verificar información del usuario
            if (!usuarioEncontrado) {
                toast.error("No se recibió información del usuario.");
                return;
            }

            // Verificar rol
            if (
                usuarioEncontrado.userType !== "Administrador" &&
                usuarioEncontrado.userType !== "Candidato"
            ) {
                toast.error("No se pudo identificar el tipo de usuario.");
                return;
            }

            // Guardar usuario
            localStorage.setItem(
                "usuarioLogueado",
                JSON.stringify(usuarioEncontrado)
            );

            // Notificación exitosa
            toast.success(
                "¡Bienvenido a PEED! Has iniciado sesión correctamente.",
                { toastId: "login-success" }
            );

            // Redireccionar
            navigate("/dashboard");

        } catch (error) {
            console.error(
                "Error durante el inicio de sesión:",
                error
            );

            if (error.message === "RESPUESTA_INVALIDA") {
                toast.error(
                    "El servidor devolvió una respuesta no válida."
                );
            } else {
                toast.error(
                    "No fue posible conectar con el servidor."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">

            {/* Logo */}
            <Link to="/" className="login-logo-link">
                <img
                    src="/logo_peed.png"
                    alt="Logo de PEED"
                    className="logo"
                />
            </Link>

            {/* Formulario */}
            <div className="login-box">

                <h2>Iniciar Sesión</h2>

                <p className="login-description">
                    Ingresa tus datos para acceder a PEED.
                </p>

                <form onSubmit={handleSubmit} noValidate>

                    {/* Identificación */}
                    <div className="input-group">

                        <label htmlFor="identification">
                            Identificación
                        </label>

                        <input
                            type="text"
                            id="identification"
                            name="identification"
                            placeholder="Ingrese su identificación"
                            value={formData.identification}
                            onChange={handleChange}
                            autoComplete="username"
                            disabled={loading}
                            aria-invalid={Boolean(errors.identification)}
                            aria-describedby={
                                errors.identification
                                    ? "identification-error"
                                    : undefined
                            }
                            className={
                                errors.identification
                                    ? "input-error"
                                    : ""
                            }
                        />

                        {errors.identification && (
                            <div
                                className="field-error"
                                id="identification-error"
                                role="alert"
                            >
                                <span className="material-symbols-outlined">
                                    info
                                </span>

                                {errors.identification}
                            </div>
                        )}

                    </div>

                    {/* Contraseña */}
                    <div className="input-group">

                        <label htmlFor="password">
                            Contraseña
                        </label>

                        <div className="password-container">

                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                placeholder="Ingrese su contraseña"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                disabled={loading}
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={
                                    errors.password
                                        ? "password-error"
                                        : undefined
                                }
                                className={
                                    errors.password
                                        ? "input-error"
                                        : ""
                                }
                            />

                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword
                                        ? "Ocultar contraseña"
                                        : "Mostrar contraseña"
                                }
                                disabled={loading}
                            >
                                <span className="material-symbols-outlined">
                                    {showPassword
                                        ? "visibility_off"
                                        : "visibility"}
                                </span>
                            </button>

                        </div>

                        {errors.password && (
                            <div
                                className="field-error"
                                id="password-error"
                                role="alert"
                            >
                                <span className="material-symbols-outlined">
                                    info
                                </span>

                                {errors.password}
                            </div>
                        )}

                    </div>

                    {/* Botón */}
                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="login-spinner"></span>
                                Iniciando sesión...
                            </>
                        ) : (
                            "Entrar"
                        )}
                    </button>

                    {/* Recuperar contraseña */}
                    <p className="extra">
                        ¿Olvidaste tu contraseña?{" "}
                        <Link to="/support">
                            Contacta a soporte
                        </Link>
                    </p>

                    {/* Registro */}
                    <p className="extra">
                        ¿No tienes cuenta?{" "}
                        <Link to="/register">
                            Regístrate
                        </Link>
                    </p>

                </form>

            </div>

        </div>
    );
};

export default Login;