package com.PEED.backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "exam_answer")

public class ExamAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_answer")
    private Long idAnswer;

    /*
     * Intento al que pertenece esta respuesta.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "id_attempt",
        nullable = false,
        foreignKey = @ForeignKey(
            name = "fk_answer_attempt"
        )
    )
    private ExamAttempt attempt;

    /*
     * Pregunta que respondió el candidato.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "id_question",
        nullable = false,
        foreignKey = @ForeignKey(
            name = "fk_answer_question"
        )
    )
    private Question question;

    /*
     * Opción seleccionada.
     *
     * Se utiliza para preguntas de selección múltiple.
     * Para preguntas abiertas puede quedar NULL.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "id_option",
        foreignKey = @ForeignKey(
            name = "fk_answer_option"
        )
    )
    private QuestionOption option;

    /*
     * Respuesta escrita por el candidato.
     *
     * Se utiliza principalmente para preguntas abiertas.
     */
    @Column(
        name = "text_answer",
        columnDefinition = "TEXT"
    )
    private String textAnswer;

    /*
     * Indica si la respuesta fue correcta.
     *
     * El backend será quien determine este valor.
     */
    @Column(nullable = false)
    private Boolean correct = false;
}