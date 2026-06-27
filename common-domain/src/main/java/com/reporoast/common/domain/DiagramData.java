package com.reporoast.common.domain;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Visual diagram data representing repository architecture
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DiagramData {

    /**
     * List of architectural components (Controllers, Services, etc.)
     */
    private List<DiagramComponent> components;

    /**
     * Connections between components
     */
    private List<DiagramConnection> connections;
}
