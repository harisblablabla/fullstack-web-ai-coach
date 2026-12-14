# Use a standard Java 17 image (works on Apple Silicon & Intel)
FROM eclipse-temurin:17-jdk

# Install git to clone the repo
RUN apt-get update && apt-get install -y git && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /synthea

# Clone the latest Synthea code
RUN git clone https://github.com/synthetichealth/synthea.git .

# Build the application (skipping tests to save time)
RUN ./gradlew build -x test

# Set the entrypoint to the run script
ENTRYPOINT ["./run_synthea"]