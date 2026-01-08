/**
 * Navigation configuration for the Stock Anomaly Detection system
 */

export interface NavItem {
  title: string;
  href: string;
  description?: string;
  icon?: string;
  disabled?: boolean;
}

export interface NavConfig {
  main: NavItem[];
  sidebar: NavItem[];
  admin: NavItem[];
}

export const navigation: NavConfig = {
  main: [
    {
      title: "Dashboard",
      href: "/dashboard",
      description: "Real-time anomaly detection dashboard",
    },
    {
      title: "Admin",
      href: "/admin", 
      description: "System administration",
    },
  ],
  sidebar: [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: "dashboard",
    },
    {
      title: "Live Orders",
      href: "/orders",
      icon: "orders",
      disabled: true,
    },
    {
      title: "Anomalies",
      href: "/anomalies", 
      icon: "alerts",
      disabled: true,
    },
    {
      title: "AI Reasoning",
      href: "/ai-reasoning",
      icon: "ai",
      disabled: true,
    },
    {
      title: "Reports",
      href: "/reports",
      icon: "reports",
      disabled: true,
    },
    {
      title: "Settings",
      href: "/settings",
      icon: "settings",
      disabled: true,
    },
  ],
  admin: [
    {
      title: "Users",
      href: "/admin/users",
      description: "Manage system users",
    },
    {
      title: "Organizations", 
      href: "/admin/organizations",
      description: "Manage organizations",
    },
    {
      title: "System Health",
      href: "/admin/health",
      description: "Monitor system status",
    },
    {
      title: "Configuration",
      href: "/admin/config",
      description: "System configuration",
    },
  ],
};

export const siteConfig = {
  name: "Stock Anomaly Detection",
  description: "Real-time stock trading anomaly detection system with AI-powered analysis",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  version: "1.0.0",
  author: "Stock Anomaly Detection Team",
  links: {
    github: "https://github.com/your-org/stock-anomaly-detection",
    docs: "/docs",
    api: "/api",
  },
};