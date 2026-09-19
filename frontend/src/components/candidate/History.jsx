import React, { useEffect, useState } from "react";

const History = () => {

    // *==========================*
    // *USUARIO LOGUEADO*
    // *==========================*

    const usuario = JSON.parse(
        localStorage.getItem("usuarioLogueado")
    );

    // *==========================*
    // *ESTADOS*
    // *==========================*

    // Guarda todos los intentos realizados por el candidato
    const [attempts, setAttempts] = useState([]);

    // Guarda el texto que escribe el usuario en la búsqueda
    const [search, setSearch] = useState("");

    // *==========================*
    // *CARGAR HISTORIAL*
    // *==========================*

    const loadHistory = async () => {

        try {

            const response = await fetch(
                `http://localhost:8080/exam-attempt/candidate/${usuario.iduser}`
            );

            if (!response.ok) {

                throw new Error(
                    "No fue posible cargar el historial"
                );

            }

            const data = await response.json();

            console.log(
                "Historial del candidato:",
                data
            );

            setAttempts(data);

        } catch (error) {

            console.error(
                "Error cargando historial:",
                error
            );

        }
    };

    // *==========================*
    // *CARGAR AL ABRIR*
    // *==========================*

    useEffect(() => {

        if (usuario?.iduser) {

            loadHistory();

        }

    }, []);

    // *==========================*
    // *FORMATEAR FECHA*
    // *==========================*

    const formatDate = (date) => {

        if (!date) {
            return "Sin fecha";
        }

        const fecha = new Date(date);

        return fecha.toLocaleDateString("es-CO", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
    };

    // *==========================*
    // *FORMATEAR HORA*
    // *==========================*

    const formatTime = (date) => {

        if (!date) {
            return "Sin hora";
        }

        const fecha = new Date(date);

        return fecha.toLocaleTimeString("es-CO", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // *==========================*
    // *FILTRAR RESULTADOS*
    // *==========================*

    const filteredAttempts = attempts.filter((attempt) => {

        const examName =
            attempt.assignedExam?.exam?.name || "";

        return examName
            .toLowerCase()
            .includes(search.toLowerCase());

    });

    // *==========================*
    // *VISTA*
    // *==========================*

    return (

        <div className="history-container">

            {/* ENCABEZADO */}

            <div className="page-header">

                <h2>
                    Historial
                </h2>

                <p>
                    Consulta los exámenes que has realizado.
                </p>

            </div>

            {/* BARRA DE BÚSQUEDA */}

            <div className="history-search">

                <span className="material-symbols-outlined">
                    search
                </span>

                <input
                    type="text"
                    placeholder="Buscar examen por nombre..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

            </div>

            {/* TABLA DE RESULTADOS */}

            <div className="history-table-container">

                <table className="history-table">

                    <thead>

                        <tr>

                            <th>
                                Nombre examen
                            </th>

                            <th>
                                Intento
                            </th>

                            <th>
                                Estado
                            </th>

                            <th>
                                Fecha
                            </th>

                            <th>
                                Hora
                            </th>

                            <th>
                                Puntaje
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {filteredAttempts.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="6"
                                    className="history-empty"
                                >
                                    {search
                                        ? "No se encontraron exámenes con ese nombre."
                                        : "No tienes exámenes realizados."
                                    }
                                </td>

                            </tr>

                        ) : (

                            filteredAttempts.map((attempt) => (

                                <tr
                                    key={attempt.idAttempt}
                                >

                                    <td className="exam-name">

                                        {attempt.assignedExam?.exam?.name ||
                                            "Examen"}

                                    </td>

                                    <td>

                                        {attempt.attemptNumber}

                                    </td>

                                    <td>

                                        <span
                                            className={
                                                attempt.completed
                                                    ? "history-status completed"
                                                    : "history-status incomplete"
                                            }
                                        >

                                            {attempt.completed
                                                ? "Completado"
                                                : "No completado"
                                            }

                                        </span>

                                    </td>

                                    <td>

                                        {formatDate(
                                            attempt.finishedAt
                                        )}

                                    </td>

                                    <td>

                                        {formatTime(
                                            attempt.finishedAt
                                        )}

                                    </td>

                                    <td className="history-score">

                                        {attempt.score ?? 0}%

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

        </div>

    );
};

export default History;