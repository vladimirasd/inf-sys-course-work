package smarthome.shared.util;

public abstract class BaseMapper<T, TEntity> {
    public abstract TEntity toJpaEntity(T domain);
    public abstract T toDomain(TEntity entity);
}
