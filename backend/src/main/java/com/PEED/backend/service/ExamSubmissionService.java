package com.PEED.backend.service;

import com.PEED.backend.dto.ExamAnswerDTO;
import com.PEED.backend.model.ExamAttempt;

public interface ExamSubmissionService {

    // Envía y califica el examen.
    // Devuelve el intento creado para poder consultar
    // posteriormente el puntaje obtenido.
    ExamAttempt submitExam(ExamAnswerDTO examAnswerDTO);
}