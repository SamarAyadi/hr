import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSmartBack } from "@/hooks/useSmartBack";
import { FlagForLang } from "@/components/FlagIcon";
import { useLanguage } from "@/context/LanguageContext";
import { AppLocale, LOCALE_TO_LANG_KEY } from "@/i18n";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const BG = "#080B1A";

type LangOption = {
  locale: AppLocale;
  labelKey: "language.english" | "language.french" | "language.arabic";
  native: string;
};

const LANGUAGES: LangOption[] = [
  { locale: "en", labelKey: "language.english", native: "English"  },
  { locale: "fr", labelKey: "language.french",  native: "Français"  },
  { locale: "ar", labelKey: "language.arabic",  native: "العربية"   },
];

/* ── Row ──────────────────────────────────────────────────────── */
function SelectableRow({
  item,
  selected,
  onSelect,
}: {
  item: LangOption;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t } = useTranslation();
  const inner = (
    <View style={selected ? r.selectedInner : r.row}>
      <View style={r.flagWrap}>
        <FlagForLang lang={LOCALE_TO_LANG_KEY[item.locale]} width={32} height={22} />
      </View>
      <View style={r.labelWrap}>
        <Text style={selected ? r.labelSelected : r.label}>{t(item.labelKey)}</Text>
        <Text style={r.sublabel}>{item.native}</Text>
      </View>
      <View style={{ flex: 1 }} />
      {selected ? (
        <View style={r.checkCircle}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={r.checkGrad}>
            <Feather name="check" size={13} color="#FFFFFF" />
          </LinearGradient>
        </View>
      ) : (
        <View style={r.emptyCheck} />
      )}
    </View>
  );

  if (selected) {
    return (
      <Pressable onPress={onSelect} style={({ pressed }) => [pressed && { opacity: 0.82 }]}>
        <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={r.gradientBorder}>
          {inner}
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={onSelect} style={({ pressed }) => [pressed && { opacity: 0.8 }]}>
      {inner}
    </Pressable>
  );
}

/* ── Screen ───────────────────────────────────────────────────── */
export default function LanguageScreen() {
  const insets = useSafeAreaInsets();
  const goBack = useSmartBack("/settings");
  const { t } = useTranslation();
  const { locale, changeLanguage } = useLanguage();
  const [selected, setSelected] = useState<AppLocale>(locale);
  const [saving, setSaving] = useState(false);

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await changeLanguage(selected);
    } finally {
      setSaving(false);
      router.back();
    }
  };

  return (
    <View style={s.root}>
      <LinearGradient
        colors={["#0D0B2A", "#090A18", "#060811"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={[s.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={goBack} style={s.backBtn} hitSlop={8}>
          <View style={s.backCircle}>
            <Feather name="chevron-left" size={20} color="rgba(255,255,255,0.85)" />
          </View>
        </Pressable>
        <Text style={s.headerTitle}>{t("language.title")}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.scroll, { paddingBottom: botPad + 100 }]}
      >
        <View style={s.section}>
          <Text style={s.sectionTitle}>{t("language.app_language")}</Text>
          <Text style={s.sectionSubtitle}>{t("language.description")}</Text>
        </View>

        <View style={s.rows}>
          {LANGUAGES.map((lang) => (
            <SelectableRow
              key={lang.locale}
              item={lang}
              selected={selected === lang.locale}
              onSelect={() => setSelected(lang.locale)}
            />
          ))}
        </View>
      </ScrollView>

      {/* Save */}
      <View style={[s.footer, { paddingBottom: Math.max(botPad + 16, 28) }]}>
        <View style={[s.saveShadow, saving && { opacity: 0.6 }]}>
          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={({ pressed }) => [s.saveClip, !saving && pressed && { opacity: 0.87 }]}
          >
            <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.saveGrad}>
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={s.saveText}>{t("language.save")}</Text>
              )}
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root:     { flex: 1, backgroundColor: BG },
  header:   { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingBottom: 12 },
  backBtn:  { padding: 2 },
  backCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  headerTitle: { flex: 1, textAlign: "center", fontSize: 18, fontFamily: "Inter_600SemiBold", color: "#FFFFFF", letterSpacing: -0.2 },
  scroll:  { paddingHorizontal: 20, paddingTop: 8 },
  section: { marginBottom: 24 },
  sectionTitle:    { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.85)", marginBottom: 6 },
  sectionSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular",  color: "rgba(255,255,255,0.4)",  lineHeight: 19 },
  rows: { gap: 12 },
  footer:     { paddingHorizontal: 20, paddingTop: 12, backgroundColor: "rgba(8,11,26,0.95)", borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.06)" },
  saveShadow: { borderRadius: 32, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.45, shadowRadius: 20, elevation: 10 },
  saveClip:   { borderRadius: 32, overflow: "hidden" },
  saveGrad:   { height: 56, alignItems: "center", justifyContent: "center" },
  saveText:   { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFFFFF", letterSpacing: 0.2 },
});

const r = StyleSheet.create({
  gradientBorder: { borderRadius: 18, padding: 1.5, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 },
  selectedInner:  { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(83,52,254,0.12)", borderRadius: 17, paddingVertical: 16, paddingHorizontal: 16, gap: 14 },
  row:            { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 18, paddingVertical: 16, paddingHorizontal: 16, gap: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  flagWrap:       { borderRadius: 4, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.25, shadowRadius: 2, elevation: 2 },
  labelWrap:      { gap: 2 },
  label:          { fontSize: 15, fontFamily: "Inter_500Medium",   color: "rgba(255,255,255,0.75)" },
  labelSelected:  { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  sublabel:       { fontSize: 12, fontFamily: "Inter_400Regular",  color: "rgba(255,255,255,0.38)" },
  checkCircle:    { width: 26, height: 26, borderRadius: 13, overflow: "hidden" },
  checkGrad:      { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyCheck:     { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.15)" },
});
