"use server";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export const blogDataUpdate = async (blogId: string) => {
  await fetch(`${baseUrl}/api/blogs/${blogId}/like`, { method: "POST" });
};
