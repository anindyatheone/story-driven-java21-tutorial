# Stage 1: Build the Spring Boot app with Java 21
FROM eclipse-temurin:21-jdk-jammy AS builder

WORKDIR /app
COPY pom.xml .
COPY src ./src

# Download dependencies first (cached layer)
RUN apt-get update && apt-get install -y maven && rm -rf /var/lib/apt/lists/*
RUN mvn dependency:go-offline -q

# Build the JAR
RUN mvn package -DskipTests -q

# Stage 2: Lean runtime image with JDK (needed for javac in sandbox)
# We need JDK (not JRE) because the sandbox runs javac to compile user code
FROM eclipse-temurin:21-jdk-jammy

WORKDIR /app

# Create sandbox temp directory
RUN mkdir -p /tmp/cipher-sandbox && chmod 777 /tmp/cipher-sandbox

# Create non-root user for security
RUN useradd -m -u 1001 cipher && chown -R cipher:cipher /app /tmp/cipher-sandbox
USER cipher

COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080

# Enable preview features at runtime for user-submitted code
ENTRYPOINT ["java", "--enable-preview", "-jar", "app.jar"]
