import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-(--layout-control-min) max-w-full items-center justify-center gap-(--space-2) rounded-lg border border-transparent px-(--space-3) py-(--space-2) text-center text-(length:--text-label) leading-(--leading-compact) font-(--weight-semibold) cursor-pointer transition-colors duration-(--motion-fast) ease-(--motion-ease) disabled:cursor-not-allowed disabled:border-transparent disabled:bg-(--color-disabled) disabled:text-(--color-disabled-foreground) [&_svg]:size-(--layout-icon) [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground enabled:hover:bg-(--color-primary-hover) enabled:active:bg-(--color-primary-pressed)",
        outline:
          "border-input bg-card text-card-foreground enabled:hover:bg-muted enabled:active:bg-secondary",
        destructive:
          "border-destructive text-destructive enabled:hover:bg-(--color-destructive-surface) enabled:active:bg-destructive enabled:active:text-primary-foreground",
      },
      size: {
        default: "",
        icon: "min-w-(--layout-control-min) px-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      {...props}
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
    />
  );
}
