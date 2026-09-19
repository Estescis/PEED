package com.PEED.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "exam_attempt")

public class ExamAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_attempt")
    private Long idAttempt;

    /*
     * Asignación del examen que está intentando realizar
     * el candidato.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "id_assigned",
        nullable = false,
        foreignKey = @ForeignKey(
            name = "fk_attempt_assigned_exam"
        )
    )
    private AssignedExam assignedExam;

    /*
     * Número del intento.
     * Ejemplo:
     * 1 = primer intento
     * 2 = segundo intento
     */
    @Column(nullable = false)
    private Integer attemptNumber;

    /*
     * Puntaje obtenido en este intento.
     */
    @Column
    private Double score;

    /*
     * Fecha y hora en que comenzó el intento.
     */
    @CreationTimestamp
    @Column(name = "started_at", updatable = false)
    private LocalDateTime startedAt;

    /*
     * Fecha y hora en que terminó el intento.
     */
    @Column(name = "finished_at")
    private LocalDateTime finishedAt;

    /*
     * Indica si el intento ya fue finalizado.
     */
    @Column(nullable = false)
    private Boolean completed = false;
}