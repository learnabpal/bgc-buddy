import AppIcon from "@/app/bgc_apxdgtl.png";
import { CrsKey, SpclKey, SubKey } from "@/app/BgcMaster";
import { DateTimeFormatter, Instant, LocalDateTime, ZoneId } from "@js-joda/core";
import { Locale } from "@js-joda/locale_en";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import FileIcon from "@mui/icons-material/Description";
import DescriptionIcon from "@mui/icons-material/Description";
import DownloadIcon from "@mui/icons-material/Download";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import GitHubIcon from "@mui/icons-material/GitHub";
import HomeIcon from "@mui/icons-material/Home";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBook";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/School";




export const ASSET_MAP = {
	  asn: "Assignments",
	  qna: "Questions & Answers",
	  res: "Resources",
	  sdm: "Study Materials",
	  sgn: "Suggestions",
	  xxx: "Others"
};
export type AssetKey = keyof typeof ASSET_MAP;

export const subject = "subject", content = "content", download = "download";
export const ASSET_TYPES = [ content, download ] as const;
export type AssetType = typeof ASSET_TYPES[ number ];

export const ATH_ROLES = [ "student", "faculty" ] as const;
export type AthRole = typeof ATH_ROLES[number];

export type BgcId = { bgcId: string }
type AthKeys = { sub: SubKey, ast: AssetKey };
export type AthAsset = AthKeys & BgcId & { title: string, src: string };
export type AthIndex = { s: SubKey, k: AssetType, t: string, q: string };
export type AthIndexMap = Record<string, AthIndex>;

// Firestore will hold 'content' and 'download' type AthAsset documents.
// RTDb INDEX will hold the searchable metadata for each Firestore asset key.
export type AthRtdbMap = { [subject]: Partial<Record<SubKey, Record<AssetType, { [fs_key: string]: string }>>> };

export type AthSubjectMap = Record<AssetType, { [fs_key: string]: string }>;

export type AthBuilder = BgcId & {
	  role: AthRole,
	  uid?: string,
	  crs?: CrsKey,
	  spcl?: SpclKey,
	  email?: string,
	  nick?: string
} & Partial<Record<AssetType, number>>;

export {
	  AppIcon, ArrowBackRoundedIcon, ArrowForwardRoundedIcon, ContentCopyOutlined, DownloadIcon, FileIcon, DescriptionIcon, FullscreenIcon, GitHubIcon, MenuBookOutlinedIcon, PictureAsPdfOutlinedIcon
};


export const APP_NAME = "BGC Buddy";
export const APP_TAGLINE = "By the BGCites, for the BGCites";
export const BGC_NAME = "Bhawanipur Global Campus";
export const BGC_EMAIL_DOMAINS = [ "@bhawanipurglobal.edu.in", "@nshm.edu.in" ];
export const BGC_HEX_M = "#600000";
export const BGC_HEX_O = "#FF8000";
export const DEV_NAME = "Arnab Pal";

export const UI_TEXTS = {
	  subjects: "Select a subject to view its available resources.",
	  courses: "Select a course to view its available semester-wise subjects.",
	  subject: "Browse the available content and downloadable resources."
};
export const MAX_FILE_MB = 25;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
export const DATE_FORMAT = DateTimeFormatter.ofPattern("d MMM yyyy, HH:mm").withLocale(Locale.ENGLISH);
export const formatTimestamp = (at: string) => Instant.parse(at).atZone(ZoneId.systemDefault()).format(DATE_FORMAT);

export const NAV_ITEMS = {
	  home: { label: "Home", href: "/", Icon: HomeIcon, desc: `Return to the ${ APP_NAME } homepage.` },
	  courses: { label: "Courses", href: "/courses", Icon: SchoolOutlinedIcon, desc: "Browse courses and their subjects." },
	  subjects: { label: "Subjects", href: "/subjects", Icon: MenuBookOutlinedIcon, desc: "Browse subjects by semester and access their available downloads." }
} as const;


export const DL_TYPES = [ "file", "url" ] as const;
export type DownloadType = typeof DL_TYPES[ number ];
export const EXTS = [
	  ".jpg", ".jpeg", ".png", ".gif", ".webp",
	  ".pdf",
	  ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
	  ".md", ".txt"
] as const;

export const pathJoiner = (...str: string[]) => str.map(s => s.trim()).filter(Boolean).join("/");
export const normaliseSearch = (value: string) => value.trim().toLocaleLowerCase().replace(/\s+/g, " ");


const KEY_DTF = DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS").withLocale(Locale.ENGLISH);
export const buildKey = (ldt = LocalDateTime.now()) => KEY_DTF.format(ldt);


export const leveller = (contrib: Partial<AthBuilder> = {}) => {
	  const lvlreq = (level: number) => Math.ceil(Math.log2(level + 1) * 3);
	  const total = ASSET_TYPES.reduce((sum, assetType) => sum + Math.max(0, contrib[assetType] || 0), 0);
	  let level = 1;
	  let nextAt = lvlreq(level);
	  while (total >= nextAt) {
			 level += 1;
			 nextAt += lvlreq(level);
	  }
	  return { level, nextAt };
};

export const cachefy = <T, >(map: typeof content | typeof subject, def: T, ...paths: string[]) => {
	  const cacheKey = `${ APP_NAME }-${ map }-map-${ pathJoiner(...paths).replaceAll("/", "-") }`;
	  const cached = localStorage.getItem(cacheKey);
	  // localStorage.removeItem(cacheKey);
	  const data: T = cached ? JSON.parse(cached) : def;
	  if ( /*NOT->*/ ! cached) localStorage.setItem(cacheKey, JSON.stringify(data));
	  return data;
};
