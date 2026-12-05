package smarthome.shared.util;

import lombok.AllArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@AllArgsConstructor
public abstract class BaseRepository<T, TEntity, TMapper extends BaseMapper<T, TEntity>,
        TJpaRepo extends JpaRepository<TEntity, Long>> {
    protected final TMapper mapper;
    protected final TJpaRepo jpaRepo;

    @Transactional
    public Optional<T> findById(Long id) {
        return jpaRepo.findById(id).map(mapper::toDomain);
    }

    @Transactional
    public List<T> findAllByParentId(Long id) {
        return jpaRepo.findAll()
                .stream()
                .map(mapper::toDomain)
                .toList();
    }

    @Transactional
    public T save(T domain) {
        TEntity entity = jpaRepo.save(mapper.toJpaEntity(domain));
        return mapper.toDomain(entity);
    }

    @Transactional
    public void deleteById(Long id) {
        jpaRepo.deleteById(id);
    }
}
