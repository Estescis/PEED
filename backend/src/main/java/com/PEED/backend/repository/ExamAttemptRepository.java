package com.PEED.backend.repository;

import com.PEED.backend.model.ExamAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Long> {

    // Buscar los intentos de una asignación específica
    List<ExamAttempt> findByAssignedExam_IdAssigned(Long idAssigned);

    // Buscar todos los intentos realizados por un candidato
    List<ExamAttempt> findByAssignedExam_Candidate_Iduser(Long iduser);
}