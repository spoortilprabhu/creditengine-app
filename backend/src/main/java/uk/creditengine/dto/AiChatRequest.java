package uk.creditengine.dto;

import java.util.List;
import java.util.Map;

/** Generic AI chat proxy request */
public class AiChatRequest {
    private String system;
    private List<Map<String, String>> messages;
    public AiChatRequest() {}
    public String getSystem() { return system; }
    public List<Map<String, String>> getMessages() { return messages; }
    public void setSystem(String v) { this.system = v; }
    public void setMessages(List<Map<String, String>> v) { this.messages = v; }
}
