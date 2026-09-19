package com.PEED.backend.repository;

import com.PEED.backend.model.ExamAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExamAnswerRepository extends JpaRepository<ExamAnswer, Long> {

    List<ExamAnswer> findByAttempt_IdAttempt(
            Long idAttempt
    );
}