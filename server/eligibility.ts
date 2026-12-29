import type { CitizenProfile, EligibilityRule, Lang, SchemeRecord } from "./types.ts";

export type CriterionStatus = "met" | "not_met" | "unknown";

export interface EligibilityResult {
  slug: string;
  status: "eligible" | "ineligible" | "needs_info";
  met_count: number;
  total_rules: number;
  score: number;
  has_verified_rules: boolean;
  satisfied_conditions: string[];
  missing_conditions: string[];
  rejection_reasons: string[];
  criteria: {
    field: string;
    label: string;
    status: CriterionStatus;
    required: boolean;
    expected: string;
    actual: string;
    note?: string;
  }[];
  summary: string;
}

export interface ProfileCompletion {
  percentage: number;
  filled_count: number;
  total_fields: number;
  missing_fields: string[];
}

const CORE_PROFILE_KEYS: (keyof CitizenProfile)[] = [
  "age",
  "state",
  "district",
  "gender",
  "annual_income",
  "social_category",
  "residence",
  "education_qualification",
  "current_status",
  "disability_status",
  "occupation",
  "marital_status",
];

export function computeProfileCompletion(profile?: CitizenProfile | null): ProfileCompletion {
  const p = profile || {};
  const missing_fields: string[] = [];
  let filled = 0;
  for (const key of CORE_PROFILE_KEYS) {
    const val = p[key];
    if (val !== undefined && val !== null && val !== "") {
      filled += 1;
    } else {
      missing_fields.push(key);
    }
  }
  const total_fields = CORE_PROFILE_KEYS.length;
  return {
    percentage: Math.round((filled / total_fields) * 100),
    filled_count: filled,
    total_fields,
    missing_fields,
  };
}

const STATE_NAMES_HI: Record<string, string> = {
  "Andhra Pradesh": "आंध्र प्रदेश",
  "Arunachal Pradesh": "अरुणाचल प्रदेश",
  "Assam": "असम",
  "Bihar": "बिहार",
  "Chhattisgarh": "छत्तीसगढ़",
  "Goa": "गोवा",
  "Gujarat": "गुजरात",
  "Haryana": "हरियाणा",
  "Himachal Pradesh": "हिमाचल प्रदेश",
  "Jharkhand": "झारखंड",
  "Karnataka": "कर्नाटक",
  "Kerala": "केरल",
  "Madhya Pradesh": "मध्य प्रदेश",
  "Maharashtra": "महाराष्ट्र",
  "Manipur": "मणिपुर",
  "Meghalaya": "मेघालय",
  "Mizoram": "मिज़ोरम",
  "Nagaland": "नागालैंड",
  "Odisha": "ओडिशा",
  "Punjab": "पंजाब",
  "Rajasthan": "राजस्थान",
  "Sikkim": "सिक्किम",
  "Tamil Nadu": "तमिलनाडु",
  "Telangana": "तेलंगाना",
  "Tripura": "त्रिपुरा",
  "Uttar Pradesh": "उत्तर प्रदेश",
  "Uttarakhand": "उत्तराखंड",
  "West Bengal": "पश्चिम बंगाल",
  "Andaman and Nicobar Islands": "अंडमान और निकोबार द्वीप समूह",
  "Andaman & Nicobar Islands": "अंडमान और निकोबार द्वीप समूह",
  "Chandigarh": "चंडीगढ़",
  "Dadra and Nagar Haveli and Daman and Diu": "दादरा और नगर हवेली और दमन और दीव",
  "Dadra & Nagar Haveli and Daman & Diu": "दादरा और नगर हवेली और दमन और दीव",
  "Delhi": "दिल्ली",
  "Delhi (NCT)": "दिल्ली (NCT)",
  "Jammu and Kashmir": "जम्मू और कश्मीर",
  "Jammu & Kashmir": "जम्मू और कश्मीर",
  "Ladakh": "लद्दाख",
  "Lakshadweep": "लक्षद्वीप",
  "Puducherry": "पुडुचेरी",
};

