import type { SupportedLanguageCode } from "@/constants/languages";

export type CVCategory = "production" | "competition" | "academic" | "personal" | "openSource"

export type LanguageMap<T> = Record<SupportedLanguageCode, T>

export type CategoryMap<T> = Record<CVCategory, T>

export interface EducationItem {
  school: string
  period: string
  detail: string
  gpa: string
  image?: string
}

export interface ExperienceItem {
  role: string
  company: string
  period: string
  points: string[]
}

export interface ProjectItem {
  name: string
  role: string
  description: string
  work: string
  url?: string
  image?: string
}

export interface SelfDevelopmentItem {
  certifications: Array<{
    name: string
    institution: string
    image?: string
  }>
  workshops: Array<{
    name: string
    institution: string
    image?: string
  }>
}

export interface AwardItem {
  competitions: Array<{
    name: string
    rank: string
    theme: string
    image?: string
  }>
  honors: Array<{
    name: string
    institution: string
    detail: string
    image?: string
  }>
}

export interface LeadershipItem {
  title: string
  role: string
  description: string
  softSkills: string[]
  period: string
  image?: string
}

export interface CVCopy {
  pageLabel: string
  name: string
  intro: string
  sectionWork: string
  sectionEd: string
  sectionProjects: string
  sectionAwards: string
  sectionCerts: string
  sectionLead: string
  gpaLabel: string
  printLabel: string
  expandImage: string
  closeImage: string
  categories: Record<CVCategory, string>
}

export type EducationMap = LanguageMap<EducationItem[]>
export type ProfessionalExperienceMap = LanguageMap<CategoryMap<ProjectItem[]>>
export type SelfDevelopmentMap = LanguageMap<SelfDevelopmentItem>
export type AwardMap = LanguageMap<AwardItem>
export type LeadershipMap = LanguageMap<LeadershipItem[]>
export type ExperienceMap = LanguageMap<ExperienceItem[]>
export type CVCopyMap = LanguageMap<CVCopy>