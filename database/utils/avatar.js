const DEFAULT_AVATAR_STYLE = 'thumbs';

const getDefaultAvatarUrl = (seed, style = DEFAULT_AVATAR_STYLE) => {
  const safeSeed = encodeURIComponent(seed || 'ecodrive-user');
  const safeStyle = style || DEFAULT_AVATAR_STYLE;
  return `https://api.dicebear.com/9.x/${safeStyle}/svg?seed=${safeSeed}`;
};

const normalizeAvatarMetadata = (avatar, fallbackSeed) => {
  const seed = String(fallbackSeed || 'ecodrive-user');

  if (!avatar) {
    return {
      type: 'default',
      style: DEFAULT_AVATAR_STYLE,
      seed,
      updatedAt: new Date(),
    };
  }

  if (typeof avatar === 'string') {
    return {
      type: 'upload',
      url: avatar,
      updatedAt: new Date(),
    };
  }

  if (avatar.type === 'upload' && avatar.url) {
    return {
      type: 'upload',
      url: avatar.url,
      updatedAt: avatar.updatedAt || new Date(),
    };
  }

  return {
    type: 'default',
    style: avatar.style || DEFAULT_AVATAR_STYLE,
    seed: avatar.seed || seed,
    updatedAt: avatar.updatedAt || new Date(),
  };
};

const resolveAvatarUrl = (avatar, fallbackSeed) => {
  const normalized = normalizeAvatarMetadata(avatar, fallbackSeed);

  if (normalized.type === 'upload' && normalized.url) {
    return normalized.url;
  }

  return getDefaultAvatarUrl(normalized.seed || fallbackSeed, normalized.style);
};

module.exports = {
  DEFAULT_AVATAR_STYLE,
  getDefaultAvatarUrl,
  normalizeAvatarMetadata,
  resolveAvatarUrl,
};
