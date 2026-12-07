import React, { useState, useEffect } from "react";
import {
  Ionicons,
  MaterialCommunityIcons,
  Feather,
} from "@expo/vector-icons";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  TextInput,
  Alert,
  StatusBar,
  Modal,
  Switch,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";
import { setAppLanguage } from "../../i18n";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { COLORS } from "../../constants/colors";
import { BASE_URL } from "../../constants/api";
import AppHeader from "../../components/AppHeader";
import ARViewer from "../../components/ARViewer";
import { DEFAULT_AR_TARGETS } from "../../constants/arTargets";

export default function ProfileScreen() {
  const [menuVisible, setMenuVisible] = useState(false);
  const [langVisible, setLangVisible] = useState(false);
  const [arScannerVisible, setArScannerVisible] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const { doctor, token, logout, updateDoctor } = useAuth();
  const [fullName, setFullName] = useState(doctor?.name || "");
  const [phone, setPhone] = useState(doctor?.phone || "");
  const [speciality, setSpeciality] = useState(doctor?.speciality || "");
  const [editing, setEditing] = useState(false);
  const [notificationsOn, setNotificationsOn] = useState(true);

  const router = useRouter();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    setFullName(doctor?.name || "");
    setPhone(doctor?.phone || "");
    setSpeciality(doctor?.speciality || "");
  }, [doctor]);

  const handleLogout = () => {
    Alert.alert(t("logout"), t("logoutConfirm"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("logout"),
        style: "destructive",
        onPress: async () => {
          setMenuVisible(false);
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      Alert.alert("Validation", "Full name cannot be empty.");
      return;
    }
    await updateDoctor({
      name: fullName.trim(),
      phone: phone.trim(),
      speciality: speciality.trim() || "General",
    });
    setEditing(false);
    Alert.alert("Success", "Profile updated!");
  };

  const handlePhotoChange = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      await updateDoctor({ profilePhoto: asset.uri });

      if (!token) {
        Alert.alert("Saved Locally", "Photo updated on device.");
        return;
      }

      setUploadingPhoto(true);
      try {
        const mimeType = asset.mimeType || "image/jpeg";
        const uploadResult = await FileSystem.uploadAsync(
          `${BASE_URL}/api/doctor/profile/photo`,
          asset.uri,
          {
            httpMethod: "PUT",
            uploadType: FileSystem.FileSystemUploadType.MULTIPART,
            fieldName: "photo",
            mimeType,
            headers: {
              Authorization: `Bearer ${token}`,
              "ngrok-skip-browser-warning": "true",
            },
          }
        );

        let data = {};
        try {
          data = JSON.parse(uploadResult.body);
        } catch {
          throw new Error("Server unreachable or returned invalid response");
        }

        if (uploadResult.status < 200 || uploadResult.status >= 300) {
          throw new Error(
            data?.message || data?.error || "Failed to sync photo to server"
          );
        }

        if (data?.profilePhoto) {
          await updateDoctor({ profilePhoto: data.profilePhoto });
        }
        Alert.alert("Success", "Photo updated!");
      } catch (error) {
        console.log("Photo upload error:", error?.message);
        Alert.alert(
          "Saved Locally",
          "Photo updated in the app, but server sync failed: " +
            (error?.message || "Check backend connection")
        );
      } finally {
        setUploadingPhoto(false);
      }
    }
  };

  const changeLanguage = async (lang) => {
    await setAppLanguage(lang);
    setLangVisible(false);
  };

  const initials = (doctor?.name || "DR")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const currentLangLabel =
    i18n.language === "hi"
      ? "हिंदी"
      : i18n.language === "mr"
        ? "मराठी"
        : "English";

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.primaryLight} />

      <AppHeader
        onMenuPress={() => setMenuVisible(true)}
        onAvatarPress={handlePhotoChange}
      />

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
                  action: () => setMenuVisible(false),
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
                  action: () => {
                    setMenuVisible(false);
                    router.push("/(tabs)/about");
                  },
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
                onPress={() => changeLanguage(l.code)}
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
        {/* Profile Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <TouchableOpacity
              onPress={handlePhotoChange}
              activeOpacity={0.85}
              style={styles.avatarWrap}
            >
              {doctor?.profilePhoto ? (
                <Image
                  source={{ uri: doctor.profilePhoto }}
                  style={styles.heroAvatar}
                />
              ) : (
                <View style={styles.heroAvatarFallback}>
                  <Text style={styles.heroAvatarText}>{initials}</Text>
                </View>
              )}
              <View style={styles.cameraBadge}>
                {uploadingPhoto ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons name="camera" size={14} color="#fff" />
                )}
              </View>
            </TouchableOpacity>

            <View style={styles.heroInfo}>
              <Text style={styles.heroDoctorName} numberOfLines={2}>
                Dr. {doctor?.name || "Doctor"}
              </Text>
              <Text style={styles.heroDoctorSpec} numberOfLines={1}>
                {doctor?.speciality || "Healthcare Specialist"}
              </Text>
              <View style={styles.verifiedBadge}>
                <Ionicons name="shield-checkmark" size={13} color="#fff" />
                <Text style={styles.verifiedText}>{t("verifiedDoctor")}</Text>
              </View>
            </View>
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>120+</Text>
              <Text style={styles.heroStatLabel}>{t("patients")}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>5+</Text>
              <Text style={styles.heroStatLabel}>{t("years")}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>4.9★</Text>
              <Text style={styles.heroStatLabel}>{t("rating")}</Text>
            </View>
          </View>
        </View>

        {/* Personal Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeading}>{t("personalInfo")}</Text>
            <View style={styles.editActionsRow}>
              {editing && (
                <TouchableOpacity
                  style={styles.cancelChip}
                  onPress={() => {
                    setFullName(doctor?.name || "");
                    setPhone(doctor?.phone || "");
                    setSpeciality(doctor?.speciality || "");
                    setEditing(false);
                  }}
                >
                  <Text style={styles.cancelChipText}>{t("cancel")}</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.editChip, editing && styles.saveChip]}
                onPress={() => {
                  if (editing) handleSaveProfile();
                  else setEditing(true);
                }}
              >
                <Text
                  style={[styles.editChipText, editing && styles.saveChipText]}
                >
                  {editing ? t("save") : t("edit")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIconBox}>
              <Ionicons name="person-outline" size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoBody}>
              <Text style={styles.infoTitle}>{t("fullName")}</Text>
              {editing ? (
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  style={styles.editInput}
                  placeholder={t("fullName")}
                  placeholderTextColor="#94A3B8"
                />
              ) : (
                <Text style={styles.infoValue}>{fullName || "—"}</Text>
              )}
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIconBox}>
              <Ionicons name="mail-outline" size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoBody}>
              <Text style={styles.infoTitle}>{t("emailAddress")}</Text>
              <Text style={styles.infoValue}>{doctor?.email || "—"}</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIconBox}>
              <Ionicons name="call-outline" size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoBody}>
              <Text style={styles.infoTitle}>{t("phoneNumber")}</Text>
              {editing ? (
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  style={styles.editInput}
                  keyboardType="phone-pad"
                  placeholder={t("phoneNumber")}
                  placeholderTextColor="#94A3B8"
                />
              ) : (
                <Text style={styles.infoValue}>{phone || t("notAdded")}</Text>
              )}
            </View>
          </View>

          <View style={[styles.infoCard, { marginBottom: 0 }]}>
            <View style={styles.infoIconBox}>
              <Ionicons name="medkit-outline" size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoBody}>
              <Text style={styles.infoTitle}>{t("speciality")}</Text>
              {editing ? (
                <TextInput
                  value={speciality}
                  onChangeText={setSpeciality}
                  style={styles.editInput}
                  placeholder={t("speciality")}
                  placeholderTextColor="#94A3B8"
                />
              ) : (
                <Text style={styles.infoValue}>{speciality || "General"}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Manage Account & Preferences */}
        <View style={styles.sectionCard}>
          <Text style={[styles.sectionHeading, { marginBottom: 14 }]}>
            {t("accountSettings")}
          </Text>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setEditing(true)}
          >
            <View style={[styles.settingIconBox, { backgroundColor: "#EFF6FF" }]}>
              <Ionicons name="create-outline" size={20} color="#2563EB" />
            </View>
            <Text style={styles.settingText}>{t("editProfile")}</Text>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setLangVisible(true)}
          >
            <View style={[styles.settingIconBox, { backgroundColor: "#EEF2FF" }]}>
              <Ionicons name="language-outline" size={20} color="#6366F1" />
            </View>
            <Text style={styles.settingText}>{t("language")}</Text>
            <Text style={styles.settingValue}>{currentLangLabel}</Text>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <View style={styles.settingRow}>
            <View style={[styles.settingIconBox, { backgroundColor: "#ECFDF5" }]}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color={COLORS.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingText}>{t("pushNotifications")}</Text>
              <Text style={styles.settingSub}>{t("receivePatientUpdates")}</Text>
            </View>
            <Switch
              value={notificationsOn}
              onValueChange={setNotificationsOn}
              trackColor={{ false: "#CBD5E1", true: COLORS.primary }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity
            style={[styles.settingRow, { borderBottomWidth: 0, paddingBottom: 0 }]}
            onPress={() =>
              Alert.alert(
                t("helpSupport"),
                "For clinical or account assistance, contact support@aakriti.ai"
              )
            }
          >
            <View style={[styles.settingIconBox, { backgroundColor: "#FFFBEB" }]}>
              <Ionicons name="help-circle-outline" size={20} color="#F59E0B" />
            </View>
            <Text style={styles.settingText}>{t("helpSupport")}</Text>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={styles.logoutCardBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text style={styles.logoutCardText}>{t("logout")}</Text>
        </TouchableOpacity>
      </ScrollView>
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

  // Hero Card
  heroCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatarWrap: {
    position: "relative",
  },
  heroAvatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 3,
    borderColor: COLORS.primaryLight,
  },
  heroAvatarFallback: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  heroAvatarText: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
  },
  cameraBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  heroInfo: {
    flex: 1,
  },
  heroDoctorName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
  },
  heroDoctorSpec: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "500",
  },
  verifiedBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 8,
  },
  verifiedText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  heroStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  heroStat: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: "#E2E8F0",
  },
  heroStatNumber: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.primary,
  },
  heroStatLabel: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "500",
  },

  // Section Cards
  sectionCard: {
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
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    gap: 8,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    flex: 1,
  },
  editActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  editChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
  },
  saveChip: {
    backgroundColor: COLORS.primary,
  },
  editChipText: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: 13,
  },
  saveChipText: {
    color: "#FFFFFF",
  },
  cancelChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
  },
  cancelChipText: {
    color: "#64748B",
    fontWeight: "600",
    fontSize: 13,
  },

  // Info Rows
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  infoIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  infoBody: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: "#0F172A",
    fontWeight: "600",
  },
  editInput: {
    fontSize: 14,
    color: "#0F172A",
    fontWeight: "600",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 4,
  },

  // Settings Rows
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 12,
  },
  settingIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  settingText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  settingSub: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
  },
  settingValue: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },

  // Sign Out Card Button
  logoutCardBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 16,
    paddingVertical: 14,
  },
  logoutCardText: {
    color: "#EF4444",
    fontSize: 15,
    fontWeight: "700",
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
