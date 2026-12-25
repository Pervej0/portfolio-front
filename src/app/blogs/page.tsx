import { images } from "@/asset";
import Blog from "@/components/home/blogs/blog";
import PageTitle from "@/shared/ui/PageTitle";
import React from "react";
import { findBlogs } from "@/lib/blogs";

export const dynamic = "force-dynamic";

const myBlogs = async () => {
  const blogs = await findBlogs().catch(() => null);

  return (
    <>
      <PageTitle pageName="Articles" imgSrc={images.MyStory} />
      <section style={{ margin: "4rem 0" }}>
        <div className="container mx-auto px-4">
          {!blogs && (
            <p>Articles can&apos;t be loaded right now. Please try again soon.</p>
          )}
          <div className="grid grid-cols-12 gap-6">
            {blogs?.map((item: any) => (
              <div key={item._id} className="col-span-12 md:col-span-6">
                <Blog blog={item} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default myBlogs;
