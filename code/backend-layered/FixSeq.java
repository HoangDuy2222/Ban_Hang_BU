import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class FixSeq {
    public static void main(String[] args) {
        String url = "jdbc:postgresql://localhost:5432/dshop_db";
        String user = "postgres";
        String password = "120220";

        try (Connection conn = DriverManager.getConnection(url, user, password);
             Statement stmt = conn.createStatement()) {
            
            String sql = "SELECT setval(pg_get_serial_sequence('units', 'id_unit'), coalesce(max(id_unit),0) + 1, false) FROM units;";
            stmt.execute(sql);
            System.out.println("Sequence fixed successfully.");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
