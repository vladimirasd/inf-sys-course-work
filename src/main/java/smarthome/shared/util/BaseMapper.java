package smarthome.shared.util;

public interface BaseMapper<T, TEntity> {
    TEntity toJpaEntity(T domain);
    T toDomain(TEntity entity);
}
