"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const uuid_1 = require("uuid");
const config_1 = require("../config");
// Ensure upload directory exists
if (!fs_1.default.existsSync(config_1.config.upload.dir)) {
    fs_1.default.mkdirSync(config_1.config.upload.dir, { recursive: true });
}
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, config_1.config.upload.dir);
    },
    filename: (_req, file, cb) => {
        const ext = path_1.default.extname(file.originalname);
        const uniqueName = `${(0, uuid_1.v4)()}${ext}`;
        cb(null, uniqueName);
    },
});
exports.upload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: config_1.config.upload.maxFileSizeMb * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
        // Allowed mimetypes: images, videos, audio, documents, zip
        const allowed = /jpeg|jpg|png|gif|webp|svg|mp4|webm|mp3|wav|ogg|pdf|doc|docx|zip|txt/;
        const ext = path_1.default.extname(file.originalname).toLowerCase().replace('.', '');
        const mime = file.mimetype.toLowerCase();
        if (allowed.test(ext) || allowed.test(mime)) {
            cb(null, true);
        }
        else {
            cb(new Error(`File type not allowed: ${ext}`));
        }
    },
});
