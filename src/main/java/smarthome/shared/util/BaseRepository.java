package smarthome.shared.util;

import lombok.AllArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

@AllArgsConstructor
public abstract class BaseRepository<T, TEntity, TMapper extends BaseMapper<T, TEntity>,
        TJpaRepo extends JpaRepository<TEntity, Long>> {
    protected final TMapper mapper;
    protected final TJpaRepo jpaRepo;

    public Optional<T> findById(Long id) {
        return jpaRepo.findById(id).map(mapper::toDomain);
    }

    public List<T> findAll() {
        return jpaRepo.findAll()
                .stream()
                .map(mapper::toDomain)
                .toList();
    }

    public List<T> findAllByParentId(Long id) {
        return findAll();
    }

    public boolean existsById(Long id) {
        return findById(id).isPresent();
    }

    public T save(T domain) {
        TEntity entity = jpaRepo.save(mapper.toJpaEntity(domain));
        jpaRepo.flush();

        return mapper.toDomain(entity);
    }

    public void deleteById(Long id) {
        jpaRepo.deleteById(id);
    }
}
