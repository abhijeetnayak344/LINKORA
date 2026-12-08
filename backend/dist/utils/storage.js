"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.storageService = exports.StorageService = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const client_s3_1 = require("@aws-sdk/client-s3");
const config_1 = require("../config");
class StorageService {
    s3Client;
    constructor() {
        if (config_1.config.storage.type === 's3' && config_1.config.storage.s3.bucket && config_1.config.storage.s3.accessKeyId) {
            this.s3Client = new client_s3_1.S3Client({
                region: config_1.config.storage.s3.region,
                credentials: {
                    accessKeyId: config_1.config.storage.s3.accessKeyId,
                    secretAccessKey: config_1.config.storage.s3.secretAccessKey,
                },
                endpoint: config_1.config.storage.s3.endpoint,
                forcePathStyle: Boolean(config_1.config.storage.s3.endpoint), // Needed for MinIO / LocalStack
            });
        }
    }
    async uploadFile(file) {
        if (this.s3Client && config_1.config.storage.type === 's3' && config_1.config.storage.s3.bucket) {
            const fileBuffer = fs_1.default.readFileSync(file.path);
            const key = `uploads/${Date.now()}-${path_1.default.basename(file.path)}`;
            await this.s3Client.send(new client_s3_1.PutObjectCommand({
                Bucket: config_1.config.storage.s3.bucket,
                Key: key,
                Body: fileBuffer,
                ContentType: file.mimetype,
            }));
            // Remove temporary local file
            fs_1.default.unlinkSync(file.path);
            const endpoint = config_1.config.storage.s3.endpoint
                ? `${config_1.config.storage.s3.endpoint}/${config_1.config.storage.s3.bucket}`
                : `https://${config_1.config.storage.s3.bucket}.s3.${config_1.config.storage.s3.region}.amazonaws.com`;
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
exports.StorageService = StorageService;
exports.storageService = new StorageService();
