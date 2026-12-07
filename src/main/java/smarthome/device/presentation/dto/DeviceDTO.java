package smarthome.device.presentation.dto;
import java.util.List;
import smarthome.tag.domain.Tag;
public record DeviceDTO(Long id, String name, String mqttTopic, Long houseId, boolean online, List<Tag> tags ) {
}