const STATE_NAMES_BN: Record<string, string> = {
  "Andhra Pradesh": "অন্ধ্রপ্রদেশ",
  "Arunachal Pradesh": "অরুণাচল প্রদেশ",
  "Assam": "অসম",
  "Bihar": "বিহার",
  "Chhattisgarh": "ছত্তিশগড়",
  "Goa": "গোয়া",
  "Gujarat": "গুজরাট",
  "Haryana": "হরিয়ানা",
  "Himachal Pradesh": "হিমাচল প্রদেশ",
  "Jharkhand": "ঝাড়খণ্ড",
  "Karnataka": "কর্ণাটক",
  "Kerala": "কেরালা",
  "Madhya Pradesh": "মধ্যপ্রদেশ",
  "Maharashtra": "মহারাষ্ট্র",
  "Manipur": "মণিপুর",
  "Meghalaya": "মেঘালয়",
  "Mizoram": "মিজোরাম",
  "Nagaland": "নাগাল্যান্ড",
  "Odisha": "ওড়িশা",
  "Punjab": "পাঞ্জাব",
  "Rajasthan": "রাজস্থান",
  "Sikkim": "সিকিম",
  "Tamil Nadu": "তামিলনাড়ু",
  "Telangana": "তেলেঙ্গানা",
  "Tripura": "ত্রিপুরা",
  "Uttar Pradesh": "উত্তরপ্রদেশ",
  "Uttarakhand": "উত্তরাখণ্ড",
  "West Bengal": "পশ্চিমবঙ্গ",
  "Andaman and Nicobar Islands": "আন্দামান ও নিকোবর দ্বীপপুঞ্জ",
  "Andaman & Nicobar Islands": "আন্দামান ও নিকোবর দ্বীপপুঞ্জ",
  "Chandigarh": "চণ্ডীগড়",
  "Dadra and Nagar Haveli and Daman and Diu": "দাদরা ও নগর হাভেলি এবং দমন ও দিউ",
  "Dadra & Nagar Haveli and Daman & Diu": "দাদরা ও নগর হাভেলি এবং দমন ও দিউ",
  "Delhi": "দিল্লি",
  "Delhi (NCT)": "দিল্লি (NCT)",
  "Jammu and Kashmir": "জম্মু ও কাশ্মীর",
  "Jammu & Kashmir": "জম্মু ও কাশ্মীর",
  "Ladakh": "লাদাখ",
  "Lakshadweep": "লাক্ষাদ্বীপ",
  "Puducherry": "পুদুচেরি",
};

function localizeStateName(name: string, lang: Lang): string {
  if (lang === "hi") return STATE_NAMES_HI[name] || name;
  if (lang === "bn") return STATE_NAMES_BN[name] || name;
  return name;
}

function yesNo(value: boolean, lang: Lang): string {
  if (lang === "hi") return value ? "हाँ" : "नहीं";
  if (lang === "bn") return value ? "হ্যাঁ" : "না";
  return value ? "Yes" : "No";
}

