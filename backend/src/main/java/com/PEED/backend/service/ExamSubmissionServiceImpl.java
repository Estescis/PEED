package com.PEED.backend.service;

import com.PEED.backend.dto.ExamAnswerDTO;
import com.PEED.backend.model.AssignedExam;
import com.PEED.backend.model.ExamAnswer;
import com.PEED.backend.model.ExamAttempt;
import com.PEED.backend.model.Question;
import com.PEED.backend.model.QuestionOption;

import com.PEED.backend.repository.AssignedExamRepository;
import com.PEED.backend.repository.ExamAnswerRepository;
import com.PEED.backend.repository.ExamAttemptRepository;
import com.PEED.backend.repository.QuestionRepository;
import com.PEED.backend.repository.QuestionOptionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@Transactional

public class ExamSubmissionServiceImpl implements ExamSubmissionService {

    private final AssignedExamRepository assignedExamRepository;
    private final ExamAttemptRepository examAttemptRepository;
    private final ExamAnswerRepository examAnswerRepository;
    private final QuestionRepository questionRepository;
    private final QuestionOptionRepository questionOptionRepository;

    public ExamSubmissionServiceImpl(
            AssignedExamRepository assignedExamRepository,
            ExamAttemptRepository examAttemptRepository,
            ExamAnswerRepository examAnswerRepository,
            QuestionRepository questionRepository,
            QuestionOptionRepository questionOptionRepository) {

        this.assignedExamRepository = assignedExamRepository;
        this.examAttemptRepository = examAttemptRepository;
        this.examAnswerRepository = examAnswerRepository;
        this.questionRepository = questionRepository;
        this.questionOptionRepository = questionOptionRepository;
    }

        @Override
        public ExamAttempt submitExam(ExamAnswerDTO dto) {

        /*
         * 1. Buscar la asignación del examen.
         */
        AssignedExam assignedExam =
                assignedExamRepository
                        .findById(dto.getIdAssigned())
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "La asignación del examen no existe"
                                )
                        );

        /*
         * 2. Verificar que el candidato corresponda
         *    con la asignación.
         */
        if (!assignedExam.getCandidate()
                .getIduser()
                .equals(dto.getIdCandidate())) {

            throw new IllegalArgumentException(
                    "El examen no pertenece a este candidato"
            );
        }

        /*
         * 3. Verificar que la asignación esté activa.
         */
        if (!Boolean.TRUE.equals(assignedExam.getStatus())) {

            throw new IllegalArgumentException(
                    "El examen no está activo"
            );
        }

        /*
         * 4. Verificar la fecha límite.
         */
        if (assignedExam.getDeadline() != null &&
                !assignedExam.getDeadline()
                        .isAfter(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "La fecha límite del examen ha vencido"
            );
        }

        /*
         * 5. Determinar el número del nuevo intento.
         */
        int attemptNumber =
                assignedExam.getAttempts() + 1;

        /*
         * 6. Crear el intento.
         */
        ExamAttempt attempt = new ExamAttempt();

        attempt.setAssignedExam(assignedExam);
        attempt.setAttemptNumber(attemptNumber);
        attempt.setCompleted(true);
        attempt.setFinishedAt(LocalDateTime.now());
        attempt.setScore(0.0);

        /*
         * 7. Guardar el intento.
         */
        attempt =
                examAttemptRepository.save(attempt);

                int correctAnswers = 0;
                int totalAnswers = 0;
        /*
         * 8. Guardar cada respuesta.
         */
        if (dto.getAnswers() != null) {

            for (Map.Entry<Long, Object> entry :
                    dto.getAnswers().entrySet()) {

                Long idQuestion = entry.getKey();
                Object answer = entry.getValue();

                Question question =
                        questionRepository
                                .findById(idQuestion)
                                .orElseThrow(() ->
                                        new IllegalArgumentException(
                                                "La pregunta no existe: "
                                                        + idQuestion
                                        )
                                );

                ExamAnswer examAnswer =
                        new ExamAnswer();

                examAnswer.setAttempt(attempt);
                examAnswer.setQuestion(question);

                /*
                 * Si la respuesta es un número,
                 * corresponde a una opción.
                 */
                if (answer instanceof Number) {

                Long idOption =
                        ((Number) answer).longValue();

                QuestionOption option =
                        questionOptionRepository
                                .findById(idOption)
                                .orElseThrow(() ->
                                        new IllegalArgumentException(
                                                "La opción no existe: "
                                                        + idOption
                                        )
                                );

                /*
                * Verificamos que la opción seleccionada
                * realmente pertenezca a la pregunta.
                */
                if (!option.getQuestion()
                        .getIdQuestion()
                        .equals(question.getIdQuestion())) {

                        throw new IllegalArgumentException(
                                "La opción no pertenece a la pregunta"
                        );
                }

                examAnswer.setOption(option);

                /*
                * El backend determina si la opción
                * seleccionada es correcta.
                */
                examAnswer.setCorrect(
                        Boolean.TRUE.equals(option.getCorrect())
                );

                totalAnswers++;

                if (Boolean.TRUE.equals(option.getCorrect())) {
                correctAnswers++;
                }

                } else {
                        /*
                        * Pregunta abierta.
                        */
                        String candidateAnswer =
                                answer != null
                                        ? answer.toString().trim()
                                        : "";

                        examAnswer.setTextAnswer(candidateAnswer);

                        /*
                        * Respuesta correcta almacenada en la pregunta.
                        */
                        String correctAnswer =
                                question.getCorrectAnswer() != null
                                        ? question.getCorrectAnswer().trim()
                                        : "";

                        /*
                        * Comparamos ignorando mayúsculas y minúsculas.
                        */
                        boolean isCorrect =
                                !correctAnswer.isEmpty()
                                        && candidateAnswer.equalsIgnoreCase(
                                                correctAnswer
                                        );

                        examAnswer.setCorrect(isCorrect);

                        totalAnswers++;

                        if (isCorrect) {
                                correctAnswers++;
                        }
                        }

                examAnswerRepository.save(examAnswer);
            }
        }

        double score = 0.0;

        if (totalAnswers > 0) {
        score =
                ((double) correctAnswers / totalAnswers) * 100;
        }

        attempt.setScore(score);

        examAttemptRepository.save(attempt);

        /*
         * 9. Actualizar el número de intentos
         *    de la asignación.
         */
        assignedExam.setAttempts(attemptNumber);

        assignedExamRepository.save(assignedExam);

        // Devolver el intento creado con su puntaje
        return attempt;
    }
}