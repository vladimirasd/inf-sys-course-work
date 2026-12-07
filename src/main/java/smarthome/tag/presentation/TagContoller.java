package smarthome.tag.presentation;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import smarthome.tag.application.TagService;
import smarthome.tag.domain.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal; 

import smarthome.user.domain.User;
import java.util.List;

@RestController 
public class TagContoller {


    private final TagService tagService;

    public TagContoller(TagService tagService) {
        this.tagService = tagService;
    }

    @PostMapping("/api/tags/create")
    public Tag createTag(@RequestBody Tag tag, @AuthenticationPrincipal User user) {
        return tagService.createTag(tag, user.getId());
    }

    @PostMapping ("/api/tags/delete")
    public void deleteTag(@AuthenticationPrincipal User user, Long tagId){ 

        tagService.deleteTag(tagId, user.getId());
        
    }

    @PostMapping ("/api/tags/update")
    public void updateTag(@RequestBody Tag tag, @AuthenticationPrincipal User user){   

        tagService.updateTag(tag, user.getId());
        
    }

    @GetMapping("/api/tags")
    public List<Tag> listTags(@AuthenticationPrincipal User user) {
        return tagService.getTagsByUser(user.getId());
    }
    

}