function formatRuleLabel(rule: EligibilityRule, lang: Lang): string {
  if (lang === "en") return rule.label;

  const raw = rule.label.trim();

  // Common generated rule patterns from schemeLoader.ts
  const residentMatch = /^Resident of (.+)$/i.exec(raw);
  if (residentMatch) {
    const st = localizeStateName(residentMatch[1].trim(), lang);
    return lang === "hi" ? `${st} का निवासी` : `${st}-এর বাসিন্দা`;
  }

  const minAgeMatch = /^(?:Minimum age|Age)\s*(?:>=|at least|of)?\s*(\d+)\s*(?:years?|yrs?)?$/i.exec(raw);
  if (minAgeMatch) {
    return lang === "hi" ? `न्यूनतम आयु ${minAgeMatch[1]} वर्ष` : `ন্যূনতম বয়স ${minAgeMatch[1]} বছর`;
  }

  const maxAgeMatch = /^(?:Maximum age|Age)\s*(?:<=|at most|up to|below|under)\s*(\d+)\s*(?:years?|yrs?)?$/i.exec(raw);
  if (maxAgeMatch) {
    return lang === "hi" ? `अधिकतम आयु ${maxAgeMatch[1]} वर्ष` : `সর্বোচ্চ বয়স ${maxAgeMatch[1]} বছর`;
  }

  const incomeMatch = /^(?:Annual (?:family |household )?income)\s*(?:<=|at most|up to|below)?\s*₹?\s*([\d,]+)$/i.exec(raw);
  if (incomeMatch) {
    return lang === "hi"
      ? `वार्षिक पारिवारिक आय अधिकतम ₹${incomeMatch[1]}`
      : `বার্ষিক পারিবারিক আয় সর্বোচ্চ ₹${incomeMatch[1]}`;
  }

  // Direct field-based fallbacks
  if (rule.field === "state" && typeof rule.value === "string") {
    const st = localizeStateName(rule.value, lang);
    return lang === "hi" ? `${st} का निवासी` : `${st}-এর বাসিন্দা`;
  }
  if (rule.field === "age") {
    if (rule.op === "gte") {
      return lang === "hi" ? `न्यूनतम आयु ${rule.value} वर्ष` : `ন্যূনতম বয়স ${rule.value} বছর`;
    }
    if (rule.op === "lte") {
      return lang === "hi" ? `अधिकतम आयु ${rule.value} वर्ष` : `সর্বোচ্চ বয়স ${rule.value} বছর`;
    }
  }
  if (rule.field === "gender") {
    const g = String(rule.value).toLowerCase();
    if (g === "female") return lang === "hi" ? "महिला आवेदक" : "মহিলা আবেদনকারী";
    if (g === "male") return lang === "hi" ? "पुरुष आवेदक" : "পুরুষ আবেদনকারী";
  }
  if (rule.field === "residence") {
    const r = String(rule.value).toLowerCase();
    if (r === "rural") return lang === "hi" ? "ग्रामीण निवासी" : "গ্রামীণ বাসিন্দা";
    if (r === "urban") return lang === "hi" ? "शहरी निवासी" : "শহুরে বাসিন্দা";
  }
  if (rule.field === "annual_income" && rule.op === "lte") {
    const amt = Number(rule.value).toLocaleString("en-IN");
    return lang === "hi"
      ? `वार्षिक पारिवारिक आय ₹${amt} या उससे कम`
      : `বার্ষিক পারিবারিক আয় ₹${amt} বা তার কম`;
  }
  if (rule.field === "has_bpl_or_priority_card") {
    return lang === "hi" ? "BPL / प्राथमिकता राशन कार्ड धारक" : "BPL / অগ্রাধিকার রেশন কার্ডধারী";
  }
  if (rule.field === "owns_cultivable_land") {
    return lang === "hi"
      ? rule.value ? "खेती योग्य भूमि का स्वामी" : "खेती योग्य भूमि नहीं"
      : rule.value ? "চাষযোগ্য জমির মালিক" : "চাষযোগ্য জমি নেই";
  }
  if (rule.field === "has_pucca_house") {
    return lang === "hi"
      ? rule.value ? "पक्का मकान होना चाहिए" : "पक्का मकान नहीं होना चाहिए"
      : rule.value ? "পাকা বাড়ি থাকতে হবে" : "পাকা বাড়ি থাকা যাবে না";
  }
  if (rule.field === "has_lpg_connection") {
    return lang === "hi"
      ? rule.value ? "LPG कनेक्शन होना चाहिए" : "पहले से LPG कनेक्शन नहीं होना चाहिए"
      : rule.value ? "LPG সংযোগ থাকতে হবে" : "আগে থেকে LPG সংযোগ থাকা যাবে না";
  }
  if (rule.field === "income_tax_payer") {
    return lang === "hi"
      ? rule.value ? "आयकर दाता" : "आयकर दाता नहीं होना चाहिए"
      : rule.value ? "আয়কর দাতা" : "আয়কর দাতা হওয়া যাবে না";
  }
  if (rule.field === "has_girl_child_under_10") {
    return lang === "hi" ? "10 वर्ष से कम उम्र की बालिका" : "১০ বছরের কম বয়সী কন্যা সন্তান";
  }
  if (rule.field === "has_bank_account") {
    return lang === "hi" ? "सक्रिय बैंक खाता" : "সক্রিয় ব্যাংক অ্যাকাউন্ট";
  }
  if (rule.field === "social_category") {
    const val = Array.isArray(rule.value) ? rule.value.map((v) => String(v).toUpperCase()).join(" / ") : String(rule.value).toUpperCase();
    return lang === "hi" ? `सामाजिक वर्ग: ${val}` : lang === "bn" ? `সামাজিক শ্রেণি: ${val}` : `Social category: ${val}`;
  }
  if (rule.field === "disability_status") {
    return lang === "hi" ? "दिव्यांगजन (PwD) आवेदक" : lang === "bn" ? "প্রতিবন্ধী ব্যক্তি (PwD) আবেদনকারী" : "Person with disability (PwD)";
  }
  if (rule.field === "disability_percentage") {
    return lang === "hi" ? `न्यूनतम दिव्यांगता ${rule.value}%` : lang === "bn" ? `ন্যূনতম প্রতিবন্ধিতা ${rule.value}%` : `Disability percentage at least ${rule.value}%`;
  }
  if (rule.field === "marital_status") {
    const m = String(rule.value).toLowerCase();
    if (lang === "hi") return m === "widowed" ? "विधवा आवेदक" : m === "single" ? "अविवाहित आवेदक" : `वैवाहिक स्थिति: ${m}`;
    if (lang === "bn") return m === "widowed" ? "বিধবা আবেদনকারী" : m === "single" ? "অবিবাহিত আবেদনকারী" : `বৈবাহিক অবস্থা: ${m}`;
  }
  if (rule.field === "education_qualification") {
    const labelsEn: Record<string, string> = {
      below_class_10: "Below Class 10",
      class_10: "Class 10",
      class_12: "Class 12",
      diploma: "Diploma / ITI",
      undergraduate: "Undergraduate",
      postgraduate: "Postgraduate",
      doctorate: "Doctorate",
    };
    const labelsHi: Record<string, string> = {
      below_class_10: "कक्षा 10 से कम",
      class_10: "कक्षा 10",
      class_12: "कक्षा 12",
      diploma: "डिप्लोमा / ITI",
      undergraduate: "स्नातक",
      postgraduate: "स्नातकोत्तर",
      doctorate: "डॉक्टरेट (PhD)",
    };
    const labelsBn: Record<string, string> = {
      below_class_10: "দশম শ্রেণির নিচে",
      class_10: "দশম শ্রেণি",
      class_12: "দ্বাদশ শ্রেণি",
      diploma: "ডিপ্লোমা / ITI",
      undergraduate: "স্নাতক",
      postgraduate: "স্নাতকোত্তর",
      doctorate: "ডক্টরেট (PhD)",
    };
    const dict = lang === "hi" ? labelsHi : lang === "bn" ? labelsBn : labelsEn;
    const val = Array.isArray(rule.value)
      ? rule.value.map((v) => dict[String(v)] || String(v)).join(" / ")
      : dict[String(rule.value)] || String(rule.value);
    return lang === "hi" ? `शिक्षा: ${val}` : lang === "bn" ? `শিক্ষাগত যোগ্যতা: ${val}` : `Education: ${val}`;
  }
  if (rule.field === "current_status") {
    const val = String(rule.value).toLowerCase();
    if (lang === "hi" && val === "unemployed") return "बेरोज़गार / रोज़गार की तलाश में";
    if (lang === "bn" && val === "unemployed") return "বেকার / কর্মপ্রার্থী";
  }
  if (rule.field === "occupation") {
    const val = Array.isArray(rule.value) ? rule.value.join(", ") : String(rule.value);
    const mapHi: Record<string, string> = {
      farmer: "किसान",
      student: "छात्र/विद्यार्थी",
      artisan_vendor: "कारीगर/छोटा विक्रेता",
      self_employed: "स्वरोज़गार",
      business_owner: "व्यवसाय स्वामी",
      salaried: "वेतनभोगी कर्मचारी",
      private_employee: "निजी कर्मचारी",
      government_employee: "सरकारी कर्मचारी",
      daily_wage_worker: "दैनिक वेतनभोगी",
      homemaker: "गृहिणी",
      unemployed: "रोज़गार की तलाश में",
    };
    const mapBn: Record<string, string> = {
      farmer: "কৃষক",
      student: "শিক্ষার্থী",
      artisan_vendor: "কারিগর/ক্ষুদ্র বিক্রেতা",
      self_employed: "স্বনিযুক্ত",
      business_owner: "ব্যবসার মালিক",
      salaried: "বেতনভুক্ত কর্মচারী",
      private_employee: "বেসরকারি কর্মচারী",
      government_employee: "সরকারি কর্মচারী",
      daily_wage_worker: "দিনমজুর",
      homemaker: "গৃহিণী",
      unemployed: "কর্মপ্রার্থী",
    };
    const dict = lang === "hi" ? mapHi : mapBn;
    const translated = val
      .split(",")
      .map((item) => dict[item.trim().toLowerCase()] || item.trim())
      .join(", ");
    return lang === "hi" ? `व्यवसाय: ${translated}` : `পেশা: ${translated}`;
  }

  // Fallback for common phrases in English rule labels
  const phraseMapHi: Record<string, string> = {
    "Farmer household": "किसान परिवार",
    "Owns cultivable agricultural land": "खेती योग्य कृषि भूमि का स्वामी",
    "Student / enrolled learner": "छात्र / नामांकित विद्यार्थी",
    "Listed under BPL / SECC / Priority Ration Card": "BPL / SECC / प्राथमिकता राशन कार्ड में सूचीबद्ध",
    "Rural household": "ग्रामीण परिवार",
    "Urban household": "शहरी परिवार",
    "Does not own a pucca house": "पक्का मकान नहीं होना चाहिए",
    "No existing LPG connection": "पहले से LPG गैस कनेक्शन नहीं होना चाहिए",
    "Not an income tax payer": "आयकर दाता नहीं होना चाहिए",
    "Has a girl child under 10 years": "10 वर्ष से कम आयु की बालिका हो",
    "Active bank account": "सक्रिय बैंक खाता",
    "Adult applicant (18+)": "वयस्क आवेदक (18+)",
    "Senior citizen (60+)": "वरिष्ठ नागरिक (60+)",
    "Female applicant": "महिला आवेदक",
  };
  const phraseMapBn: Record<string, string> = {
    "Farmer household": "কৃষক পরিবার",
    "Owns cultivable agricultural land": "চাষযোগ্য কৃষি জমির মালিক",
    "Student / enrolled learner": "ছাত্র / নথিভুক্ত শিক্ষার্থী",
    "Listed under BPL / SECC / Priority Ration Card": "BPL / SECC / অগ্রাধিকার রেশন কার্ডে তালিকাভুক্ত",
    "Rural household": "গ্রামীণ পরিবার",
    "Urban household": "শহুরে পরিবার",
    "Does not own a pucca house": "পাকা বাড়ি থাকা যাবে না",
    "No existing LPG connection": "আগে থেকে LPG গ্যাস সংযোগ থাকা যাবে না",
    "Not an income tax payer": "আয়কর দাতা হওয়া যাবে না",
    "Has a girl child under 10 years": "১০ বছরের কম বয়সী কন্যা সন্তান থাকতে হবে",
    "Active bank account": "সক্রিয় ব্যাংক অ্যাকাউন্ট",
    "Adult applicant (18+)": "প্রাপ্তবয়স্ক আবেদনকারী (১৮+)",
    "Senior citizen (60+)": "প্রবীণ নাগরিক (৬০+)",
    "Female applicant": "মহিলা আবেদনকারী",
  };
  return (lang === "hi" ? phraseMapHi[raw] : phraseMapBn[raw]) || raw;
}

