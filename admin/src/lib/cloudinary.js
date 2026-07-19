export const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const SUPABASE_HOST = 'agroexportaciones-ancash-supabase.educadigital.cloud';

export const uploadAvatar = async (file) => {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error('Cloudinary no está configurado. Agrega VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET a tu .env');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('folder', 'avatars');

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `Error al subir la imagen: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.secure_url;
};

export const getAvatarUrl = (url) => {
  if (!url) return null;

  // Cloudinary: apply face-crop thumbnail transform
  if (url.includes('cloudinary.com')) {
    const parts = url.split('/upload/');
    if (parts.length === 2) {
      return `${parts[0]}/upload/w_200,h_200,c_fill,g_face,q_auto,f_webp/${parts[1]}`;
    }
  }

  // Supabase storage URLs must go through the dev proxy when VITE_SUPABASE_URL is a proxy path
  if (url.includes(SUPABASE_HOST) && import.meta.env.VITE_SUPABASE_URL?.startsWith('/')) {
    return url.replace(`https://${SUPABASE_HOST}`, '/supabase');
  }

  // Relative paths (e.g. /team/team-*.jpg) and absolute URLs are returned as-is;
  // the admin serves /team/* from its own public/ folder.
  return url;
};

export const getDefaultAvatar = (name) => {
  const encodedName = encodeURIComponent(name || 'Admin');
  return `https://ui-avatars.com/api/?name=${encodedName}&background=1F4D2A&color=fff&size=200&rounded=true`;
};

export const uploadImage = async (file, folder = 'uploads') => {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error('Cloudinary no está configurado. Agrega VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET a tu .env');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('folder', folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `Error al subir la imagen: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.secure_url;
};

function devProxyUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (import.meta.env.DEV && url.includes(SUPABASE_HOST)) {
    return url.replace(`https://${SUPABASE_HOST}`, '/supabase');
  }
  return url;
}

export const getProductImageUrl = (url) => {
  if (!url) return null;
  if (url.includes('cloudinary.com')) {
    const parts = url.split('/upload/');
    if (parts.length === 2) {
      return `${parts[0]}/upload/w_600,h_400,c_fill,q_auto,f_auto/${parts[1]}`;
    }
  }
  return devProxyUrl(url);
};
