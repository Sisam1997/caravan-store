import { v2 as cloudinary } from 'cloudinary';
import { NextRequest, NextResponse } from 'next/server';

function configured() {
  return !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

function initCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export async function POST(request: NextRequest) {
  if (!configured()) {
    return NextResponse.json({ ok: false, message: 'Cloudinary credentials are missing.' }, { status: 400 });
  }
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, message: 'No file uploaded.' }, { status: 400 });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  initCloudinary();
  const result = await new Promise<any>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: process.env.CLOUDINARY_FOLDER || 'caravan/products', resource_type: 'image' }, (error, uploaded) => {
      if (error) reject(error); else resolve(uploaded);
    });
    stream.end(buffer);
  });
  return NextResponse.json({ ok: true, url: result.secure_url, publicId: result.public_id });
}
