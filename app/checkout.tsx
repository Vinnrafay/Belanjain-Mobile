import api from "@/api/axios";
import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function CheckoutScreen() {
  const { product: productStr, qty: qtyStr } = useLocalSearchParams();
  const product = JSON.parse(productStr as string);
  const qty = parseInt(qtyStr as string);
  const total = product.harga * qty;
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    Alert.alert("Konfirmasi", `Yakin beli ${qty} pcs ${product.nama_barang}?`, [
      { text: "Batal", style: "cancel" },
      {
        text: "Ya, Beli!",
        onPress: async () => {
          setLoading(true);
          try {
            await api.post("/checkout", {
              product_id: product.id,
              jumlah: qty,
            });
            Alert.alert("✅ Berhasil!", "Pesanan berhasil dibuat!", [
              {
                text: "Lihat Riwayat",
                onPress: () => router.replace("/(tabs)/riwayat"),
              },
            ]);
          } catch (e: any) {
            Alert.alert(
              "Gagal",
              e.response?.data?.message || "Terjadi kesalahan.",
            );
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Progress */}
        <View style={styles.progress}>
          {["Pilih Produk", "Konfirmasi", "Selesai"].map((step, i) => (
            <View
              key={i}
              style={{ flexDirection: "row", alignItems: "center" }}
            >
              <View style={[styles.stepCircle, i <= 1 && styles.stepActive]}>
                {i < 1 ? (
                  <Ionicons name="checkmark" size={14} color="#fff" />
                ) : (
                  <Text style={[styles.stepNum, i <= 1 && { color: "#fff" }]}>
                    {i + 1}
                  </Text>
                )}
              </View>
              <Text
                style={[styles.stepLabel, i <= 1 && styles.stepLabelActive]}
              >
                {step}
              </Text>
              {i < 2 && (
                <View
                  style={[styles.stepLine, i < 1 && styles.stepLineActive]}
                />
              )}
            </View>
          ))}
        </View>

        {/* Produk */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Detail Produk</Text>
          {[
            ["Nama", product.nama_barang],
            [
              "Harga Satuan",
              `Rp${Number(product.harga).toLocaleString("id-ID")}`,
            ],
            ["Jumlah", `${qty} pcs`],
            ["Pembayaran", product.jenis_pembayaran?.toUpperCase()],
          ].map(([label, val]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowVal} numberOfLines={2}>
                {val}
              </Text>
            </View>
          ))}
        </View>

        {/* Pembeli */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Info Pembeli</Text>
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={20} color="#16a34a" />
            </View>
            <View>
              <Text style={styles.userName}>{user?.name}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
            </View>
          </View>
        </View>

        {/* Total */}
        <View style={[styles.card, styles.totalCard]}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Pembayaran</Text>
            <Text style={styles.totalVal}>
              Rp{total.toLocaleString("id-ID")}
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="shield-checkmark" size={14} color="#16a34a" />
            <Text style={{ fontSize: 11, color: "#16a34a" }}>
              Transaksi kamu terlindungi Belanjain
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom */}
      <View style={styles.bottom}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color="#16a34a" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.payBtn, loading && { opacity: 0.7 }]}
          onPress={handleCheckout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={18} color="#fff" />
              <Text style={styles.payBtnText}>Konfirmasi & Bayar</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#f3f4f5" },
  container: { padding: 16, paddingBottom: 32 },
  progress: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
  },
  stepActive: { backgroundColor: "#16a34a" },
  stepNum: { fontSize: 12, fontWeight: "bold", color: "#9ca3af" },
  stepLabel: { fontSize: 11, color: "#9ca3af", marginHorizontal: 4 },
  stepLabelActive: { color: "#16a34a", fontWeight: "600" },
  stepLine: { width: 24, height: 2, backgroundColor: "#e5e7eb" },
  stepLineActive: { backgroundColor: "#16a34a" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f5",
  },
  rowLabel: { fontSize: 13, color: "#6b7280" },
  rowVal: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    flex: 1,
    textAlign: "right",
    marginLeft: 12,
  },
  userRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f0fdf4",
    justifyContent: "center",
    alignItems: "center",
  },
  userName: { fontSize: 15, fontWeight: "700", color: "#111827" },
  userEmail: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  totalCard: {
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  totalLabel: { fontSize: 15, fontWeight: "600", color: "#15803d" },
  totalVal: { fontSize: 22, fontWeight: "bold", color: "#15803d" },
  bottom: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    elevation: 8,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#16a34a",
    justifyContent: "center",
    alignItems: "center",
  },
  payBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#16a34a",
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    elevation: 2,
  },
  payBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
});