function formatExpected(rule: EligibilityRule, lang: Lang): string {
  if (rule.op === "bool") return yesNo(Boolean(rule.value), lang);
  if (rule.op === "gte") {
    if (lang === "hi") return `कम से कम ${rule.value}`;
    if (lang === "bn") return `কমপক্ষে ${rule.value}`;
    return `At least ${rule.value}`;
  }
  if (rule.op === "lte") {
    if (lang === "hi") return `अधिक से अधिक ${rule.value}`;
    if (lang === "bn") return `সর্বোচ্চ ${rule.value}`;
    return `At most ${rule.value}`;
  }
  if (rule.field === "state" && typeof rule.value === "string") {
    return localizeStateName(rule.value, lang);
  }
  if (rule.op === "in" && Array.isArray(rule.value)) {
    return rule.value.map((v) => (rule.field === "state" ? localizeStateName(String(v), lang) : String(v))).join(", ");
  }
  if (rule.field === "gender") {
    const g = String(rule.value).toLowerCase();
    if (lang === "hi") return g === "female" ? "महिला" : g === "male" ? "पुरुष" : "अन्य";
    if (lang === "bn") return g === "female" ? "মহিলা" : g === "male" ? "পুরুষ" : "অন্যান্য";
  }
  if (rule.field === "residence") {
    const r = String(rule.value).toLowerCase();
    if (lang === "hi") return r === "rural" ? "ग्रामीण" : "शहरी";
    if (lang === "bn") return r === "rural" ? "গ্রামীণ" : "শহুরে";
  }
  return String(rule.value);
}

