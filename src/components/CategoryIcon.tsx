"use client";

import {
  BookOpen,
  Dumbbell,
  Home,
  Package,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Tv,
} from "lucide-react";

const ICON_MAP = {
  Smartphone,
  Shirt,
  Home,
  Tv,
  Sparkles,
  Dumbbell,
  BookOpen,
  ShoppingBasket,
  Package,
} as const;

export function CategoryIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Package;
  return <Icon className={className} />;
}
