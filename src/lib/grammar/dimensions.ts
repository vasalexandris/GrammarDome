import { SemanticDimension } from "./types";

export interface DimensionMeta {
  id: SemanticDimension;
  label: string;
  shortLabel: string;
  badgeClass: string;
  ringClass: string;
}

export const SEMANTIC_DIMENSIONS: Record<SemanticDimension, DimensionMeta> = {
  time: {
    id: "time",
    label: "Χρόνος",
    shortLabel: "Χρόνος",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
    ringClass: "ring-[#D97706]/35 border-[#D97706]",
  },
  space: {
    id: "space",
    label: "Χώρος & Κίνηση",
    shortLabel: "Χώρος / Κίνηση",
    badgeClass: "bg-[#CCFBF1] text-[#115E59] border-[#99F6E4]",
    ringClass: "ring-[#0F766E]/35 border-[#0F766E]",
  },
  determination: {
    id: "determination",
    label: "Προσδιορισμός & Ταυτότητα",
    shortLabel: "Προσδιορισμός",
    badgeClass: "bg-[#E0E7FF] text-[#3730A3] border-[#C7D2FE]",
    ringClass: "ring-[#4F46E5]/35 border-[#4F46E5]",
  },
  manner: {
    id: "manner",
    label: "Τρόπος, Δράση & Ιδιότητα",
    shortLabel: "Τρόπος / Δράση",
    badgeClass: "bg-[#FCE7F3] text-[#9D174D] border-[#FBCFE8]",
    ringClass: "ring-[#DB2777]/35 border-[#DB2777]",
  },
  quantity: {
    id: "quantity",
    label: "Ποσότητα, Μέτρο & Βαθμός",
    shortLabel: "Ποσότητα",
    badgeClass: "bg-[#F3E8FF] text-[#6B21A8] border-[#E9D5FF]",
    ringClass: "ring-[#9333EA]/35 border-[#9333EA]",
  },
  modality: {
    id: "modality",
    label: "Τροπικότητα, Λογική & Νόηση",
    shortLabel: "Τροπικότητα / Λογική",
    badgeClass: "bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]",
    ringClass: "ring-[#EA580C]/35 border-[#EA580C]",
  },
  nature: {
    id: "nature",
    label: "Φύση & Ύπαρξη",
    shortLabel: "Φύση / Ύπαρξη",
    badgeClass: "bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]",
    ringClass: "ring-[#16A34A]/35 border-[#16A34A]",
  },
  structure: {
    id: "structure",
    label: "Υπό Αποκρυπτογράφηση / Άγνωστο",
    shortLabel: "Υπό Αποκρυπτογράφηση",
    badgeClass: "bg-[#F4F4F5] text-[#52525B] border-[#D4D4D8]",
    ringClass: "ring-[#71717A]/35 border-[#71717A]",
  },
};