function formatActual(value: unknown, field: string, lang: Lang): string {
  if (value === undefined || value === null || value === "") {
    if (lang === "hi") return "उपलब्ध नहीं";
    if (lang === "bn") return "প্রদান করা হয়নি";
    return "Not provided";
  }
  if (typeof value === "boolean") return yesNo(value, lang);
  if (field === "state") return localizeStateName(String(value), lang);
  if (field === "gender") {
    const g = String(value).toLowerCase();
    if (lang === "hi") return g === "female" ? "महिला" : g === "male" ? "पुरुष" : "अन्य";
    if (lang === "bn") return g === "female" ? "মহিলা" : g === "male" ? "পুরুষ" : "অন্যান্য";
  }
  if (field === "residence") {
    const r = String(value).toLowerCase();
    if (lang === "hi") return r === "rural" ? "ग्रामीण" : "शहरी";
    if (lang === "bn") return r === "rural" ? "গ্রামীণ" : "শহুরে";
  }
  return String(value);
}

function readProfileValue(profile: CitizenProfile, field: string): unknown {
  const direct = (profile as Record<string, unknown>)[field];
  if (direct !== undefined && direct !== null && direct !== "") {
    // Derive effective occupation/current_status gracefully when only one is filled
    return direct;
  }
  if (field === "occupation" && profile.current_status) {
    if (profile.current_status === "employed") return "salaried";
    return profile.current_status;
  }
  if (field === "current_status" && profile.occupation) {
    if (["salaried", "private_employee", "government_employee"].includes(profile.occupation)) return "employed";
    if (["business_owner", "artisan_vendor", "self_employed"].includes(profile.occupation)) return "self_employed";
    return profile.occupation;
  }
  return undefined;
}

