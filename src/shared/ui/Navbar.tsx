"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { images } from "@/asset";
import { navigation } from "@/content/navigation";
import MobileNavbar from "./MobileNavbar";

const Navbar = () => {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="site-nav absolute inset-x-0 top-0 z-40 py-4">
      <div className="container flex items-center justify-between">
        <Link href="/" aria-label="Home, back to the globe">
          <Image src={images.Profile} height={80} width={80} alt="Pervej" />
        </Link>
        <ul className="hidden gap-x-6 lg:flex">
          {navigation.map(({ name, href }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="text-base text-white underline-offset-8 hover:underline aria-[current=page]:text-[#ffd693]"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
        <div className="lg:hidden">
          <MobileNavbar />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
