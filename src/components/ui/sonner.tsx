import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import React from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { useAppSelector } from "@/store/settings/hooks"

const Toaster = ({ ...props }: ToasterProps) => {
  const theme = useAppSelector((state) => state.ui.theme)
  const sonnerTheme: ToasterProps["theme"] =
    theme.endsWith("dark") ? "dark" : "light"

  return (
    <Sonner
      theme={sonnerTheme}
      className="toaster group"
      toastOptions={{
        classNames: {
          actionButton: "bg-primary! text-primary-foreground! hover:bg-primary/90!",
          cancelButton: "bg-muted! text-foreground! hover:bg-muted/80!",
        },
      }}
      icons={{
        success: <CircleCheckIcon className="size-5" />,
        info: <InfoIcon className="size-5" />,
        warning: <TriangleAlertIcon className="size-5" />,
        error: <OctagonXIcon className="size-5" />,
        loading: <Loader2Icon className="size-5 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
