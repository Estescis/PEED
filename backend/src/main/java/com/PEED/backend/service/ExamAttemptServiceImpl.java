package com.PEED.backend.service;

import com.PEED.backend.model.ExamAttempt;
import com.PEED.backend.repository.ExamAttemptRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional

public class ExamAttemptServiceImpl implements ExamAttemptService {
    private final ExamAttemptRepository examAttemptRepository;

    public ExamAttemptServiceImpl(
            ExamAttemptRepository examAttemptRepository) {

        this.examAttemptRepository = examAttemptRepository;
    }

    // =========================================
    // GUARDAR UN INTENTO
    // =========================================
    @Override
    public ExamAttempt saveAttempt(ExamAttempt attempt) {

        return examAttemptRepository.save(attempt);
    }

    // =========================================
    // OBTENER UN INTENTO
    // =========================================
    @Override
    public ExamAttempt getById(Long idAttempt) {

        return examAttemptRepository
                .findById(idAttempt)
                .orElse(null);
    }

    // =========================================
    // OBTENER INTENTOS DE UN CANDIDATO
    // =========================================
    @Override
    public List<ExamAttempt> getAttemptsByCandidate(Long iduser) {

        return examAttemptRepository
                .findByAssignedExam_Candidate_Iduser(iduser);
    }

    // =========================================
    // OBTENER TODOS LOS INTENTOS
    // =========================================
    @Override
    public List<ExamAttempt> getAllAttempts() {

        return examAttemptRepository.findAll();
    }
}