function matchesOccupationEquivalence(actual: string, expected: string): boolean {
  const a = actual.toLowerCase();
  const e = expected.toLowerCase();
  if (a === e) return true;
  const employedSet = new Set(["employed", "salaried", "private_employee", "government_employee"]);
  const selfEmpSet = new Set(["self_employed", "business_owner", "artisan_vendor"]);
  if (employedSet.has(a) && employedSet.has(e)) return true;
  if (selfEmpSet.has(a) && selfEmpSet.has(e)) return true;
  return false;
}

export function evaluateEligibility(
  scheme: SchemeRecord,
  profile: CitizenProfile,
  lang: Lang = "en"
): EligibilityResult {
  const criteria = scheme.eligibility_rules.map((rule) => {
    const raw = readProfileValue(profile, rule.field);
    // "prefer_not_to_say" is treated as unknown so we never falsely disqualify the citizen
    const hasVal = raw !== undefined && raw !== null && raw !== "" && String(raw) !== "prefer_not_to_say";
    let status: CriterionStatus = "unknown";

    if (hasVal) {
      if (rule.op === "bool") {
        status = Boolean(raw) === Boolean(rule.value) ? "met" : "not_met";
      } else if (rule.op === "eq") {
        if (rule.field === "occupation" || rule.field === "current_status") {
          status = matchesOccupationEquivalence(String(raw), String(rule.value)) ? "met" : "not_met";
        } else if (rule.field === "state") {
          const norm = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/\(nct\)/g, "").replace(/\s+/g, " ").trim();
          status = norm(String(raw)) === norm(String(rule.value)) ? "met" : "not_met";
        } else {
          status = String(raw).toLowerCase() === String(rule.value).toLowerCase() ? "met" : "not_met";
        }
      } else if (rule.op === "in" && Array.isArray(rule.value)) {
        const expectedList = rule.value.map((v) => String(v).toLowerCase());
        status = expectedList.includes(String(raw).toLowerCase()) ? "met" : "not_met";
      } else if (rule.op === "gte") {
        const num = Number(raw);
        status = Number.isFinite(num) && num >= Number(rule.value) ? "met" : "not_met";
      } else if (rule.op === "lte") {
        const num = Number(raw);
        status = Number.isFinite(num) && num <= Number(rule.value) ? "met" : "not_met";
      }
    }

    return {
      field: rule.field,
      label: formatRuleLabel(rule, lang),
      status,
      required: rule.required,
      expected: formatExpected(rule, lang),
      actual: formatActual(raw, rule.field, lang),
      note: rule.note,
    };
  });

  const hasVerifiedRules = criteria.length > 0;
  const satisfied_conditions = criteria.filter((c) => c.status === "met").map((c) => c.label);
  const missing_conditions = criteria.filter((c) => c.status === "unknown").map((c) => c.label);
  const rejection_reasons = criteria.filter((c) => c.required && c.status === "not_met").map((c) => c.label);

  const requiredFailed = rejection_reasons.length > 0;
  const requiredUnknown = criteria.some((c) => c.required && c.status === "unknown");
  const metCount = satisfied_conditions.length;
  const totalRules = criteria.length;

  let status: "eligible" | "ineligible" | "needs_info" = "eligible";
  let summary = "";

  if (!hasVerifiedRules) {
    // Never claim confirmed eligibility if the database lacks verifiable structured rules
    status = "needs_info";
    summary =
      lang === "hi"
        ? "डेटाबेस में पर्याप्त संरचित नियम उपलब्ध नहीं हैं — कृपया आधिकारिक पोर्टल पर पात्रता की पुष्टि करें।"
        : lang === "bn"
          ? "ডেটাবেসে পর্যাপ্ত কাঠামোগত শর্ত নেই — অনুগ্রহ করে সরকারি পোর্টালে যোগ্যতা যাচাই করুন।"
          : "Detailed automated rules are unavailable in this record — verify final eligibility on the official portal.";
  } else if (requiredFailed) {
    status = "ineligible";
    const missing = rejection_reasons.join("; ");
    summary =
      lang === "hi"
        ? `वर्तमान में मेल नहीं खाता: ${missing}।`
        : lang === "bn"
          ? `বর্তমানে মিলছে না: ${missing}।`
          : `Does not currently match: ${missing}.`;
  } else if (requiredUnknown) {
    status = "needs_info";
    const missing = criteria.filter((c) => c.required && c.status === "unknown").map((c) => c.label).join("; ");
    summary =
      lang === "hi"
        ? `पुष्टि करने के लिए छूटी हुई जानकारी जोड़ें: ${missing}।`
        : lang === "bn"
          ? `নিশ্চিত করতে অনুপস্থিত তথ্য যোগ করুন: ${missing}।`
          : `Add missing details to confirm: ${missing}.`;
  } else {
    status = "eligible";
    summary =
      lang === "hi"
        ? "आप इस योजना के सभी सत्यापित अनिवार्य मानदंडों को पूरा करते हैं। आवेदन से पहले आधिकारिक पोर्टल पर अंतिम नियम जांचें।"
        : lang === "bn"
          ? "আপনি এই প্রকল্পের সকল যাচাইকৃত বাধ্যতামূলক শর্ত পূরণ করেছেন। আবেদনের আগে সরকারি পোর্টালে চূড়ান্ত নিয়ম যাচাই করুন।"
          : "You satisfy all verified mandatory conditions for this scheme. Confirm final terms on the official portal before applying.";
  }

  return {
    slug: scheme.slug,
    status,
    met_count: metCount,
    total_rules: totalRules,
    score: totalRules > 0 ? Math.round((metCount / totalRules) * 100) : 0,
    has_verified_rules: hasVerifiedRules,
    satisfied_conditions,
    missing_conditions,
    rejection_reasons,
    criteria,
    summary,
  };
}
