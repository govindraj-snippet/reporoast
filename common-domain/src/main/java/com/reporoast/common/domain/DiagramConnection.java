package com.reporoast.common.domain;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * A connection between two components in the diagram
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DiagramConnection {

    /**
     * Source component name
     */
    private String from;

    /**
     * Target component name
     */
    private String to;

    /**
     * Type of relationship (uses, depends-on, etc.)
     */
    private String type;
}
