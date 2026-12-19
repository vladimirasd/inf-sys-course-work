package smarthome.scenario.domain;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import lombok.*;
import smarthome.tag.domain.Tag;

@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
@ToString
public class Scenario{
    private Long id;

    private String name;

    private String descr;

    private Long userId;

    private Boolean active;

    private List<ScenarioCondition> conditions = new ArrayList<>();

    private List<ScenarioAction> actions = new ArrayList<>();

    private List<Tag> tags = new ArrayList<>();

}
