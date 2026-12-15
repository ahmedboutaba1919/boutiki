import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold tracking-[-0.01em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-[#6D4FFF] to-[#5232EA] text-white shadow-[0_8px_20px_-6px_rgba(91,60,245,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] hover:from-[#6242FA] hover:to-[#4727DF] hover:shadow-[0_12px_24px_-6px_rgba(91,60,245,0.55)]",
        destructive:
          "bg-gradient-to-b from-rose-500 to-rose-600 text-white shadow-sm hover:from-rose-600 hover:to-rose-700",
        outline:
          "border border-[#E4E2F2] bg-white text-[#14172A] shadow-[0_2px_8px_rgba(20,23,42,0.04)] hover:border-[#5B3CF5]/35 hover:bg-[#FAF9FF]",
        secondary:
          "bg-[#F1EEFF] text-[#4C2DE0] hover:bg-[#E7E2FF]",
        ghost: "hover:bg-muted text-foreground",
        link: "text-[#5B3CF5] underline-offset-4 hover:underline",
        whatsapp:
          "bg-gradient-to-b from-[#2CE070] to-[#1EB858] text-white shadow-[0_8px_20px_-6px_rgba(37,211,102,0.42),inset_0_1px_0_rgba(255,255,255,0.28)] hover:from-[#25D366] hover:to-[#19A94F]",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 rounded-lg px-3.5 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-10 w-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
