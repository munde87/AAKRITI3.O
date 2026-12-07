import React, { useState } from "react";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
  Modal,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { setAppLanguage } from "../../i18n";
import { useAuth } from "../../context/AuthContext";
import { COLORS } from "../../constants/colors";
import AppHeader from "../../components/AppHeader";
import ARViewer from "../../components/ARViewer";
import { DEFAULT_AR_TARGETS } from "../../constants/arTargets";

const FEATURES = [
  {
    icon: "hardware-chip-outline",
    lib: "ion",
    color: "#6366F1",
    bg: "#EEF2FF",
    title: "Artificial Intelligence",
    desc: "AI-powered clinical assistant for X-Ray, MRI, and CT scan interpretation.",
    route: "/(tabs)/chatbot",
  },
  {
    icon: "radiology-box-outline",
    lib: "mci",
    color: COLORS.primary,
    bg: "#ECFDF5",
    title: "Medical Imaging",
    desc: "High-clarity diagnostic scans with wireframe overlays and quick sharing.",
    route: "/(tabs)/home",
  },
  {
    icon: "cube-scan",
    lib: "mci",
    color: "#E67E22",
    bg: "#FFF7ED",
    title: "3D Reconstruction",
    desc: "Interactive 3D anatomical models with zoom, rotate, and wireframe views.",
    route: "/(tabs)/home",
  },
  {
    icon: "cube-outline",
    lib: "ion",
    color: "#0EA5E9",
    bg: "#F0F9FF",
    title: "Augmented Reality",
    desc: "Visualize fractures, tumors, and human organs in spatial 3D context.",
    route: "/(tabs)/home",
  },
];

const BOY_AVATAR =
  "https://res.cloudinary.com/dfp6ybsp3/image/upload/v1775275577/boys-Avatar_nts0sx.jpg";
const GIRL_AVATAR =
  "https://res.cloudinary.com/dfp6ybsp3/image/upload/v1775276261/female-avatar_s9ntuy.jpg";

const TEAM = [
  {
    group: "AI Team",
    groupIcon: "robot-outline",
    accent: "#6366F1",
    members: [
      {
        name: "Sahil Ramteke",
        role: "AI & ML Engineering",
        image: BOY_AVATAR,
        detail:
          "Leads AI model development and diagnostic imaging pipelines.",
      },
      {
        name: "Aishwarya Dhole",
        role: "AI & ML Engineering",
        image: GIRL_AVATAR,
        detail:
          "Specializes in deep learning and diagnostic AI pipelines.",
      },
      {
        name: "Tushar Kherde",
        role: "AI & ML Engineering",
        image: BOY_AVATAR,
        detail:
          "Focuses on model training, evaluation, and optimization.",
      },
    ],
  },
  {
    group: "Dev Team",
    groupIcon: "code-tags",
    accent: COLORS.primary,
    members: [
      {
        name: "Piyush Nipane",
        role: "App Development",
        image: BOY_AVATAR,
        detail:
          "Mobile developer specializing in React Native and UI/UX.",
      },
      {
        name: "Shubham Munde",
        role: "App Development",
        image: BOY_AVATAR,
        detail:
          "Full-stack developer handling backend and API integrations.",
      },
    ],
  },
];

