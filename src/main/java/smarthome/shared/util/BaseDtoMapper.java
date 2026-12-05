package smarthome.shared.util;

public abstract class BaseDtoMapper<T, TDto, TCreateDto, TUpdateDto> {
    public abstract T toDomain(TCreateDto createDto);
    public abstract T updateDomain(T domain, TUpdateDto updateDto);
    public abstract TDto toDto(T domain);
}
