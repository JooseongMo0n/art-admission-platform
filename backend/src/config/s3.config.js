const { S3Client } = require('@aws-sdk/client-s3');
const multer = require('multer');
const path = require('path');

// AWS 설정이 있는지 확인
const isS3Configured = process.env.AWS_S3_BUCKET &&
                       process.env.AWS_ACCESS_KEY_ID &&
                       process.env.AWS_SECRET_ACCESS_KEY;

let s3Client = null;
let profileUpload = null;
let imageUpload = null;
let pdfUpload = null;
let communityUpload = null;

// 환경별 prefix (prod / dev)
const envPrefix = process.env.NODE_ENV === 'production' ? 'prod' : 'dev';

// CloudFront URL (설정된 경우 사용, 없으면 S3 직접 URL)
const getCdnUrl = (key) => {
    if (!isS3Configured) return null;
    if (process.env.CLOUDFRONT_URL) {
        return `${process.env.CLOUDFRONT_URL}/${key}`;
    }
    return `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
};

// 허용 이미지 타입
const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

// 허용 입시결과 문서 타입 (PDF, 이미지, Excel)
const allowedDocMimeTypes = [
    'application/pdf',
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
    'application/vnd.ms-excel' // xls
];

// 커뮤니티 첨부파일 타입 (PDF, Word, HWP, 이미지)
const allowedCommunityMimeTypes = [
    'application/pdf',
    'application/msword', // doc
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
    'application/haansofthwp', // hwp
    'application/x-hwp', // hwp (alternative)
    'image/jpeg', 'image/png'
];

// 파일 필터 (이미지)
const fileFilter = (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('허용되지 않는 파일 형식입니다. (jpeg, png, gif, webp만 가능)'), false);
    }
};

// 파일 필터 (입시결과 문서)
const docFileFilter = (req, file, cb) => {
    if (allowedDocMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('PDF, 이미지(jpeg, png, gif, webp), Excel(xlsx, xls) 파일만 업로드 가능합니다.'), false);
    }
};

// 파일 필터 (커뮤니티 첨부파일)
const communityFileFilter = (req, file, cb) => {
    if (allowedCommunityMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('PDF, Word, HWP, 이미지(jpeg, png) 파일만 업로드 가능합니다.'), false);
    }
};

if (isS3Configured) {
    const multerS3 = require('multer-s3');

    // S3 클라이언트 설정
    s3Client = new S3Client({
        region: process.env.AWS_REGION,
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
    });

    // 프로필 이미지 업로드 설정 (2MB 제한)
    profileUpload = multer({
        storage: multerS3({
            s3: s3Client,
            bucket: process.env.AWS_S3_BUCKET,
            contentType: multerS3.AUTO_CONTENT_TYPE,
            key: (req, file, cb) => {
                const userId = req.user.userId;
                const ext = path.extname(file.originalname);
                const filename = `${envPrefix}/profiles/${userId}/${Date.now()}${ext}`;
                cb(null, filename);
            },
        }),
        fileFilter,
        limits: {
            fileSize: 2 * 1024 * 1024, // 2MB
            fieldSize: 5 * 1024 * 1024, // 5MB (텍스트 필드)
            files: 1,
        },
    });

    // 일반 이미지 업로드 설정 (5MB 제한)
    imageUpload = multer({
        storage: multerS3({
            s3: s3Client,
            bucket: process.env.AWS_S3_BUCKET,
            contentType: multerS3.AUTO_CONTENT_TYPE,
            key: (req, file, cb) => {
                const folder = req.query.folder || 'images';
                const ext = path.extname(file.originalname);
                const filename = `${envPrefix}/${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`;
                cb(null, filename);
            },
        }),
        fileFilter,
        limits: {
            fileSize: 5 * 1024 * 1024, // 5MB
            fieldSize: 5 * 1024 * 1024, // 5MB (텍스트 필드)
            files: 5,
        },
    });

    // 입시결과 문서 업로드 설정 (20MB 제한, PDF/이미지/Excel)
    pdfUpload = multer({
        storage: multerS3({
            s3: s3Client,
            bucket: process.env.AWS_S3_BUCKET,
            contentType: multerS3.AUTO_CONTENT_TYPE,
            key: (req, file, cb) => {
                const universityCode = req.body.universityCode || 'unknown';
                const year = req.body.year || new Date().getFullYear();
                const ext = path.extname(file.originalname);
                const filename = `${envPrefix}/training-docs/${year}/${universityCode}/${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`;
                cb(null, filename);
            },
        }),
        fileFilter: docFileFilter,
        limits: {
            fileSize: 20 * 1024 * 1024, // 20MB
            fieldSize: 10 * 1024 * 1024, // 10MB (텍스트 필드)
            files: 10,
        },
    });

    // 커뮤니티 첨부파일 업로드 설정 (10MB 제한)
    communityUpload = multer({
        storage: multerS3({
            s3: s3Client,
            bucket: process.env.AWS_S3_BUCKET,
            contentType: multerS3.AUTO_CONTENT_TYPE,
            key: (req, file, cb) => {
                const ext = path.extname(file.originalname);
                const filename = `${envPrefix}/community/${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`;
                cb(null, filename);
            },
        }),
        fileFilter: communityFileFilter,
        limits: {
            fileSize: 10 * 1024 * 1024, // 10MB
            fieldSize: 10 * 1024 * 1024, // 10MB (본문 내용 등 텍스트 필드)
            files: 1,
        },
    });
} else {
    console.warn('[S3] AWS S3 설정이 없습니다. 파일 업로드 기능이 비활성화됩니다.');

    // 로컬 저장소 대체 (개발용)
    const localStorage = multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, '/tmp/uploads');
        },
        filename: (req, file, cb) => {
            const ext = path.extname(file.originalname);
            cb(null, `${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`);
        },
    });

    profileUpload = multer({ storage: localStorage, fileFilter, limits: { fileSize: 2 * 1024 * 1024, fieldSize: 5 * 1024 * 1024 } });
    imageUpload = multer({ storage: localStorage, fileFilter, limits: { fileSize: 5 * 1024 * 1024, fieldSize: 5 * 1024 * 1024 } });
    communityUpload = multer({ storage: localStorage, fileFilter: communityFileFilter, limits: { fileSize: 10 * 1024 * 1024, fieldSize: 10 * 1024 * 1024 } });
}

module.exports = {
    s3Client,
    profileUpload,
    imageUpload,
    communityUpload,
    getCdnUrl,
    isS3Configured,
};
