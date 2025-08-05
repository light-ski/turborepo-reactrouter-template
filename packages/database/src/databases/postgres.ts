if (process.env.NODE_ENV === "production") {
  if (!process.env.DATABASE_URL) {
    throw new Error("Missing DATABASE_URL environment variable");
  }
  if (!process.env.DATABASE_SSL_CERTIFICATE) {
    throw new Error("Missing DATABASE_SSL_CERTIFICATE environment variable");
  }
}

export const postgresConnectionString = process.env.DATABASE_URL;
const DB_SSL_CERT_BASE64 = process.env.DATABASE_SSL_CERTIFICATE;

export const postgresSslObj =
  process.env.NODE_ENV === "production"
    ? // Prevents MITM attacks
      { ca: Buffer.from(DB_SSL_CERT_BASE64 ?? "", "base64").toString() }
    : undefined;
