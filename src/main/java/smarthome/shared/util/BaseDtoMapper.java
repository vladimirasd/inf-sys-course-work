package smarthome.shared.util;

import org.mapstruct.MappingTarget;

public interface BaseDtoMapper<T, TDto, TCreateDto, TUpdateDto> {
    T toDomain(TCreateDto createDto);
    void updateDomain(TUpdateDto updateDto, @MappingTarget T domain);

    TDto toDto(T domain);
}
