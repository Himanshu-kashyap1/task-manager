import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Task from "@/models/Task";
import { verifyToken } from "@/lib/auth";
import fs from "fs";
import path from "path";
import formidable from "formidable";

export const config = {
  api: {
    bodyParser: false
  }
};

// Helper to parse multipart form-data (for file uploads)
async function parseForm(req) {
  const form = formidable({ multiples: true, uploadDir: "./public/uploads", keepExtensions: true });
  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });
}

export async function GET(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const sort = searchParams.get("sort") || "dueDate";
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 10;

  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const tasks = await Task.find(filter)
    .sort({ [sort]: 1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate("assignedTo", "email role");

  return NextResponse.json({ success: true, tasks });
}

export async function POST(req) {
  await dbConnect();

  const token = req.headers.get("authorization")?.split(" ")[1];
  const decoded = verifyToken(token);
  if (!decoded) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { fields, files } = await parseForm(req);

  const docs = [];
  if (files.documents) {
    const docsArray = Array.isArray(files.documents) ? files.documents : [files.documents];
    docsArray.forEach((f) => {
      const filename = path.basename(f.filepath);
      docs.push({ name: f.originalFilename, path: filename, url: `/uploads/${filename}` });
    });
  }

  const task = await Task.create({
    title: fields.title[0],
    description: fields.description?.[0] || "",
    status: fields.status?.[0] || "todo",
    priority: fields.priority?.[0] || "normal",
    dueDate: fields.dueDate?.[0] || null,
    assignedTo: fields.assignedTo?.[0] || null,
    createdBy: decoded.id,
    documents: docs
  });

  return NextResponse.json({ success: true, task });
}
