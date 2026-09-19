package com.PEED.backend.dto;

import lombok.Data;

import java.util.Map;

@Data
public class ExamAnswerDTO {

    private Long idAssigned;

    private Long idCandidate;

    private Map<Long, Object> answers;
}