export default function AboutScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { doctor, logout } = useAuth();
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [langVisible, setLangVisible] = useState(false);
  const [arScannerVisible, setArScannerVisible] = useState(false);

  const initials = (doctor?.name || "DR")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    setMenuVisible(false);
    await logout();
    router.replace("/(auth)/login");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.primaryLight} />

      <AppHeader onMenuPress={() => setMenuVisible(true)} />

      <Modal
        visible={arScannerVisible}
        animationType="slide"
        presentationStyle="fullScreen"
        statusBarTranslucent
        onRequestClose={() => setArScannerVisible(false)}
      >
        <ARViewer
          targets={DEFAULT_AR_TARGETS}
          modelName="AR 3D Scanner"
          onClose={() => setArScannerVisible(false)}
        />
      </Modal>

      {/* Drawer Menu Modal */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.drawerOverlay}>
          <View style={styles.drawer}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 30 }}
            >
              <View style={styles.drawerHeader}>
                <View style={styles.drawerHeaderLeft}>
                  <View style={styles.drawerLogoContainer}>
                    <Image
                      source={{
                        uri: "https://res.cloudinary.com/dk2novgh2/image/upload/v1780560468/logo_xoaxud-removebg-preview_yby4yt.png",
                      }}
                      style={styles.drawerLogo}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.drawerTitle}>AAkriti</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setMenuVisible(false)}
                  style={styles.drawerClose}
                >
                  <Text style={styles.drawerCloseText}>✕</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.drawerProfileCard}
                activeOpacity={0.8}
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/(tabs)/profile");
                }}
              >
                {doctor?.profilePhoto ? (
                  <Image
                    source={{ uri: doctor.profilePhoto }}
                    style={styles.drawerAvatar}
                  />
                ) : (
                  <View style={styles.drawerAvatarFallback}>
                    <Text style={styles.avatarText}>{initials}</Text>
                  </View>
                )}

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text
                    style={styles.drawerUserName}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    DR. {doctor?.name || "Doctor"}
                  </Text>
                  <Text
                    style={styles.drawerUserSpec}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {doctor?.speciality || "Specialist"}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={styles.drawerDivider} />

              {[
                {
                  icon: <Feather name="home" size={22} color={COLORS.primary} />,
                  label: t("home"),
                  action: () => {
                    setMenuVisible(false);
                    router.replace("/(tabs)/home");
                  },
                },
                {
                  icon: (
                    <Ionicons name="language-outline" size={22} color="#6366F1" />
                  ),
                  label: t("language"),
                  action: () => {
                    setMenuVisible(false);
                    setLangVisible(true);
                  },
                },
                {
                  icon: <Feather name="user" size={22} color="#10B981" />,
                  label: t("profile"),
                  action: () => {
                    setMenuVisible(false);
                    router.push("/(tabs)/profile");
                  },
                },
                {
                  icon: (
                    <Ionicons
                      name="chatbubble-ellipses-outline"
                      size={22}
                      color="#F59E0B"
                    />
                  ),
                  label: t("chatbot"),
                  action: () => {
                    setMenuVisible(false);
                    router.push("/(tabs)/chatbot");
                  },
                },
                {
                  icon: (
                    <Ionicons
                      name="information-circle-outline"
                      size={22}
                      color="#3B82F6"
                    />
                  ),
                  label: t("about"),
                  action: () => setMenuVisible(false),
                },
                {
                  icon: (
                    <MaterialCommunityIcons
                      name="line-scan"
                      size={22}
                      color="#EF4444"
                    />
                  ),
                  label: t("scanner3d"),
                  action: () => {
                    setMenuVisible(false);
                    setArScannerVisible(true);
                  },
                },
              ].map((item, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.drawerItem}
                  onPress={item.action}
                >
                  <View style={styles.drawerItemIcon}>{item.icon}</View>
                  <Text style={styles.drawerItemText}>{item.label}</Text>
                </TouchableOpacity>
              ))}

              <View style={styles.drawerDivider} />

              <TouchableOpacity style={styles.drawerLogout} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={22} color="#fff" />
                <Text style={styles.drawerLogoutText}>{t("logout")}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Language Modal */}
      <Modal
        visible={langVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setLangVisible(false)}
      >
        <TouchableOpacity
          style={styles.langOverlay}
          activeOpacity={1}
          onPress={() => setLangVisible(false)}
        >
          <View style={styles.langCard}>
            <Text style={styles.langTitle}>{t("selectLanguage")}</Text>
            {[
              { code: "en", label: "English" },
              { code: "hi", label: "हिंदी" },
              { code: "mr", label: "मराठी" },
            ].map((l) => (
              <TouchableOpacity
                key={l.code}
                style={styles.langItem}
                onPress={async () => {
                  await setAppLanguage(l.code);
                  setLangVisible(false);
                }}
              >
                <Text
                  style={[
                    styles.langItemText,
                    i18n.language === l.code && {
                      color: COLORS.primary,
                      fontWeight: "bold",
                    },
                  ]}
                >
                  {l.label} {i18n.language === l.code ? "✓" : ""}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroLogoContainer}>
            <Image
              source={{
                uri: "https://res.cloudinary.com/dk2novgh2/image/upload/v1780560468/logo_xoaxud-removebg-preview_yby4yt.png",
              }}
              style={styles.heroLogo}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.heroTitle}>AAkriti AI</Text>
          <Text style={styles.heroSubtitle}>{t("advancedPlatform")}</Text>

          <View style={styles.versionBadge}>
            <Ionicons name="sparkles" size={13} color={COLORS.primary} />
            <Text style={styles.versionText}>{t("version")}</Text>
          </View>
        </View>

        {/* Mission Card */}
        <View style={styles.missionCard}>
          <View style={styles.missionHeader}>
            <View style={styles.missionIconBox}>
              <MaterialCommunityIcons
                name="target"
                size={24}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.missionTitle}>{t("ourMission")}</Text>
          </View>
          <Text style={styles.missionText}>{t("missionText")}</Text>
        </View>

        {/* Core Technologies */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <MaterialCommunityIcons
              name="lightning-bolt-outline"
              size={20}
              color={COLORS.primary}
            />
            <Text style={styles.sectionTitle}>{t("coreTechnologies")}</Text>
          </View>

          <View style={styles.featuresGrid}>
            {FEATURES.map((f, i) => (
              <TouchableOpacity
                key={i}
                style={styles.featureCard}
                activeOpacity={0.85}
                onPress={() => setSelectedFeature(f)}
              >
                <View style={[styles.featureIconBox, { backgroundColor: f.bg }]}>
                  {f.lib === "mci" ? (
                    <MaterialCommunityIcons
                      name={f.icon}
                      size={24}
                      color={f.color}
                    />
                  ) : (
                    <Ionicons name={f.icon} size={24} color={f.color} />
                  )}
                </View>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureDesc} numberOfLines={2}>
                  {f.desc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Our Team */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="people-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>{t("ourTeam")}</Text>
          </View>

          {TEAM.map((group, gi) => (
            <View key={gi} style={styles.teamGroup}>
              <View style={styles.teamGroupHeader}>
                <View style={styles.teamGroupLeft}>
                  <MaterialCommunityIcons
                    name={group.groupIcon}
                    size={18}
                    color={group.accent}
                  />
                  <Text style={styles.teamGroupTitle}>{group.group}</Text>
                </View>
                <View style={styles.memberCountPill}>
                  <Text style={styles.memberCountText}>
                    {group.members.length} Members
                  </Text>
                </View>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 6, paddingRight: 16 }}
              >
                {group.members.map((member, mi) => (
                  <TouchableOpacity
                    key={mi}
                    style={styles.teamCardHorizontal}
                    activeOpacity={0.85}
                    onPress={() => setSelectedMember(member)}
                  >
                    <Image
                      source={{ uri: member.image }}
                      style={styles.memberAvatar}
                    />
                    <Text style={styles.teamCardName} numberOfLines={1}>
                      {member.name}
                    </Text>
                    <Text style={styles.teamCardRole} numberOfLines={2}>
                      {member.role}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>{t("builtForIndia")}</Text>
        </View>
      </ScrollView>

      {/* Feature Modal */}
      <Modal
        visible={!!selectedFeature}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSelectedFeature(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSelectedFeature(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            {selectedFeature && (
              <>
                <View
                  style={[
                    styles.modalIconBox,
                    { backgroundColor: selectedFeature.bg },
                  ]}
                >
                  {selectedFeature.lib === "mci" ? (
                    <MaterialCommunityIcons
                      name={selectedFeature.icon}
                      size={32}
                      color={selectedFeature.color}
                    />
                  ) : (
                    <Ionicons
                      name={selectedFeature.icon}
                      size={32}
                      color={selectedFeature.color}
                    />
                  )}
                </View>
                <Text style={styles.modalName}>{selectedFeature.title}</Text>
                <View style={styles.modalDivider} />
                <Text style={styles.modalDetail}>{selectedFeature.desc}</Text>
                <View style={styles.modalBtnRow}>
                  <TouchableOpacity
                    style={styles.modalSecondaryBtn}
                    onPress={() => setSelectedFeature(null)}
                  >
                    <Text style={styles.modalSecondaryText}>{t("close")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalPrimaryBtn}
                    onPress={() => {
                      const target = selectedFeature.route;
                      setSelectedFeature(null);
                      router.push(target);
                    }}
                  >
                    <Text style={styles.modalCloseText}>{t("tryNow")}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Team Member Modal */}
      <Modal
        visible={!!selectedMember}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSelectedMember(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSelectedMember(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            {selectedMember && (
              <>
                <Image
                  source={{ uri: selectedMember.image }}
                  style={styles.modalMemberAvatar}
                />
                <Text style={styles.modalName}>{selectedMember.name}</Text>
                <Text style={styles.modalRole}>{selectedMember.role}</Text>
                <View style={styles.modalDivider} />
                <Text style={styles.modalDetail}>{selectedMember.detail}</Text>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setSelectedMember(null)}
                >
                  <Text style={styles.modalCloseText}>{t("close")}</Text>
                </TouchableOpacity>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
    gap: 16,
  },

  // Hero
  heroCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  heroLogoContainer: {
    width: 82,
    height: 82,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  heroLogo: {
    width: 58,
    height: 58,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },
  heroSubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 19,
  },
  versionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 12,
  },
  versionText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  // Mission
  missionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  missionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  missionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  missionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },
  missionText: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 22,
  },

  // Sections
  section: {
    gap: 12,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },

  // Features Grid
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  featureCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  featureIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 17,
  },

  // Team
  teamGroup: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  teamGroupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  teamGroupLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  teamGroupTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },
  memberCountPill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  memberCountText: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
  },
  teamCardHorizontal: {
    minWidth: 145,
    maxWidth: 185,
    marginRight: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  memberAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: COLORS.primaryLight,
    marginBottom: 10,
  },
  modalMemberAvatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: COLORS.primaryLight,
    marginBottom: 12,
  },
  teamCardName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
  },
  teamCardRole: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 3,
  },

  // Footer
  footer: {
    alignItems: "center",
    paddingVertical: 10,
  },
  footerText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
    textAlign: "center",
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 340,
    alignItems: "center",
  },
  modalIconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  modalName: {
    fontSize: 19,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },
  modalRole: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: "600",
    marginTop: 4,
    textAlign: "center",
  },
  modalDivider: {
    height: 1,
    width: "100%",
    backgroundColor: "#F1F5F9",
    marginVertical: 14,
  },
  modalDetail: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 18,
  },
  modalBtnRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  modalSecondaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
  },
  modalSecondaryText: {
    color: "#475569",
    fontWeight: "700",
    fontSize: 14,
  },
  modalPrimaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
  },
  modalCloseBtn: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
  },
  modalCloseText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },

  // Drawer
  drawerOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  drawer: {
    width: "80%",
    height: "100%",
    backgroundColor: "#FFFFFF",
    paddingTop: 30,
  },
  drawerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  drawerHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  drawerLogoContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  drawerLogo: { width: 34, height: 34 },
  drawerTitle: { fontSize: 20, fontWeight: "800", color: COLORS.primary },
  drawerClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  drawerCloseText: { fontSize: 16, color: "#475569", fontWeight: "700" },
  drawerProfileCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginBottom: 8,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  drawerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  drawerAvatarFallback: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  drawerUserName: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  drawerUserSpec: { fontSize: 13, color: COLORS.primary, marginTop: 2 },
  drawerDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginHorizontal: 20,
    marginVertical: 10,
  },
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 13,
    paddingHorizontal: 24,
  },
  drawerItemIcon: { width: 30, alignItems: "center" },
  drawerItemText: { fontSize: 16, color: "#1E293B", fontWeight: "600" },
  drawerLogout: {
    marginHorizontal: 20,
    marginTop: 14,
    backgroundColor: "#EF4444",
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
  },
  drawerLogoutText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    marginLeft: 8,
  },

  // Language Modal
  langOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  langCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    minWidth: 260,
    maxWidth: "85%",
  },
  langTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A",
    marginBottom: 14,
    textAlign: "center",
  },
  langItem: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  langItemText: { fontSize: 16, color: "#334155", textAlign: "center" },
});
