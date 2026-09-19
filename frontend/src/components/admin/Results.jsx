import React, { useEffect, useState } from "react";

const Results = () => {

    // *==========================*
    // *ESTADOS*
    // *==========================*

    // Guarda todos los intentos realizados
    // por los candidatos
    const [attempts, setAttempts] = useState([]);

    // Guarda el texto escrito en la barra de búsqueda
    const [search, setSearch] = useState("");

    // *==========================*
    // *CARGAR RESULTADOS*
    // *==========================*

    const loadResults = async () => {

        try {

            const response = await fetch(
                "http://localhost:8080/exam-attempt/all"
            );

            if (!response.ok) {

                throw new Error(
                    "No fue posible cargar los resultados"
                );

            }

            const data = await response.json();

            console.log(
                "Resultados de los candidatos:",
                data
            );

            setAttempts(data);

        } catch (error) {

            console.error(
                "Error cargando resultados:",
                error
            );

        }
    };

    // *==========================*
    // *CARGAR AL ABRIR*
    // *==========================*

    useEffect(() => {

        loadResults();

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

        // Obtener nombre del candidato
        const candidateName =
            `${attempt.assignedExam?.candidate?.names || ""} ${
                attempt.assignedExam?.candidate?.lastnames || ""
            }`;

        // Obtener nombre del examen
        const examName =
            attempt.assignedExam?.exam?.name || "";

        // Texto completo utilizado para buscar
        const searchText =
            `${candidateName} ${examName}`.toLowerCase();

        return searchText.includes(
            search.toLowerCase()
        );

    });

    // *==========================*
    // *VISTA*
    // *==========================*

    return (

        <div className="results-container">

            {/* ENCABEZADO */}

            <div className="page-header">

                <h2>
                    Resultados
                </h2>

                <p>
                    Consulta los resultados de los exámenes realizados por los candidatos.
                </p>

            </div>

            {/* BARRA DE BÚSQUEDA */}

            <div className="results-search">

                <span className="material-symbols-outlined">
                    search
                </span>

                <input
                    type="text"
                    placeholder="Buscar por candidato o examen..."
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />

            </div>

            {/* TABLA DE RESULTADOS */}

            <div className="results-table-container">

                <table className="results-table">

                    <thead>

                        <tr>

                            <th>
                                Candidato
                            </th>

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

                            <th>
                                Acción
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {filteredAttempts.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="8"
                                    className="results-empty"
                                >

                                    {search
                                        ? "No se encontraron resultados."
                                        : "No hay resultados registrados."
                                    }

                                </td>

                            </tr>

                        ) : (

                            filteredAttempts.map((attempt) => (

                                <tr
                                    key={attempt.idAttempt}
                                >

                                    {/* CANDIDATO */}

                                    <td className="candidate-name">

                                        {attempt.assignedExam?.candidate?.names || ""}
                                        {" "}
                                        {attempt.assignedExam?.candidate?.lastnames || ""}

                                    </td>

                                    {/* EXAMEN */}

                                    <td className="exam-name">

                                        {attempt.assignedExam?.exam?.name ||
                                            "Examen"}

                                    </td>

                                    {/* INTENTO */}

                                    <td>

                                        {attempt.attemptNumber}

                                    </td>

                                    {/* ESTADO */}

                                    <td>

                                        <span
                                            className={
                                                attempt.completed
                                                    ? "results-status completed"
                                                    : "results-status incomplete"
                                            }
                                        >

                                            {attempt.completed
                                                ? "Completado"
                                                : "No completado"
                                            }

                                        </span>

                                    </td>

                                    {/* FECHA */}

                                    <td>

                                        {formatDate(
                                            attempt.finishedAt
                                        )}

                                    </td>

                                    {/* HORA */}

                                    <td>

                                        {formatTime(
                                            attempt.finishedAt
                                        )}

                                    </td>

                                    {/* PUNTAJE */}

                                    <td className="results-score">

                                        {attempt.score ?? 0}%

                                    </td>

                                    {/* ACCIÓN */}

                                    <td>

                                        <button
                                            type="button"
                                            className="btn-view-result"
                                            disabled
                                        >
                                            Ver resultado
                                        </button>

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

export default Results;