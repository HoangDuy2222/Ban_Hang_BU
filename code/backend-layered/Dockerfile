# --- Build Stage ---
FROM maven:3.8.8-eclipse-temurin-17-alpine AS build
WORKDIR /app

# Copy pom.xml first to resolve dependencies and cache them
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy the source code and build the application
COPY src ./src
RUN mvn clean package -DskipTests

# --- Run Stage ---
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Copy the built jar from the build stage
COPY --from=build /app/target/internship-0.0.1-SNAPSHOT.jar app.jar

# Expose port 8081 as configured in application.yml
EXPOSE 8081

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]
