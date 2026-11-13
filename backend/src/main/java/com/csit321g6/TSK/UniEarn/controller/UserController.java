package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.ChangePasswordRequest;
import com.csit321g6.TSK.UniEarn.dto.UpdateProfileRequest;
import com.csit321g6.TSK.UniEarn.dto.UserResponse;
import com.csit321g6.TSK.UniEarn.service.AuthService;
import com.csit321g6.TSK.UniEarn.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final AuthService authService;

    public UserController(UserService userService, AuthService authService) {
        this.userService = userService;
        this.authService = authService;
    }

    private void requireSelf(Authentication auth, Long id) {
        Long currentId = authService.currentUser(auth.getName()).id();
        if (!currentId.equals(id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only access your own account");
        }
    }

    // ---------- with id in the URL ----------
    @GetMapping("/{id}")
    public UserResponse getUser(Authentication auth, @PathVariable Long id) {
        requireSelf(auth, id);
        return authService.currentUser(auth.getName());
    }

    @PutMapping("/{id}")
    public UserResponse updateUser(Authentication auth, @PathVariable Long id,
                                   @Valid @RequestBody UpdateProfileRequest request) {
        requireSelf(auth, id);
        return userService.updateProfile(auth.getName(), request);
    }

    @PutMapping("/{id}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(Authentication auth, @PathVariable Long id,
                               @Valid @RequestBody ChangePasswordRequest request) {
        requireSelf(auth, id);
        userService.changePassword(auth.getName(), request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(Authentication auth, @PathVariable Long id) {
        requireSelf(auth, id);
        userService.deleteAccount(auth.getName());
    }

    // ---------- shortcuts that use the token only ----------
    @GetMapping("/me")
    public UserResponse getMe(Authentication auth) {
        return authService.currentUser(auth.getName());
    }

    @PutMapping("/me")
    public UserResponse updateMe(Authentication auth, @Valid @RequestBody UpdateProfileRequest request) {
        return userService.updateProfile(auth.getName(), request);
    }

    @PutMapping("/me/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeMyPassword(Authentication auth, @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(auth.getName(), request);
    }

    @DeleteMapping("/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMe(Authentication auth) {
        userService.deleteAccount(auth.getName());
    }
}