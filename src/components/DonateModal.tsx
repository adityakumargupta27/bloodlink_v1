import { Alert } from "@/utils/alert";
import React, { useState } from "react";
import { Modal, View, Text, Pressable, Linking, TextInput } from "react-native";
import Button from "@/components/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { logDonation } from "@/services/donations";

export type DonateTarget = {
  recipient_id?: string | null;
  request_id?: string | null;
  recipient_name?: string | null;
  blood_group?: string | null;
  city?: string | null;
  contact_number?: string | null;
};

export default function DonateModal({
  visible,
  target,
  onClose,
  onDonated,
}: {
  visible: boolean;
  target: DonateTarget | null;
  onClose: () => void;
  onDonated?: () => void;
}) {
  const { session } = useAuth();
  const { colors } = useTheme();
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const reset = () => { setNote(""); setSaving(false); setDone(false); };
  const close = () => { reset(); onClose(); };

  const handleConfirm = async () => {
    if (!session?.user || !target) return;
    setSaving(true);
    try {
      await logDonation({
        donor_id: session.user.id,
        recipient_id: target.recipient_id ?? null,
        request_id: target.request_id ?? null,
        recipient_name: target.recipient_name ?? null,
        blood_group: target.blood_group ?? null,
        city: target.city ?? null,
        note: note || null,
      });
      setDone(true);
      onDonated?.();
    } catch (e: any) {
      Alert.alert("Could not save donation", e.message);
    } finally {
      setSaving(false);
    }
  };

  // Matches DonationHistoryScreen.share — broadcast message, no phone target.
  const shareOnWhatsApp = () => {
    const msg =
      `🩸 I donated blood${target?.blood_group ? ` (${target.blood_group})` : ""}` +
      `${target?.recipient_name ? ` to help ${target.recipient_name}` : ""}` +
      `${target?.city ? ` in ${target.city}` : ""}. Save lives — donate today!`;
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(msg)}`)
      .catch(() => Alert.alert("WhatsApp not available"));
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <Pressable
        onPress={close}
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "center", padding: 20 }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{ backgroundColor: colors.card, borderRadius: 20, padding: 20 }}
        >
          {!done ? (
            <>
              <Text style={{ color: colors.text, fontSize: 20, fontWeight: "700" }}>
                Log a donation
              </Text>
              <Text style={{ color: colors.textMuted, marginTop: 6 }}>
                {target?.recipient_name ?? "Recipient"}
                {target?.blood_group ? ` • ${target.blood_group}` : ""}
                {target?.city ? ` • ${target.city}` : ""}
              </Text>

              <Text style={{ color: colors.text, marginTop: 14, marginBottom: 6 }}>
                Note (optional)
              </Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="e.g. donated at City Hospital"
                placeholderTextColor={colors.textMuted}
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 12,
                  color: colors.text,
                  backgroundColor: colors.surface,
                }}
              />

              <View style={{ height: 16 }} />
              <Button title="Confirm donation" onPress={handleConfirm} loading={saving} />
              <View style={{ height: 8 }} />
              <Button title="Cancel" variant="outline" onPress={close} />
            </>
          ) : (
            <>
              <Text style={{ color: colors.text, fontSize: 22, fontWeight: "700" }}>
                🎉 Thank you!
              </Text>
              <Text style={{ color: colors.textMuted, marginTop: 8 }}>
                Your donation is saved to your history. Share your achievement and inspire others.
              </Text>
              <View style={{ height: 16 }} />
              <Button title="Share on WhatsApp" onPress={shareOnWhatsApp} />
              <View style={{ height: 8 }} />
              <Button title="Done" variant="outline" onPress={close} />
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
