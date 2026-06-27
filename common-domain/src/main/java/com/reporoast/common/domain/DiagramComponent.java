package com.reporoast.common.domain;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * A component in the architecture diagram
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DiagramComponent {

    /**
     * Display name of the component (e.g., "Controllers", "Services")
     */
    private String name;

    /**
     * Type of component (controller, service, database, etc.)
     */
    private String type;

    /**
     * List of files/folders in this component
     */
    private List<String> files;
}
