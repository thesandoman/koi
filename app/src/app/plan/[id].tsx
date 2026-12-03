import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { IDEAS, SAFETY_TIPS, OPENERS, ideaSet, ideaWhen } from "@/ideas";
import { dayIndex, deckFor, facetsOf, lText, sectionsFor } from "@/profiles";
import { PromptView } from "@/components/PromptViews";
import { styleKinds, typeName } from "@/quiz";
import { END_KINDLY, chatAllowed, type CloseAnswer } from "@/rules/pinky-core";
import { kindFromPoi, personById, personName, registerPlace, venueByKey, venueName, VENUES } from "@/data";
import { closeView } from "@/engine/logic";
import { sharedPlaceKeys } from "@/lib/shared";
import { fmtTime } from "@/lib/format";
import { fonts, radius, useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { Btn, LinkText, Rule, T } from "@/components/ui";
import { HoldPinky } from "@/components/HoldPinky";
import { ArrowLeftIcon, CheckIcon } from "@/components/icons";

export default function PlanSpace() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s, t, now, confirm, place, send, more, friends, kindly, block, report, answer, safe } = useKoi();
  const c = useColors();
  const router = useRouter();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [menu, setMenu] = useState<null | "open" | "kindly" | "block" | "report" | "help">(null);
  const [unsafe, setUnsafe] = useState(false);
  const [ideaN, setIdeaN] = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [ideasOpen, setIdeasOpen] = useState(false);
  const [tips, setTips] = useState(false);
  const pk = s.pinkies.find((p) => p.id === id);
  const p = pk ? personById.get(pk.personId) : undefined;

  // Outsiders and ended plans get a plain not-found, never a hint of why.
  if (!pk || !p || pk.status !== "active") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, padding: 24, gap: 16 }}>
        <T v="title">{t("close.closed")}</T>
        <LinkText label={t("common.back")} onPress={() => router.replace("/plans")} />
      </SafeAreaView>
    );
  }
  const name = personName(p, s.lang);
  const shared = sharedPlaceKeys(s.pins, p.pins);
  const options = (shared.length ? shared : VENUES.map((v) => v.key)).map((k) => venueByKey.get(k)!);
  const hasPlan = !!pk.venueKey && !!pk.startsAt;
  const both = pk.confMe && pk.confThem;
  const mine = pk.messages.filter((m) => m.from === "me").length;
  const canChat = true; // no message budget before the date
  const view = closeView(pk, now());
  const late = pk.startsAt ? Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Bangkok" }).format(new Date(pk.startsAt))) >= 22 : false;
  const chosen = pk.venueKey ? venueByKey.get(pk.venueKey) : undefined;

  const submit = () => {
    const r = send(pk.id, text);
    if (r.ok) { setText(""); setNote(""); return; }
    setNote(t(r.reason === "thread_cap" ? "chat.thread_cap" : r.reason === "day_cap" ? "chat.day_cap" : r.reason === "limit" ? "chat.limit" : r.reason === "link" ? "chat.nudge.link" : r.reason === "contact" ? "chat.nudge.contact" : r.reason === "money" ? "chat.nudge.money" : "chat.long"));
  };
  const ans = (a: CloseAnswer) => answer(pk.id, a);
  const f = fonts[s.lang];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24, gap: 18, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <Pressable accessibilityRole="button" accessibilityLabel={t("common.back")} onPress={() => router.back()} style={{ minHeight: 48, justifyContent: "center", alignSelf: "flex-start" }}>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><ArrowLeftIcon color={c.body} /><T muted>{t("common.back")}</T></View>
          </Pressable>

          <T v="small" muted>{t("plans.with", { name })}</T>
          <View style={{ gap: 4 }}>
            <T v="display" accessibilityRole="header">{chosen ? venueName(chosen, s.lang) : t("plan.choose")}</T>
            <T v="title" style={{ color: c.leaf }}>{pk.startsAt ? fmtTime(pk.startsAt, s.lang) : t("plan.noTime")}</T>
            {late && <T v="small" muted>{t("plan.late")}</T>}
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 18 }}>
            {options.map((v) => {
              const on = pk.venueKey === v.key;
              return (
                <Pressable key={v.key} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => place(pk.id, v.key)} style={{ minHeight: 44, justifyContent: "center" }}>
                  <T style={{ color: on ? c.leaf : c.body, fontFamily: on ? f.semi : f.body, textDecorationLine: on ? "underline" : "none" }}>{venueName(v, s.lang)}</T>
                </Pressable>
              );
            })}
          </View>
          <T v="small" muted>{shared.length > 0 && chosen ? t("plan.shared", { place: venueName(chosen, s.lang) }) : t("plan.noShared")}</T>

          {!hasPlan || !both ? (
            <View style={{ gap: 6 }}>
              <LinkText label={ideasOpen ? t("ideas.hide") : t("ideas.h")} tone="muted" onPress={() => setIdeasOpen((x) => !x)} />
              {ideasOpen && (
                <>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={276} decelerationRate="fast" style={{ marginHorizontal: -24 }} contentContainerStyle={{ paddingHorizontal: 24, columnGap: 12 }}>
                    {(ideaSet([...s.pins.map((k) => venueByKey.get(k)?.kind ?? ""), ...styleKinds(s.dateStyle)], ideaN, dayIndex(now()), pk.id) ?? []).map((i) => (
                      <View key={i.key} style={{ width: 264, backgroundColor: c.bg2, borderRadius: 28, padding: 20, gap: 6, justifyContent: "space-between" }}>
                        <View style={{ gap: 4 }}>
                          <T v="title" style={{ fontSize: 20, lineHeight: 25 }}>{s.lang === "th" ? i.nameTh : i.nameEn}</T>
                          <T v="small" muted numberOfLines={6}>{ideaWhen(i, s.lang)}</T>
                        </View>
                        <LinkText label={t("ideas.use")} tone="rose" onPress={() => { const v = registerPlace(i); place(pk.id, v.key); setIdeasOpen(false); }} />
                      </View>
                    ))}
                  </ScrollView>
                  {ideaN < 2 && <LinkText label={t("ideas.more")} tone="muted" onPress={() => setIdeaN((n) => n + 1)} />}
                </>
              )}
            </View>
          ) : null}

          {!pk.confMe ? (
            <View style={{ alignItems: "center", opacity: hasPlan ? 1 : 0.4 }} pointerEvents={hasPlan ? "auto" : "none"}>
              <HoldPinky tone="leaf" name={chosen ? venueName(chosen, s.lang) : name} label={t("plan.confirm")} hint={t("hold.seal")} done={t("hold.sealed")} onComplete={() => confirm(pk.id)} />
            </View>
          ) : (
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><CheckIcon color={c.leaf} /><T style={{ color: c.leaf, fontFamily: f.semi }}>{t("plan.you")}</T></View>
              {pk.confThem && <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><CheckIcon color={c.leaf} /><T style={{ color: c.leaf, fontFamily: f.semi }}>{t("plan.them", { name })}</T></View>}
              {both && <T v="title" style={{ color: c.leaf }}>{t("plan.both")}</T>}
            </View>
          )}
          {pk.cleared && !both && <T v="small" muted>{t("plan.cleared")}</T>}
          <T v="small" muted>{t("plan.safety")}</T>
          <LinkText label={t("safety.show")} tone="muted" onPress={() => setTips((x) => !x)} />
          {tips && <View style={{ gap: 4 }}><T v="label" muted>{t("safety.h")}</T>{SAFETY_TIPS.map((x) => <T key={x.en}>{lText(x, s.lang)}</T>)}</View>}
          {hasPlan && <LinkText label={t("plan.share")} onPress={() => Share.share({ message: `${venueName(chosen!, "en")} · ${fmtTime(pk.startsAt!, "en")}` }).catch(() => {})} />}

          <LinkText label={aboutOpen ? t("about.hide") : t("about.show", { name })} tone="muted" onPress={() => setAboutOpen((x) => !x)} />
          {aboutOpen && (
            <View style={{ gap: 16 }}>
              {facetsOf(p).type && s.lang && <T muted>{typeName(facetsOf(p).type, s.lang)}</T>}
              {deckFor(p, dayIndex(now())).map((a) => <PromptView key={a.p.id} a={a} />)}
              {sectionsFor(p, s.lang).map((sec) => (<View key={sec.title.en} style={{ gap: 2 }}><T v="label" muted>{lText(sec.title, s.lang)}</T>{sec.rows.map((r) => <T key={r.k}><T muted>{r.k}  </T>{r.v}</T>)}</View>))}
            </View>
          )}

          {(view === "ask" || view === "waiting") && (<><Rule />
            {view === "ask" ? (
              <View style={{ gap: 2 }}>
                <T v="display" style={{ fontSize: 28, lineHeight: 32 }}>{t("close.ask", { name })}</T>
                <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 22 }}>
                  <LinkText label={t("close.yes")} onPress={() => ans("yes")} /><LinkText label={t("close.no")} onPress={() => ans("no")} tone="muted" /><LinkText label={t("close.didnt")} onPress={() => ans("didnt_meet")} tone="muted" />
                </View>
              </View>
            ) : <T>{t("close.wait")}</T>}
          </>)}

          {pk.startsAt && pk.startsAt < now() && !s.homeSafe[pk.id] && (
            <View style={{ gap: 2 }}>
              <T v="title">{t("home.q")}</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 22 }}>
                <LinkText label={t("home.safe")} onPress={() => safe(pk.id, "safe")} />
                <LinkText label={t("home.help")} tone="rose" onPress={() => { safe(pk.id, "help"); setMenu("help"); }} />
              </View>
            </View>
          )}
          {s.homeSafe[pk.id] === "safe" && <T v="small" style={{ color: c.leaf }}>{t("home.thanks")}</T>}
          <Rule />
          <T v="title">{t("chat.h")}</T>
          {!both && pk.messages.length >= 30 && <T v="small" muted>{t("chat.plan")}</T>}
          {pk.messages.length === 0 && (<>
            <T muted>{chosen ? t("chat.hello", { place: venueName(chosen, s.lang) }) : t("chat.empty")}</T>
            {canChat && (<View style={{ gap: 2 }}>
              <T v="label" muted>{t("openers.h")}</T>
              {[0, 1, 2].map((k) => { const o = OPENERS[(pk.id.length * 3 + k * 3 + (chosen ? 1 : 0)) % OPENERS.length]; return <LinkText key={k} label={lText(o, s.lang)} tone="muted" onPress={() => setText(lText(o, s.lang))} />; })}
            </View>)}
          </>)}
          {pk.messages.map((m) => (
            <View key={m.id} style={{ alignSelf: m.from === "me" ? "flex-end" : "flex-start", maxWidth: "85%", backgroundColor: m.from === "me" ? c.ink : c.bg2, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10 }}>
              <T style={{ color: m.from === "me" ? c.bg : c.ink }}>{m.body}</T>
            </View>
          ))}
          {note ? <T v="small" style={{ color: c.rose }}>{note}</T> : null}
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <TextInput value={text} onChangeText={setText} placeholder={t("chat.placeholder")} placeholderTextColor={c.body} accessibilityLabel={t("chat.placeholder")} editable={canChat}
              style={{ flex: 1, minHeight: 48, borderRadius: radius.full, paddingHorizontal: 18, color: c.ink, backgroundColor: c.bg2, fontFamily: f.body, fontSize: 16 }} onSubmitEditing={submit} />
            <Btn variant="ink" label={t("chat.send")} disabled={!canChat || !text.trim()} onPress={submit} />
          </View>

          <Rule />
          {menu === null && <LinkText label={t("ways.h")} tone="muted" onPress={() => setMenu("open")} />}
          {menu === "open" && (
            <View>
              <LinkText label={t("ways.friends")} onPress={() => { friends(pk.id); router.replace("/plans"); }} />
              <LinkText label={t("ways.kindly")} onPress={() => setMenu("kindly")} />
              <LinkText label={t("ways.report")} tone="muted" onPress={() => setMenu("report")} />
              <LinkText label={t("safe.h")} tone="muted" onPress={() => setMenu("help")} />
              <LinkText label={t("ways.block")} tone="muted" onPress={() => setMenu("block")} />
            </View>
          )}
          {menu === "kindly" && (
            <View>
              <T v="small" muted>{t("ways.pick")}</T>
              {(Object.keys(END_KINDLY) as (keyof typeof END_KINDLY)[]).map((k) => <LinkText key={k} label={t(`end.${k}`)} onPress={() => { kindly(pk.id); router.replace("/plans"); }} />)}
            </View>
          )}
          {menu === "report" && (
            <View>
              <T v="title">{t("report.h")}</T>
              <T v="small" muted>{t("report.why")}</T>
              {["harassment", "inappropriate_romantic", "misrepresented", "impersonation", "spam_scam", "discrimination", "outing", "other"].map((k) => (
                <LinkText key={k} label={t(`report.${k}`)} tone="muted" onPress={() => { report(p.id, k, unsafe); setUnsafe(false); setMenu("open"); setNote(t("report.sent")); }} />
              ))}
              <Pressable accessibilityRole="switch" accessibilityState={{ checked: unsafe }} onPress={() => setUnsafe((x) => !x)} style={{ minHeight: 48, justifyContent: "center" }}><T style={{ color: unsafe ? c.rose : c.body, textDecorationLine: "underline" }}>{t("report.unsafe")}{unsafe ? "  ✓" : ""}</T></Pressable>
            </View>
          )}
          {menu === "help" && (
            <View style={{ gap: 2 }}>
              <T v="title">{t("safe.h")}</T>
              {[["191", "safe.police"], ["1669", "safe.medical"], ["1155", "safe.tourist"], ["1323", "safe.mind"], ["1300", "safe.social"]].map(([n, k]) => (
                <T key={n}><T style={{ fontFamily: f.semi }}>{n}</T>  {t(k)}</T>
              ))}
              <T v="small" muted>{t("safe.verify")}</T>
            </View>
          )}
          {menu === "block" && (<View><T>{t("ways.blockConfirm", { name })}</T><LinkText label={t("ways.block")} tone="rose" onPress={() => { block(pk.id); router.replace("/plans"); }} /><LinkText label={t("common.cancel")} tone="muted" onPress={() => setMenu("open")} /></View>)}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
