export type Language = "bn" | "en";

export const messages = {
  bn: {
    brand: "প্রবাসবন্ধু",
    home: "হোম",
    analyzer: "চুক্তি যাচাই",
    calculator: "আর্থিক হিসাব",
    help: "সহায়তা",
    docs: "তথ্য",
    analyze: "চুক্তি যাচাই করুন",
    sample: "নমুনা চুক্তি দিয়ে দেখুন",
    language: "English",
    tagline: "বিদেশ যাওয়ার আগে, চুক্তি বুঝে নিন।",
    privacy: "আপনার চুক্তি স্থায়ীভাবে সংরক্ষণ করা হয় না।",
    continue: "চালিয়ে যান",
    save: "পরিবর্তন সংরক্ষণ",
    disclaimer: "এটি তথ্যভিত্তিক সিদ্ধান্ত সহায়তা, আইনি পরামর্শ নয়।",
  },
  en: {
    brand: "ProbashBondhu",
    home: "Home",
    analyzer: "Contract analyzer",
    calculator: "Financial calculator",
    help: "Help center",
    docs: "About",
    analyze: "Analyze contract",
    sample: "Try a sample contract",
    language: "বাংলা",
    tagline: "Know your contract before you go.",
    privacy: "Your contract is not stored permanently.",
    continue: "Continue",
    save: "Save changes",
    disclaimer: "Decision support only; not legal advice.",
  },
} satisfies Record<Language, Record<string, string>>;

export type TranslationKey = keyof typeof messages.en;

export function getMessage(language: Language, key: TranslationKey): string {
  return messages[language][key] ?? messages.en[key];
}
