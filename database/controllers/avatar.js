const jwt = require('jsonwebtoken');
const multer = require('multer');
const sharp = require('sharp');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const User = require('../models/user.js').User;
const { normalizeAvatarMetadata } = require('../utils/avatar.js');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image uploads are allowed'));
    }
    cb(null, true);
  },
});

const getAuthUserId = (req) => {
  const tokenFromCookie = req.cookies?.TOKEN;
  const tokenFromHeader = req.headers.authorization?.split(' ')[1];
  const token = tokenFromCookie || tokenFromHeader;

  if (!token) {
    return null;
  }

  const decoded = jwt.verify(token, 'RANDOM-TOKEN');
  return decoded?.userId || null;
};

const buildStorageClient = () => {
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return new S3Client({
    region: process.env.R2_REGION || 'auto',
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
};

const getPublicUrl = (key) => {
  const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL;
  const endpoint = process.env.R2_ENDPOINT;
  const bucket = process.env.R2_BUCKET;

  if (publicBaseUrl) {
    return `${publicBaseUrl.replace(/\/$/, '')}/${key}`;
  }

  if (endpoint && bucket) {
    return `${endpoint.replace(/\/$/, '')}/${bucket}/${key}`;
  }

  return null;
};

const uploadMyAvatar = async (req, res) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return res.status(401).send({ message: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).send({ message: 'No avatar file provided' });
    }

    const bucket = process.env.R2_BUCKET;
    const client = buildStorageClient();

    if (!bucket || !client) {
      return res.status(500).send({
        message: 'Avatar storage is not configured. Set R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET.',
      });
    }

    const buffer = await sharp(req.file.buffer)
      .rotate()
      .resize(256, 256, { fit: 'cover' })
      .webp({ quality: 82 })
      .toBuffer();

    const key = `avatars/${userId}/avatar-${Date.now()}.webp`;

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: 'image/webp',
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );

    const publicUrl = getPublicUrl(key);
    if (!publicUrl) {
      return res.status(500).send({ message: 'Unable to construct avatar public URL' });
    }

    const avatar = normalizeAvatarMetadata({
      type: 'upload',
      url: publicUrl,
      updatedAt: new Date(),
    }, userId);

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { avatar },
      { new: true }
    );

    return res.status(200).send({
      message: 'Avatar uploaded successfully',
      avatar: updatedUser?.avatar,
    });
  } catch (err) {
    return res.status(500).send({ message: 'Avatar upload failed', error: err.message });
  }
};

const resetMyAvatar = async (req, res) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return res.status(401).send({ message: 'Unauthorized' });
    }

    const style = req.body?.style || 'thumbs';
    const avatar = normalizeAvatarMetadata({
      type: 'default',
      style,
      seed: userId,
      updatedAt: new Date(),
    }, userId);

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { avatar },
      { new: true }
    );

    return res.status(200).send({
      message: 'Avatar reset successfully',
      avatar: updatedUser?.avatar,
    });
  } catch (err) {
    return res.status(500).send({ message: 'Avatar reset failed', error: err.message });
  }
};

module.exports = {
  avatarUploadMiddleware: upload,
  uploadMyAvatar,
  resetMyAvatar,
};
