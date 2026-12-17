import type { IconType } from "react-icons";
import {
  SiPython,
  SiC,
  SiNodedotjs,
  SiFastapi,
  SiFlask,
  SiExpress,
  SiVuedotjs,
  SiLangchain,
  SiScikitlearn,
  SiPandas,
  SiNumpy,
  SiGooglecloud,
  SiNginx,
  SiGithub,
} from "react-icons/si";
import {
  FaJava,
  FaAws,
  FaDatabase,
  FaServer,
  FaLayerGroup,
  FaChartLine,
  FaBrain,
} from "react-icons/fa6";
import type { StackGroup } from "@/lib/domain/types";

type TechIconEntry = {
  icon: IconType;
  color: string;
};

const techIconMap: Record<string, TechIconEntry> = {
  Python: { icon: SiPython, color: "#3776AB" },
  Java: { icon: FaJava, color: "#F89820" },
  C: { icon: SiC, color: "#A8B9CC" },
  SQL: { icon: FaDatabase, color: "#60A5FA" },
  "Node.js": { icon: SiNodedotjs, color: "#5FA04E" },

  FastAPI: { icon: SiFastapi, color: "#009688" },
  Flask: { icon: SiFlask, color: "#E5E7EB" },
  Express: { icon: SiExpress, color: "#E5E7EB" },
  "Vue.js": { icon: SiVuedotjs, color: "#4FC08D" },
  "REST APIs": { icon: FaServer, color: "#38BDF8" },
  "Queue Processing": { icon: FaLayerGroup, color: "#C084FC" },

  LangChain: { icon: SiLangchain, color: "#2DD4BF" },
  "RAG Pipelines": { icon: FaBrain, color: "#F472B6" },
  "Scikit-learn": { icon: SiScikitlearn, color: "#F7931E" },
  Pandas: { icon: SiPandas, color: "#818CF8" },
  NumPy: { icon: SiNumpy, color: "#4DABCF" },
  Matplotlib: { icon: FaChartLine, color: "#FB923C" },

  AWS: { icon: FaAws, color: "#FF9900" },
  GCP: { icon: SiGooglecloud, color: "#4285F4" },
  Nginx: { icon: SiNginx, color: "#009639" },
  GitHub: { icon: SiGithub, color: "#E5E7EB" },
};

function getTechIcon(item: string): TechIconEntry | undefined {
  if (techIconMap[item]) return techIconMap[item];
  // Matches entries like "AWS (EC2, S3, ...)" or "GCP (...)"
  const prefix = Object.keys(techIconMap).find((key) =>
    item.startsWith(`${key} `)
  );
  return prefix ? techIconMap[prefix] : undefined;
}

export default function TechCard({ group }: { group: StackGroup }) {
  return (
    <div className="rounded-3xl bg-surface p-7 shadow-neu-raised">
      <h3 className="text-lg font-semibold text-white/90">
        {group.category}
      </h3>

      <div className="mt-4 flex flex-wrap gap-2.5">
        {group.items.map((item) => {
          const match = getTechIcon(item);
          const Icon = match?.icon;

          return (
            <span
              key={item}
              className="inline-flex items-center gap-2 rounded-xl bg-surface px-3.5 py-1.5 text-sm text-white/75 shadow-neu-inset"
            >
              {Icon && (
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: match.color }}
                  aria-hidden="true"
                />
              )}
              <span>{item}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}