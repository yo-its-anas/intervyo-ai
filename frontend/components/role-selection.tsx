"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code, Users, Megaphone, Server, ChevronRight, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { COMMON_ROLES } from "@/lib/roles";
import type { InterviewRole, ExperienceLevel, PrimaryRole } from "@/lib/types";

interface RoleSelectionProps {
  selectedRole: InterviewRole | null;
  selectedLevel: ExperienceLevel | null;
  onRoleSelect: (role: InterviewRole) => void;
  onLevelSelect: (level: ExperienceLevel) => void;
}

const primaryRoles = [
  {
    id: "sde" as PrimaryRole,
    title: "Software Engineer",
    description: "Technical coding & system design interviews",
    icon: Code,
    color: "from-primary-500 to-accent-cyan",
  },
  {
    id: "pm" as PrimaryRole,
    title: "Product Manager",
    description: "Product strategy & case study interviews",
    icon: Users,
    color: "from-accent-purple to-accent-pink",
  },
  {
    id: "marketing" as PrimaryRole,
    title: "Marketing",
    description: "Campaign strategy & analytics interviews",
    icon: Megaphone,
    color: "from-warning to-accent-orange",
  },
  {
    id: "devops" as PrimaryRole,
    title: "DevOps Engineer",
    description: "Infrastructure & CI/CD interviews",
    icon: Server,
    color: "from-success to-accent-cyan",
  },
];

const experienceLevels = [
  { id: "entry" as ExperienceLevel, title: "Entry Level", years: "0-2 years" },
  { id: "mid" as ExperienceLevel, title: "Mid Level", years: "2-5 years" },
  { id: "senior" as ExperienceLevel, title: "Senior", years: "5-8 years" },
  { id: "lead" as ExperienceLevel, title: "Lead / Staff", years: "8+ years" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function RoleSelection({
  selectedRole,
  selectedLevel,
  onRoleSelect,
  onLevelSelect,
}: RoleSelectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [customRoleSelected, setCustomRoleSelected] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const filteredRoles = searchQuery.trim()
    ? COMMON_ROLES.filter((role) =>
        role.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 8)
    : [];

  const isPrimaryRole = (role: InterviewRole | null): role is PrimaryRole => {
    return role === "sde" || role === "pm" || role === "marketing" || role === "devops";
  };

  const handlePrimaryRoleSelect = (roleId: PrimaryRole) => {
    setCustomRoleSelected(null);
    setSearchQuery("");
    onRoleSelect(roleId);
  };

  const handleCustomRoleSelect = (role: string) => {
    setCustomRoleSelected(role);
    setSearchQuery("");
    setIsSearchFocused(false);
    onRoleSelect(role);
  };

  const clearCustomRole = () => {
    setCustomRoleSelected(null);
    setSearchQuery("");
    onRoleSelect(null as unknown as InterviewRole);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="space-y-10">
      {/* Role selection */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-2">
          Select Your Target Role
        </h2>
        <p className="text-sm text-white/50 mb-6">
          Choose the role you are preparing for to get tailored questions
        </p>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {primaryRoles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id && !customRoleSelected;

            return (
              <motion.button
                key={role.id}
                variants={itemVariants}
                onClick={() => handlePrimaryRoleSelect(role.id)}
                className={cn(
                  "glass-card p-5 text-left transition-all duration-300 group",
                  isSelected
                    ? "border-primary-500/50 bg-primary-500/10"
                    : "hover:border-white/20"
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110",
                      role.color
                    )}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white">{role.title}</h3>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center"
                        >
                          <ChevronRight className="w-3 h-3 text-white" />
                        </motion.div>
                      )}
                    </div>
                    <p className="text-sm text-white/50 mt-1">
                      {role.description}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Custom Role Search */}
        <div ref={searchRef} className="mt-6 relative">
          {customRoleSelected ? (
            <div className="glass-card p-4 flex items-center justify-between border-primary-500/50 bg-primary-500/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center">
                  <Search className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-white/50">Selected Role</p>
                  <p className="font-semibold text-white">{customRoleSelected}</p>
                </div>
              </div>
              <button
                onClick={clearCustomRole}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4 text-white/60" />
              </button>
            </div>
          ) : (
            <>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  placeholder="Search for another role..."
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-500/50 transition-colors"
                />
              </div>

              {/* Search Results Dropdown */}
              <AnimatePresence>
                {isSearchFocused && filteredRoles.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-2 glass-card p-2 z-50 max-h-64 overflow-y-auto"
                  >
                    {filteredRoles.map((role) => (
                      <button
                        key={role}
                        onClick={() => handleCustomRoleSelect(role)}
                        className="w-full text-left px-4 py-3 rounded-lg hover:bg-white/10 transition-colors text-white/80 hover:text-white"
                      >
                        {role}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* No results message */}
              <AnimatePresence>
                {isSearchFocused && searchQuery.trim() && filteredRoles.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-2 glass-card p-4 z-50"
                  >
                    <p className="text-white/50 text-sm text-center">
                      No matching roles found
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>

      {/* Experience level selection */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-2">
          Experience Level
        </h2>
        <p className="text-sm text-white/50 mb-6">
          Select your experience level for appropriate question difficulty
        </p>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-4 gap-3"
        >
          {experienceLevels.map((level) => {
            const isSelected = selectedLevel === level.id;

            return (
              <motion.button
                key={level.id}
                variants={itemVariants}
                onClick={() => onLevelSelect(level.id)}
                className={cn(
                  "glass-card p-4 text-center transition-all duration-300",
                  isSelected
                    ? "border-primary-500/50 bg-primary-500/10"
                    : "hover:border-white/20"
                )}
              >
                <p className="font-semibold text-white text-sm">{level.title}</p>
                <p className="text-xs text-white/40 mt-1">{level.years}</p>
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
