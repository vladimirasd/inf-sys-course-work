package smarthome.device.presentation;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import smarthome.device.application.SensorService;
import smarthome.device.presentation.dto.DeviceCreateDTO;
import smarthome.device.presentation.dto.DeviceDTO;
import smarthome.device.presentation.dto.DeviceUpdateDTO;
import smarthome.device.presentation.dto.SensorHistoryDto;
import smarthome.device.presentation.mapper.SensorDtoMapper;
import smarthome.tag.infrastructure.TagRepository;
import smarthome.device.domain.Sensor;
import smarthome.user.domain.User;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/sensors")
@RequiredArgsConstructor
public class SensorController {
    private final SensorService sensorService;
    private final SensorDtoMapper mapper;
    private final TagRepository tagRepository;
    
    @GetMapping("/")
    public List<Sensor> list(@RequestParam(required = false) Long houseId,
                               @AuthenticationPrincipal UserDetails currentUser) {
        if (houseId != null) {
            return sensorService.listByHouseId(houseId);
        }

        User user = (User) currentUser;
        return sensorService.list(user.getId());
    }

    @GetMapping("/{sensorId}")
    public Sensor get(@PathVariable Long sensorId, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;

        return sensorService.get(sensorId, user.getId()).orElse(null);
    }

    @PostMapping("/")
    public DeviceDTO create(@RequestBody DeviceCreateDTO dto,
                            @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        Sensor sensor = mapper.toDomain(dto);
        sensor.setOnline(false);
        return mapper.toDto(sensorService.create(sensor, user.getId()));
    }

    @PutMapping("/{sensorId}")
    public DeviceDTO update(@RequestBody DeviceUpdateDTO dto, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        Optional<Sensor> sensor = sensorService.get(dto.id(), user.getId());
        sensor.ifPresent(value -> mapper.updateDomain(dto, value));

        return sensor.map(a -> sensorService.update(a, user.getId()))
                .map(mapper::toDto)
                .orElse(null);
    }

    @DeleteMapping("/{sensorId}")
    public void delete(@PathVariable Long sensorId, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        sensorService.delete(sensorId, user.getId());
    }

    @PostMapping("/filter")
    public List<Sensor> filter(List<Long> tagIds, @RequestParam(required = false) Long houseId,
                                 @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        return sensorService.filter(tagIds, houseId, user.getId());
    }

    @GetMapping("/{sensorId}/tags")
    public void getTags(@PathVariable Long sensorId, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        sensorService.getTags(sensorId, user.getId());
    }

    @PutMapping("/{sensorId}/tags/{tagId}")
    public void addTag(@PathVariable Long sensorId, @PathVariable Long tagId) {
        sensorService.addTag(sensorId, tagId);
    }

    @DeleteMapping("/{sensorId}/tags/{tagId}")
    public void deleteTag(Long sensorId, Long tagId) {
        sensorService.deleteTag(sensorId, tagId);
    }

    @GetMapping("/{sensorId}/history")
    public List<SensorHistoryDto> getHistory(
            @PathVariable Long sensorId,
            @RequestParam(required = false) Long from,
            @RequestParam(required = false) Long to,
            @AuthenticationPrincipal UserDetails currentUser) {
        
        User user = (User) currentUser;
        long now = Instant.now().getEpochSecond();
        
        long timeFrom = from != null ? from : now - 30L * 24 * 3600;
        long timeTo = to != null ? to : now;
        
        return sensorService.getHistory(sensorId, user.getId(), timeFrom, timeTo);
    }
}
