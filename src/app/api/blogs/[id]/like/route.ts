import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { blogCollection } from "@/lib/blogs";

// Public: adds exactly one like and can change nothing else.
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!ObjectId.isValid(params.id)) {
    return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  }
  try {
    const blogs = await blogCollection();
    const result = await blogs.updateOne({ _id: new ObjectId(params.id) }, { $inc: { like: 1 } });
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Like added" });
  } catch {
    return NextResponse.json({ error: "Failed to add like" }, { status: 500 });
  }
}
