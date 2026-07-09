package uk.creditengine.config;

import org.apache.geode.distributed.DistributedMember;
import org.apache.geode.security.AuthInitialize;
import org.apache.geode.security.AuthenticationFailedException;

import java.util.Properties;

public class GemFireAuthInit implements AuthInitialize {

    private static String username;
    private static String password;

    public static void setCredentials(String user, String pass) {
        username = user;
        password = pass;
    }

    public static AuthInitialize create() {
        return new GemFireAuthInit();
    }

    @Override
    public Properties getCredentials(Properties securityProps,
                                     DistributedMember server,
                                     boolean isPeer) throws AuthenticationFailedException {
        Properties props = new Properties();
        props.setProperty("security-username", username);
        props.setProperty("security-password", password);
        return props;
    }

    @Override
    public void init(Properties securityProps) {}

    @Override
    public void close() {}
}