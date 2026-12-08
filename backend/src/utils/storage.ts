import fs from 'fs';
import path from 'path';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { config } from '../config';

export class StorageService {
  private s3Client?: S3Client;

  constructor() {
    if (config.storage.type === 's3' && config.storage.s3.bucket && config.storage.s3.accessKeyId) {
      this.s3Client = new S3Client({
        region: config.storage.s3.region,
        credentials: {
          accessKeyId: config.storage.s3.accessKeyId,
          secretAccessKey: config.storage.s3.secretAccessKey,
        },
        endpoint: config.storage.s3.endpoint,
        forcePathStyle: Boolean(config.storage.s3.endpoint), // Needed for MinIO / LocalStack
      });
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<{ fileUrl: string; fileName: string; fileType: string; fileSize: number }> {
    if (this.s3Client && config.storage.type === 's3' && config.storage.s3.bucket) {
      const fileBuffer = fs.readFileSync(file.path);
      const key = `uploads/${Date.now()}-${path.basename(file.path)}`;

      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: config.storage.s3.bucket,
          Key: key,
          Body: fileBuffer,
          ContentType: file.mimetype,
        })
      );

      // Remove temporary local file
      fs.unlinkSync(file.path);

      const endpoint = config.storage.s3.endpoint
        ? `${config.storage.s3.endpoint}/${config.storage.s3.bucket}`
        : `https://${config.storage.s3.bucket}.s3.${config.storage.s3.region}.amazonaws.com`;

      return {
        fileUrl: `${endpoint}/${key}`,
        fileName: file.originalname,
        fileType: file.mimetype,
        fileSize: file.size,
      };
    }

    // Default: Local file storage
    return {
      fileUrl: `/uploads/${file.filename}`,
      fileName: file.originalname,
      fileType: file.mimetype,
      fileSize: file.size,
    };
  }
}

export const storageService = new StorageService();
