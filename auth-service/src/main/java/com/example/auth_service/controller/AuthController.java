package com.example.auth_service.controller;

import com.example.auth_service.dto.*;
import com.example.auth_service.security.JwtUtil;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final JwtUtil jwtUtil;

    public AuthController(JwtUtil jwtUtil){
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody AuthRequest request){

        if(request.getUsername().equals("admin")
                && request.getPassword().equals("admin")){

            String token = jwtUtil.generateToken(request.getUsername());

            return new AuthResponse(token);
        }

        throw new RuntimeException("Invalid credentials");
    }
}