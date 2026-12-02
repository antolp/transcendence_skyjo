export function allowedOrigins() {
  const defaults = "https://localhost:8080,https://127.0.0.1:8080,https://localhost:5173,https://127.0.0.1:5173";
  return new Set((process.env.ALLOWED_ORIGINS ?? defaults).split(",").map(value => value.trim()).filter(Boolean));
}
