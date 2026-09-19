import React, { useEffect, useState } from "react";

const TakeExam = ({ examId, idAssigned, onBack }) => {

    const usuario = JSON.parse(
        localStorage.getItem("usuarioLogueado")
    );

    // *==========================*
    // *DATOS DEL EXAMEN*
    // *==========================*

    const [exam, setExam] = useState(null);

    const [answers, setAnswers] = useState({});

    // Estado para guardar el resultado del examen
    const [result, setResult] = useState(null);

    // Tiempo restante del examen expresado en segundos
    const [timeLeft, setTimeLeft] = useState(null);

    // Indica si el examen se está enviando
    const [isSubmitting, setIsSubmitting] = useState(false);

    // *==========================*
    // *ENVIAR EXAMEN*
    // *==========================*

    const submitExam = async () => {

        // Evitar que el examen se envíe más de una vez
        if (isSubmitting) {
            return;
        }
        // Indicar que el examen se está enviando
        setIsSubmitting(true);

        try {

            const response = await fetch(
                "http://localhost:8080/exam-submission/submit",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        idAssigned: idAssigned,
                        idCandidate: usuario.iduser,
                        answers: answers
                    })
                }
            );

            if (!response.ok) {

                throw new Error(
                    "No fue posible enviar el examen"
                );

            }

            // El backend ahora devuelve el intento creado
            const data = await response.json();

            console.log(
                "Resultado del examen:",
                data
            );

            // Guardamos el resultado para mostrarlo
            setResult(data);

        } catch (error) {

            console.error(
                "Error enviando examen:",
                error
            );

            // Permitir intentar nuevamente si ocurrió un error
            setIsSubmitting(false);

            alert(
                "Ocurrió un error al enviar el examen"
            );
        }
    };

    // *==========================*
    // *CARGAR EXAMEN*
    // *==========================*

    const loadExam = async () => {

        try {

            const response = await fetch(
                `http://localhost:8080/exam/${examId}/take`
            );

            if (!response.ok) {

                throw new Error(
                    "No fue posible cargar el examen"
                );

            }

            const data = await response.json();

            console.log(
                "Examen para presentar:",
                data
            );

            setExam(data);

            // Convertir la duración del examen de minutos a segundos
            setTimeLeft(data.duration * 60);

        } catch (error) {

            console.error(
                "Error cargando examen:",
                error
            );
        }
    };

    // *==========================*
    // *CARGAR AL INICIAR*
    // *==========================*
    useEffect(() => {
        if (examId) {
            loadExam();
        }
    }, [examId]);

    // *==========================*
    // *CRONÓMETRO*
    // *==========================*
    useEffect(() => {
        // Si todavía no tenemos tiempo, no hacemos nada
        if (timeLeft === null) {
            return;
        }
        // Si el tiempo llegó a cero, detenemos el contador
        if (timeLeft <= 0) {
            return;
        }

        // Reducir un segundo cada segundo
        const timer = setInterval(() => {
            setTimeLeft((previousTime) => {
                // Evitar que el tiempo sea negativo
                if (previousTime <= 1) {
                    return 0;
                }
                return previousTime - 1;
            });
        }, 1000);

        // Limpiar el intervalo cuando el componente cambie
        return () => clearInterval(timer);
    }, [timeLeft]);

    // *==========================*
    // *FINALIZAR AL TERMINAR TIEMPO*
    // *==========================*
    useEffect(() => {
        // Cuando el tiempo llega a cero,
        // enviar automáticamente el examen
        if (timeLeft === 0) {
            submitExam();
        }
    }, [timeLeft]);

    // *==========================*
    // *CARGANDO*
    // *==========================*
    if (!exam) {
        return (
            <div className="take-exam-container">
                <p>
                    Cargando examen...
                </p>
            </div>
        );
    }

    // *==========================*
    // *MOSTRAR RESULTADO*
    // *==========================*

    if (result) {

        return (

            <div className="take-exam-container">

                <div className="page-header">

                    <h2>
                        Examen finalizado
                    </h2>

                    <p>
                        Has completado el examen correctamente.
                    </p>

                </div>

                <div className="exam-result">

                    <h3>
                        {exam.name}
                    </h3>

                    <p>
                        <strong>
                            Intento:
                        </strong>{" "}
                        {result.attemptNumber}
                    </p>

                    <p>
                        <strong>
                            Puntaje:
                        </strong>{" "}
                        {result.score}%
                    </p>

                    <p>
                        <strong>
                            Estado:
                        </strong>{" "}
                        {result.completed
                            ? "Completado"
                            : "No completado"}
                    </p>

                    <button
                        type="button"
                        className="btn-submit-exam"
                        onClick={onBack}
                    >
                        Volver a Mis Exámenes
                    </button>

                </div>

            </div>

        );
    }

    // *==========================*
    // *MOSTRAR EXAMEN*
    // *==========================*

    return (

        <div className="take-exam-container">

            {/* ENCABEZADO DEL EXAMEN */}

            <div className="page-header">

                <h2>
                    {exam.name}
                </h2>

                <p>
                    {exam.description}
                </p>

                <p>
                    <strong>
                        Duración:
                    </strong>{" "}
                    {exam.duration} minutos
                </p>

                <p>
                    <strong>
                        Tiempo restante:
                    </strong>{" "}
                    {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
                    {String(timeLeft % 60).padStart(2, "0")}
                </p>

            </div>

            {/* PREGUNTAS */}

            <div className="take-exam-questions">

                {exam.questions.map((question, index) => (

                    <div
                        className="take-exam-question"
                        key={question.idQuestion}
                    >

                        <h3>
                            {index + 1}.{" "}
                            {question.statement}
                        </h3>

                        {/* OPCIONES */}

                        {question.options.length > 0 && (

                            <div className="take-exam-options">

                                {question.options.map((option) => (

                                    <label
                                        key={option.idOption}
                                        className="take-exam-option"
                                    >

                                        <input
                                            type="radio"
                                            name={`question-${question.idQuestion}`}
                                            value={option.idOption}
                                            checked={
                                                answers[question.idQuestion] ===
                                                option.idOption
                                            }
                                            onChange={() =>
                                                setAnswers({
                                                    ...answers,
                                                    [question.idQuestion]:
                                                        option.idOption
                                                })
                                            }
                                        />

                                        <span>
                                            {option.optionText}
                                        </span>

                                    </label>

                                ))}

                            </div>

                        )}

                        {/* PREGUNTA CERRADA */}

                        {question.questionType === "CLOSED" && (

                            <textarea
                                className="take-exam-answer"
                                placeholder="Escribe tu respuesta..."
                                value={
                                    answers[question.idQuestion] || ""
                                }
                                onChange={(e) =>
                                    setAnswers({
                                        ...answers,
                                        [question.idQuestion]:
                                            e.target.value
                                    })
                                }
                            />

                        )}

                    </div>

                ))}

            </div>

            {/* BOTÓN FINALIZAR */}

            <button
                type="button"
                className="btn-submit-exam"
                onClick={submitExam}
            >
                Finalizar examen
            </button>

        </div>
    );
};

export default TakeExam;