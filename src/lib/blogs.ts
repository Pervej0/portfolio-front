import { ObjectId } from "mongodb";
import { getMongoClient } from "./mongodb";

export type Blog = {
  _id: string;
  author: string;
  title: string;
  comment: number;
  like: number;
  img: string;
  tags: string[];
  desc: string;
};

export async function blogCollection() {
  const client = await getMongoClient();
  return client.db("my_profile").collection("blogs");
}

const toBlog = ({ _id, ...rest }: Record<string, unknown>) => ({ ...rest, _id: String(_id) }) as Blog;

export async function findBlogs(): Promise<Blog[]> {
  const blogs = await blogCollection();
  return (await blogs.find({}).toArray()).map(toBlog);
}

export async function findBlog(id: string): Promise<Blog | null> {
  if (!ObjectId.isValid(id)) return null;
  const blogs = await blogCollection();
  const blog = await blogs.findOne({ _id: new ObjectId(id) });
  return blog && toBlog(blog);
}
