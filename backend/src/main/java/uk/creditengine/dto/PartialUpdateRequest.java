package uk.creditengine.dto;

/** Customer self-service — can only update email and phone */
public class PartialUpdateRequest {
    private String email;
    private String phone;
    public PartialUpdateRequest() {}
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public void setEmail(String v) { this.email = v; }
    public void setPhone(String v) { this.phone = v; }
}
