import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const BASE_URL = "http://172.16.1.148:8000"; // ← ganti IP WiFi kamu

export default function DetailScreen() {
  const { product: productStr } = useLocalSearchParams();
  const product = JSON.parse(productStr as string);
  const [qty, setQty] = useState(1);
  const router = useRouter();

  const badge = (() => {
    const jp = product.jenis_pembayaran?.toLowerCase();
    if (jp === "cod")
      return { bg: "#dcfce7", text: "#15803d", label: "🏍️ COD Tersedia" };
    if (jp === "transfer")
      return { bg: "#dbeafe", text: "#1d4ed8", label: "🏦 Transfer Bank" };
    return { bg: "#ede9fe", text: "#6d28d9", label: "💳 COD & Transfer" };
  })();

  return (
    <View style={styles.wrapper}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Gambar */}
        <View style={styles.imgWrap}>
          {product.gambar ? (
            <Image
              source={{ uri: `${BASE_URL}/storage/${product.gambar}` }}
              style={styles.img}
              resizeMode="contain"
            />
          ) : (
            <View style={[styles.img, styles.noImg]}>
              <Ionicons name="image-outline" size={64} color="#d1d5db" />
            </View>
          )}
          {product.stok === 0 && (
            <View style={styles.overlay}>
              <Text style={styles.overlayText}>Stok Habis</Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <View style={[styles.badge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.badgeText, { color: badge.text }]}>
              {badge.label}
            </Text>
          </View>
          <Text style={styles.nama}>{product.nama_barang}</Text>
          <View style={styles.row}>
            <Text style={styles.harga}>
              Rp{Number(product.harga).toLocaleString("id-ID")}
            </Text>
            <View style={styles.ratingWrap}>
              <Ionicons name="star" size={14} color="#fbbf24" />
              <Text style={styles.rating}>4.9</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.storeRow}>
            <View style={styles.storeIcon}>
              <Ionicons name="storefront" size={18} color="#16a34a" />
            </View>
            <View>
              <Text style={styles.storeName}>Belanjain Store</Text>
              <Text style={styles.storeLoc}>📍 Indonesia • Aktif</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>Deskripsi Produk</Text>
          <Text style={styles.desc}>
            {product.deskripsi || "Tidak ada deskripsi."}
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.stokInfo}>
          <Text style={styles.stokLabel}>Stok</Text>
          <Text style={styles.stokVal}>{product.stok}</Text>
        </View>
        {product.stok > 0 ? (
          <>
            <View style={styles.qtyWrap}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qty}>{qty}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQty((q) => Math.min(product.stok, q + 1))}
              >
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.beliBtn}
              onPress={() =>
                router.push({
                  pathname: "/checkout",
                  params: {
                    product: JSON.stringify(product),
                    qty: qty.toString(),
                  },
                })
              }
            >
              <Ionicons name="flash" size={16} color="#fff" />
              <Text style={styles.beliBtnText}>Beli</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.habisBtn}>
            <Text style={styles.habisBtnText}>Stok Habis</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#f3f4f5" },
  imgWrap: { backgroundColor: "#fff", position: "relative" },
  img: { width: "100%", height: 300 },
  noImg: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f9fafb",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  overlayText: { color: "#fff", fontWeight: "bold", fontSize: 18 },
  infoCard: {
    backgroundColor: "#fff",
    margin: 12,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 10,
  },
  badgeText: { fontSize: 12, fontWeight: "700" },
  nama: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
    lineHeight: 28,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  harga: { fontSize: 24, fontWeight: "bold", color: "#16a34a" },
  ratingWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  rating: { fontSize: 13, color: "#374151", fontWeight: "600" },
  divider: { height: 1, backgroundColor: "#f3f4f5", marginVertical: 14 },
  storeRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  storeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f0fdf4",
    justifyContent: "center",
    alignItems: "center",
  },
  storeName: { fontSize: 14, fontWeight: "700", color: "#111827" },
  storeLoc: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  desc: { fontSize: 14, color: "#4b5563", lineHeight: 22 },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    gap: 12,
    elevation: 8,
  },
  stokInfo: { alignItems: "center" },
  stokLabel: { fontSize: 10, color: "#9ca3af" },
  stokVal: { fontSize: 14, fontWeight: "bold", color: "#111827" },
  qtyWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    overflow: "hidden",
  },
  qtyBtn: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f9fafb",
  },
  qtyBtnText: { fontSize: 18, color: "#374151", fontWeight: "bold" },
  qty: {
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: "bold",
    color: "#111827",
  },
  beliBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#16a34a",
    paddingVertical: 13,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    elevation: 2,
  },
  beliBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  habisBtn: {
    flex: 1,
    backgroundColor: "#e5e7eb",
    paddingVertical: 13,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  habisBtnText: { color: "#9ca3af", fontWeight: "bold", fontSize: 15 },
});
