package smarthome.tag.application;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import smarthome.security.HashService;
import smarthome.shared.exception.ConstraintViolationException;
import smarthome.shared.exception.EntityNotFoundException;
import smarthome.user.domain.User;
import smarthome.user.infrastructure.UserRepository;
import smarthome.tag.infrastructure.TagRepository;
import java.util.Optional;
import java.util.List;
import smarthome.tag.domain.Tag;

@Service
@AllArgsConstructor
public class TagService {

    private final TagRepository tagRepo;

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public List<Tag> getTagsByUser(Long userId) {
        return tagRepo.findAllByUserId(userId);
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public Tag createTag(Tag tag, Long userId) {
        tag.setUserId(userId);
        return tagRepo.save(tag);
    }


    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public void deleteTag(Long tagId, Long userId) {
        Optional<Tag> tag = tagRepo.findById(tagId);
        if (tag.isEmpty()) {
            throw new EntityNotFoundException("Tag not found");
        }
        if (!tag.get().getUserId().equals(userId)) {
            throw new ConstraintViolationException("Tag does not belong to user");
        }
        tagRepo.delete(tag.get());
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public void updateTag(Tag tag, Long userId) {
        Optional<Tag> existingTag = tagRepo.findById(tag.getId());
        if (existingTag.isEmpty()) {
            throw new EntityNotFoundException("Tag not found");
        }
        if (!existingTag.get().getUserId().equals(userId)) {
            throw new ConstraintViolationException("Tag does not belong to user");
        }
        tagRepo.save(tag);
    }




}
