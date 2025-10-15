import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Task from "@/models/Task";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";
import formidable from "formidable";
import fs from "fs";
import path from "path";

/**
 * Route: /api/tasks/:id
 * Methods:
 *  - GET  -> return a single task (populates assignedTo)
 *  - PUT  -> update a task (multipart/form-data supported for adding documents)
 *  - DELETE -> delete a task (only owner or admin)
 *
 * Notes:
 *  - For PUT we accept multipart/form-data so we parse with formidable.
 *  - Files saved into /public/uploads and stored as documents array.
 */

// Tell Next.js we will handle multipart parsing ourselves
export const config = {
  api: {
    bodyParser: false
  }
};

async function parseForm(req) {
  // Formidable in App Router receives the Node.js IncomingMessage — Next.js route handlers
  // are based on Web Fetch API Request, but formidable still works when passed req.
  const form = formidable({
    multiples: true,
    uploadDir: path.join(process.cwd(), "public", "uploads"),
    keepExtensions: true,
    maxFileSize: 10 * 1024 * 1024 // 10 MB per file
  });

  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });
}

export async function GET(req, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const task = await Task.findById(id).populate("assignedTo", "email role").populate("createdBy", "email role");
    if (!task) return NextResponse.json({ success: false, message: "Task not found" }, { status: 404 });

    return NextResponse.json({ success: true, task });
  } catch (err) {
    console.error("GET /api/tasks/:id error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    // verify auth token from Authorization header
    const token = req.headers.get("authorization")?.split(" ")[1];
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    // find existing task
    const task = await Task.findById(id);
    if (!task) return NextResponse.json({ success: false, message: "Task not found" }, { status: 404 });

    // ownership check: allow if user is owner (createdBy) or admin
    if (String(task.createdBy) !== String(decoded.id) && decoded.role !== "admin") {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    // Parse form-data (fields may be text or arrays depending on client)
    const { fields, files } = await parseForm(req);

    // Update simple fields (fields values may be arrays if multipart)
    function val(k) {
      // fields[k] might be an array (formidable returns array for fields if same name repeated)
      if (!fields || !fields[k]) return undefined;
      return Array.isArray(fields[k]) ? fields[k][0] : fields[k];
    }

    if (val("title")) task.title = val("title");
    if (val("description") !== undefined) task.description = val("description");
    if (val("status")) task.status = val("status");
    if (val("priority")) task.priority = val("priority");
    if (val("dueDate")) task.dueDate = new Date(val("dueDate"));
    if (val("assignedTo")) {
      // try to accept either user id or email
      const assigned = val("assignedTo");
      let user = null;
      if (/^[0-9a-fA-F]{24}$/.test(assigned)) {
        user = await User.findById(assigned);
      } else {
        user = await User.findOne({ email: assigned });
      }
      if (user) task.assignedTo = user._id;
      else task.assignedTo = null;
    }

    // Handle uploaded documents (field name: 'documents')
    if (files && files.documents) {
      const docsArray = Array.isArray(files.documents) ? files.documents : [files.documents];

      // Map files to document objects and append (we don't delete previous docs here)
      const added = docsArray.map((f) => {
        const filename = path.basename(f.filepath);
        return { name: f.originalFilename || filename, path: filename, url: `/uploads/${filename}` };
      });

      // Limit total docs to 3 (existing + new)
      task.documents = [...(task.documents || []), ...added].slice(0, 3);
    }

    await task.save();

    return NextResponse.json({ success: true, task });
  } catch (err) {
    console.error("PUT /api/tasks/:id error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const token = req.headers.get("authorization")?.split(" ")[1];
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const task = await Task.findById(id);
    if (!task) return NextResponse.json({ success: false, message: "Task not found" }, { status: 404 });

    // only owner or admin can delete
    if (String(task.createdBy) !== String(decoded.id) && decoded.role !== "admin") {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    // delete files from public/uploads
    if (task.documents && task.documents.length > 0) {
      task.documents.forEach((doc) => {
        try {
          const filePath = path.join(process.cwd(), "public", "uploads", doc.path);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (e) {
          console.warn("Failed to delete file:", doc.path, e.message);
        }
      });
    }

    await task.deleteOne();

    return NextResponse.json({ success: true, message: "Task deleted" });
  } catch (err) {
    console.error("DELETE /api/tasks/:id error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
