import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class FixSeq {
    private static final String DEFAULT_DB_URL = "jdbc:postgresql://localhost:5432/dshop_db";
    private static final String DEFAULT_DB_USER = "postgres";
    private static final String DEFAULT_DB_PASSWORD = "";
    private static final String FIX_UNITS_SEQ_SQL =
            "SELECT setval(pg_get_serial_sequence('units', 'id_unit'), coalesce(max(id_unit),0) + 1, false) FROM units;";

    public static void main(String[] args) {
        String url = System.getenv().getOrDefault("DB_URL", DEFAULT_DB_URL);
        String user = System.getenv().getOrDefault("DB_USERNAME", DEFAULT_DB_USER);
        String password = System.getenv().getOrDefault("DB_PASSWORD", DEFAULT_DB_PASSWORD);

        try (Connection conn = DriverManager.getConnection(url, user, password);
             Statement stmt = conn.createStatement()) {
            stmt.execute(FIX_UNITS_SEQ_SQL);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
