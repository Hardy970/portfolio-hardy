FROM node:24-bookworm-slim AS frontend-build
WORKDIR /workspace/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

FROM maven:3.9.11-eclipse-temurin-21 AS backend-build
WORKDIR /workspace
COPY backend/pom.xml backend/pom.xml
COPY backend/src backend/src
COPY frontend/src/app/data frontend/src/app/data
COPY --from=frontend-build /workspace/frontend/dist/portfolio-hardy/browser frontend/dist/portfolio-hardy/browser
RUN mvn -B -ntp -f backend/pom.xml -Pfullstack package

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
COPY --from=backend-build /workspace/backend/target/portfolio-backend-0.1.0.jar app.jar
ENV PORT=10000
EXPOSE 10000
USER 10001:10001
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=50.0", "-jar", "/app/app.jar"]
