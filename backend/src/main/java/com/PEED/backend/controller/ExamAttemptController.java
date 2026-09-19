package com.PEED.backend.controller;

import com.PEED.backend.model.ExamAttempt;
import com.PEED.backend.service.ExamAttemptService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
@RestController
@RequestMapping("/exam-attempt")
@CrossOrigin(origins = "http://localhost:5173")

public class ExamAttemptController {

    private final ExamAttemptService examAttemptService;

    public ExamAttemptController(
            ExamAttemptService examAttemptService) {

        this.examAttemptService = examAttemptService;
    }

    // =========================================
    // GUARDAR UN NUEVO INTENTO
    // =========================================
    @PostMapping("/new")
    public ResponseEntity<ExamAttempt> newAttempt(
            @RequestBody ExamAttempt attempt) {

        ExamAttempt newAttempt =
                examAttemptService.saveAttempt(attempt);

        return ResponseEntity.ok(newAttempt);
    }

    // =========================================
    // OBTENER UN INTENTO ESPECÍFICO
    // =========================================
    @GetMapping("/{id}")
    public ResponseEntity<ExamAttempt> getById(
            @PathVariable Long id) {

        ExamAttempt attempt =
                examAttemptService.getById(id);

        if (attempt == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(attempt);
    }

    // =========================================
    // OBTENER INTENTOS DE UN CANDIDATO
    // =========================================
    @GetMapping("/candidate/{iduser}")
    public ResponseEntity<List<ExamAttempt>> getAttemptsByCandidate(
            @PathVariable Long iduser) {

        List<ExamAttempt> attempts =
                examAttemptService.getAttemptsByCandidate(iduser);

        return ResponseEntity.ok(attempts);
    }

    // =========================================
    // OBTENER TODOS LOS INTENTOS
    // =========================================
    @GetMapping("/all")
    public ResponseEntity<List<ExamAttempt>>
            getAllAttempts() {

        List<ExamAttempt> attempts =
                examAttemptService.getAllAttempts();

        return ResponseEntity.ok(attempts);
    }
}