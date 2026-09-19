package com.PEED.backend.service;

import com.PEED.backend.model.ExamAttempt;

import java.util.List;

public interface ExamAttemptService {

    // =========================================
    // GUARDAR UN INTENTO
    // =========================================
    ExamAttempt saveAttempt(ExamAttempt attempt);

    // =========================================
    // OBTENER UN INTENTO
    // =========================================
    ExamAttempt getById(Long idAttempt);

    // =========================================
    // OBTENER INTENTOS DE UN CANDIDATO
    // =========================================
    List<ExamAttempt> getAttemptsByCandidate(Long iduser);

    // =========================================
    // OBTENER TODOS LOS INTENTOS
    // =========================================
    // Obtener los intentos realizados por todos los candidatos
    List<ExamAttempt> getAllAttempts();
}