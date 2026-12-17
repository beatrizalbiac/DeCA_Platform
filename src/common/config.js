// Único sitio donde se leen variables de entorno.
import 'dotenv/config';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name}`);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  awsRegion: process.env.AWS_REGION ?? 'eu-west-1',
  s3Bucket: process.env.S3_BUCKET,
  publicBaseUrl: process.env.PUBLIC_BASE_URL ?? 'http://localhost:3000',
  signingCertPath: process.env.SIGNING_CERT_PATH || null,
  signingCertPassword: process.env.SIGNING_CERT_PASSWORD || null,
};
