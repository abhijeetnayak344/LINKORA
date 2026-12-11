"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
exports.config = {
    port: parseInt(process.env.PORT || '5000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    clientUrl: process.env.CLIENT_URL ||
        process.env.FRONTEND_URL ||
        (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000'),
    jwt: {
        accessSecret: process.env.JWT_ACCESS_SECRET || 'linkora_access_jwt_secret_key_super_secure_2026_xyz',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'linkora_refresh_jwt_secret_key_super_secure_2026_abc',
        accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },
    redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        enabled: process.env.ENABLE_REDIS === 'true',
    },
    storage: {
        type: (process.env.STORAGE_TYPE || 'local'),
        localDir: path_1.default.resolve(__dirname, '../../uploads'),
        maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB || '25', 10),
        s3: {
            bucket: process.env.AWS_S3_BUCKET || '',
            region: process.env.AWS_REGION || 'us-east-1',
            accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
            endpoint: process.env.AWS_ENDPOINT || undefined,
        },
    },
    upload: {
        dir: path_1.default.resolve(__dirname, '../../uploads'),
        maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB || '25', 10),
    },
    stunServers: (process.env.STUN_SERVERS || 'stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302').split(','),
};
