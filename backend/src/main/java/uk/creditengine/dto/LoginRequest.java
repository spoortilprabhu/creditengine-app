package uk.creditengine.dto;

public class LoginRequest {
    private String username;
    private String password;

    public LoginRequest() {}

    public String getUsername() { return username; }
    public String getPassword() { return password; }
    public void setUsername(String v) { this.username = v; }
    public void setPassword(String v) { this.password = v; }
}
