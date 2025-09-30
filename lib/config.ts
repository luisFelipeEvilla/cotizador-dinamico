export const mongoConnectionString = process.env.MONGODB_CONNSTRING!;
export const mongoDatabaseName = process.env.MONGODB_DBNAME!;

export const CLOUD_FRONT_DOMAIN = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN! || 'https://d1234567890.cloudfront.net';
export const AWS_S3_BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME!;
export const AWS_REGION = process.env.AWS_REGION!;
export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID!;
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY!;
export const AWS_S3_IMAGES_FOLDER = process.env.AWS_S3_IMAGES_FOLDER! || 'images';
