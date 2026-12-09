export default {
  expo: {
    name: "BloodLink",
    slug: "blood-donation-app",
    version: "1.0.0",
    orientation: "portrait",
    userInterfaceStyle: "light",
    splash: { resizeMode: "contain", backgroundColor: "#DC2626" },
    assetBundlePatterns: ["**/*"],
    ios: { supportsTablet: true, bundleIdentifier: "com.college.blooddonation" },
    android: { package: "com.college.blooddonation" },
    web: { bundler: "metro" },
    extra: {
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
    },
  },
};
