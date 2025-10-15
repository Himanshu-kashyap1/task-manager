import { NextResponse } from "next/server";
import formidable from "formidable";
import path from "path";
import fs from "fs";

/**
 * Route: /api/upload
 * Method: POST (multipart/form-data) with field name 'file' or 'files'
 * Saves file(s) to public/uploads and returns file metadata.
 */

export const config = {
  api: {
    bodyParser: false
  }
};

async function parseForm(req) {
  const form = formidable({
    multiples: true,
    uploadDir: path.join(process.cwd(), "public", "uploads"),
    keepExtensions: true,
    maxFileSize: 10 * 1024 * 1024
  });

  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });
}

export async function POST(req) {
  try {
    const { files } = await parseForm(req);
    const out = [];

    const allFiles = files.file ? (Array.isArray(files.file) ? files.file : [files.file]) :
                     files.files ? (Array.isArray(files.files) ? files.files : [files.files]) : [];

    allFiles.forEach(f => {
      const filename = path.basename(f.filepath);
      out.push({ name: f.originalFilename || filename, path: filename, url: `/uploads/${filename}` });
    });

    return NextResponse.json({ success: true, files: out });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json({ success: false, message: "Upload failed" }, { status: 500 });
  }
}
