'use client';

// 휴대폰 사진(3~10MB)을 브라우저에서 줄여서 올림 → 원본 약 200~400KB, 썸네일 약 20~40KB
async function loadImage(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    await img.decode();
    URL.revokeObjectURL(url);
    return img;
  }
}

function resize(img, max, quality) {
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

export async function uploadPhoto(file) {
  const img = await loadImage(file);
  const [full, thumb] = await Promise.all([resize(img, 1600, 0.82), resize(img, 400, 0.75)]);
  const form = new FormData();
  form.append('file', full, 'photo.jpg');
  form.append('thumb', thumb, 'thumb.jpg');
  const res = await fetch('/api/photos', { method: 'POST', body: form });
  if (res.status === 401) {
    window.location.href = '/login';
    throw new Error('로그인이 필요해요');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || '사진 업로드 실패');
  return json.id;
}

export const photoUrl = (id, thumb = false) => `/api/photos/${id}${thumb ? '?t=1' : ''}`;
