package smarthome.device.presentation.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record SensorHistoryDto(Long recordTime, BigDecimal value) {}