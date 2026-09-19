package com.PEED.backend.controller;

import com.PEED.backend.dto.ExamAnswerDTO;
import com.PEED.backend.model.ExamAttempt;
import com.PEED.backend.service.ExamSubmissionService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/exam-submission")
@CrossOrigin(origins = "http://localhost:5173")

public class ExamSubmissionController {

    private final ExamSubmissionService examSubmissionService;

    public ExamSubmissionController(
            ExamSubmissionService examSubmissionService) {

        this.examSubmissionService = examSubmissionService;
    }

    @PostMapping("/submit")
    public ResponseEntity<ExamAttempt> submitExam(
            @RequestBody ExamAnswerDTO examAnswerDTO) {

        // Enviar y calificar el examen
        ExamAttempt attempt =
                examSubmissionService.submitExam(examAnswerDTO);

        // Devolver el intento creado con su puntaje
        return ResponseEntity.ok(attempt);
    }
}