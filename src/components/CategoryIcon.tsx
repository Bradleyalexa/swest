import {
  Activity,
  Code2,
  Compass,
  Container,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";
import { CategoryMeta } from "@/data/types";

export function CategoryIcon({
  name,
  className = "w-5 h-5",
}: {
  name: CategoryMeta["iconName"];
  className?: string;
}) {
  switch (name) {
    case "Code2":
      return <Code2 className={className} />;
    case "Cpu":
      return <Cpu className={className} />;
    case "Globe":
      return <Globe className={className} />;
    case "Server":
      return <Server className={className} />;
    case "Database":
      return <Database className={className} />;
    case "ShieldCheck":
      return <ShieldCheck className={className} />;
    case "Layers":
      return <Layers className={className} />;
    case "Workflow":
      return <Workflow className={className} />;
    case "Container":
      return <Container className={className} />;
    case "Activity":
      return <Activity className={className} />;
    case "Compass":
      return <Compass className={className} />;
    case "GitBranch":
      return <GitBranch className={className} />;
    case "Layout":
      return <Layout className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "Rocket":
      return <Rocket className={className} />;
    case "Users":
      return <Users className={className} />;
  }
}
