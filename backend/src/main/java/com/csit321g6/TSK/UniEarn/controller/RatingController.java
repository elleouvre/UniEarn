package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.CreateRatingRequest;
import com.csit321g6.TSK.UniEarn.dto.RatingResponse;
import com.csit321g6.TSK.UniEarn.dto.UpdateRatingRequest;
import com.csit321g6.TSK.UniEarn.service.RatingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ratings")
public class RatingController {

    private final RatingService ratingService;

    public RatingController(RatingService ratingService) {
        this.ratingService = ratingService;
    }

    /** CREATE (employers only): rate a completed gig. Body: {"applicationId": 1, "score": 5, "comment": "Great"} */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RatingResponse create(Authentication auth, @Valid @RequestBody CreateRatingRequest request) {
        return ratingService.create(auth.getName(), request);
    }

    /** READ (students only): the ratings I received */
    @GetMapping("/mine")
    public List<RatingResponse> mine(Authentication auth) {
        return ratingService.mine(auth.getName());
    }

    /** READ: the rating of one application (the student or the job's employer) */
    @GetMapping("/application/{applicationId}")
    public RatingResponse forApplication(Authentication auth, @PathVariable Long applicationId) {
        return ratingService.forApplication(auth.getName(), applicationId);
    }

    /** READ one (the student or the employer who gave it) */
    @GetMapping("/{id}")
    public RatingResponse get(Authentication auth, @PathVariable Long id) {
        return ratingService.get(auth.getName(), id);
    }

    /** UPDATE (employer who gave it). Body: {"score": 4, "comment": "..."} */
    @PutMapping("/{id}")
    public RatingResponse update(Authentication auth, @PathVariable Long id,
                                 @Valid @RequestBody UpdateRatingRequest request) {
        return ratingService.update(auth.getName(), id, request);
    }

    /** DELETE (employer who gave it) */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        ratingService.delete(auth.getName(), id);
    }
}
