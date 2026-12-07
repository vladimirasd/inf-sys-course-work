package smarthome.device.presentation.dto;

import java.util.List;
import smarthome.tag.domain.Tag;

public record DeviceCreateDTO(String name, String mqttTopic, Long houseId, Boolean storesLog, List<Tag> tags) {
}
