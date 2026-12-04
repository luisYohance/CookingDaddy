import Image from "next/image";
import { auth } from "@/lib/auth/server";
import { Suspense, lazy } from "react";
import { LogOutMenuLink } from "./logout";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

async function NavMenu() {
  const { data: session } = await auth.getSession();

  return (
    <NavigationMenu>
      {session ? (
        <NavigationMenuList className="gap-3 md:gap-6">
          <NavigationMenuItem>
            {/* <NavigationMenuTrigger className="text-base md:text-2xl">
              My Account
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="/settings">Settings</NavigationMenuLink>
              <NavigationMenuLink href="/friends">
                My Friends
              </NavigationMenuLink>
              <NavigationMenuLink href="/my-recipes">
                My Recipes
              </NavigationMenuLink>
            </NavigationMenuContent> */}
            <NavigationMenuLink className="text-base md:text-2xl" href="/">
              Home
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              className="text-base md:text-2xl"
              href="/settings"
            >
              Settings
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              className="text-base md:text-2xl"
              href="/recipes"
            >
              Browse Recipes
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <LogOutMenuLink />
          </NavigationMenuItem>
        </NavigationMenuList>
      ) : (
        <NavigationMenuList className="gap-3 md:gap-6">
          <NavigationMenuItem>
            <NavigationMenuLink
              className="text-base md:text-2xl"
              href="/auth/sign-in"
            >
              Log In
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              className="text-base md:text-2xl"
              href="/auth/sign-up"
            >
              Register
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      )}
    </NavigationMenu>
  );
}

export default async function NavBar() {
  const backToHome = redirect.bind(null, "/");
  return (
    <div
      className="w-full px-5 pr-[4rem] flex items-center justify-between bg-background border-b-4 border-foreground sticky top-0 z-50"
      id="navbar"
    >
      <Link href="/" className="flex items-center gap-2" id="branding">
        <img
          className="h-14 w-14 min-h-14 min-w-14 md:h-20 md:w-20 p-1 md:p-2 flex-shrink-0"
          src="/assets/logo.svg"
          alt="Logo"
        />
        <h1 className="text-2xl md:text-[3rem] hidden md:block">
          CookingDaddy
        </h1>
      </Link>

      <Suspense fallback={null}>
        <NavMenu />
      </Suspense>

      {/* <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Item One</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink>Link</NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu> */}
    </div>
  );
}
