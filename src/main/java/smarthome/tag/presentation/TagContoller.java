package smarthome.tag.presentation;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import smarthome.user.application.UserService;
import smarthome.tag.application.TagService;
import smarthome.tag.domain.Tag;

@RestController 
public class TagContoller {


    private final UserService userSerivce;
    private final TagService tagService;

    public TagContoller(UserService userSerivce, TagService tagService) {
        this.userSerivce = userSerivce;
        this.tagService = tagService;
    }

    @PostMapping ("/api/tags/create")
    public void createTag(@RequestBody Tag tag, Long userId){

        tagService.createTag(tag, userId);
        
    }

    @PostMapping ("/api/tags/delete")
    public void deleteTag(Long tagId, Long userId){ 

        tagService.deleteTag(tagId, userId);
        
    }

    @PostMapping ("/api/tags/update")
    public void updateTag(@RequestBody Tag tag, Long userId){   

        tagService.updateTag(tag, userId);
        
    }

    

}
