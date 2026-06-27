package com.reporoast.worker.service;

import com.reporoast.common.domain.DiagramData;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Result of AI analysis
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalysisResult {
    private String roast;
    private DiagramData diagram;
    private List<String> tips;
}
