const path = require('path');
const { getSupabase } = require('./supabaseClient');

const BUCKET = 'wardrobe-images';

const uploadDressImage = async (userId, file) => {
  const extension = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const filename = `dress-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
  const objectPath = `${userId}/${filename}`;

  const { error } = await getSupabase()
    .storage
    .from(BUCKET)
    .upload(objectPath, file.buffer, {
      contentType: file.mimetype || 'image/jpeg',
      upsert: false
    });

  if (error) {
    throw new Error(`Could not upload photo: ${error.message}`);
  }

  const { data } = getSupabase().storage.from(BUCKET).getPublicUrl(objectPath);
  return data.publicUrl;
};

const deleteDressImage = async (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') return;

  const marker = `/${BUCKET}/`;
  const index = imageUrl.indexOf(marker);
  if (index === -1) return;

  const objectPath = decodeURIComponent(imageUrl.slice(index + marker.length).split('?')[0]);
  if (!objectPath) return;

  const { error } = await getSupabase().storage.from(BUCKET).remove([objectPath]);
  if (error) {
    console.error('Could not delete photo from storage:', error.message);
  }
};

module.exports = { uploadDressImage, deleteDressImage, BUCKET };
