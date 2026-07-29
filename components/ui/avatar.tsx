import { Avatar as MuiAvatar, type AvatarProps as MuiAvatarProps } from "@mui/material";
import { cn } from "@/lib/helpers/utils";

interface AvatarProps extends MuiAvatarProps {
  name: string;
}

export function Avatar({ className, name, ...props }: AvatarProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <MuiAvatar className={cn("bg-[#c9a227] text-[#0f172a]", className)} {...props}>
      {initials || "U"}
    </MuiAvatar>
  );
}
