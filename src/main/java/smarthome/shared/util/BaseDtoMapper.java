package smarthome.shared.util;

public interface BaseDtoMapper<T, TDto, TCreateDto, TUpdateDto> {
    T toDomain(TCreateDto createDto);
    T updateDomain(T domain, TUpdateDto updateDto);

    TDto toDto(T domain);
}
