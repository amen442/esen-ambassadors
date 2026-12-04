import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

type Variant = "primary" | "ghost" | "line";
type Size = "sm" | "md" | "lg";

type Common = {
  variant?: Variant;
  size?: Size;
  icon?: boolean;
  className?: string;
  children: ReactNode;
};

type AsLink = Common & { to: string; href?: never } & Omit<ComponentPropsWithoutRef<"a">, "href" | "className" | "children">;
type AsAnchor = Common & { href: string; to?: never } & Omit<ComponentPropsWithoutRef<"a">, "href" | "className" | "children">;
type AsButton = Common & { to?: never; href?: never } & Omit<ComponentPropsWithoutRef<"button">, "className" | "children">;

export type ButtonProps = AsLink | AsAnchor | AsButton;

const base =
  "group/btn relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full font-display uppercase tracking-[0.18em] transition-[color,background-color,border-color,box-shadow] duration-500 ease-[var(--ease-cosmic)] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "bg-stellar text-space hover:shadow-[0_0_0_1px_rgb(25_217_208/0.6),0_10px_40px_-8px_rgb(25_217_208/0.55)]",
  ghost: "border border-ice/25 text-stellar hover:border-cyan/70 hover:text-cyan",
  line: "text-stellar hover:text-cyan",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-5 text-[0.68rem]",
  md: "h-12 px-7 text-xs",
  lg: "h-14 px-8 text-xs sm:h-16 sm:px-10",
};

export default function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", icon = false, className = "", children, ...rest } = props;
  const classes = `${base} ${variants[variant]} ${variant === "line" ? "px-0" : sizes[size]} ${className}`;

  const inner = (
    <>
      {variant === "primary" && (
        <span
          aria-hidden
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-cyan/35 to-transparent transition-transform duration-1000 ease-[var(--ease-cosmic)] group-hover/btn:translate-x-full"
        />
      )}
      <span className="relative">{children}</span>
      {icon && (
        <ArrowUpRight
          aria-hidden
          className="relative size-4 transition-transform duration-500 ease-[var(--ease-cosmic)] group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
        />
      )}
    </>
  );

  if ("to" in rest && rest.to !== undefined) {
    const { to, ...a } = rest as AsLink;
    return (
      <Link to={to} className={classes} {...a}>
        {inner}
      </Link>
    );
  }
  if ("href" in rest && rest.href !== undefined) {
    const { href, ...a } = rest as AsAnchor;
    const external = /^https?:/.test(href);
    return (
      <a href={href} className={classes} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...a}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...(rest as Omit<AsButton, keyof Common>)}>
      {inner}
    </button>
  );
}
